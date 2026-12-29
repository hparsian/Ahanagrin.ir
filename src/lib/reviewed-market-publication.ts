import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { MANUAL_MATCH_SCORE, MIN_MATCH_SCORE } from "@/lib/price-bot";
import {
  consensusForProductTarget,
  siteKeyOf,
  type ConsensusQuote,
  type DeliveryLocation,
  type TaxStatus,
} from "@/lib/price-consensus";
import {
  AUTO_MARKET_SOURCE,
  isMarketPriceSource,
  MARKET_SOURCE,
} from "@/lib/market-price-labels";

export { AUTO_MARKET_SOURCE, MARKET_SOURCE };

/** سقف محصولات/تنوع‌هایی که در هر اجرا می‌توانند روی سایت به‌روز شوند */
const MAX_PRICES = 300;
/** حداقل منبع مستقل معتبر برای انتشار قیمت محصول سایت (وقتی چند منبع باشد، میانگین وزندار گرفته می‌شود) */
export const PUBLICATION_MIN_SOURCES = 1;
export const PUBLICATION_MAX_DEVIATION = 0.2;
export const PUBLICATION_MAX_SPREAD = 0.25;

export const TOROB_SITE_KEY = "api.torob.com";
/** فاصلهٔ مجاز آگهی‌های ترب از نرخ اجماع وقتی ترب تنها منبع است */
export const TOROB_SOLO_AGREEMENT = 0.1;

/**
 * ترب یک موتور مقایسه است و مبنای قیمت (کیلو/شاخه) را صریح نمی‌گوید. وقتی تنها منبعِ یک نرخ ترب باشد،
 * فقط با دست‌کم دو آگهی متفاوت ترب که حداکثر ۱۰٪ با نرخ فاصله دارند منتشر می‌شود.
 */
export function torobOnlyIsCorroborated(
  used: readonly { domain: string }[],
  listings: readonly { label: string; amount: number }[],
  amount: number,
): boolean {
  if (used.length === 0 || used.some((item) => item.domain !== TOROB_SITE_KEY)) return true;
  const agreeing = new Set(
    listings
      .filter((item) => amount > 0 && Math.abs(item.amount - amount) / amount <= TOROB_SOLO_AGREEMENT)
      .map((item) => `${item.label.trim()}|${item.amount}`),
  );
  return agreeing.size >= 2;
}
const DEFAULT_MAX_AGE_HOURS = 72;
const ACTION = "price.publish_reviewed_market";

/** هر دو نوع قیمت بازار با اجرای بعدی ربات به‌روز می‌شوند؛ قیمت دستی فروش هرگز بازنویسی نمی‌شود. */
export function isMarketSource(source: string | null | undefined): boolean {
  return isMarketPriceSource(source);
}

export function hasActiveManualPrice(
  target: {
    pricePublished: boolean;
    priceSource: string | null;
    priceExpiresAt: Date | null;
  },
  now: Date,
): boolean {
  return (
    target.pricePublished &&
    !isMarketSource(target.priceSource) &&
    (!target.priceExpiresAt || target.priceExpiresAt > now)
  );
}

const targetFields = {
  id: true,
  isActive: true,
  updatedAt: true,
  unitOfSale: true,
  pricePublished: true,
  priceExpiresAt: true,
  priceSource: true,
} as const;

type Actor = { userId: string | null; actorEmail: string; ip?: string | null };

export type ReviewedMarketRow = {
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  updatedAt: string;
  amount: number;
  low: number;
  high: number;
  unit: string;
  tax: TaxStatus;
  delivery: DeliveryLocation;
  domains: string[];
  sourceNames: string[];
  evidence: { id: string; amount: number; declaredAt: Date | string | null | undefined; fetchedAt: Date | string | undefined }[];
};

