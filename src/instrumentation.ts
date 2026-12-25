import type { Instrumentation } from "next";

/**
 * گرفتن خطاهای سمت سرور (route handler، server action و رندر) و ثبت آن‌ها در پایگاه داده.
 * پنل مدیریت: /admin/logs
 */
export async function register(): Promise<void> {
  // زمان‌بند داخلی ربات قیمت با شروع سرور Node اجرا می‌شود (در build/CI و لبه غیرفعال است).
  // GitHub Actions schedule چند ساعت دیر اجرا می‌شود؛ اجرای روزانهٔ ساعت ۱۰ تهران به همین زمان‌بند وابسته است.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startPriceBotScheduler } = await import("@/lib/price-bot-internal-scheduler");
    startPriceBotScheduler();
  }
}

export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  // فقط در ران‌تایم Node؛ لبه (edge) دسترسی پایدار به Prisma ندارد
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // redirect و notFound خطای واقعی نیستند و نباید مرکز خطاها را پر کنند
  const { isNextControlError, errorToReport, reportError } = await import("@/lib/error-log");
  if (isNextControlError(error)) return;

  const { message, stack } = errorToReport(error);
  const headerEntries = Object.entries(request.headers ?? {});
  const headerValue = (name: string): string | null => {
    const entry = headerEntries.find(([key]) => key.toLowerCase() === name);
    if (!entry) return null;
    const value = entry[1];
    return Array.isArray(value) ? (value[0] ?? null) : String(value);
  };

  await reportError({
    message,
    stack,
    source: "server",
    path: request.path,
    method: request.method,
    routePath: context.routePath,
    userAgent: headerValue("user-agent"),
    context: { routerKind: context.routerKind, routeType: context.routeType },
  });
};