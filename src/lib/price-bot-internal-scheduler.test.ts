import { describe, expect, it } from "vitest";
import {
  INTERNAL_MIN_GAP_MS,
  INTERNAL_RETRY_GAP_MS,
  isWithinDailyWindow,
  publishedFromAuditMeta,
  shouldAttemptInternalPriceBot,
  tehranClock,
} from "./price-bot-internal-scheduler";

describe("internal price bot scheduler", () => {
  it("reads the Tehran clock in 24-hour time", () => {
    // 06:30 UTC = 10:00 Tehran (UTC+3:30)
    expect(tehranClock(new Date("2026-12-20T06:30:00Z")).minutes).toBe(600);
    // 20:29 UTC = 23:59 Tehran
    expect(tehranClock(new Date("2026-12-15T20:29:00Z")).minutes).toBe(23 * 60 + 59);
    // 20:30 UTC = 00:00 next Tehran day
    expect(tehranClock(new Date("2026-12-15T20:30:00Z")).minutes).toBe(0);
  });

  it("only allows attempts between 10:00 and 15:00 Tehran", () => {
    expect(isWithinDailyWindow(new Date("2026-12-20T06:29:59Z"))).toBe(false);
    expect(isWithinDailyWindow(new Date("2026-12-20T06:30:00Z"))).toBe(true);
    expect(isWithinDailyWindow(new Date("2026-12-20T11:29:00Z"))).toBe(true);
    expect(isWithinDailyWindow(new Date("2026-12-20T11:30:00Z"))).toBe(false);
  });

  it("reads the published count from audit metadata", () => {
    expect(publishedFromAuditMeta({ published: 0 })).toBe(0);
    expect(publishedFromAuditMeta({ published: 4 })).toBe(4);
    expect(publishedFromAuditMeta({ intent: "internal" })).toBeNull();
    expect(publishedFromAuditMeta(null)).toBeNull();
  });

  it("uses a 15-minute retry gap after a run that published nothing", () => {
    const now = new Date("2026-12-20T09:00:00Z"); // 12:30 Tehran
    const twentyMinutesAgo = new Date(now.getTime() - 20 * 60 * 1000);
    const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

    // 20 minutes after a zero-publish run: retry window is open.
    expect(shouldAttemptInternalPriceBot({
      now,
      lastRunAt: twentyMinutesAgo,
      lastPublished: 0,
      lastAttemptAt: null,
    })).toBe(true);
    // 10 minutes after a zero-publish run: wait.
    expect(shouldAttemptInternalPriceBot({
      now,
      lastRunAt: tenMinutesAgo,
      lastPublished: 0,
      lastAttemptAt: null,
    })).toBe(false);
    // No recorded run yet, only a recent failed in-memory attempt: wait 15 minutes.
    expect(shouldAttemptInternalPriceBot({
      now,
      lastRunAt: null,
      lastPublished: null,
      lastAttemptAt: tenMinutesAgo,
    })).toBe(false);
    expect(shouldAttemptInternalPriceBot({
      now,
      lastRunAt: null,
      lastPublished: null,
      lastAttemptAt: twentyMinutesAgo,
    })).toBe(true);
  });

  it("waits 60 minutes after a successful run", () => {
    const now = new Date("2026-12-20T09:00:00Z");
    expect(shouldAttemptInternalPriceBot({
      now,
      lastRunAt: new Date(now.getTime() - 20 * 60 * 1000),
      lastPublished: 3,
      lastAttemptAt: null,
    })).toBe(false);
    expect(shouldAttemptInternalPriceBot({
      now,
      lastRunAt: new Date(now.getTime() - INTERNAL_MIN_GAP_MS),
      lastPublished: 3,
      lastAttemptAt: null,
    })).toBe(true);
    expect(INTERNAL_RETRY_GAP_MS).toBeLessThan(INTERNAL_MIN_GAP_MS);
  });
});

describe("instrumentation / شروع زمان‌بند داخلی", () => {
  it("register زمان‌بند ربات قیمت را راه‌اندازی می‌کند", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const source = readFileSync(join(process.cwd(), "src/instrumentation.ts"), "utf8");
    const registerBody = source.slice(source.indexOf("export async function register"), source.indexOf("export const onRequestError"));
    expect(registerBody).toContain("startPriceBotScheduler()");
  });
});
