"use client";

import { useEffect } from "react";
import { attemptChunkRecovery, isChunkLoadError, reportClientError } from "@/lib/client-errors";

/** آخرین خط دفاع: وقتی حتی layout ریشه هم رندر نمی‌شود؛ باید <html> خودش را داشته باشد. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const chunkError = isChunkLoadError(error);

  useEffect(() => {
    if (chunkError && attemptChunkRecovery()) {
      return;
    }
    reportClientError(error, { boundary: "global-error", digest: error.digest });
  }, [chunkError, error, error.digest]);

  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0, background: "#F0F0E9", color: "#111412", fontFamily: "system-ui, sans-serif" }}>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.75rem",
            padding: "2rem",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "1.25rem", margin: 0 }}>
            {chunkError ? "نسخهٔ سایت به‌روزرسانی شده است" : "سایت موقتاً در دسترس نیست"}
          </h1>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "#545A56", maxWidth: "26rem", lineHeight: 1.9 }}>
            {chunkError
              ? "فایل‌های سایت روی سرور به‌روز شده‌اند. برای ادامه، صفحه را تازه‌سازی کنید."
              : "خطا برای بررسی ثبت شد و به‌زودی برطرف می‌شود. لطفاً چند لحظه بعد دوباره تلاش کنید."}
          </p>
          {error.digest ? (
            <p style={{ margin: 0, fontSize: "0.7rem", color: "#7A8079", direction: "ltr" }}>کد پیگیری: {error.digest}</p>
          ) : null}
          <button
            type="button"
            onClick={() => (chunkError ? window.location.reload() : reset())}
            style={{
              marginTop: "0.5rem",
              border: 0,
              borderRadius: "0.5rem",
              background: "#24382F",
              color: "#F0F0E9",
              padding: "0.55rem 1rem",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {chunkError ? "بارگذاری نسخهٔ جدید" : "تلاش دوباره"}
          </button>
        </main>
      </body>
    </html>
  );
}
