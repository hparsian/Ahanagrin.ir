import { beforeEach, describe, expect, it, vi } from "vitest";
import { getReferencePriceHistory } from "./price-history";

const prismaMocks = vi.hoisted(() => ({ findFirst: vi.fn(), findMany: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: { priceEntry: prismaMocks } }));

const now = new Date("2026-12-16T10:00:00Z");
describe("reference price history query", () => {
  beforeEach(() => vi.resetAllMocks());

  it("keeps the newest point per Tehran day for exactly one product, variant, unit and recorded source", async () => {
    prismaMocks.findFirst.mockResolvedValue({
      productId: "p1",
      variantId: "v1",
      unit: "کیلوگرم",
      source: "نرخ بازار",
      product: { name: "قوطی" },
      variant: { displayTitle: "۴۰×۴۰", manufacturer: "کارخانه الف" },
    });
    prismaMocks.findMany.mockResolvedValue([
      { id: "latest", amount: 112, effectiveAt: new Date("2026-12-16T09:00:00Z") },
      { id: "earlier", amount: 105, effectiveAt: new Date("2026-12-15T21:00:00Z") },
      { id: "older", amount: 102, effectiveAt: new Date("2026-12-14T08:00:00Z") },
    ]);

    const result = await getReferencePriceHistory(["قوطی"], now);
    expect(prismaMocks.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ published: true, effectiveAt: expect.objectContaining({ lte: now }) }) }),
    );
    expect(prismaMocks.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ productId: "p1", variantId: "v1", unit: "کیلوگرم", source: "نرخ بازار", published: true }),
      orderBy: [{ effectiveAt: "desc" }, { id: "desc" }],
    }));
    expect(result?.label).toBe("قوطی · ۴۰×۴۰ · کارخانه الف");
    expect(result?.points.map((point) => point.id)).toEqual(["older", "latest"]);
  });

  it("returns no invented series when there is no reference", async () => {
    prismaMocks.findFirst.mockResolvedValue(null);
    expect(await getReferencePriceHistory(["قوطی"], now)).toBeNull();
    expect(prismaMocks.findMany).not.toHaveBeenCalled();
  });
});
