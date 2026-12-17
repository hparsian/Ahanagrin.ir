import { describe, expect, it, vi } from "vitest";
import { isExactMarketTarget } from "@/lib/price-bot";
import { getPublicMarketReferences, projectMarketReference, reviewedMarketKeys } from "@/lib/public-market-reference";

vi.mock("@/lib/db", () => ({ prisma: {} }));

const now = new Date("2026-12-17T08:30:00Z");
const checked = new Date("2026-12-17T08:25:00Z");
const label = "قوطی پروفیل ۴۰×۴۰ ضخامت ۲ میلی‌متر شاخه ۶ متری مبارکه";
const target = {
  id: "p1", slug: "قوطی-پروفیل", variantId: "v1", key: "قوطی-پروفیل:AG-001",
  label: "قوطی ۴۰×۴۰ · AG-001", name: "قوطی پروفیل فولادی",
  dimensions: "40×40", thicknessMm: "2", lengthMm: "6000", manufacturer: "مبارکه", unitOfSale: "شاخه",
};
const domains = ["ahanmelal.com", "ahanprice.com", "ahanbazar.com"];
const row = (domain: string) => ({
  id: domain, rawLabel: label, amount: 61000, matchScore: 15, basis: "KILO",
  fetchedAt: checked, declaredAt: new Date("2026-12-17T08:00:00Z"), declaredDateOnly: false,
  unit: "تومان", source: { url: `https://${domain}/profiles`, name: domain },
});

describe("public market references", () => {
  it("uses a reviewed catalog key, never a partial match or wildcard", () => {
    expect([...reviewedMarketKeys(" قوطی-پروفیل:AG-001,\nورق-سیاه ")])
      .toEqual(["قوطی-پروفیل:AG-001", "ورق-سیاه"]);
    expect(reviewedMarketKeys(undefined).size).toBe(0);
    expect(isExactMarketTarget(label, target)).toBe(true);
    expect(isExactMarketTarget(label.replace("۴۰×۴۰", "۵۰×۵۰"), target)).toBe(false);
    expect(isExactMarketTarget(label.replace("ضخامت ۲ میلی‌متر", ""), target)).toBe(false);
    expect(isExactMarketTarget(label.replace("مبارکه", ""), target)).toBe(false);
    expect(isExactMarketTarget(label.replace("شاخه ۶ متری", ""), target)).toBe(false);
  });

  it("needs three credible independent sources today and labels the actual basis", () => {
    const rows = domains.map(row);
    expect(projectMarketReference(target, rows, checked, now)).toMatchObject({
      key: target.key, amount: 61000, unit: "کیلوگرم", sourceDomains: domains,
    });
    expect(projectMarketReference(target, [rows[0], row("www.ahanmelal.com"), rows[1]], checked, now)).toBeNull();
    expect(projectMarketReference(target, [rows[0], rows[1], row("unreviewed.example")], checked, now)).toBeNull();
    expect(projectMarketReference(target, [rows[0], rows[1], { ...rows[2], unit: "ریال" }], checked, now)).toBeNull();
    expect(projectMarketReference(target, [rows[0], rows[1], { ...rows[2], matchScore: 99 }], checked, now)).toBeNull();
    expect(projectMarketReference(target, [rows[0], rows[1], { ...rows[2], declaredAt: null }], checked, now)).toBeNull();
    expect(projectMarketReference(target, [rows[0], rows[1], { ...rows[2], declaredAt: new Date("2026-12-16T08:00:00Z") }], checked, now)).toBeNull();
    expect(projectMarketReference(target, rows, new Date("2026-12-16T08:00:00Z"), now)).toBeNull();
  });

  it("fails closed when the catalog key is not enabled", async () => {
    const previous = process.env.PUBLIC_CATALOG_MARKET_KEYS;
    try {
      process.env.PUBLIC_CATALOG_MARKET_KEYS = "another-product:AG-123";
      await expect(getPublicMarketReferences("p1", target.slug, now)).resolves.toEqual([]);
    } finally {
      if (previous === undefined) delete process.env.PUBLIC_CATALOG_MARKET_KEYS;
      else process.env.PUBLIC_CATALOG_MARKET_KEYS = previous;
    }
  });
});
