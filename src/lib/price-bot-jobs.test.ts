import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  after: vi.fn(),
  run: vi.fn(),
  publish: vi.fn(),
  audit: vi.fn(),
}));
vi.mock("next/server", () => ({ after: mocks.after }));
vi.mock("@/lib/price-bot", () => ({
  PRICE_BOT_RUN_BUDGET_MS: 104_000,
  runPriceBot: mocks.run,
  publishPendingQuotes: mocks.publish,
}));
vi.mock("@/lib/audit", () => ({ logAudit: mocks.audit }));

import { getPriceBotJobStatus, startPriceBotJob } from "./price-bot-jobs";

const actor = { userId: "u1", actorEmail: "operator@example.com", ip: null };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("market-only price bot jobs", () => {
  it.each(["run", "refresh"] as const)("%s stages observations without touching published rates", async (intent) => {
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
    expect(startPriceBotJob({ ...actor, intent }).started).toBe(true);
    await mocks.after.mock.calls[0][0]();
    expect(mocks.run).toHaveBeenCalledWith(expect.objectContaining({ maxDurationMs: 104_000 }));
    expect(mocks.publish).not.toHaveBeenCalled();
    expect(mocks.audit).toHaveBeenCalledWith(expect.objectContaining({
      action: "price_bot.run", meta: expect.objectContaining({ matched: 2, intent }),
    }));
    expect(getPriceBotJobStatus()).toMatchObject({
      status: "done", flashMessage: expect.stringContaining("قیمت فروش تغییری نکرد"),
    });
  });

  it("does not report success for matched prices without a current source declaration", async () => {
    mocks.run.mockResolvedValue({ runId: "undated", total: 14, matched: 2, datedFocus: 0, sources: [] });
    expect(startPriceBotJob({ ...actor, intent: "refresh" }).started).toBe(true);
    await mocks.after.mock.calls[0][0]();
    expect(getPriceBotJobStatus()).toMatchObject({
      status: "error", flashMessage: expect.stringContaining("تاریخ اعلام امروز ندارد"),
    });
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it("reports zero matches, not a successful price update", async () => {
    mocks.run.mockResolvedValue({ runId: "unmatched", total: 8, matched: 0, sources: [] });
    expect(startPriceBotJob({ ...actor, intent: "refresh" }).started).toBe(true);
    await mocks.after.mock.calls[0][0]();
    expect(getPriceBotJobStatus()).toMatchObject({
      status: "error", flashMessage: expect.stringContaining("تطبیق نداشت"),
    });
    expect(mocks.publish).not.toHaveBeenCalled();
  });
});
