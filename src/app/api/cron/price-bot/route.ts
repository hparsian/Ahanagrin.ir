import { PRICE_BOT_RUN_BUDGET_MS, runPriceBot } from "@/lib/price-bot";
import { autoPublishReviewedMarket, isAutoPublishEligible } from "@/lib/price-bot-daily";
import { errorToReport, reportError } from "@/lib/error-log";
import { logAudit } from "@/lib/audit";
import { safeCompare } from "@/lib/security";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

function extractBearerToken(authHeader: string | null): string {
  if (!authHeader) return "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
}

/**
 * اجرای زمان‌بندی‌شدهٔ ربات قیمت روز.
 * فقط متد POST و ارسال کلید در هدر (`x-price-bot-secret` یا `Authorization: Bearer`) مجاز است؛
 * ارسال توکن در Query String (`?token=`) به دلیل نشت در لاگ سرور و تاریخچه رد می‌شود.
 */
export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.searchParams.has("token")) {
    return Response.json(
      { ok: false, error: "query_token_forbidden" },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const secret = process.env.PRICE_BOT_SECRET;
  if (!secret) {
    return Response.json(
      { ok: false, error: "PRICE_BOT_SECRET روی سرور تنظیم نشده است." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  const headerToken = request.headers.get("x-price-bot-secret") ?? "";
  const bearerToken = extractBearerToken(request.headers.get("authorization"));
  const supplied = headerToken || bearerToken;
  if (!supplied || !safeCompare(supplied, secret)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  try {
    const result = await runPriceBot({ maxDurationMs: PRICE_BOT_RUN_BUDGET_MS });
    await logAudit({
      action: "price_bot.run",
      entity: "PriceQuote",
      entityId: result.runId,
      meta: {
        intent: "scheduled",
        total: result.total,
        matched: result.matched,
        matchedFocus: result.matchedFocus,
        datedFocus: result.datedFocus,
        sourceCount: result.sources.length,
        failed: result.sources.filter((source) => source.error).length,
      },
    });
    if (result.total <= 0 || result.matched <= 0) {
      return Response.json(
        { ok: false, error: result.total <= 0 ? "no_price_rows" : "no_matched_price_rows", ...result },
        { status: 503, headers: NO_STORE_HEADERS },
      );
    }
    // انتشار خودکار فقط برای قیمت‌های واجد شرایط اجماع (حداقل ۳ منبع مستقل هم‌روز).
    const publication = isAutoPublishEligible(result)
      ? await autoPublishReviewedMarket({ result, reportPath: "/api/cron/price-bot" })
      : { attempted: false, published: 0, slugs: [], reason: "not_eligible_run" as const };
    return Response.json(
      {
        ok: true,
        ...result,
        published: publication.published,
        publishedSlugs: publication.slugs,
        publishSkippedReason: publication.reason,
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof Error && error.message === "PRICE_BOT_ALREADY_RUNNING") {
      return Response.json(
        { ok: false, error: "ربات قیمت هم‌اکنون در حال اجرا است." },
        { status: 409, headers: NO_STORE_HEADERS },
      );
    }
    console.error("[price-bot] cron run failed:", error);
    const reported = errorToReport(error);
    await reportError({
      message: reported.message,
      stack: reported.stack,
      source: "server",
      path: "/api/cron/price-bot",
      method: "POST",
    });
    return Response.json(
      { ok: false, error: "اجرای ربات ناموفق بود." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}

export async function GET(): Promise<Response> {
  return Response.json(
    { ok: false, error: "method_not_allowed" },
    { status: 405, headers: { ...NO_STORE_HEADERS, Allow: "POST" } },
  );
}
