import { prisma } from "@/lib/db";

/**
 * زمان‌بند داخلی سرور برای اجرای روزانهٔ ربات قیمت.
 * GitHub Actions schedule در این مخزن با تأخیر چندساعته اجرا شده و گاهی اصلاً ثبت نشده؛
 * این زمان‌بند در پروسهٔ دائمی Next.js روی VPS (systemd) هر روز بین ۱۰:۰۰ تا ۱۴:۵۹ تهران
 * اجرا می‌شود. اگر اجرای قبلی هیچ قیمتی منتشر نکرده باشد (مثلاً منابع هنوز به‌روز نشده‌اند)
 * هر ۱۵ دقیقه دوباره تلاش می‌کند؛ بعد از یک انتشار موفق فاصله ۶۰ دقیقه است.
 * قیمت‌های دستی و تنظیم pricesEnabled هرگز تغییر نمی‌کنند.
 */
export const INTERNAL_SCHEDULE_START_MINUTE = 10 * 60;
export const INTERNAL_SCHEDULE_END_MINUTE = 15 * 60;
/** فاصلهٔ تلاش مجدد وقتی اجرای قبلی قیمتی منتشر نکرده (منابع هنوز به‌روز نشده‌اند). */
export const INTERNAL_RETRY_GAP_MS = 15 * 60 * 1000;
/** فاصلهٔ تلاش بعدی بعد از یک انتشار موفق. */
export const INTERNAL_MIN_GAP_MS = 60 * 60 * 1000;
const TICK_MS = 5 * 60 * 1000;

const clockFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tehran",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
});

export type TehranClock = { day: number; minutes: number };

/** روز و دقیقهٔ تهران را برمی‌گرداند؛ day برای تشخیص تغییر روز است. */
export function tehranClock(date: Date): TehranClock {
  const parts = clockFormatter.formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  const day = Math.floor(
    (date.getTime() + 3.5 * 60 * 60 * 1000) / (24 * 60 * 60 * 1000),
  );
  return { day, minutes: hour * 60 + minute };
}

/** بعد از اجرایی که قیمتی منتشر نکرده، کوتاه‌تر صبر می‌کنیم تا منابع دیرتر به‌روز شوند. */
export function gapAfterLastRun(meta: unknown): number {
  const published = (meta as { published?: unknown } | null)?.published;
  return typeof published === "number" && published <= 0
    ? INTERNAL_RETRY_GAP_MS
    : INTERNAL_MIN_GAP_MS;
}

/** آیا در بازهٔ مجاز اجرای روزانه هستیم و از آخرین اجرای خودکار به اندازهٔ کافی گذشته است؟ */
export function shouldAttemptInternalPriceBot(input: {
  now: Date;
  lastAutomaticRunAt: Date | null;
  lastAttemptAt?: Date | null;
  minGapMs?: number;
}): boolean {
  const clock = tehranClock(input.now);
  if (clock.minutes < INTERNAL_SCHEDULE_START_MINUTE || clock.minutes >= INTERNAL_SCHEDULE_END_MINUTE) {
    return false;
  }
  const minGapMs = input.minGapMs ?? INTERNAL_MIN_GAP_MS;
  const latest = [input.lastAutomaticRunAt, input.lastAttemptAt]
    .filter((value): value is Date => value instanceof Date && Number.isFinite(value.getTime()))
    .sort((a, b) => b.getTime() - a.getTime())[0];
  if (latest && input.now.getTime() - latest.getTime() < minGapMs) return false;
  return true;
}

type SchedulerGlobal = {
  __ahanagrinPriceBotSchedulerStarted?: boolean;
  __ahanagrinPriceBotSchedulerBusy?: boolean;
  __ahanagrinPriceBotSchedulerLastAttemptAt?: number;
};
const schedulerGlobal = globalThis as unknown as SchedulerGlobal;