export async function reviewedMarketPreview(
  db: Prisma.TransactionClient = prisma,
  now = new Date(),
  options: { ignorePricesEnabled?: boolean } = {},
) {
  const [settings, latest] = await Promise.all([
    db.siteSetting.findUnique({
      where: { id: "singleton" },
      select: { pricesEnabled: true, currency: true, priceStaleHours: true },
    }),
    db.auditLog.findFirst({
      where: { entity: "PriceQuote", action: "price_bot.run", entityId: { not: null } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { entityId: true },
    }),
  ]);
  if (!settings || settings.currency !== "TOMAN" || !latest?.entityId) return null;
  if (!options.ignorePricesEnabled && !settings.pricesEnabled) return null;

  const { entityId: batchId } = latest;
  if (!options.ignorePricesEnabled) {
    const published = await db.auditLog.findFirst({
      where: { entity: "PriceQuote", action: ACTION, entityId: batchId },
      select: { id: true },
    });
    if (published) return null;
  }

  const observations = await db.priceQuote.findMany({
    where: {
      batchId,
      status: "PENDING",
      unit: "تومان",
      matchScore: { gte: MIN_MATCH_SCORE, lt: MANUAL_MATCH_SCORE },
    },
    orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      amount: true,
      observedBasis: true,
      basis: true,
      observedTax: true,
      observedDelivery: true,
      fetchedAt: true,
      rawLabel: true,
      declaredAt: true,
      declaredDateOnly: true,
      matchScore: true,
      source: { select: { name: true, url: true, isActive: true } },
      product: {
        select: {
          ...targetFields,
          name: true,
          slug: true,
          category: { select: { isActive: true } },
          _count: { select: { variants: { where: { isActive: true } } } },
        },
      },
      variant: {
        select: {
          ...targetFields,
          productId: true,
          displayTitle: true,
          sku: true,
        },
      },
      variantId: true,
    },
  });

  const targets = new Map<
    string,
    {
      productId: string;
      variantId: string | null;
      slug: string;
      name: string;
      updatedAt: string;
      unit: string;
      evidence: ConsensusQuote[];
      torobListings: { label: string; amount: number }[];
    }
  >();

  for (const o of observations) {
    const { product, variant, source } = o;
    if (!product || !product.isActive || !product.category?.isActive || !source?.isActive) continue;
    // اگر محصول تنوع فعال دارد، قیمت روی تنوع‌ها می‌نشیند تا با نمایش فروشگاه هم‌خوان بماند.
    if (o.variantId ? !variant?.isActive || variant.productId !== product.id : product._count.variants > 0) {
      continue;
    }
    const target = variant ?? product;
    // قیمت دستیِ معتبر مدیر هرگز توسط ربات بازنویسی یا پنهان نمی‌شود.
    if (hasActiveManualPrice(product, now) || (variant && hasActiveManualPrice(variant, now))) {
      continue;
    }
    const resolvedBasis = o.observedBasis ?? o.basis;
    if (!resolvedBasis || !target.unitOfSale.trim()) continue;

    const name = variant ? `${product.name} — ${variant.displayTitle}` : product.name;
    const taxStatus: TaxStatus =
      o.observedTax === "INCLUDED" || o.observedTax === "EXCLUDED" ? o.observedTax : "UNKNOWN";
    const deliveryLocation = (o.observedDelivery ?? "UNKNOWN") as DeliveryLocation;

    const item = targets.get(target.id) ?? {
      productId: product.id,
      variantId: variant?.id ?? null,
      slug: product.slug,
      name,
      updatedAt: JSON.stringify([product.updatedAt, target.updatedAt]),
      unit: target.unitOfSale,
      evidence: [],
      torobListings: [],
    };
    if (siteKeyOf(o.source.url) === TOROB_SITE_KEY) item.torobListings.push({ label: o.rawLabel, amount: Number(o.amount) });
    item.evidence.push({
      id: o.id,
      sourceName: o.source.name,
      sourceUrl: o.source.url,
      amount: Number(o.amount),
      matchScore: o.matchScore,
      basis: resolvedBasis,
      taxStatus,
      deliveryLocation,
      fetchedAt: o.fetchedAt,
      declaredAt: o.declaredAt,
      declaredDateOnly: o.declaredDateOnly,
    });
    targets.set(target.id, item);
  }

  const maxAgeHours = Math.max(24, Math.min(168, settings.priceStaleHours || DEFAULT_MAX_AGE_HOURS));

  const rows: ReviewedMarketRow[] = [...targets.values()]
    .flatMap((target) => {
      const result = consensusForProductTarget(target.evidence, target.unit, {
        now,
        minSources: PUBLICATION_MIN_SOURCES,
        maxAgeHours,
        maxDeviation: PUBLICATION_MAX_DEVIATION,
        maxSpread: PUBLICATION_MAX_SPREAD,
        productName: target.name,
        requireCurrentTehranDay: false,
        requireKnownTax: false,
        allowManual: false,
      });
      if (
        !result.ok ||
        result.manual ||
        result.used.length < PUBLICATION_MIN_SOURCES ||
        !Number.isSafeInteger(result.amount) ||
        result.amount <= 0 ||
        result.amount >= 1e14 ||
        !torobOnlyIsCorroborated(result.used, target.torobListings, result.amount)
      ) {
        return [];
      }
      return [
        {
          productId: target.productId,
          variantId: target.variantId,
          slug: target.slug,
          name: target.name,
          updatedAt: target.updatedAt,
          amount: result.amount,
          low: result.low,
          high: result.high,
          unit: result.resolvedUnit,
          tax: result.taxStatus,
          delivery: result.deliveryLocation,
          domains: result.used.map((r) => r.domain).sort(),
          sourceNames: [...new Set(result.used.map((r) => r.sourceName))],
          evidence: target.evidence.map((q) => ({
            id: q.id,
            amount: q.amount,
            declaredAt: q.declaredAt,
            fetchedAt: q.fetchedAt,
          })),
        },
      ];
    })
    .sort((a, b) => a.slug.localeCompare(b.slug) || (a.variantId ?? "").localeCompare(b.variantId ?? ""))
    .slice(0, MAX_PRICES);

  if (!rows.length) return null;

  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran" }).format(now);
  const token = createHash("sha256")
    .update(JSON.stringify([batchId, day, maxAgeHours, rows]))
    .digest("hex");

  return { batchId, rows, token, maxAgeHours };
}

