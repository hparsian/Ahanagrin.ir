import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, resolveClientIpFromHeaders } from "@/lib/auth/session";
import { can } from "@/lib/permissions";
import { sanitizeText, verifySameOriginHeaders } from "@/lib/security";
import { logAudit } from "@/lib/audit";
import { MANUAL_MATCH_SCORE, MIN_MATCH_SCORE, normalizeSourceUrl } from "@/lib/price-bot";
import { publishReviewedMarketPrices } from "@/lib/reviewed-market-publication";
import { getPriceBotJobStatus, startPriceBotJob } from "@/lib/price-bot-jobs";

export const dynamic = "force-dynamic";

const BOT_PAGE = "/admin/price-bot";
const PRICES_PAGE = "/admin/prices";
const MAX_BODY_BYTES = 16_000;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

const payloadSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("run") }),
  z.object({ action: z.literal("refresh") }),
  z.object({ action: z.literal("publish_all") }),
  z.object({ action: z.literal("publish_reviewed_today"), token: z.string().regex(/^[a-f0-9]{64}$/) }),
  z.object({
    action: z.literal("publish_one"),
    productId: z.string().trim().min(1).max(120),
    variantId: z.string().trim().max(120).optional(),
    amount: z.union([z.string(), z.number()]).optional(),
    overrideReason: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal("ignore_quote"),
    id: z.string().trim().min(1).max(120),
  }),
  z.object({
    action: z.literal("link_quote"),
    id: z.string().trim().min(1).max(120),
    productId: z.string().trim().min(1).max(260),
  }),
  z.object({
    action: z.literal("confirm_quote"),
    id: z.string().trim().min(1).max(120),
  }),
  z.object({
    action: z.literal("save_source"),
    id: z.string().trim().max(120).optional(),
    name: z.string().trim().min(1).max(120),
    url: z.string().trim().min(1).max(500),
  }),
  z.object({
    action: z.literal("delete_source"),
    id: z.string().trim().min(1).max(120),
  }),
  z.object({
    action: z.literal("toggle_source"),
    id: z.string().trim().min(1).max(120),
  }),
  z.object({
    action: z.literal("toggle_prices_enabled"),
    enabled: z.boolean(),
  }),
  z.object({
    action: z.literal("cleanup_non_catalog"),
  }),
]);

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

function revalidatePrices(slugs: string[]): void {
  try {
    revalidatePath("/");
    revalidatePath("/prices");
    revalidatePath("/products");
    revalidatePath(PRICES_PAGE);
    revalidatePath(BOT_PAGE);
    for (const slug of slugs) {
      const encoded = encodeURIComponent(slug);
      revalidatePath(`/products/${encoded}`);
      revalidatePath(`/products/${encoded}/specifications`);
    }
  } catch {
    // در تست‌های واحد خارج از چرخهٔ درخواست Next نادیده گرفته می‌شود
  }
}

async function authorizeApiUser(): Promise<
  | { ok: false; error: Response }
  | { ok: true; user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>> }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      error: jsonResponse(
        {
          ok: false,
          kind: "error",
          message: "نشست شما منقضی شده است؛ لطفاً دوباره وارد شوید.",
          redirectTo: "/admin/login",
        },
        401,
      ),
    };
  }
  if (!can(user.role, "prices.manage")) {
    return {
      ok: false,
      error: jsonResponse(
        {
          ok: false,
          kind: "error",
          message: "شما دسترسی مدیریت قیمت‌ها را ندارید.",
          redirectTo: "/admin/denied",
        },
        403,
      ),
    };
  }
  return { ok: true, user };
}

export async function GET(): Promise<Response> {
  const auth = await authorizeApiUser();
  if (!auth.ok) return auth.error;
  return jsonResponse({ ok: true, job: getPriceBotJobStatus() });
}

