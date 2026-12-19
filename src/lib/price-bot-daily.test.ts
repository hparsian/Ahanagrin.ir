import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("next/cache");
  vi.doUnmock("@/lib/reviewed-market-publication");
  vi.doUnmock("@/lib/error-log");
  vi.resetModules();
  vi.clearAllMocks();
});

function mockDeps(overrides: {
  preview?: unknown;
  publish?: unknown;
} = {}) {
  vi.doMock("next/cache", () => ({ revalidatePath: vi.fn() }));
  vi.doMock("@/lib/error-log", () => ({
    errorToReport: (error: unknown) => ({ message: String(error), stack: "" }),
    reportError: vi.fn(),
  }));
  vi.doMock("@/lib/reviewed-market-publication", () => ({
    reviewedMarketPreview: vi.fn().mockResolvedValue(
      overrides.preview === undefined ? { token: "a".repeat(64), rows: [] } : overrides.preview,
    ),
    publishReviewedMarketPrices: vi.fn().mockResolvedValue(
      overrides.publish === undefined ? { count: 2, slugs: ["p1", "p2"] } : overrides.publish,
    ),
  }));
}

describe("daily price bot automatic publication", () => {
  it("requires collected rows and catalog matches; per-price rules are checked in the reviewed preview", async () => {
    const mod = await import("./price-bot-daily");
    expect(mod.isAutoPublishEligible({ total: 0, matched: 3, datedFocus: 2 })).toBe(false);
    expect(mod.isAutoPublishEligible({ total: 5, matched: 0, datedFocus: 2 })).toBe(false);
    expect(mod.isAutoPublishEligible({ total: 5, matched: 3, datedFocus: 0 })).toBe(true);
    expect(mod.isAutoPublishEligible({ total: 5, matched: 3 })).toBe(true);
    expect(mod.isAutoPublishEligible({ total: 5, matched: 3, datedFocus: 1 })).toBe(true);
  });

  it("publishes the reviewed preview automatically with the system actor", async () => {
    mockDeps();
    const mod = await import("./price-bot-daily");
    const result = await mod.autoPublishReviewedMarket({
      result: { total: 5, matched: 2, datedFocus: 1 },
    });
    expect(result).toEqual({ attempted: true, published: 2, slugs: ["p1", "p2"], reason: null });
    const { publishReviewedMarketPrices } = await import("@/lib/reviewed-market-publication");
    expect(publishReviewedMarketPrices).toHaveBeenCalledWith(
      "a".repeat(64),
      mod.PRICE_BOT_SYSTEM_ACTOR,
      { automatic: true },
    );
  });

  it("skips ineligible runs and runs without reviewed prices", async () => {
    mockDeps();
    const mod = await import("./price-bot-daily");
    expect(
      await mod.autoPublishReviewedMarket({ result: { total: 5, matched: 0, datedFocus: 0 } }),
    ).toEqual({ attempted: false, published: 0, slugs: [], reason: "not_eligible_run" });
    const { reviewedMarketPreview } = await import("@/lib/reviewed-market-publication");
    expect(reviewedMarketPreview).not.toHaveBeenCalled();

    vi.resetModules();
    mockDeps({ preview: null });
    const mod2 = await import("./price-bot-daily");
    expect(
      await mod2.autoPublishReviewedMarket({ result: { total: 5, matched: 2, datedFocus: 1 } }),
    ).toEqual({ attempted: false, published: 0, slugs: [], reason: "no_reviewed_prices" });
  });

  it("returns publish_error instead of throwing when publication fails", async () => {
    vi.doMock("next/cache", () => ({ revalidatePath: vi.fn() }));
    vi.doMock("@/lib/error-log", () => ({
      errorToReport: (error: unknown) => ({ message: String(error), stack: "" }),
      reportError: vi.fn(),
    }));
    vi.doMock("@/lib/reviewed-market-publication", () => ({
      reviewedMarketPreview: vi.fn().mockResolvedValue({ token: "a".repeat(64), rows: [] }),
      publishReviewedMarketPrices: vi.fn().mockRejectedValue(new Error("db down")),
    }));
    const mod = await import("./price-bot-daily");
    const result = await mod.autoPublishReviewedMarket({
      result: { total: 5, matched: 2, datedFocus: 1 },
    });
    expect(result).toEqual({ attempted: true, published: 0, slugs: [], reason: "publish_error" });
  });
});
