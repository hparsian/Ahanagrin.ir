import { describe, expect, it, beforeEach, afterEach } from "vitest";
import {
  generateTrackingCode,
  hasValidFileSignature,
  hashIp,
  isSafeRedirectTarget,
  safeCompare,
  sanitizeText,
} from "./security";

const bytes = (...values: number[]) => Buffer.from(values);

describe("hasValidFileSignature", () => {
  it("PDF با امضای %PDF پذیرفته می‌شود", () => {
    expect(hasValidFileSignature("application/pdf", Buffer.from("%PDF-1.7\n..."))).toBe(true);
  });

  it("PNG با امضای استاندارد پذیرفته می‌شود", () => {
    expect(hasValidFileSignature("image/png", bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00))).toBe(
      true,
    );
  });

  it("JPEG و WebP و AVIF پذیرفته می‌شوند", () => {
    expect(hasValidFileSignature("image/jpeg", bytes(0xff, 0xd8, 0xff, 0xe0))).toBe(true);
    expect(hasValidFileSignature("image/webp", Buffer.from("RIFF\0\0\0\0WEBPVP8 "))).toBe(true);
    expect(hasValidFileSignature("image/avif", Buffer.from("\0\0\0 ftypavif"))).toBe(true);
  });

  it("فایل HTML که خود را PNG معرفی کرده رد می‌شود", () => {
    expect(hasValidFileSignature("image/png", Buffer.from("<html><script>alert(1)</script>"))).toBe(false);
  });

  it("فایل خالی یا کوتاه رد می‌شود", () => {
    expect(hasValidFileSignature("application/pdf", Buffer.alloc(0))).toBe(false);
    expect(hasValidFileSignature("image/png", bytes(0x89))).toBe(false);
  });

  it("نوع ناشناخته رد می‌شود", () => {
    expect(hasValidFileSignature("image/svg+xml", Buffer.from("<svg></svg>"))).toBe(false);
    expect(hasValidFileSignature("text/html", Buffer.from("<html></html>"))).toBe(false);
  });
});

describe("hashIp", () => {
  const original = process.env.IP_HASH_SALT;
  beforeEach(() => {
    process.env.IP_HASH_SALT = "test-salt";
  });
  afterEach(() => {
    process.env.IP_HASH_SALT = original;
  });

  it("هش قطعی و کوتاه تولید می‌کند", () => {
    const a = hashIp("203.0.113.9");
    expect(a).toBe(hashIp("203.0.113.9"));
    expect(a).toHaveLength(32);
    expect(a).not.toContain("203.0.113.9");
  });

  it("IPهای مختلف هش متفاوت می‌گیرند", () => {
    expect(hashIp("203.0.113.9")).not.toBe(hashIp("203.0.113.10"));
  });

  it("نمک در هش اثر دارد", () => {
    const withSaltA = hashIp("203.0.113.9");
    process.env.IP_HASH_SALT = "another-salt";
    expect(hashIp("203.0.113.9")).not.toBe(withSaltA);
  });
});

describe("sanitizeText", () => {
  it("تگ‌های HTML را حذف می‌کند", () => {
    expect(sanitizeText("<b>سلام</b> <script>alert(1)</script>دنیا")).toBe("سلام alert(1)دنیا");
  });

  it("کاراکترهای کنترلی را حذف و طول را محدود می‌کند", () => {
    expect(sanitizeText("سلام\u0000\u0007 دنیا", 4)).toBe("سلام");
    expect(sanitizeText("abcdef", 3)).toBe("abc");
  });
});

describe("safeCompare", () => {
  it("فقط رشتهٔ برابر را تأیید می‌کند", () => {
    expect(safeCompare("token-value", "token-value")).toBe(true);
    expect(safeCompare("token-value", "token-valuE")).toBe(false);
    expect(safeCompare("short", "longer-value")).toBe(false);
  });
});

describe("generateTrackingCode", () => {
  it("قالب AG-XXXXXX دارد و کاراکترهای مبهم ندارد", () => {
    const code = generateTrackingCode();
    expect(code).toMatch(/^AG-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    expect(code).not.toMatch(/[IO01]/);
  });
});

describe("isSafeRedirectTarget", () => {
  it("مسیرهای داخلی معتبر را می‌پذیرد", () => {
    expect(isSafeRedirectTarget("/products")).toBe(true);
    expect(isSafeRedirectTarget("/خرید-پروفیل")).toBe(true);
    expect(isSafeRedirectTarget("/quote?product=test")).toBe(true);
  });

  it("ریدایرکت باز و پروتکل‌های خطرناک را رد می‌کند", () => {
    expect(isSafeRedirectTarget("//evil.com")).toBe(false);
    expect(isSafeRedirectTarget("/\\evil.com")).toBe(false);
    expect(isSafeRedirectTarget("javascript:alert(1)")).toBe(false);
    expect(isSafeRedirectTarget("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeRedirectTarget("https://evil.com")).toBe(false);
    expect(isSafeRedirectTarget("https://ahanagrin.ir/products", { allowHttpUrls: true })).toBe(true);
    expect(isSafeRedirectTarget("javascript:alert(1)", { allowHttpUrls: true })).toBe(false);
    expect(isSafeRedirectTarget("#faq", { allowAnchors: true })).toBe(true);
  });
});
