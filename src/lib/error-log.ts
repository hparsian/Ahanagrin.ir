import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

/**
 * خطاهای کنترلی Next.js (redirect و notFound) خطای واقعی نیستند.
 * `redirect()` یک استثنا پرتاب می‌کند؛ اگر داخل try/catch گرفته شود، کار موفق
 * «شکست» نشان داده می‌شود. این تابع آن‌ها را دوباره پرتاب می‌کند.
 */
export function isNextControlError(error: unknown): boolean {
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? (error as { digest?: unknown }).digest
      : null;
  return (
    typeof digest === "string" &&
    (digest.startsWith("NEXT_REDIRECT") ||
      digest.startsWith("NEXT_HTTP_ERROR_FALLBACK") ||
      digest === "NEXT_NOT_FOUND")
  );
}

/** خطای کنترلی را دوباره پرتاب می‌کند؛ در ابتدای هر catch در server action */
export function rethrowNextControlError(error: unknown): void {
  if (isNextControlError(error)) throw error;
}

/**
 * ثبت خطاهای سرور و مرورگر در پایگاه داده تا از پنل مدیریت دیده شوند.
 *
 * قاعده‌ها:
 * - هر خطا با «اثر انگشت» یکتا می‌شود؛ خطای تکراری ردیف تازه نمی‌سازد، فقط count و lastSeenAt
 *   را به‌روز می‌کند. خطایی که «حل‌شده» علامت خورده بود با تکرار دوباره باز می‌شود.
 * - هرگز دادهٔ محرمانه (توکن، کوکی، بدنهٔ فرم) ذخیره نمی‌شود؛ فقط پیام، استک، مسیر و متادیتای کوتاه.
 * - ثبت خطا هرگز خودش خطا پرتاب نمی‌کند؛ اگر دیتابیس در دسترس نبود فقط در لاگ سرور می‌نویسد.
 */

export type ErrorSource = "server" | "client" | "health" | "action" | "build";
export type ErrorLevel = "error" | "warning";

export type ErrorReport = {
  message: string;
  stack?: string | null;
  source: ErrorSource;
  level?: ErrorLevel;
  path?: string | null;
  method?: string | null;
  routePath?: string | null;
  userAgent?: string | null;
  userId?: string | null;
  context?: Record<string, unknown>;
};

export const MESSAGE_LIMIT = 500;
export const STACK_LIMIT = 4000;

/** محیط فعلی: staging، production یا development (از APP_ENV خوانده می‌شود) */
export function currentEnvironment(): string {
  return (process.env.APP_ENV || process.env.NODE_ENV || "development").toLowerCase();
}

export function clipText(value: string | null | undefined, max: number): string | null {
  const text = value?.trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/** تبدیل هر چیز پرتاب‌شده به پیام و استک */
export function errorToReport(error: unknown): { message: string; stack: string | null } {
  if (error instanceof Error) {
    return { message: error.message || error.name, stack: error.stack ?? null };
  }
  if (typeof error === "string") return { message: error, stack: null };
  try {
    return { message: JSON.stringify(error), stack: null };
  } catch {
    return { message: String(error), stack: null };
  }
}

/**
 * هش ۶۴ بیتی FNV-1a — فقط برای یکتاسازی خطا، نه امنیت؛ به همین دلیل بدون node:crypto است
 * تا در باندل instrumentation/edge هم قابل استفاده باشد.
 */
function hashKey(text: string): string {
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash ^ BigInt(text.charCodeAt(index))) * prime) & mask;
  }
  return hash.toString(16).padStart(16, "0");
}

/**
 * اثر انگشت پایدار: محیط + منبع + پیام + اولین قاب استک + مسیر.
 * شمارهٔ خط در فایل‌های build ممکن است بین نسخه‌ها جابه‌جا شود، پس کل استک لحاظ نمی‌شود.
 */
export function errorFingerprint(input: {
  message: string;
  stack?: string | null;
  path?: string | null;
  source: string;
  environment: string;
}): string {
  const rawFrame =
    (input.stack ?? "")
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.startsWith("at ")) ?? "";
  // شمارهٔ خط و ستون حذف می‌شود تا جابه‌جایی کد، اثر انگشت خطای یکسان را عوض نکند
  const frame = rawFrame.replace(/:\d+(?::\d+)?\)$/, ")").replace(/:\d+(?::\d+)?$/, "");
  return hashKey([input.environment, input.source, input.message, frame, input.path ?? ""].join("|"));
}

/** ثبت یک خطا؛ هرگز پرتاب نمی‌کند */
export async function reportError(report: ErrorReport): Promise<void> {
  const message = clipText(report.message, MESSAGE_LIMIT);
  if (!message) return;

  const stack = clipText(report.stack, STACK_LIMIT);
  const environment = currentEnvironment();
  const fingerprint = errorFingerprint({
    message,
    stack,
    path: report.path,
    source: report.source,
    environment,
  });
  const now = new Date();
  const context = (report.context ?? undefined) as Prisma.InputJsonValue | undefined;

  try {
    await prisma.errorLog.upsert({
      where: { fingerprint },
      create: {
        fingerprint,
        level: report.level ?? "error",
        source: report.source,
        environment,
        message,
        stack,
        path: clipText(report.path, 300),
        method: clipText(report.method, 10),
        routePath: clipText(report.routePath, 300),
        userAgent: clipText(report.userAgent, 300),
        userId: report.userId ?? null,
        context,
        firstSeenAt: now,
        lastSeenAt: now,
      },
      update: {
        count: { increment: 1 },
        lastSeenAt: now,
        // خطای حل‌شده‌ای که دوباره رخ می‌دهد باید دوباره در صف بررسی باشد
        resolvedAt: null,
        resolvedBy: null,
        ...(stack ? { stack } : {}),
        ...(context ? { context } : {}),
      },
    });
  } catch (error) {
    console.error("[error-log] ثبت خطا ناموفق بود", error);
  }
}
