import { describe, expect, it } from "vitest";
import {
  INTERNAL_MIN_GAP_MS,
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

  it("waits at least 30 minutes after the last automatic run", () => {
    const now = new Date("2026-12-20T09:00:00Z"); // 12:30 Tehran
    const recent = new Date(now.getTime() - 20 * 60 * 1000);
    const old = new Date(now.getTime() - INTERNAL_MIN_GAP_MS);
    expect(shouldAttemptInternalPriceBot({ now, lastAutomaticRunAt: recent, lastAttemptAt: null })).toBe(false);
    expect(shouldAttemptInternalPriceBot({ now, lastAutomaticRunAt: null, lastAttemptAt: recent })).toBe(false);
    expect(shouldAttemptInternalPriceBot({
      now,
      lastAutomaticRunAt: old,
      lastAttemptAt: new Date(now.getTime() - 10 * 60 * 1000),
    })).toBe(false);
    expect(shouldAttemptInternalPriceBot({ now, lastAutomaticRunAt: old, lastAttemptAt: null })).toBe(true);
  });
});
