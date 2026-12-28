import { describe, expect, it } from "vitest";
import { buildMarketReport, dayToDate, parseReportSlug, reportSlug, reportUnit, type ReportEntry } from "./market-report";
import { tehranDay } from "./price-series";

const base = {
  productName: "ورق سیاه",
  productSlug: "ورق-سیاه",
  variantTitle: "ضخامت ۲",
  categoryName: "ورق",
  categorySlug: "ورق",
  unit: "کیلوگرم",
};
const at = (iso: string) => new Date(iso);
const entry = (id: string, amount: number, iso: string): ReportEntry => ({ ...base, productId: id, variantId: `${id}-v`, amount, effectiveAt: at(iso) });

describe("گزارش روزانهٔ بازار آهن", () => {
  const day = tehranDay(at("2026-12-28T08:00:00Z"));

  it("آخرین نرخ روز را با آخرین نرخ روز قبل مقایسه می‌کند", () => {
    const report = buildMarketReport(
      [
        entry("a", 200_000, "2026-12-27T08:00:00Z"),
        entry("a", 210_000, "2026-12-28T06:30:00Z"),
        entry("a", 220_000, "2026-12-28T09:30:00Z"),
        entry("b", 300_000, "2026-12-27T08:00:00Z"),
        entry("b", 290_000, "2026-12-28T07:00:00Z"),
        entry("c", 100_000, "2026-12-26T08:00:00Z"),
        entry("c", 100_000, "2026-12-28T07:00:00Z"),
        entry("d", 50_000, "2026-12-28T07:00:00Z"),
      ],
      day,
    );
    expect(report).not.toBeNull();
    expect(report!.rows).toHaveLength(4);
    expect(report!.up.map((row) => row.amount)).toEqual([220_000]);
    expect(report!.up[0].changePercent).toBe(10);
    expect(report!.down[0].change).toBe(-10_000);
    expect(report!.unchangedCount).toBe(1);
    expect(report!.rows.find((row) => row.amount === 50_000)?.change).toBeNull();
    expect(report!.updatedAt.toISOString()).toBe("2026-12-28T09:30:00.000Z");
    expect(report!.slug).toBe("1405-10-07");
  });

  it("روز بدون نرخ گزارش ندارد", () => {
    expect(buildMarketReport([entry("a", 200_000, "2026-12-27T08:00:00Z")], day)).toBeNull();
  });

  it("نامک شمسی را به روز تهران برمی‌گرداند و نامک بیرون از بایگانی را رد می‌کند", () => {
    const now = at("2026-12-28T08:00:00Z");
    expect(reportSlug(dayToDate(day))).toBe("1405-10-07");
    expect(parseReportSlug("1405-10-07", now)).toBe(day);
    expect(parseReportSlug("1405-10-06", now)).toBe(day - 1);
    expect(parseReportSlug("1400-01-01", now)).toBeNull();
    expect(parseReportSlug("../x", now)).toBeNull();
  });

  it("واحد پول را از واحد فروش جدا می‌کند", () => {
    expect(reportUnit("تومان / کیلوگرم")).toBe("کیلوگرم");
    expect(reportUnit("شاخه")).toBe("شاخه");
  });
});
