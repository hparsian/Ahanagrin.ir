import crypto from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loginAction } from "@/app/actions/auth";
import { consumeRateLimit } from "@/lib/rate-limit";
import { getClientContext, createSession, destroySession, getCurrentUser, SESSION_COOKIE } from "@/lib/auth/session";
import { cookies } from "next/headers";

const mocks = vi.hoisted(() => ({
  rateLimitUpsert: vi.fn(),
  rateLimitDeleteMany: vi.fn(),
  userFindUnique: vi.fn(),
  sessionCreate: vi.fn(),
  sessionDeleteMany: vi.fn(),
  sessionFindUnique: vi.fn(),
  sessionDelete: vi.fn(),
  cookieGet: vi.fn(),
  cookieSet: vi.fn(),
  sameOrigin: vi.fn(),
  clientContext: vi.fn(),
  audit: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    rateLimit: { upsert: mocks.rateLimitUpsert, deleteMany: mocks.rateLimitDeleteMany },
    user: { findUnique: mocks.userFindUnique },
    session: {
      create: mocks.sessionCreate,
      deleteMany: mocks.sessionDeleteMany,
      findUnique: mocks.sessionFindUnique,
      delete: mocks.sessionDelete,
    },
  },
}));
vi.mock("next/headers", () => ({
  headers: mocks.clientContext,
  cookies: vi.fn(),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/security", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/security")>();
  return { ...actual, assertSameOrigin: mocks.sameOrigin };
});
vi.mock("@/lib/audit", () => ({ logAudit: mocks.audit }));

describe("login rate limiting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.sameOrigin.mockResolvedValue(undefined);
    mocks.rateLimitDeleteMany.mockResolvedValue({ count: 0 });
    mocks.clientContext.mockResolvedValue(
      new Headers({ "x-real-ip": "203.0.113.8", "user-agent": "test" }),
    );
    mocks.rateLimitUpsert.mockRejectedValue(new Error("database down"));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects login before user lookup when rate limiting fails", async () => {
    const rateLimitError = Object.assign(new Error("sensitive database detail"), {
      name: "RateLimitStorageError",
    });
    mocks.rateLimitUpsert.mockRejectedValue(rateLimitError);
    const formData = new FormData();
    formData.set("email", "admin@example.test");
    formData.set("password", "CorrectHorseBattery9");

    const result = await loginAction({} as never, formData);

    expect(result.error).toContain("موقتاً در دسترس نیست");
    expect(mocks.userFindUnique).not.toHaveBeenCalled();
    expect(mocks.sessionCreate).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith(
      "[auth] login rate limit unavailable",
      "RateLimitStorageError",
    );
  });

  it("propagates rate-limit database errors to callers", async () => {
    await expect(consumeRateLimit("login:test-key", 10, 900)).rejects.toThrow("database down");
  });

  it("handles concurrent increments against an atomic upsert store", async () => {
    let count = 0;
    mocks.rateLimitUpsert.mockImplementation(async () => ({ count: ++count }));

    const results = await Promise.all(
      Array.from({ length: 20 }, () => consumeRateLimit("login:parallel-test", 5, 900)),
    );

    expect(count).toBe(20);
    expect(results.filter((result) => result.allowed)).toHaveLength(5);
    expect(results.filter((result) => !result.allowed)).toHaveLength(15);
  });
});

describe("trusted client IP", () => {
  it("uses the proxy-overwritten X-Real-IP and ignores client-supplied forwarding chains", async () => {
    mocks.clientContext.mockResolvedValue(
      new Headers({
        "x-real-ip": "203.0.113.10",
        "x-forwarded-for": "198.51.100.77, 203.0.113.10",
        "user-agent": "test-agent",
      }),
    );

    await expect(getClientContext()).resolves.toEqual({
      ip: "203.0.113.10",
      userAgent: "test-agent",
    });
  });

  it("does not accept an invalid X-Real-IP value or fall back to X-Forwarded-For", async () => {
    mocks.clientContext.mockResolvedValue(
      new Headers({
        "x-real-ip": "spoofed",
        "x-forwarded-for": "198.51.100.77",
      }),
    );

    await expect(getClientContext()).resolves.toMatchObject({ ip: "unknown" });
  });
});

