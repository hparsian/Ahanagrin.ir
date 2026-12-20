import { describe, expect, it } from "vitest";
import {
  gapAfterLastRun,
  INTERNAL_MIN_GAP_MS,
  INTERNAL_RETRY_GAP_MS,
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

  it("only attempts between 10:00 and 15:00 Tehran", () => {
    const base = { lastAutomaticRunAt: null, lastAttemptAt: null };
    expect(shouldAttemptInternalPriceBot({ ...base, now: new Date("2026-12-20T06:29:59Z") })).toBe(false);
    expect(shouldAttemptInternalPriceBot({ ...base, now: new Date("2026-12-20T06:30:00Z") })).toBe(true);
    expect(shouldAttemptInternalPriceBot({ ...base, now: new Date("2026-12-20T11:29:00Z") })).toBe(true);
    expect(shouldAttemptInternalPriceBot({ ...base, now: new Date("2026-12-20T11:30:00Z") })).toBe(false);
  });

  it("uses a shorter retry gap when the last run published nothing", () => {
    expect(gapAfterLastRun({ published: 0 })).toBe(INTERNAL_RETRY_GAP_MS);
    expect(gapAfterLastRun({ published: 5 })).toBe(INTERNAL_MIN_GAP_MS);
    expect(gapAfterLastRun(null)).toBe(INTERNAL_MIN_GAP_MS);
    const now = new Date("2026-12-20T09:00:00Z"); // 12:30 Tehran
    const recent = new Date(now.getTime() - 20 * 60 * 1000);
    // 20 minutes after a zero-publish run: 15-minute retry gap is over, so try again.
    expect(shouldAttemptInternalPriceBot({
      now,
      lastAutomaticRunAt: recent,
      lastAttemptAt: null,
      minGapMs: gapAfterLastRun({ published: 0 }),
    })).toBe(true);
    // 20 minutes after a successful run: still wait for the 60-minute gap.
    expect(shouldAttemptInternalPriceBot({
      now,
      lastAutomaticRunAt: recent,
      lastAttemptAt: null,
      minGapMs: gapAfterLastRun({ published: 3 }),
    })).toBe(false);
  });

  it("waits the configured gap after the last attempt", () => {
    const now = new Date("2026-12-20T09:00:00Z");
    const recent = new Date(now.getTime() - 10 * 60 * 1000);
    expect(shouldAttemptInternalPriceBot({
      now,
      lastAutomaticRunAt: null,
      lastAttemptAt: recent,
      minGapMs: INTERNAL_RETRY_GAP_MS,
    })).toBe(false);
    expect(shouldAttemptInternalPriceBot({
      now,
      lastAutomaticRunAt: new Date(now.getTime() - INTERNAL_MIN_GAP_MS),
      lastAttemptAt: null,
      minGapMs: INTERNAL_MIN_GAP_MS,
    })).toBe(true);
  });
});
