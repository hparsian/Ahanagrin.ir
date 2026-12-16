import { afterEach, describe, expect, it, vi } from "vitest";
import { runPriceBot } from "./price-bot";

const mocks = vi.hoisted(() => ({
  findSources: vi.fn(),
  findProducts: vi.fn(),
  findVariants: vi.fn(),
  updateSource: vi.fn(),
  updateMany: vi.fn(),
  createQuotes: vi.fn(),
  createPrices: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("node:dns/promises", () => ({ lookup: async () => [{ address: "185.143.233.1" }] }));
vi.mock("@/lib/db", () => ({ prisma: {
  priceSource: { createMany: vi.fn(), findMany: mocks.findSources, update: mocks.updateSource },
  product: { findMany: mocks.findProducts },
  productVariant: { findMany: mocks.findVariants },
  priceEntry: { create: mocks.createPrices },
  $transaction: mocks.transaction,
} }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe("price bot queue refresh", () => {
  it("only supersedes exact automatic quotes; retains absent sources, unseen rows and manual matches", async () => {
    const seen = { sourceId: "s1", productId: "p1", variantId: null, basis: "KILO" };
    const pending = [
      { ...seen, id: "superseded", rawLabel: "ورق سیاه 2 میل | 96000 | تومان / کیلوگرم", matchScore: 8, batchId: "old", status: "PENDING" },
      { ...seen, id: "manual", rawLabel: "ورق سیاه 2 میل", matchScore: 99, batchId: "old", status: "PENDING" },
      { ...seen, id: "missing-source", rawLabel: "ورق سیاه 2 میل", sourceId: "s2", matchScore: 8, batchId: "old", status: "PENDING" },
      { ...seen, id: "unseen-row", productId: "p2", rawLabel: "ورق سیاه 3 میل", matchScore: 8, batchId: "old", status: "PENDING" },
    ];
    mocks.findSources.mockResolvedValue([
      { id: "s1", name: "منبع اول", url: "https://example.com/a" },
      { id: "s2", name: "منبع دوم", url: "https://example.org/b" },
    ]);
    mocks.findProducts.mockResolvedValue([
      { id: "p1", slug: "sheet-2mm", name: "ورق سیاه 2 میل", category: { name: "ورق سیاه" },
        thicknessMm: 2, unitOfSale: "کیلوگرم" },
    ]);
    mocks.findVariants.mockResolvedValue([]);
    mocks.updateSource.mockResolvedValue({});
    mocks.transaction.mockImplementation((cb) => cb({
      priceQuote: { updateMany: mocks.updateMany, createMany: mocks.createQuotes },
      priceEntry: { create: mocks.createPrices },
    }));
    mocks.updateMany.mockImplementation(({ where, data }) => {
      for (const quote of pending) {
        if (quote.status === where.status && quote.batchId !== where.batchId.not &&
          quote.matchScore < where.matchScore.lt &&
          where.OR.some((identity: typeof seen) =>
            Object.entries(identity).every(([key, value]) => quote[key as keyof typeof quote] === value)
          )) quote.status = data.status;
      }
    });
    vi.stubGlobal("fetch", vi.fn(async (url: string) => new Response(
      url.includes("example.com")
        ? "<table><tr><th>کالا</th><th>قیمت</th><th>واحد</th></tr><tr><td>ورق سیاه 2 میل</td><td>98000</td><td>تومان / کیلوگرم</td></tr></table>"
        : "<p>در حال حاضر قیمتی در این صفحه درج نشده است.</p>",
      { headers: { "content-type": "text/html" } },
    )));

    const result = await runPriceBot();
    expect(result).toMatchObject({ total: 1, matched: 1, matchedFocus: 1, datedFocus: 0 });
    expect(result.sources).toEqual(expect.arrayContaining([expect.objectContaining({ count: 0, error: expect.any(String) })]));
    expect(pending.map(({ id, status }) => [id, status])).toEqual([
      ["superseded", "IGNORED"], ["manual", "PENDING"], ["missing-source", "PENDING"], ["unseen-row", "PENDING"],
    ]);
    expect(mocks.createQuotes).toHaveBeenCalledWith(expect.objectContaining({ data: [
      expect.objectContaining({ ...seen, amount: 98000, declaredAt: null, declaredDateOnly: false, batchId: result.runId }),
    ] }));
    expect(mocks.createPrices).not.toHaveBeenCalled();
  });
});
