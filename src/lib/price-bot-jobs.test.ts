import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
  run: vi.fn(),
  autoPublish: vi.fn(),
  audit: vi.fn(),
}));
vi.mock("next/server", () => ({ after: mocks.after }));
vi.mock("@/lib/price-bot", () => ({
  PRICE_BOT_RUN_BUDGET_MS: 104_000,
  runPriceBot: mocks.run,
}));
vi.mock("@/lib/price-bot-daily", () => ({
  isAutoPublishEligible: (result: { total: number; matched: number }) =>
    result.total > 0 && result.matched > 0,
  autoPublishReviewedMarket: mocks.autoPublish,
}));
vi.mock("@/lib/audit", () => ({ logAudit: mocks.audit }));

import { getPriceBotJobStatus, startPriceBotJob } from "./price-bot-jobs";

const actor = { userId: "u1", actorEmail: "operator@example.com", ip: null };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("daily price bot jobs", () => {
  it.each(["run", "refresh"] as const)(
    "%s collects sources and publishes eligible consensus prices",
    async (intent) => {
      mocks.run.mockResolvedValue({
        runId: "batch",
        total: 14,
        matched: 2,
        datedFocus: 1,
        sources: [
          { name: "Profile", count: 14, error: null },
          { name: "Sheet", count: 0, error: "timeout" },
        ],
      });
      mocks.autoPublish.mockResolvedValue({ attempted: true, published: 3, slugs: ["a"], reason: null });
      expect(startPriceBotJob({ ...actor, intent }).started).toBe(true);
      await mocks.after.mock.calls[0][0]();
      expect(mocks.run).toHaveBeenCalledWith(expect.objectContaining({ maxDurationMs: 104_000 }));
      expect(mocks.audit).toHaveBeenCalledWith(expect.objectContaining({
        action: "price_bot.run", meta: expect.objectContaining({ matched: 2, intent }),
      }));
      expect(mocks.autoPublish).toHaveBeenCalledWith(expect.objectContaining({
        actor: expect.objectContaining({ userId: "u1" }),
        result: expect.objectContaining({ datedFocus: 1 }),
      }));
      expect(getPriceBotJobStatus()).toMatchObject({
        status: "done", flashMessage: expect.stringContaining("روی سایت به‌روز شد"),
      });
    },
  );

  it("reports success without a price change when no consensus price is eligible", async () => {
    mocks.run.mockResolvedValue({ runId: "batch", total: 14, matched: 2, datedFocus: 1, sources: [] });
    mocks.autoPublish.mockResolvedValue({ attempted: false, published: 0, slugs: [], reason: "no_reviewed_prices" });
    expect(startPriceBotJob({ ...actor, intent: "run" }).started).toBe(true);
    await mocks.after.mock.calls[0][0]();
    expect(getPriceBotJobStatus()).toMatchObject({
      status: "done", flashMessage: expect.stringContaining("قیمت فروش تغییری نکرد"),
    });
  });

  it("still tries the reviewed preview when rows are dated within the allowed window", async () => {
    mocks.run.mockResolvedValue({ runId: "undated", total: 14, matched: 2, datedFocus: 0, sources: [] });
    mocks.autoPublish.mockResolvedValue({ attempted: true, published: 1, slugs: ["a"], reason: null });
    expect(startPriceBotJob({ ...actor, intent: "refresh" }).started).toBe(true);
    await mocks.after.mock.calls[0][0]();
    expect(mocks.autoPublish).toHaveBeenCalledWith(expect.objectContaining({ result: expect.objectContaining({ matched: 2 }) }));
    expect(getPriceBotJobStatus()).toMatchObject({
      status: "done", flashMessage: expect.stringContaining("روی سایت به‌روز شد"),
    });
  });

  it("reports zero matches, not a successful price update", async () => {
    mocks.run.mockResolvedValue({ runId: "unmatched", total: 8, matched: 0, sources: [] });
    expect(startPriceBotJob({ ...actor, intent: "refresh" }).started).toBe(true);
    await mocks.after.mock.calls[0][0]();
    expect(getPriceBotJobStatus()).toMatchObject({
      status: "error", flashMessage: expect.stringContaining("تطبیق نداشت"),
    });
    expect(mocks.autoPublish).not.toHaveBeenCalled();
  });
});
