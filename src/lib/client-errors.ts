"use client";

const CHUNK_RELOAD_STORAGE_KEY = "ahanagrin:chunk-reload-at";
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

/**
 * تشخیص خطاهای ناشی از قدیمی‌شدن باندل یا شناسهٔ Server Action مرورگر بعد از استقرار یا ری‌استارت سرور.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const name = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : String(error);
  if (name === "ChunkLoadError") return true;
  return /ChunkLoadError|Loading (?:CSS )?chunk [^\s]+ failed|Failed to fetch dynamically imported module|Unexpected token '<'|Server Action .+ was not found on the server|Failed to find Server Action|failed-to-find-server-action/i.test(
    message,
  );
}

/**
 * در خطای قدیمی‌شدن چانک، صفحه را حداکثر یک بار در بازهٔ ۱۵ ثانیه رفرش می‌کند تا باندل تازه دریافت شود.
 */
export function attemptChunkRecovery(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const now = Date.now();
    const last = Number(window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY) ?? "0");
    if (Number.isFinite(last) && now - last < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
  } catch {
    // اگر sessionStorage مسدود بود، فقط رفرش مستقیم انجام نمی‌دهیم تا حلقه نشود
    return false;
  }
  window.location.replace(window.location.href);
  return true;
}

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
