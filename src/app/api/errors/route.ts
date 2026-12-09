import { getClientContext } from "@/lib/auth/session";
import { reportError } from "@/lib/error-log";
import { consumeRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, hashIp } from "@/lib/security";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8_000;

/** دریافت خطای مرورگر از صفحه‌های خطا و ثبت آن برای پنل */
export async function POST(request: Request) {
  try {
    await assertSameOrigin();
  } catch {
    return new Response(null, { status: 403 });
  }

  const { ip, userAgent } = await getClientContext();
  const limit = await consumeRateLimit(`client-error:${ip === "unknown" ? "unknown" : hashIp(ip)}`, 20, 60);
  if (!limit.allowed) {
    return new Response(null, {
      status: limit.backendUnavailable ? 503 : 429,
      headers: { "retry-after": String(limit.retryAfterSeconds), "Cache-Control": "no-store" },
    });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return new Response(null, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }

  const payload = body as {
    message?: unknown;
    stack?: unknown;
    path?: unknown;
    context?: unknown;
  };
  const message = typeof payload.message === "string" ? payload.message.slice(0, 500) : "";
  if (!message) return new Response(null, { status: 400 });

  await reportError({
    message,
    stack: typeof payload.stack === "string" ? payload.stack : null,
    source: "client",
    path: typeof payload.path === "string" ? payload.path : null,
    userAgent,
    context: payload.context && typeof payload.context === "object" ? (payload.context as Record<string, unknown>) : undefined,
  });

  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