export async function POST(request: Request): Promise<Response> {
  try {
    verifySameOriginHeaders(request.headers);
  } catch {
    return jsonResponse({ ok: false, kind: "error", message: "درخواست نامعتبر است." }, 403);
  }

  const auth = await authorizeApiUser();
  if (!auth.ok) return auth.error;
  const { user } = auth;
  const clientIp = resolveClientIpFromHeaders(request.headers);

  let rawJson: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, kind: "error", message: "حجم درخواست بیش از حد مجاز است." }, 413);
    }
    rawJson = JSON.parse(raw);
  } catch {
    return jsonResponse({ ok: false, kind: "error", message: "ساختار درخواست نامعتبر است." }, 400);
  }

  const parsed = payloadSchema.safeParse(rawJson);
  if (!parsed.success) {
    return jsonResponse({ ok: false, kind: "error", message: "اطلاعات ارسالی کامل یا معتبر نیست." }, 400);
  }

  const data = parsed.data;

  switch (data.action) {
    case "run":
    case "refresh": {
      const result = startPriceBotJob({
        intent: data.action,
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
      });
      if (!result.started) {
        return jsonResponse(
          {
            ok: false,
            kind: "error",
            alreadyRunning: true,
            message: "ربات هم‌اکنون در حال اجرا است؛ لطفاً چند لحظه صبر کنید.",
            job: result.job,
          },
          409,
        );
      }
      return jsonResponse({ ok: true, async: true, job: result.job }, 202);
    }

    case "publish_reviewed_today": {
      if (getPriceBotJobStatus().status === "running") {
        return jsonResponse({ ok: false, kind: "error", message: "بررسی منابع هنوز در جریان است؛ پس از اتمام، فهرست را دوباره ببینید." }, 409);
      }
      try {
        const published = await publishReviewedMarketPrices(data.token, { userId: user.id, actorEmail: user.email, ip: clientIp });
        if (!published) {
          return jsonResponse({ ok: false, kind: "error", message: "فهرست تغییر کرده یا دیگر قیمت واجد شرایطی ندارد. هیچ قیمتی تغییر نکرد؛ فهرست تازه را بررسی کنید." }, 409);
        }
        try { revalidatePath("/", "layout"); } catch { /* route cache refresh is best-effort */ }
        revalidatePrices(published.slugs);
        return jsonResponse({
          ok: true, kind: "success",
          message: `${published.count.toLocaleString("fa-IR")} قیمت روی سایت منتشر شد.`,
        });
      } catch {
        return jsonResponse({ ok: false, kind: "error", message: "انتشار کامل نشد. فهرست و وضعیت انتشار را دوباره بررسی کنید." }, 409);
      }
    }

    case "publish_all":
    case "publish_one":
      return jsonResponse({
        ok: false,
        kind: "error",
        message: "پیشنهاد بازار قیمت فروش نیست. قیمت تأییدشدهٔ آهن آگرین را در بخش «قیمت‌ها» ثبت کنید.",
      }, 409);

    case "ignore_quote": {
      await prisma.priceQuote.update({ where: { id: data.id }, data: { status: "IGNORED" } }).catch(() => null);
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: "price_quote.ignore",
        entity: "PriceQuote",
        entityId: data.id,
      });
      revalidatePrices([]);
      return jsonResponse({ ok: true, kind: "success", message: "پیشنهاد نادیده گرفته شد." });
    }

    case "link_quote": {
      const [productId, variantId] = data.productId.includes("::")
        ? data.productId.split("::")
        : [data.productId, ""];
      if (!productId) {
        return jsonResponse({ ok: false, kind: "error", message: "پیشنهاد یا محصول انتخاب نشده است." }, 400);
      }
      const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, name: true } });
      if (!product) {
        return jsonResponse({ ok: false, kind: "error", message: "محصول یافت نشد." }, 404);
      }
      let validVariantId: string | null = null;
      if (variantId) {
        const variant = await prisma.productVariant.findFirst({
          where: { id: variantId, productId: product.id },
          select: { id: true },
        });
        if (!variant) {
          return jsonResponse(
            { ok: false, kind: "error", message: "تنوع انتخاب‌شده متعلق به این محصول نیست." },
            400,
          );
        }
        validVariantId = variant.id;
      }

      await prisma.priceQuote
        .update({
          where: { id: data.id },
          data: { productId: product.id, variantId: validVariantId, matchScore: MANUAL_MATCH_SCORE },
        })
        .catch(() => null);
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: "price_quote.link",
        entity: "PriceQuote",
        entityId: data.id,
        meta: { productId: product.id, variantId: validVariantId, productName: product.name },
      });
      revalidatePrices([]);
      return jsonResponse({ ok: true, kind: "success", message: `پیشنهاد به «${product.name}» متصل شد.` });
    }

    case "confirm_quote": {
      const quote = await prisma.priceQuote.findUnique({
        where: { id: data.id },
        select: { productId: true, variantId: true },
      });
      if (!quote?.productId) {
        return jsonResponse({ ok: false, kind: "error", message: "این پیشنهاد به محصولی متصل نیست." }, 400);
      }
      await prisma.priceQuote.update({ where: { id: data.id }, data: { matchScore: MANUAL_MATCH_SCORE } });
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: "price_quote.confirm_match",
        entity: "PriceQuote",
        entityId: data.id,
        meta: { productId: quote.productId, variantId: quote.variantId },
      });
      revalidatePrices([]);
      return jsonResponse({ ok: true, kind: "success", message: "تطبیق برای بررسی نرخ بازار تأیید شد. قیمت فروش تغییری نکرد." });
    }

    case "save_source": {
      const id = data.id?.trim() || "";
      const name = sanitizeText(data.name, 80);
      const url = normalizeSourceUrl(data.url);
      if (!name) {
        return jsonResponse({ ok: false, kind: "error", message: "نام منبع را وارد کنید." }, 400);
      }
      if (!url) {
        return jsonResponse(
          {
            ok: false,
            kind: "error",
            message: "نشانی منبع معتبر نیست؛ باید با http یا https عمومی و بدون IP داخلی شروع شود.",
          },
          400,
        );
      }
      const duplicated = await prisma.priceSource.findFirst({ where: { url, ...(id ? { id: { not: id } } : {}) } });
      if (duplicated) {
        return jsonResponse({ ok: false, kind: "error", message: "این نشانی قبلاً ثبت شده است." }, 409);
      }
      const saved = id
        ? await prisma.priceSource.update({ where: { id }, data: { name, url } })
        : await prisma.priceSource.create({ data: { name, url } });
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: id ? "price_source.update" : "price_source.create",
        entity: "PriceSource",
        entityId: saved.id,
        meta: { name, url },
      });
      revalidatePrices([]);
      return jsonResponse({ ok: true, kind: "success", message: `منبع «${name}» ذخیره شد.` });
    }

    case "delete_source": {
      const source = await prisma.priceSource.findUnique({ where: { id: data.id } });
      if (!source) {
        return jsonResponse({ ok: false, kind: "error", message: "منبع یافت نشد." }, 404);
      }
      await prisma.priceSource.delete({ where: { id: data.id } }).catch(() => null);
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: "price_source.delete",
        entity: "PriceSource",
        entityId: data.id,
        meta: { name: source.name, url: source.url },
      });
      revalidatePrices([]);
      return jsonResponse({ ok: true, kind: "success", message: `منبع «${source.name}» حذف شد.` });
    }

    case "toggle_source": {
      const source = await prisma.priceSource.findUnique({ where: { id: data.id } });
      if (!source) {
        return jsonResponse({ ok: false, kind: "error", message: "منبع یافت نشد." }, 404);
      }
      await prisma.priceSource.update({ where: { id: source.id }, data: { isActive: !source.isActive } });
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: "price_source.toggle",
        entity: "PriceSource",
        entityId: source.id,
        meta: { url: source.url, isActive: !source.isActive },
      });
      revalidatePrices([]);
      return jsonResponse({
        ok: true,
        kind: "success",
        message: `منبع «${source.name}» ${source.isActive ? "غیرفعال" : "فعال"} شد.`,
      });
    }

    case "toggle_prices_enabled": {
      const existing = await prisma.siteSetting.findUnique({
        where: { id: "singleton" },
        select: { id: true, pricesEnabled: true },
      });
      if (!existing) {
        return jsonResponse({ ok: false, kind: "error", message: "تنظیمات سایت یافت نشد." }, 404);
      }
      await prisma.siteSetting.update({
        where: { id: "singleton" },
        data: { pricesEnabled: data.enabled },
      });
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: "settings.toggle_prices_enabled",
        entity: "SiteSetting",
        entityId: "singleton",
        meta: { from: existing.pricesEnabled, to: data.enabled },
      });
      try {
        revalidatePath("/", "layout");
      } catch {
        // best effort
      }
      revalidatePrices([]);
      return jsonResponse({
        ok: true,
        kind: "success",
        message: data.enabled
          ? "نمایش قیمت روز در سایت فعال شد."
          : "نمایش قیمت روز در سایت متوقف شد؛ همهٔ محصولات فعلاً استعلامی هستند.",
      });
    }

    case "cleanup_non_catalog": {
      const removed = await prisma.priceQuote.deleteMany({
        where: { OR: [{ productId: null }, { matchScore: { lt: MIN_MATCH_SCORE } }] },
      });
      await logAudit({
        userId: user.id,
        actorEmail: user.email,
        ip: clientIp,
        action: "price_quote.cleanup_non_catalog",
        entity: "PriceQuote",
        meta: { deletedCount: removed.count },
      });
      revalidatePrices([]);
      return jsonResponse({
        ok: true,
        kind: "success",
        message:
          removed.count > 0
            ? `${removed.count.toLocaleString("fa-IR")} رکورد غیرمرتبط با محصولات سایت حذف شد.`
            : "هیچ رکورد غیرمرتبطی وجود نداشت.",
      });
    }
  }
}
