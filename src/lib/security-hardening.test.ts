import { afterEach, describe, expect, it, vi } from "vitest";
import path from "node:path";
import { resolvePathInsideRoot, verifySameOriginHeaders } from "@/lib/security";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock("@/lib/db");
  vi.doUnmock("@/lib/security");
  vi.doUnmock("@/lib/auth/session");
  vi.doUnmock("@/lib/rate-limit");
  vi.doUnmock("@/lib/error-log");
  vi.doUnmock("@/lib/price-bot");
  vi.doUnmock("next/headers");
  vi.doUnmock("next/navigation");
  vi.resetModules();
  vi.clearAllMocks();
});

describe("Production database fail-closed guarantees", () => {
  it("disables mock-prisma fallback in production and refuses createMockPrisma()", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DISABLE_MOCK_DB", "false");
    const dbMod = await import("@/lib/db");
    const mockMod = await import("@/lib/mock-prisma");

    expect(dbMod.isMockModeAllowed()).toBe(false);
    expect(() => mockMod.createMockPrisma()).toThrow("MOCK_PRISMA_FORBIDDEN_IN_PRODUCTION");
  });

  it("pingDatabase fails in production when DATABASE_URL is missing", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "");
    const dbMod = await import("@/lib/db");

    await expect(dbMod.pingDatabase()).rejects.toThrow("DATABASE_URL_MISSING");
  });

  it("GET /api/health returns 503 unhealthy without leaking dbMode when DB ping fails", async () => {
    vi.doMock("@/lib/db", () => ({
      pingDatabase: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
    }));
    const healthRoute = await import("@/app/api/health/route");
    const res = await healthRoute.GET();
    const body = (await res.json()) as Record<string, unknown>;

    expect(res.status).toBe(503);
    expect(body.ok).toBe(false);
    expect(body.status).toBe("unhealthy");
    expect("dbMode" in body).toBe(false);
  });

  it("GET /api/health returns 200 healthy when DB ping succeeds", async () => {
    vi.doMock("@/lib/db", () => ({
      pingDatabase: vi.fn().mockResolvedValue(undefined),
    }));
    const healthRoute = await import("@/app/api/health/route");
    const res = await healthRoute.GET();
    const body = (await res.json()) as Record<string, unknown>;

    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.status).toBe("healthy");
  });
});