export async function publishReviewedMarketPrices(
  token: string,
  actor: Actor,
  options: { automatic?: boolean } = {},
) {
  const automatic = options.automatic === true;
  const sourceLabel = automatic ? AUTO_MARKET_SOURCE : MARKET_SOURCE;
  return prisma.$transaction(
    async (tx) => {
      const now = new Date();
      const reviewed = await reviewedMarketPreview(tx, now);
      if (!reviewed || reviewed.token !== token) return null;

      // اعتبار قیمت بر اساس تنظیم stale سایت (+ مهلت ۲ ساعته برای اجرای بعدی ربات)
      const hourMs = 3600_000;
      const expiresAt = new Date(now.getTime() + Math.min(reviewed.maxAgeHours + 2, 168) * hourMs);

      for (const row of reviewed.rows) {
        const data = {
          priceMode: "FIXED" as const,
          priceAmount: row.amount,
          priceUnit: row.unit,
          priceSource: sourceLabel,
          pricePublished: true,
          priceUpdatedAt: now,
          priceExpiresAt: expiresAt,
        };
        if (row.variantId) await tx.productVariant.update({ where: { id: row.variantId }, data });
        else await tx.product.update({ where: { id: row.productId }, data });

        await tx.priceEntry.create({
          data: {
            productId: row.productId,
            variantId: row.variantId,
            amount: row.amount,
            unit: row.unit,
            currency: "TOMAN",
            origin: "SELLER",
            published: true,
            source: sourceLabel,
            createdById: actor.userId ?? null,
            effectiveAt: now,
            expiresAt,
            note: `${row.tax} / ${row.delivery} / ${row.domains.join(", ")}`,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          ...actor,
          action: ACTION,
          entity: "PriceQuote",
          entityId: reviewed.batchId,
          meta: {
            automatic,
            rows: reviewed.rows.map(({ productId, variantId, amount, unit, tax, delivery, domains, evidence }) => ({
              productId,
              variantId,
              amount,
              unit,
              tax,
              delivery,
              domains,
              quoteIds: evidence.map((q) => q.id),
            })),
          },
        },
      });

      return { count: reviewed.rows.length, slugs: [...new Set(reviewed.rows.map((r) => r.slug))] };
    },
    { isolationLevel: "Serializable", timeout: 25_000 },
  );
}
