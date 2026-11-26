import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { submitInquiry } from "@/app/actions/inquiry";

const mocks = vi.hoisted(() => ({
  consumeRateLimit: vi.fn(),
  createInquiry: vi.fn(),
  assertSameOrigin: vi.fn(),
  getClientContext: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({ consumeRateLimit: mocks.consumeRateLimit }));
vi.mock("@/lib/inquiries", () => ({ createInquiry: mocks.createInquiry }));
vi.mock("@/lib/security", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/security")>();
  return { ...actual, assertSameOrigin: mocks.assertSameOrigin };
});
vi.mock("@/lib/auth/session", () => ({ getClientContext: mocks.getClientContext }));

function validFormData(): FormData {
  const formData = new FormData();
  formData.set("name", "Test User");
  formData.set("phone", "09121234567");
  return formData;
}

describe("inquiry rate limiting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.assertSameOrigin.mockResolvedValue(undefined);
    mocks.getClientContext.mockResolvedValue({ ip: "203.0.113.8", userAgent: "test" });
    mocks.createInquiry.mockResolvedValue({ trackingCode: "AG-TEST", createdAt: new Date() });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects before inquiry creation when IP rate limiting fails", async () => {
    mocks.consumeRateLimit.mockRejectedValue(new Error("database unavailable"));

    const result = await submitInquiry({ status: "idle" }, validFormData());

    expect(result.status).toBe("error");
    expect(result.message).toContain("موقتاً");
    expect(mocks.createInquiry).not.toHaveBeenCalled();
    expect(mocks.consumeRateLimit).toHaveBeenCalledTimes(1);
  });

  it("rejects before inquiry creation when phone rate limiting fails", async () => {
    mocks.consumeRateLimit
      .mockResolvedValueOnce({ allowed: true, remaining: 5, retryAfterSeconds: 0 })
      .mockRejectedValueOnce(new Error("database unavailable"));

    const result = await submitInquiry({ status: "idle" }, validFormData());

    expect(result.status).toBe("error");
    expect(result.message).toContain("موقتاً");
    expect(mocks.createInquiry).not.toHaveBeenCalled();
    expect(mocks.consumeRateLimit).toHaveBeenCalledTimes(2);
  });
});
