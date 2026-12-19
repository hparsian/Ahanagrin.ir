import { after } from "next/server";
import { logAudit } from "@/lib/audit";
import { errorToReport, reportError } from "@/lib/error-log";
import { PRICE_BOT_RUN_BUDGET_MS, runPriceBot } from "@/lib/price-bot";
import { autoPublishReviewedMarket, isAutoPublishEligible } from "@/lib/price-bot-daily";

export type PriceBotJobIntent = "run" | "refresh";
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

const JOB_STALE_MS: Record<PriceBotJobIntent, number> = {
  run: 180_000,
  refresh: 180_000,
};

const JOB_FAILURE: Record<PriceBotJobIntent, { message: string; path: string }> = {
  run: { message: "اجرای ربات ناموفق بود؛ لاگ سرور را ببینید.", path: "/admin/price-bot" },
  refresh: { message: "به‌روزرسانی قیمت‌ها ناموفق بود؛ لاگ سرور را ببینید.", path: "/admin/prices" },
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
 * اجرا در `after` انجام می‌شود تا پاسخ فرم منتظر دریافت منابع نماند.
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

/**
 * هر دو دکمهٔ پنل منابع را بررسی می‌کنند و سپس قیمت‌های واجد شرایط اجماع
 * (میانگین وزندار حداقل ۳ دامنهٔ مستقل با تاریخ اعلام امروز تهران و مالیات مشخص)
 * را همان لحظه روی سایت به‌روز می‌کنند.
 * قیمت‌های دستیِ معتبر فروش و تنظیم pricesEnabled هرگز تغییر نمی‌کنند.
 */
export function startPriceBotJob(input: JobActor & { intent: PriceBotJobIntent }): JobStart {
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
    await logAudit({
      userId: input.userId,
      actorEmail: input.actorEmail,
      ip: input.ip,
      action: "price_bot.run",
      entity: "PriceQuote",
      entityId: result.runId,
      meta: {
        total: result.total, matched: result.matched, matchedFocus: result.matchedFocus,
        datedFocus: result.datedFocus, sources, intent: input.intent,
      },
    });
    if (result.total <= 0 || result.matched <= 0) {
      finishJob(job, "error", result.total <= 0
        ? "هیچ نرخ بازاری دریافت نشد؛ وضعیت منابع را بررسی کنید. قیمت فروش تغییری نکرد."
        : "هیچ نرخ بازاری با کاتالوگ تطبیق نداشت. قیمت فروش تغییری نکرد.");
      return;
    }
    const publication = isAutoPublishEligible(result)
      ? await autoPublishReviewedMarket({
          actor: { userId: input.userId, actorEmail: input.actorEmail, ip: input.ip },
          result,
          reportPath: JOB_FAILURE[input.intent].path,
        })
      : { attempted: false, published: 0, slugs: [], reason: "not_eligible_run" as const };
    const failed = result.sources.filter((source) => source.error).length;
    const failedNote = failed ? ` (${failed} منبع خطا داد)` : "";
    const datedNote = result.datedFocus > 0 ? `؛ ${result.datedFocus} ردیف با تاریخ اعلام امروز` : "";
    const summary = `نرخ بازار: ${result.total} ردیف از ${result.sources.length - failed} منبع${failedNote}؛ ${result.matched} مورد تطبیق یافت${datedNote}.`;
    if (publication.published > 0) {
      finishJob(
        job,
        "success",
        `${summary} ${publication.published} قیمت واجد شرایط اجماع روی سایت به‌روز شد؛ قیمت‌های دستی معتبر حفظ شدند.`,
      );
      return;
    }
    const why = publication.reason === "publish_error"
      ? "انتشار خودکار ناموفق بود؛ وضعیت را در لاگ بررسی کنید."
      : "قیمت واجد شرایط انتشار پیدا نشد (حداقل ۳ منبع مستقل هم‌روز با مالیات و تحویل یکسان لازم است یا نمایش عمومی قیمت غیرفعال است).";
    finishJob(job, "success", `${summary} ${why} قیمت فروش تغییری نکرد.`);
  });
}
