import { logAudit } from "@/lib/audit";
import { errorToReport, reportError } from "@/lib/error-log";
import { publishPendingQuotes, runPriceBot } from "@/lib/price-bot";
import { blockedNote, noPublishReason } from "@/lib/price-bot-messages";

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

const JOB_STALE_MS = 120_000;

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

export function getPriceBotJobStatus(): PriceBotJobSnapshot {
  const job = globalForJob.__ahanagrinPriceBotJob;
  if (!job) return createIdleSnapshot();
  if (job.status === "running" && Date.now() - job.startedAt > JOB_STALE_MS) {
    job.status = "error";
    job.finishedAt = Date.now();
    job.flashKey = "error";
    job.flashMessage = "زمان اجرای ربات به پایان رسید؛ لطفاً دوباره تلاش کنید.";
  }
  return { ...job };
}

export function startPriceBotJob(input: {
  intent: PriceBotJobIntent;
  userId: string;
  actorEmail: string;
  ip: string | null;
}): { started: boolean; alreadyRunning: boolean; job: PriceBotJobSnapshot } {
  const current = getPriceBotJobStatus();
  if (current.status === "running") {
    return { started: false, alreadyRunning: true, job: current };
  }

  const jobId = `${input.intent}-${Date.now()}`;
  const job: PriceBotJobSnapshot = {
    jobId,
    intent: input.intent,
    status: "running",
    startedAt: Date.now(),
    finishedAt: null,
    completedSources: 0,
    totalSources: 0,
    currentSource: null,
    flashKey: null,
    flashMessage: null,
  };
  globalForJob.__ahanagrinPriceBotJob = job;

  void (async () => {
    try {
      const result = await runPriceBot({
        maxDurationMs: 48_000,
        onProgress: ({ completed, total, currentSource }) => {
          job.completedSources = completed;
          job.totalSources = total;
          job.currentSource = currentSource;
        },
      });

      if (input.intent === "run") {
        await logAudit({
          userId: input.userId,
          actorEmail: input.actorEmail,
          ip: input.ip,
          action: "price_bot.run",
          entity: "PriceQuote",
          entityId: result.runId,
          meta: {
            total: result.total,
            matched: result.matched,
            sources: result.sources.map((s) => ({ name: s.name, count: s.count, error: s.error })),
          },
        });
        const failed = result.sources.filter((source) => source.error).length;
        const failedNote = failed ? ` (${failed} منبع خطا داد)` : "";
        job.status = "done";
        job.finishedAt = Date.now();
        job.flashKey = "success";
        job.flashMessage = `بررسی انجام شد: ${result.total} قیمت از ${result.sources.length - failed} منبع${failedNote}؛ ${result.matched} مورد به کاتالوگ متصل شد.`;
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
          sources: result.sources.map((s) => ({ name: s.name, count: s.count, error: s.error })),
        },
      });

      job.status = published.applied ? "done" : "error";
      job.finishedAt = Date.now();
      if (!published.applied) {
        job.flashKey = "error";
        job.flashMessage = noPublishReason(published, result.total);
      } else {
        job.flashKey = "success";
        job.flashMessage = `${published.applied} قیمت دارای اجماع ثبت شد (${result.total} ردیف خوانده شد، ${published.unmatched} بدون تطبیق)${blockedNote(published)}. نمایش عمومی بر اساس تنظیمات سایت کنترل می‌شود.`;
      }
    } catch (error) {
      job.status = "error";
      job.finishedAt = Date.now();
      job.flashKey = "error";
      if (error instanceof Error && error.message === "PRICE_BOT_ALREADY_RUNNING") {
        job.flashMessage = "ربات هم‌اکنون در حال اجرا است؛ لطفاً چند لحظه صبر کنید.";
      } else {
        job.flashMessage =
          input.intent === "refresh"
            ? "به‌روزرسانی قیمت‌ها ناموفق بود؛ لاگ سرور را ببینید."
            : "اجرای ربات ناموفق بود؛ لاگ سرور را ببینید.";
        const reported = errorToReport(error);
        await reportError({
          message: reported.message,
          stack: reported.stack,
          source: "server",
          path: input.intent === "refresh" ? "/admin/prices" : "/admin/price-bot",
          method: "POST",
          userId: input.userId,
        });
      }
    }
  })();

  return { started: true, alreadyRunning: false, job: { ...job } };
}
