"use client";

import Link from "next/link";
import { useEffect } from "react";
import { attemptChunkRecovery, isChunkLoadError, reportClientError } from "@/lib/client-errors";

/** مرز خطای صفحه‌ها: خطا را برای پنل ثبت می‌کند و راه تلاش دوباره می‌دهد. */
export default function GlobalSegmentError({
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
    reportClientError(error, { boundary: "app-error", digest: error.digest });
  }, [chunkError, error, error.digest]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-2xs font-semibold tracking-wide text-[#B45309]">خطای غیرمنتظره</p>
      <h1 className="text-xl font-bold text-[#111412]">
        {chunkError ? "نسخهٔ صفحه به‌روزرسانی شده است" : "این صفحه باز نشد"}
      </h1>
      <p className="text-sm leading-6 text-[#545A56]">
        {chunkError
          ? "فایل‌های صفحه روی سرور به‌روز شده‌اند. برای دریافت نسخهٔ جدید، صفحه را تازه‌سازی کنید."
          : "خطا به‌صورت خودکار برای بررسی ثبت شد. می‌توانید دوباره تلاش کنید یا به صفحهٔ اصلی برگردید."}
      </p>
      {error.digest ? (
        <p className="font-mono text-[0.68rem] text-[#7A8079]" dir="ltr">
          کد پیگیری: {error.digest}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => (chunkError ? window.location.reload() : reset())}
          className="rounded-lg bg-[#24382F] px-4 py-2 text-sm font-semibold text-[#F0F0E9] hover:bg-[#1B2B24]"
        >
          {chunkError ? "بارگذاری نسخهٔ جدید" : "تلاش دوباره"}
        </button>
        <Link href="/" className="rounded-lg border border-[#CFD2C8] px-4 py-2 text-sm font-semibold text-[#24382F]">
          صفحهٔ اصلی
        </Link>
      </div>
    </main>
  );
}
