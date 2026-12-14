import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { errorToReport, reportError } from "@/lib/error-log";
import { PRICE_BOT_RUN_BUDGET_MS, publishPendingQuotes, runPriceBot } from "@/lib/price-bot";
import { blockedNote, noPublishReason } from "@/lib/price-bot-messages";

export type PriceBotJobIntent = "run" | "refresh" | "publish";
export type PriceBotJobState = "idle" | "running" | "done" | "error";

export type PriceBotJobSnapshot = {
  jobId: string;
  intent: PriceBotJobIntent;
  status: PriceBotJobState;
  startedAt: number;
  finishedAt: number | null;
  completedSources: number;
  totalSources: number;
  currentSource: string | null;
  flashKey: "success" | "error" | null;
  flashMessage: string | null;
};

type JobActor = { userId: string; actorEmail: string; ip: string | null };
type JobStart = { started: boolean; alreadyRunning: boolean; job: PriceBotJobSnapshot };

/** سقف عمر هر کار؛ انتشار چند صد گروهی می‌تواند چند دقیقه طول بکشد. */
const JOB_STALE_MS: Record<PriceBotJobIntent, number> = {
  run: 180_000,
  refresh: 180_000,
  publish: 15 * 60_000,
};

const JOB_FAILURE: Record<PriceBotJobIntent, { message: string; path: string }> = {
  run: { message: "اجرای ربات ناموفق بود؛ لاگ سرور را ببینید.", path: "/admin/price-bot" },
  refresh: { message: "به‌روزرسانی قیمت‌ها ناموفق بود؛ لاگ سرور را ببینید.", path: "/admin/prices" },
  publish: { message: "انتشار قیمت‌ها ناموفق بود؛ لاگ سرور را ببینید.", path: "/admin/price-bot" },
};

const globalForJob = globalThis as unknown as {
  __ahanagrinPriceBotJob?: PriceBotJobSnapshot;
};

function createIdleSnapshot(): PriceBotJobSnapshot {
  return {
    jobId: "",
    intent: "run",
    status: "idle",
    startedAt: 0,
    finishedAt: null,
    completedSources: 0,
    totalSources: 0,
    currentSource: null,
    flashKey: null,
    flashMessage: null,
  };
}

function finishJob(job: PriceBotJobSnapshot, flashKey: "success" | "error", flashMessage: string): void {
  job.status = flashKey === "success" ? "done" : "error";
  job.finishedAt = Date.now();
  job.flashKey = flashKey;
  job.flashMessage = flashMessage;
}

/** مسیرهای عمومی را پس از انتشار تازه می‌کند تا قیمت قدیمی دیده نشود. */
function revalidatePublishedPrices(slugs: string[]): void {
  try {
    revalidatePath("/");
    revalidatePath("/prices");
    revalidatePath("/products");
    for (const slug of slugs) {
      revalidatePath(`/products/${encodeURIComponent(slug)}`);
    }
  } catch (error) {
    console.error("[price-bot] revalidate failed", error);
  }
}

export function getPriceBotJobStatus(): PriceBotJobSnapshot {
  const job = globalForJob.__ahanagrinPriceBotJob;
  if (!job) return createIdleSnapshot();
  if (job.status === "running" && Date.now() - job.startedAt > JOB_STALE_MS[job.intent]) {
    job.status = "error";
    job.finishedAt = Date.now();
    job.flashKey = "error";
    job.flashMessage = "زمان اجرای ربات به پایان رسید؛ لطفاً دوباره تلاش کنید.";
  }
  return { ...job };
}

/**
 * یک کار پس‌زمینه می‌سازد و اجرا می‌کند.
 * اجرا در `after` انجام می‌شود: پاسخ فرم فوراً برمی‌گردد و `revalidatePath` هم معتبر می‌ماند.
 */
