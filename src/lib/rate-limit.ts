import { prisma } from "@/lib/db";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  backendUnavailable?: boolean;
};

/**
 * محدودسازی نرخ مبتنی بر پایگاه داده با پنجرهٔ ثابت (Fail-Closed).
 * در صورت بروز خطا در پایگاه داده، به‌صورت امن درخواست را مسدود می‌کند تا محدودیت دور زده نشود.
 */
export async function consumeRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  options?: { failClosed?: boolean },
): Promise<RateLimitResult> {
  const bucketMs = Math.floor(Date.now() / (windowSeconds * 1000)) * windowSeconds * 1000;
  const windowStart = new Date(bucketMs);
  // شمارهٔ پنجره ابتدا می‌آید تا بریدن کلید طولانی، تفکیک پنجره‌ها را از بین نبرد
  const compactKey = `${bucketMs / 1000}:${key}`.slice(0, 190);
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((bucketMs + windowSeconds * 1000 - Date.now()) / 1000),
  );

  try {
    const record = await prisma.rateLimit.upsert({
      where: { key: compactKey },
      create: { key: compactKey, count: 1, windowStart },
      update: { count: { increment: 1 } },
      select: { count: true },
    });

    // پاک‌سازی سبک رکوردهای کهنه
    if (Math.random() < 0.05) {
      await prisma.rateLimit
        .deleteMany({ where: { windowStart: { lt: new Date(Date.now() - 24 * 3600 * 1000) } } })
        .catch(() => undefined);
    }

    return {
      allowed: record.count <= limit,
      remaining: Math.max(0, limit - record.count),
      retryAfterSeconds,
    };
  } catch (error) {
    console.error("[rate-limit] backend error:", error instanceof Error ? error.message : error);
    if (options?.failClosed === false) {
      return { allowed: true, remaining: 1, retryAfterSeconds, backendUnavailable: true };
    }
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.min(60, retryAfterSeconds),
      backendUnavailable: true,
    };
  }
}
