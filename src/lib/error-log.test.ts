import { afterEach, describe, expect, it } from "vitest";
import {
  MESSAGE_LIMIT,
  clipText,
  currentEnvironment,
  errorFingerprint,
  errorToReport,
  isNextControlError,
  rethrowNextControlError,
} from "@/lib/error-log";
import { isChunkLoadError } from "@/lib/client-errors";

describe("errorToReport", () => {
  it("پیام و استک Error را برمی‌گرداند", () => {
    const error = new Error("اتصال قطع شد");
    expect(errorToReport(error).message).toBe("اتصال قطع شد");
    expect(errorToReport(error).stack).toContain("Error");
  });

  it("رشته و مقدار ناشناخته را هم می‌پذیرد", () => {
    expect(errorToReport("خطای ساده")).toEqual({ message: "خطای ساده", stack: null });
    expect(errorToReport({ code: 500 }).message).toBe('{"code":500}');
  });

  it("Error بدون پیام، نامش را می‌آورد", () => {
    expect(errorToReport(new TypeError()).message).toBe("TypeError");
  });
});

describe("errorFingerprint", () => {
  const base = {
    message: "Relation not found",
    stack: "Error: Relation not found\n    at loadProduct (/app/.next/server/chunks/1.js:10:5)\n    at async Page (/app/.next/server/chunks/2.js:99:3)",
    path: "/products/x",
    source: "server",
    environment: "staging",
  };

  it("برای خطای یکسان پایدار است", () => {
    expect(errorFingerprint(base)).toBe(errorFingerprint({ ...base }));
  });

  it("خطای یکسان با شمارهٔ خط متفاوت همان اثر انگشت را دارد", () => {
    const moved = { ...base, stack: base.stack.replace("10:5", "77:9") };
    expect(errorFingerprint(moved)).toBe(errorFingerprint(base));
  });

  it("پیام، مسیر، منبع یا محیط متفاوت، اثر انگشت تازه می‌سازد", () => {
    const prints = new Set([
      errorFingerprint(base),
      errorFingerprint({ ...base, message: "پایگاه داده قطع است" }),
      errorFingerprint({ ...base, path: "/prices" }),
      errorFingerprint({ ...base, source: "client" }),
      errorFingerprint({ ...base, environment: "production" }),
    ]);
    expect(prints.size).toBe(5);
  });

  it("بدون استک هم کار می‌کند و همیشه هگز ۱۶ کاراکتری است", () => {
    expect(errorFingerprint({ ...base, stack: null })).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe("clipText", () => {
  it("مقدار خالی را null می‌کند", () => {
    expect(clipText(undefined, 10)).toBeNull();
    expect(clipText("   ", 10)).toBeNull();
  });

  it("متن بلند را در سقف تعیین‌شده می‌برد", () => {
    const clipped = clipText("ا".repeat(MESSAGE_LIMIT + 50), MESSAGE_LIMIT);
    expect(clipped?.length).toBe(MESSAGE_LIMIT + 1);
    expect(clipped?.endsWith("…")).toBe(true);
  });
});

describe("currentEnvironment", () => {
  const original = process.env.APP_ENV;
  afterEach(() => {
    if (original === undefined) delete process.env.APP_ENV;
    else process.env.APP_ENV = original;
  });

  it("APP_ENV را کوچک‌شده برمی‌گرداند", () => {
    process.env.APP_ENV = "STAGING";
    expect(currentEnvironment()).toBe("staging");
  });
});

describe("isNextControlError / خطای redirect", () => {
  it("redirect و notFound را خطای کنترلی می‌داند", () => {
    expect(isNextControlError({ digest: "NEXT_REDIRECT;push;/admin/price-bot;307;" })).toBe(true);
    expect(isNextControlError({ digest: "NEXT_NOT_FOUND" })).toBe(true);
    expect(isNextControlError({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" })).toBe(true);
  });

  it("خطای واقعی را خطای کنترلی نمی‌داند", () => {
    expect(isNextControlError(new Error("اتصال قطع شد"))).toBe(false);
    expect(isNextControlError({ digest: "other" })).toBe(false);
    expect(isNextControlError(null)).toBe(false);
  });

  it("خطای کنترلی را دوباره پرتاب می‌کند", () => {
    const redirect = { digest: "NEXT_REDIRECT;push;/x;307;" };
    expect(() => rethrowNextControlError(redirect)).toThrow();
    expect(() => rethrowNextControlError(new Error("x"))).not.toThrow();
  });
});

describe("isChunkLoadError", () => {
  it("خطاهای ChunkLoadError، برگشت HTML به‌جای JS و Server Action قدیمی را تشخیص می‌دهد", () => {
    const chunkErr = new Error("Loading chunk 412 failed.");
    chunkErr.name = "ChunkLoadError";
    expect(isChunkLoadError(chunkErr)).toBe(true);
    expect(isChunkLoadError(new SyntaxError("Unexpected token '<'"))).toBe(true);
    expect(isChunkLoadError(new Error("Failed to fetch dynamically imported module"))).toBe(true);
    expect(
      isChunkLoadError(
        new Error(
          'Server Action "000fb0c67fc34000307b105ff775b1d4dc4a7066ad" was not found on the server. Read more: https://nextjs.org/docs/messages/failed-to-find-server-action',
        ),
      ),
    ).toBe(true);
    expect(isChunkLoadError(new Error("Failed to find Server Action"))).toBe(true);
    expect(isChunkLoadError(new Error("Network timeout"))).toBe(false);
  });
});
