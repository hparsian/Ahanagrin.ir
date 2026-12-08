import { runPriceBot } from "@/lib/price-bot";
import { safeCompare } from "@/lib/security";

export const dynamic = "force-dynamic";

/**
 * اجرای روزانهٔ ربات قیمت از بیرون (cron گیت‌هاب یا هر زمان‌بند دیگر).
 * محافظت با هدر `x-price-bot-secret` یا پارامتر `?token=` و متغیر محیطی PRICE_BOT_SECRET.
 */
async function handle(request: Request): Promise<Response> {
  const headers = { "Cache-Control": "no-store" } as const;
  const secret = process.env.PRICE_BOT_SECRET;
  if (!secret) {
    return Response.json(
      { ok: false, error: "PRICE_BOT_SECRET روی سرور تنظیم نشده است." },
      { status: 503, headers },
    );
  }

  const headerToken = request.headers.get("x-price-bot-secret") ?? "";
  const queryToken = new URL(request.url).searchParams.get("token") ?? "";
  const authorized =
    (headerToken.length > 0 && safeCompare(headerToken, secret)) ||
    (queryToken.length > 0 && safeCompare(queryToken, secret));
  if (!authorized) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401, headers });
  }

  try {
    const result = await runPriceBot();
    return Response.json({ ok: true, ...result }, { status: 200, headers });
  } catch (error) {
    console.error("[price-bot] cron run failed:", error);
    return Response.json({ ok: false, error: "اجرای ربات ناموفق بود." }, { status: 500, headers });
  }
}

export async function GET(request: Request): Promise<Response> {
  return handle(request);
}

export async function POST(request: Request): Promise<Response> {
  return handle(request);
}