describe("session persistence and cookie settings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "production");
    mocks.clientContext.mockResolvedValue(
      new Headers({ "x-real-ip": "203.0.113.9", "user-agent": "session-test" }),
    );
    vi.mocked(cookies).mockResolvedValue({
      get: mocks.cookieGet,
      set: mocks.cookieSet,
    } as never);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("stores only a token hash and sets a secure, HTTP-only, same-site cookie", async () => {
    mocks.sessionCreate.mockResolvedValue({});
    mocks.sessionDeleteMany.mockResolvedValue({ count: 0 });

    await createSession("user-1");

    const createArgs = mocks.sessionCreate.mock.calls[0][0];
    expect(createArgs.data.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(createArgs.data.ip).toBe("203.0.113.9");
    expect(mocks.cookieSet).toHaveBeenCalledWith(
      SESSION_COOKIE,
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        expires: expect.any(Date),
      }),
    );
    expect(mocks.cookieSet.mock.calls[0][1]).not.toBe(createArgs.data.tokenHash);
    expect(createArgs.data.expiresAt.getTime()).toBeGreaterThan(Date.now() + 7 * 60 * 60 * 1000);
  });

  it("clears the browser cookie but surfaces failure to revoke the server session", async () => {
    mocks.cookieGet.mockReturnValue({ value: "session-token" });
    mocks.sessionDeleteMany.mockRejectedValue(new Error("database unavailable"));

    await expect(destroySession()).rejects.toThrow("database unavailable");
    expect(mocks.sessionDeleteMany).toHaveBeenCalledWith({
      where: { tokenHash: expect.any(String) },
    });
    expect(mocks.cookieSet).toHaveBeenCalledWith(
      SESSION_COOKIE,
      "",
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      }),
    );
  });

  it("deletes the server session before completing logout", async () => {
    mocks.cookieGet.mockReturnValue({ value: "session-token" });
    mocks.sessionDeleteMany.mockResolvedValue({ count: 1 });

    await expect(destroySession()).resolves.toBeUndefined();

    expect(mocks.sessionDeleteMany).toHaveBeenCalledWith({
      where: { tokenHash: expect.any(String) },
    });
    expect(mocks.cookieSet).toHaveBeenCalledWith(
      SESSION_COOKIE,
      "",
      expect.objectContaining({ maxAge: 0 }),
    );
  });

  it("does not turn a database read failure into an unauthenticated null session", async () => {
    mocks.cookieGet.mockReturnValue({ value: "session-token" });
    mocks.sessionFindUnique.mockRejectedValue(new Error("database unavailable"));

    await expect(getCurrentUser()).rejects.toThrow("database unavailable");
  });

  it("validates the opaque cookie by its stored hash and returns an active session user", async () => {
    const token = "valid-session-token";
    const user = {
      id: "user-1",
      name: "Test User",
      email: "user@example.test",
      role: "ADMIN",
      isActive: true,
    };
    mocks.cookieGet.mockReturnValue({ value: token });
    mocks.sessionFindUnique.mockResolvedValue({
      id: "session-1",
      expiresAt: new Date(Date.now() + 60_000),
      user,
    });

    await expect(getCurrentUser()).resolves.toEqual(user);
    expect(mocks.sessionFindUnique).toHaveBeenCalledWith({
      where: { tokenHash: crypto.createHash("sha256").update(token).digest("hex") },
      include: { user: true },
    });
  });

  it("invalidates expired sessions and returns no user", async () => {
    mocks.cookieGet.mockReturnValue({ value: "expired-session-token" });
    mocks.sessionFindUnique.mockResolvedValue({
      id: "expired-session",
      expiresAt: new Date(Date.now() - 60_000),
      user: { id: "user-1", isActive: true },
    });
    mocks.sessionDelete.mockResolvedValue({});

    await expect(getCurrentUser()).resolves.toBeNull();
    expect(mocks.sessionDelete).toHaveBeenCalledWith({ where: { id: "expired-session" } });
  });
});
