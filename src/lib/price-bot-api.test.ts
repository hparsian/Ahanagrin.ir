import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.doUnmock("@/lib/auth/session");
  vi.doUnmock("@/lib/price-bot-jobs");
  vi.doUnmock("@/lib/price-bot");
  vi.doUnmock("@/lib/db");
  vi.doUnmock("@/lib/audit");
  vi.resetModules();
  vi.clearAllMocks();
});

describe("Admin price-bot REST API security & async runner", () => {
  it("blocks cross-origin POST with 403 and unauthenticated GET/POST with 401", async () => {
    vi.doMock("@/lib/auth/session", () => ({
      getCurrentUser: vi.fn().mockResolvedValue(null),
      resolveClientIpFromHeaders: vi.fn().mockReturnValue("203.0.113.1"),
    }));
    vi.doMock("@/lib/price-bot-jobs", () => ({
      getPriceBotJobStatus: vi.fn(),
      startPriceBotJob: vi.fn(),
      startPublishQuotesJob: vi.fn(),
    }));

    const route = await import("@/app/api/admin/price-bot/route");

    const unauthGet = await route.GET();
    expect(unauthGet.status).toBe(401);
    expect(unauthGet.headers.get("cache-control")).toBe("no-store");

    const crossOriginPost = await route.POST(
      new Request("https://ahanagrin.ir/api/admin/price-bot", {
        method: "POST",
        headers: { host: "ahanagrin.ir", origin: "https://evil.example" },
        body: JSON.stringify({ action: "run" }),
      }),
    );
    expect(crossOriginPost.status).toBe(403);

    const unauthPost = await route.POST(
      new Request("https://ahanagrin.ir/api/admin/price-bot", {
        method: "POST",
        headers: { host: "ahanagrin.ir", origin: "https://ahanagrin.ir" },
        body: JSON.stringify({ action: "run" }),
      }),
    );
    expect(unauthPost.status).toBe(401);
  });

  it("blocks users without prices.manage permission with 403", async () => {
    vi.doMock("@/lib/auth/session", () => ({
      getCurrentUser: vi.fn().mockResolvedValue({
        id: "u-viewer",
        name: "Viewer",
        email: "viewer@ahanagrin.ir",
        role: "AUTHOR",
        isActive: true,
      }),
      resolveClientIpFromHeaders: vi.fn().mockReturnValue("203.0.113.2"),
    }));

    const route = await import("@/app/api/admin/price-bot/route");
    const res = await route.POST(
      new Request("https://ahanagrin.ir/api/admin/price-bot", {
        method: "POST",
        headers: { host: "ahanagrin.ir", origin: "https://ahanagrin.ir" },
        body: JSON.stringify({ action: "run" }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it("returns 202 for async run start and 409 if already running", async () => {
    const startMock = vi
      .fn()
      .mockReturnValueOnce({
        started: true,
        alreadyRunning: false,
        job: { jobId: "run-1", intent: "run", status: "running", completedSources: 0, totalSources: 44 },
      })
      .mockReturnValueOnce({
        started: false,
        alreadyRunning: true,
        job: { jobId: "run-1", intent: "run", status: "running", completedSources: 8, totalSources: 44 },
      });

    vi.doMock("@/lib/auth/session", () => ({
      getCurrentUser: vi.fn().mockResolvedValue({
        id: "u-admin",
        name: "Admin",
        email: "admin@ahanagrin.ir",
        role: "SUPER_ADMIN",
        isActive: true,
      }),
      resolveClientIpFromHeaders: vi.fn().mockReturnValue("203.0.113.3"),
    }));
    vi.doMock("@/lib/price-bot-jobs", () => ({
      getPriceBotJobStatus: vi.fn().mockReturnValue({ jobId: "run-1", status: "running" }),
      startPriceBotJob: startMock,
      startPublishQuotesJob: vi.fn(),
    }));

    const route = await import("@/app/api/admin/price-bot/route");

    const first = await route.POST(
      new Request("https://ahanagrin.ir/api/admin/price-bot", {
        method: "POST",
        headers: { host: "ahanagrin.ir", origin: "https://ahanagrin.ir" },
        body: JSON.stringify({ action: "run" }),
      }),
    );
    expect(first.status).toBe(202);
    expect(await first.json()).toMatchObject({ ok: true, async: true, job: { jobId: "run-1" } });

    const second = await route.POST(
      new Request("https://ahanagrin.ir/api/admin/price-bot", {
        method: "POST",
        headers: { host: "ahanagrin.ir", origin: "https://ahanagrin.ir" },
        body: JSON.stringify({ action: "run" }),
      }),
    );
    expect(second.status).toBe(409);
    expect(await second.json()).toMatchObject({ ok: false, alreadyRunning: true });
  });

  it("starts publish_all as a background job and returns 202", async () => {
    const publishMock = vi.fn().mockReturnValue({
      started: true,
      alreadyRunning: false,
      job: { jobId: "publish-1", intent: "publish", status: "running", completedSources: 0, totalSources: 0 },
    });

    vi.doMock("@/lib/auth/session", () => ({
      getCurrentUser: vi.fn().mockResolvedValue({
        id: "u-admin",
        name: "Admin",
        email: "admin@ahanagrin.ir",
        role: "SUPER_ADMIN",
        isActive: true,
      }),
      resolveClientIpFromHeaders: vi.fn().mockReturnValue("203.0.113.5"),
    }));
    vi.doMock("@/lib/price-bot-jobs", () => ({
      getPriceBotJobStatus: vi.fn(),
      startPriceBotJob: vi.fn(),
      startPublishQuotesJob: publishMock,
    }));

    const route = await import("@/app/api/admin/price-bot/route");
    const res = await route.POST(
      new Request("https://ahanagrin.ir/api/admin/price-bot", {
        method: "POST",
        headers: { host: "ahanagrin.ir", origin: "https://ahanagrin.ir" },
        body: JSON.stringify({ action: "publish_all" }),
      }),
    );

    expect(res.status).toBe(202);
    expect(await res.json()).toMatchObject({ ok: true, async: true, job: { jobId: "publish-1" } });
    expect(publishMock).toHaveBeenCalledTimes(1);
  });

  it("requires overrideReason >= 3 chars when overriding amount in publish_one", async () => {
    vi.doMock("@/lib/auth/session", () => ({
      getCurrentUser: vi.fn().mockResolvedValue({
        id: "u-admin",
        name: "Admin",
        email: "admin@ahanagrin.ir",
        role: "SUPER_ADMIN",
        isActive: true,
      }),
      resolveClientIpFromHeaders: vi.fn().mockReturnValue("203.0.113.4"),
    }));

    const route = await import("@/app/api/admin/price-bot/route");
    const res = await route.POST(
      new Request("https://ahanagrin.ir/api/admin/price-bot", {
        method: "POST",
        headers: { host: "ahanagrin.ir", origin: "https://ahanagrin.ir" },
        body: JSON.stringify({ action: "publish_one", productId: "p1", amount: "150000", overrideReason: "ab" }),
      }),
    );
    expect(res.status).toBe(400);
  });
});