describe("Rate limiting fail-closed enforcement", () => {
  it("consumeRateLimit blocks requests by default when database backend fails", async () => {
    vi.doMock("@/lib/db", () => ({
      prisma: {
        rateLimit: {
          upsert: vi.fn().mockRejectedValue(new Error("DB_DOWN")),
          deleteMany: vi.fn(),
        },
      },
    }));
    const { consumeRateLimit } = await import("@/lib/rate-limit");
    const result = await consumeRateLimit("login:test", 10, 60);

    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.backendUnavailable).toBe(true);
    expect(result.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it("POST /api/errors returns 503 with retry-after when rate limit backend is unavailable", async () => {
    vi.doMock("@/lib/security", () => ({
      assertSameOrigin: vi.fn().mockResolvedValue(undefined),
      hashIp: vi.fn().mockReturnValue("hashed-ip"),
    }));
    vi.doMock("@/lib/auth/session", () => ({
      getClientContext: vi.fn().mockResolvedValue({ ip: "198.51.100.1", userAgent: "Mozilla/5.0" }),
    }));
    vi.doMock("@/lib/rate-limit", () => ({
      consumeRateLimit: vi.fn().mockResolvedValue({
        allowed: false,
        remaining: 0,
        retryAfterSeconds: 30,
        backendUnavailable: true,
      }),
    }));
    vi.doMock("@/lib/error-log", () => ({
      reportError: vi.fn(),
    }));

    const errorsRoute = await import("@/app/api/errors/route");
    const req = new Request("https://ahanagrin.ir/api/errors", {
      method: "POST",
      body: JSON.stringify({ message: "test" }),
    });
    const res = await errorsRoute.POST(req);

    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("30");
  });
});

describe("Client IP resolution against header spoofing", () => {
  it("prefers x-real-ip over spoofed leftmost x-forwarded-for", async () => {
    vi.doMock("next/headers", () => ({
      cookies: vi.fn(),
      headers: vi.fn(),
    }));
    vi.doMock("next/navigation", () => ({
      redirect: vi.fn(),
    }));
    vi.doMock("@/lib/db", () => ({ prisma: {} }));

    const { resolveClientIpFromHeaders } = await import("@/lib/auth/session");
    const h = new Headers({
      "x-real-ip": "203.0.113.45",
      "x-forwarded-for": "127.0.0.1, 10.0.0.1, 203.0.113.45",
    });
    expect(resolveClientIpFromHeaders(h)).toBe("203.0.113.45");
  });

  it("uses rightmost valid x-forwarded-for IP when x-real-ip is absent", async () => {
    vi.doMock("next/headers", () => ({
      cookies: vi.fn(),
      headers: vi.fn(),
    }));
    vi.doMock("next/navigation", () => ({
      redirect: vi.fn(),
    }));
    vi.doMock("@/lib/db", () => ({ prisma: {} }));

    const { resolveClientIpFromHeaders } = await import("@/lib/auth/session");
    const h = new Headers({
      "x-forwarded-for": "1.1.1.1, not-an-ip, 198.51.100.22:8443",
    });
    expect(resolveClientIpFromHeaders(h)).toBe("198.51.100.22");
    expect(resolveClientIpFromHeaders(new Headers())).toBe("unknown");
  });
});

describe("Same-origin header & path traversal confinement guards", () => {
  it("blocks mismatched Origin and missing Origin with sec-fetch-site: none", () => {
    expect(() =>
      verifySameOriginHeaders(
        new Headers({
          host: "ahanagrin.ir",
          origin: "https://evil.example",
        }),
      ),
    ).toThrow("ORIGIN_MISMATCH");

    expect(() =>
      verifySameOriginHeaders(
        new Headers({
          host: "ahanagrin.ir",
          "sec-fetch-site": "none",
        }),
      ),
    ).toThrow("ORIGIN_MISMATCH");

    expect(() =>
      verifySameOriginHeaders(
        new Headers({
          host: "ahanagrin.ir",
          origin: "https://ahanagrin.ir",
        }),
      ),
    ).not.toThrow();

    expect(() =>
      verifySameOriginHeaders(
        new Headers({
          host: "ahanagrin.ir",
          "sec-fetch-site": "same-origin",
        }),
      ),
    ).not.toThrow();
  });

  it("blocks traversal paths and confines legitimate names inside root", () => {
    const root = "/var/lib/ahanagrin/uploads";
    expect(() => resolvePathInsideRoot(root, "../../etc/passwd")).toThrow("PATH_TRAVERSAL_BLOCKED");
    expect(() => resolvePathInsideRoot(root, "../.env")).toThrow("PATH_TRAVERSAL_BLOCKED");
    expect(() => resolvePathInsideRoot(root, "file\0.pdf")).toThrow("PATH_TRAVERSAL_BLOCKED");
    expect(resolvePathInsideRoot(root, "/media/sample-123.jpg")).toBe(path.resolve(root, "sample-123.jpg"));
  });
});

describe("Cron endpoint security & lock handling (PB-12)", () => {
  it("rejects GET with 405, ?token= query param with 400, bad secret with 401, concurrent run with 409, and accepts valid POST", async () => {
    vi.stubEnv("PRICE_BOT_SECRET", "super-secret-cron-token-123");
    const runMock = vi
      .fn()
      .mockResolvedValueOnce({ runId: "r1", total: 10, matched: 4, sources: [] })
      .mockRejectedValueOnce(new Error("PRICE_BOT_ALREADY_RUNNING"));

    vi.doMock("@/lib/price-bot", () => ({
      PRICE_BOT_RUN_BUDGET_MS: 90_000,
      runPriceBot: runMock,
    }));

    const cronRoute = await import("@/app/api/cron/price-bot/route");

    const getRes = await cronRoute.GET();
    expect(getRes.status).toBe(405);

    const queryRes = await cronRoute.POST(
      new Request("https://ahanagrin.ir/api/cron/price-bot?token=super-secret-cron-token-123", {
        method: "POST",
      }),
    );
    expect(queryRes.status).toBe(400);

    const unauthRes = await cronRoute.POST(
      new Request("https://ahanagrin.ir/api/cron/price-bot", {
        method: "POST",
        headers: { "x-price-bot-secret": "wrong" },
      }),
    );
    expect(unauthRes.status).toBe(401);

    const okRes = await cronRoute.POST(
      new Request("https://ahanagrin.ir/api/cron/price-bot", {
        method: "POST",
        headers: { "x-price-bot-secret": "super-secret-cron-token-123" },
      }),
    );
    expect(okRes.status).toBe(200);
    expect(await okRes.json()).toMatchObject({ ok: true, runId: "r1" });

    const lockRes = await cronRoute.POST(
      new Request("https://ahanagrin.ir/api/cron/price-bot", {
        method: "POST",
        headers: { authorization: "Bearer super-secret-cron-token-123" },
      }),
    );
    expect(lockRes.status).toBe(409);
  });
  it.each([
    { total: 0, matched: 0, error: "no_price_rows" },
    { total: 12, matched: 0, error: "no_matched_price_rows" },
  ])("returns a retryable failure with diagnostics when $error", async ({ total, matched, error }) => {
    vi.stubEnv("PRICE_BOT_SECRET", "test-cron-secret");
    const sources = [{ name: "source", url: "https://example.com/prices", count: total, error: null }];
    vi.doMock("@/lib/price-bot", () => ({
      PRICE_BOT_RUN_BUDGET_MS: 90_000,
      runPriceBot: vi.fn().mockResolvedValue({ runId: "test-run", total, matched, sources }),
    }));
    const { POST } = await import("@/app/api/cron/price-bot/route");
    const result = await POST(new Request("https://ahanagrin.ir/api/cron/price-bot", {
      method: "POST",
      headers: { authorization: "Bearer test-cron-secret" },
    }));
    expect(result.status).toBe(503);
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect(await result.json()).toMatchObject({ ok: false, error, total, matched, sources });
  });

});

describe("Price bot publish guards & atomic queue preservation (PB-11)", () => {
  it("never toggles SiteSetting.pricesEnabled, requires 3 sources for auto-publish, records overrideReason, and targets ProductVariant", async () => {
    const txPriceEntryCreate = vi.fn().mockResolvedValue({});
    const txVariantUpdate = vi.fn().mockResolvedValue({});
    const txProductUpdate = vi.fn().mockResolvedValue({});
    const txQuoteUpdateMany = vi.fn().mockResolvedValue({});
    const siteSettingUpdate = vi.fn();

    const now = new Date();
    const pendingQuotes = [
      {
        id: "q1",
        productId: "p1",
        variantId: "v1",
        rawLabel: "ورق سیاه ۲ میل انبار تهران",
        amount: 150000,
        basis: "KILO",
        matchScore: 8,
        fetchedAt: now,
        source: { name: "آهن آنلاین", url: "https://ahanonline.com/sheet" },
      },
      {
        id: "q2",
        productId: "p1",
        variantId: "v1",
        rawLabel: "ورق سیاه ۲ میل انبار تهران",
        amount: 154000,
        basis: "KILO",
        matchScore: 8,
        fetchedAt: now,
        source: { name: "پیوان", url: "https://pivan.co/sheet" },
      },
      // Product p2 only has 2 sources -> must be blocked as insufficientSources
      {
        id: "q3",
        productId: "p2",
        variantId: null,
        rawLabel: "قوطی ۴۰×۴۰ ضخامت ۲",
        amount: 180000,
        basis: "KILO",
        matchScore: 8,
        fetchedAt: now,
        source: { name: "آهن آنلاین", url: "https://ahanonline.com/profile" },
      },
      {
        id: "q4",
        productId: "p2",
        variantId: null,
        rawLabel: "قوطی ۴۰×۴۰ ضخامت ۲",
        amount: 182000,
        basis: "KILO",
        matchScore: 8,
        fetchedAt: now,
        source: { name: "پیوان", url: "https://pivan.co/profile" },
      },
    ];

    const prismaMock = {
      siteSetting: {
        findUnique: vi.fn().mockResolvedValue({ priceStaleHours: 24 }),
        update: siteSettingUpdate,
      },
      priceQuote: {
        findFirst: vi.fn().mockResolvedValue({ batchId: "latest" }),
        findMany: vi.fn().mockResolvedValue(pendingQuotes),
        count: vi.fn().mockResolvedValue(2),
      },
      product: {
        findMany: vi.fn().mockResolvedValue([
          { id: "p1", slug: "black-sheet", name: "ورق سیاه", unitOfSale: "کیلوگرم" },
          { id: "p2", slug: "profile-40", name: "پروفیل ۴۰×۴۰", unitOfSale: "کیلوگرم" },
        ]),
      },
      productVariant: {
        findMany: vi.fn().mockResolvedValue([
          { id: "v1", displayTitle: "ورق سیاه ۲ میل", unitOfSale: "کیلوگرم" },
        ]),
      },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          priceEntry: { create: txPriceEntryCreate },
          productVariant: { update: txVariantUpdate },
          product: { update: txProductUpdate },
          priceQuote: { updateMany: txQuoteUpdateMany },
        }),
      ),
    };

    vi.doMock("@/lib/db", () => ({ prisma: prismaMock }));
    const { publishPendingQuotes } = await import("@/lib/price-bot");

    // 1) Auto-publish without override: both p1 (2 sources) and p2 (2 sources) blocked!
    const autoRes = await publishPendingQuotes("user-1");
    expect(prismaMock.priceQuote.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ batchId: "latest" }) }),
    );
    expect(autoRes.applied).toBe(0);
    expect(autoRes.blocked.insufficientSources).toBe(2);
    expect(siteSettingUpdate).not.toHaveBeenCalled();

    // 2) Explicit manual override on variant v1 with overrideReason
    const overrideRes = await publishPendingQuotes("user-1", {
      productId: "p1",
      variantId: "v1",
      overrideAmount: 151500,
      overrideReason: "استعلام تلفنی انبار شادآباد",
    });
    expect(overrideRes.applied).toBe(1);
    expect(txVariantUpdate).toHaveBeenCalledTimes(1);
    expect(txProductUpdate).not.toHaveBeenCalled();
    expect(txPriceEntryCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          productId: "p1",
          variantId: "v1",
          amount: 151500,
          note: expect.stringContaining("استعلام تلفنی انبار شادآباد"),
        }),
      }),
    );
    expect(siteSettingUpdate).not.toHaveBeenCalled();
  });

  it("runPriceBot preserves prior PENDING quotes when all fetched sources fail", async () => {
    const deleteMany = vi.fn();
    const prismaMock = {
      priceSource: {
        createMany: vi.fn().mockResolvedValue({ count: 0 }),
        findMany: vi.fn().mockResolvedValue([
          { id: "s1", name: "منبع غیرمجاز", url: "http://127.0.0.1/prices", isActive: true, createdAt: new Date() },
        ]),
        update: vi.fn().mockResolvedValue({}),
      },
      product: { findMany: vi.fn().mockResolvedValue([]) },
      productVariant: { findMany: vi.fn().mockResolvedValue([]) },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({ priceQuote: { deleteMany, createMany: vi.fn() } }),
      ),
    };

    vi.doMock("@/lib/db", () => ({ prisma: prismaMock }));
    const { runPriceBot } = await import("@/lib/price-bot");
    const runRes = await runPriceBot();

    expect(runRes.total).toBe(0);
    expect(runRes.sources[0]?.error).toContain("SSRF_BLOCKED_INVALID_URL");
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
    expect(deleteMany).not.toHaveBeenCalled();
  });
});