function startJob(intent: PriceBotJobIntent, actor: JobActor, run: (job: PriceBotJobSnapshot) => Promise<void>): JobStart {
  const current = getPriceBotJobStatus();
  if (current.status === "running") {
    return { started: false, alreadyRunning: true, job: current };
  }

  const job: PriceBotJobSnapshot = {
    ...createIdleSnapshot(),
    jobId: `${intent}-${Date.now()}`,
    intent,
    status: "running",
    startedAt: Date.now(),
  };
  globalForJob.__ahanagrinPriceBotJob = job;

  after(async () => {
    try {
      await run(job);
    } catch (error) {
      if (error instanceof Error && error.message === "PRICE_BOT_ALREADY_RUNNING") {
        finishJob(job, "error", "ربات هم‌اکنون در حال اجرا است؛ لطفاً چند لحظه صبر کنید.");
        return;
      }
      finishJob(job, "error", JOB_FAILURE[intent].message);
      const reported = errorToReport(error);
      await reportError({
        message: reported.message,
        stack: reported.stack,
        source: "server",
        path: JOB_FAILURE[intent].path,
        method: "POST",
        userId: actor.userId,
      });
    }
  });

  return { started: true, alreadyRunning: false, job: { ...job } };
}

/** بررسی منابع (و در حالت refresh، انتشار نتیجه) در پس‌زمینه. */
export function startPriceBotJob(input: JobActor & { intent: "run" | "refresh" }): JobStart {
  return startJob(input.intent, input, async (job) => {
    const result = await runPriceBot({
      maxDurationMs: PRICE_BOT_RUN_BUDGET_MS,
      onProgress: ({ completed, total, currentSource }) => {
        job.completedSources = completed;
        job.totalSources = total;
        job.currentSource = currentSource;
      },
    });
    const sources = result.sources.map((s) => ({ name: s.name, count: s.count, error: s.error }));

    if (input.intent === "run") {
      await logAudit({
        userId: input.userId,
        actorEmail: input.actorEmail,
        ip: input.ip,
        action: "price_bot.run",
        entity: "PriceQuote",
        entityId: result.runId,
        meta: { total: result.total, matched: result.matched, sources },
      });
      const failed = result.sources.filter((source) => source.error).length;
      const failedNote = failed ? ` (${failed} منبع خطا داد)` : "";
      finishJob(
        job,
        "success",
        `بررسی انجام شد: ${result.total} قیمت از ${result.sources.length - failed} منبع${failedNote}؛ ${result.matched} مورد به کاتالوگ متصل شد.`,
      );
      return;
    }

    const published = await publishPendingQuotes(input.userId, { batchId: result.runId });
    await logAudit({
      userId: input.userId,
      actorEmail: input.actorEmail,
      ip: input.ip,
      action: "price_bot.refresh_and_publish",
      entity: "PriceQuote",
      entityId: result.runId,
      meta: {
        total: result.total,
        matched: result.matched,
        applied: published.applied,
        unmatched: published.unmatched,
        blocked: published.blocked,
        sources,
      },
    });
    revalidatePublishedPrices(published.slugs);

    if (!published.applied) {
      finishJob(job, "error", noPublishReason(published, result.total));
      return;
    }
    finishJob(
      job,
      "success",
      `${published.applied} قیمت دارای اجماع ثبت شد (${result.total} ردیف خوانده شد، ${published.unmatched} بدون تطبیق)${blockedNote(published)}. نمایش عمومی بر اساس تنظیمات سایت کنترل می‌شود.`,
    );
  });
}

/** انتشار گروهی قیمت‌های دارای اجماع در پس‌زمینه. */
export function startPublishQuotesJob(input: JobActor): JobStart {
  return startJob("publish", input, async (job) => {
    const published = await publishPendingQuotes(input.userId);
    await logAudit({
      userId: input.userId,
      actorEmail: input.actorEmail,
      ip: input.ip,
      action: "price_bot.publish_all",
      entity: "PriceQuote",
      entityId: "batch",
      meta: { applied: published.applied, unmatched: published.unmatched, blocked: published.blocked },
    });
    revalidatePublishedPrices(published.slugs);

    if (!published.applied) {
      finishJob(job, "error", noPublishReason(published));
      return;
    }
    finishJob(
      job,
      "success",
      `${published.applied} قیمت دارای اجماع ۳ منبع ثبت و منتشر شد${published.unmatched ? `؛ ${published.unmatched} پیشنهاد بدون تطبیق باقی ماند` : ""}${blockedNote(published)}.`,
    );
  });
}