async function runDailyAttempt(): Promise<void> {
  if (schedulerGlobal.__ahanagrinPriceBotSchedulerBusy) return;
  const now = new Date();
  const clock = tehranClock(now);
  if (clock.minutes < INTERNAL_SCHEDULE_START_MINUTE || clock.minutes >= INTERNAL_SCHEDULE_END_MINUTE) return;
  const lastAttemptAt = schedulerGlobal.__ahanagrinPriceBotSchedulerLastAttemptAt
    ? new Date(schedulerGlobal.__ahanagrinPriceBotSchedulerLastAttemptAt)
    : null;

  schedulerGlobal.__ahanagrinPriceBotSchedulerBusy = true;
  try {
    const settings = await prisma.siteSetting.findFirst({
      where: { id: "singleton" },
      select: { pricesEnabled: true },
    });
    if (!settings?.pricesEnabled) return;

    const latestAudit = await prisma.auditLog.findFirst({
      where: {
        action: "price_bot.run",
        entity: "PriceQuote",
        createdAt: { gte: new Date(now.getTime() - INTERNAL_MIN_GAP_MS) },
      },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true, meta: true },
    });
    const minGapMs = latestAudit
      ? gapAfterLastRun(latestAudit.meta)
      : INTERNAL_RETRY_GAP_MS;
    if (!shouldAttemptInternalPriceBot({
      now,
      lastAutomaticRunAt: latestAudit?.createdAt ?? null,
      lastAttemptAt,
      minGapMs,
    })) return;

    schedulerGlobal.__ahanagrinPriceBotSchedulerLastAttemptAt = now.getTime();
    const { PRICE_BOT_RUN_BUDGET_MS, runPriceBot } = await import("@/lib/price-bot");
    const { autoPublishReviewedMarket, isAutoPublishEligible } = await import("@/lib/price-bot-daily");
    const { logAudit } = await import("@/lib/audit");

    let result;
    try {
      result = await runPriceBot({ maxDurationMs: PRICE_BOT_RUN_BUDGET_MS });
    } catch (error) {
      if (error instanceof Error && error.message === "PRICE_BOT_ALREADY_RUNNING") return;
      throw error;
    }
    const meta = {
      intent: "internal",
      total: result.total,
      matched: result.matched,
      matchedFocus: result.matchedFocus,
      datedFocus: result.datedFocus,
      sourceCount: result.sources.length,
      failed: result.sources.filter((source) => source.error).length,
    };
    // ابتدا رکورد اجرای همین دسته ثبت می‌شود چون preview انتشار، آخرین audit همین batch را لازم دارد.
    await logAudit({
      action: "price_bot.run",
      entity: "PriceQuote",
      entityId: result.runId,
      actorEmail: "price-bot@ahanagrin.ir",
      meta,
    });
    const publication = isAutoPublishEligible(result)
      ? await autoPublishReviewedMarket({ result, reportPath: "/internal/price-bot-scheduler" })
      : { attempted: false, published: 0, slugs: [], reason: "not_eligible_run" as const };
    await logAudit({
      action: "price_bot.run",
      entity: "PriceQuote",
      entityId: result.runId,
      actorEmail: "price-bot@ahanagrin.ir",
      meta: { ...meta, published: publication.published, publishSkippedReason: publication.reason },
    });
    console.info(
      `[price-bot] internal daily run ${result.runId}: total=${result.total} matched=${result.matched} datedFocus=${result.datedFocus} published=${publication.published}.`,
    );
  } catch (error) {
    schedulerGlobal.__ahanagrinPriceBotSchedulerLastAttemptAt = now.getTime();
    console.error("[price-bot] internal scheduler run failed:", error);
    try {
      const { errorToReport, reportError } = await import("@/lib/error-log");
      const reported = errorToReport(error);
      await reportError({
        message: reported.message,
        stack: reported.stack,
        source: "server",
        path: "/internal/price-bot-scheduler",
        method: "POST",
      });
    } catch {
      // ثبت خطا بهترین‌تلاش است
    }
  } finally {
    schedulerGlobal.__ahanagrinPriceBotSchedulerBusy = false;
  }
}

/** شروع زمان‌بند داخلی؛ فقط در سرور Node تولیدی و نه در build/CI فعال می‌شود. */
export function startPriceBotScheduler(): void {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.npm_lifecycle_event === "build") return;
  if (process.env.CI === "true" || process.env.PRICE_BOT_INTERNAL_SCHEDULER === "0") return;
  if (schedulerGlobal.__ahanagrinPriceBotSchedulerStarted) return;
  schedulerGlobal.__ahanagrinPriceBotSchedulerStarted = true;

  const tick = (): void => {
    void runDailyAttempt();
  };
  const initial = setTimeout(tick, 15_000);
  initial.unref?.();
  const interval = setInterval(tick, TICK_MS);
  interval.unref?.();
}
