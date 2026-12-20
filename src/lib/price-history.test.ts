import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProductPriceHistories, getReferencePriceHistory } from "./price-history";

const prismaMocks = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: { priceEntry: prismaMocks } }));

const now = new Date("2026-12-16T10:00:00Z");
const base = {
  productId: "p1",
  variantId: "v1",
  amount: 112,
  unit: "کیلوگرم",
  currency: "TOMAN",
  source: "واحد فروش آهن آگرین",
  origin: "SELLER",
  product: { name: "قوطی" },
  variant: { displayTitle: "۴۰×۴۰", manufacturer: "کارخانه الف" },
  expiresAt: null,
};
const row = (id: string, effectiveAt: string, overrides = {}) =>
  ({ ...base, id, effectiveAt: new Date(effectiveAt), ...overrides });

describe("seller price history", () => {
  beforeEach(() => vi.resetAllMocks());

  it("uses the newest point per Tehran day for exactly one product, variant, normalized unit, currency and source", async () => {
    prismaMocks.findMany.mockResolvedValue([
      row("latest", "2026-12-16T09:00:00Z"),
      row("earlier-that-day", "2026-12-15T21:00:00Z", { amount: 105 }),
      row("other-currency", "2026-12-15T10:00:00Z", { currency: "RIAL" }),
      row("other-source", "2026-12-15T09:00:00Z", { source: "تأمین‌کننده دیگر" }),
      row("older", "2026-12-14T08:00:00Z", { amount: 102, unit: "تومان / کیلوگرم" }),
    ]);

    const result = await getReferencePriceHistory(["قوطی"], now);
    expect(prismaMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          published: true,
          effectiveAt: expect.objectContaining({ lte: now }),
          origin: { in: ["SELLER", "MARKET"] },
          currency: { in: ["TOMAN", "RIAL"] },
        }),
        take: 900,
      }),
    );
    expect(result).toMatchObject({
      label: "قوطی · ۴۰×۴۰ · کارخانه الف",
      unit: "کیلوگرم",
      currencyLabel: "تومان",
      source: "واحد فروش آهن آگرین",
      kind: "seller",
    });
    expect(result?.points.map((point) => point.id)).toEqual(["older", "latest"]);
  });

  it("omits a lone date, ambiguous legacy units, conflicting currency labels, invalid and market-only entries", async () => {
    prismaMocks.findMany.mockResolvedValue([
      row("legacy", "2026-12-16T07:00:00Z", { origin: null, currency: null }),
      row("market", "2026-12-16T06:00:00Z", { origin: "MARKET" }),
      row("conflicting", "2026-12-16T03:00:00Z", { unit: "ریال / کیلوگرم" }),
      row("invalid-amount", "2026-12-16T02:00:00Z", { amount: 0 }),
      row("already-expired-on-entry", "2026-12-16T01:00:00Z", { expiresAt: new Date("2026-12-16T00:55:00Z") }),
      row("future", "2026-12-17T00:00:00Z"),
      row("only", "2026-12-14T08:00:00Z"),
    ]);
    expect(await getReferencePriceHistory(["قوطی"], now)).toBeNull();
  });

  it("returns exact variant series and never substitutes another variant or base price", async () => {
    const v2 = { variantId: "v2", variant: { displayTitle: "۵۰×۵۰", manufacturer: null } };
    prismaMocks.findMany.mockResolvedValue([
      row("v1-latest", "2026-12-16T09:00:00Z"),
      row("v2-only", "2026-12-16T08:00:00Z", v2),
      row("v1-older", "2026-12-14T08:00:00Z"),
    ]);
    const result = await getProductPriceHistories("p1", ["v1", "v2"], now);
    expect(prismaMocks.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ productId: "p1", variantId: { in: ["v1", "v2"] } }),
    }));
    expect(result.map((series) => [series.variantId, series.series.points.map((point) => point.id)]))
      .toEqual([["v1", ["v1-older", "v1-latest"]]]);
  });

  it("merges automatic and admin-reviewed market prices into one continuous daily series", async () => {
    prismaMocks.findMany.mockResolvedValue([
      row("auto-day2", "2026-12-16T09:00:00Z", {
        amount: 120,
        origin: "MARKET",
        source: "میانگین وزن‌دار منابع مستقل بازار — به‌روزرسانی خودکار ربات",
      }),
      row("reviewed-day1", "2026-12-15T09:00:00Z", {
        amount: 115,
        source: "نرخ روز بازار، تأیید مدیر آهن آگرین",
      }),
      row("seller-day1", "2026-12-15T08:00:00Z", { amount: 130, source: "واحد فروش آهن آگرین" }),
    ]);
    const result = await getProductPriceHistories("p1", ["v1"], now);
    expect(result).toHaveLength(1);
    expect(result[0].series).toMatchObject({ kind: "market", source: "نرخ روز بازار آهن آگرین (اجماع منابع معتبر)" });
    expect(result[0].series.points.map((point) => [point.id, point.amount])).toEqual([
      ["reviewed-day1", 115],
      ["auto-day2", 120],
    ]);
  });

  it("does not make up a chart when no eligible archive exists or the DB is temporarily unavailable", async () => {
    prismaMocks.findMany.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error("db offline"));
    expect(await getReferencePriceHistory(["قوطی"], now)).toBeNull();
    expect(await getProductPriceHistories("p1", [], now)).toEqual([]);
  });
});
