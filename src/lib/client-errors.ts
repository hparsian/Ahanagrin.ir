"use client";

/**
 * ارسال خطای مرورگر به سرور تا در /admin/logs دیده شود.
 * هیچ‌وقت خطا پرتاب نمی‌کند و شکست ارسال، صفحهٔ خطا را خراب نمی‌کند.
 */
export function reportClientError(error: unknown, extra?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  const payload = {
    message: error instanceof Error ? error.message || error.name : String(error),
    stack: error instanceof Error ? (error.stack ?? null) : null,
    path: window.location.pathname,
    context: {
      ...extra,
      appEnvironment: process.env.NODE_ENV,
    },
  };

  try {
    void fetch("/api/errors", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // ارسال خطا نباید خودش خطا بدهد
  }
}
