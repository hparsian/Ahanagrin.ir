import { describe, expect, it } from "vitest";
import { splitPriceGaps, tehranDay, type PriceHistoryPoint } from "./price-series";

const point = (day: number): PriceHistoryPoint => ({ id: String(day), amount: 100, day, dateLabel: "" });

describe("Tehran market-day chart", () => {
  it("uses the Tehran midnight boundary, not the UTC date", () => {
    const before = tehranDay(new Date("2026-12-15T20:29:59.999Z"));
    const after = tehranDay(new Date("2026-12-15T20:30:00.000Z"));
    expect(after).toBe(before + 1);
    expect(tehranDay(new Date("2026-12-16T08:30:00.000Z"))).toBe(after);
  });

  it("draws separate segments rather than interpolating missing days", () => {
    expect(splitPriceGaps([point(1), point(2), point(4), point(7), point(8)])).toEqual([
      [point(1), point(2)], [point(4)], [point(7), point(8)],
    ]);
    expect(splitPriceGaps([])).toEqual([]);
  });
});
