import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  comparablePublicationKey, MANUAL_MATCH_SCORE, MIN_MATCH_SCORE, sourceDefaultsFor,
} from "@/lib/price-bot";
import {
  consensusForProductTarget,
  MIN_SOURCES,
  type ConsensusQuote,
  type DeliveryLocation,
} from "@/lib/price-consensus";
import {
  AUTO_MARKET_SOURCE,
  isMarketPriceSource,
  MARKET_SOURCE,
} from "@/lib/market-price-labels";

export { AUTO_MARKET_SOURCE, MARKET_SOURCE };

const MAX_PRICES = 50;
const ACTION = "price.publish_reviewed_market";

/** هر دو نوع قیمت بازار با اجرای بعدی ربات به‌روز می‌شوند؛ قیمت دستی فروش هرگز بازنویسی نمی‌شود. */
export function isMarketSource(source: string | null | undefined): boolean {
  return isMarketPriceSource(source);
}

function hasActiveManualPrice(target: {
  pricePublished: boolean; priceSource: string | null; priceExpiresAt: Date | null;
}, now: Date): boolean {
  return target.pricePublished && !isMarketSource(target.priceSource) &&
    (!target.priceExpiresAt || target.priceExpiresAt > now);
}
const targetFields = {
  id: true, isActive: true, updatedAt: true, manufacturer: true, standard: true, dimensions: true,
  thicknessMm: true, widthMm: true, lengthMm: true, unitOfSale: true, pricePublished: true,
  priceExpiresAt: true, priceSource: true,
} as const;
type Actor = { userId: string | null; actorEmail: string; ip?: string | null };

export async function reviewedMarketPreview(db: Prisma.TransactionClient = prisma, now = new Date()) {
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
  if (!settings?.pricesEnabled || settings.currency !== "TOMAN" || !latest?.entityId) return null;
  const { entityId: batchId } = latest;
  const published = await db.auditLog.findFirst({
    where: { entity: "PriceQuote", action: ACTION, entityId: batchId },
    select: { id: true },
  });
  if (published) return null;

  const observations = await db.priceQuote.findMany({
    where: {
      batchId, status: "PENDING", unit: "تومان", matchScore: { gte: MIN_MATCH_SCORE, lt: MANUAL_MATCH_SCORE },
      source: { isActive: true }, product: { isActive: true, category: { isActive: true } },
    },
    orderBy: [{ fetchedAt: "desc" }, { id: "desc" }],
    select: {
      id: true, amount: true, observedBasis: true, observedTax: true, observedDelivery: true,
      rawLabel: true, fetchedAt: true, declaredAt: true,
      declaredDateOnly: true, matchScore: true, source: { select: { name: true, url: true } },
      product: { select: { ...targetFields, name: true, slug: true, brand: true, _count: {
        select: { variants: { where: { isActive: true } } },
      } } },
      variant: { select: { ...targetFields, productId: true, displayTitle: true, sku: true } },
      variantId: true,
    },
  });
  const targets = new Map<string, {
    productId: string; variantId: string | null; slug: string; name: string;
    updatedAt: string; groups: Map<string, ConsensusQuote[]>; unit: string;
  }>();
  for (const o of observations) {
    const { product, variant } = o;
    if (!product || (o.variantId ? (!variant?.isActive || variant.productId !== product.id) : product._count.variants > 0)) continue;
    const target = variant ?? product;
    // A public variant can hide the product's base price on the board.
    if (hasActiveManualPrice(product, now) || (variant && hasActiveManualPrice(variant, now))) continue;
    const name = variant ? `${product.name} — ${variant.displayTitle}` : product.name;
    const key = comparablePublicationKey(o.rawLabel, {
      id: target.id, variantId: variant?.id, name, slug: product.slug,
      manufacturer: target.manufacturer ?? product.manufacturer, brand: product.brand,
      standard: target.standard ?? product.standard, dimensions: target.dimensions ?? product.dimensions,
      thicknessMm: target.thicknessMm?.toString() ?? product.thicknessMm?.toString(),
      widthMm: target.widthMm?.toString() ?? product.widthMm?.toString(),
      lengthMm: target.lengthMm?.toString() ?? product.lengthMm?.toString(),
    });
    if (!key || !target.unitOfSale.trim()) continue;
    // وضعیت مالیات اگر در متن منبع نیامده باشد، از پیش‌فرض دامنه (برای همهٔ منابع فعال اینجا «بدون مالیات») گرفته می‌شود؛
    // اگر هیچ پیش‌فرضی نباشد، همان «نامشخص» می‌ماند و ردیف کنار گذاشته می‌شود (مالیات نامشخص منتشر نمی‌شود).
    const taxStatus = (o.observedTax === "INCLUDED" || o.observedTax === "EXCLUDED")
      ? o.observedTax
      : (sourceDefaultsFor(o.source.url)?.defaultTaxStatus ?? o.observedTax);
    // برای یکسان‌سازی مالیات، وضعیت مالیات باید مشخص باشد؛ تفاوت مالیات و محل تحویل مانع میانگین نیست.
    if (!o.observedBasis || (taxStatus !== "INCLUDED" && taxStatus !== "EXCLUDED")) continue;
    const deliveryLocation = (o.observedDelivery ?? "UNKNOWN") as DeliveryLocation;
    const item = targets.get(target.id) ?? {
      productId: product.id, variantId: variant?.id ?? null, slug: product.slug, name,
      updatedAt: JSON.stringify([product.updatedAt, target.updatedAt]), groups: new Map<string, ConsensusQuote[]>(), unit: target.unitOfSale,
    };
    const terms = JSON.stringify([key]);
    const evidence = item.groups.get(terms) ?? [];
    evidence.push({
      id: o.id, sourceName: o.source.name, sourceUrl: o.source.url, amount: Number(o.amount),
      matchScore: o.matchScore, basis: o.observedBasis, taxStatus, deliveryLocation,
      fetchedAt: o.fetchedAt, declaredAt: o.declaredAt, declaredDateOnly: o.declaredDateOnly,
    });
    item.groups.set(terms, evidence);
    targets.set(target.id, item);
  }
  // تاریخ اعلام منبع باید دقیقاً همان روز تقویمی تهران باشد.
  const maxAgeHours = Math.min(24, settings.priceStaleHours);
  if (maxAgeHours <= 0) return null;
  const rows = [...targets.values()].flatMap(({ groups, unit, ...target }) => {
    const decisions = [...groups.entries()].flatMap(([terms, evidence]) => {
      const result = consensusForProductTarget(evidence, unit, {
        now, maxAgeHours, productName: target.name,
        requireCurrentTehranDay: true, requireKnownTax: true, allowManual: false,
      });
      if (!result.ok || result.manual || result.used.length < MIN_SOURCES ||
          !Number.isSafeInteger(result.amount) || result.amount <= 0 || result.amount >= 1e14 ||
          result.amount < result.low || result.amount > result.high) return [];
      return [{
        amount: result.amount, unit: result.resolvedUnit, tax: result.taxStatus, delivery: result.deliveryLocation,
        terms, domains: result.used.map((r) => r.domain).sort(),
        evidence: evidence.map((q) => ({ id: q.id, amount: q.amount, declaredAt: q.declaredAt, fetchedAt: q.fetchedAt })),
      }];
    });
    if (!decisions.length) return [];
    // ممکن است چند گروه کارخانه‌ای جداگانه اجماع معتبر داشته باشند؛ برای هر محصول یک نرخ منتشر می‌شود:
    // گروهی با بیشترین منبع مستقل، سپس بیشترین شاهد، و در تساوی نرخ کمتر (محافظه‌کارانه) انتخاب می‌شود.
    const best = [...decisions].sort((a, b) =>
      b.domains.length - a.domains.length ||
      b.evidence.length - a.evidence.length ||
      a.amount - b.amount,
    )[0];
    return [{ ...target, ...best }];
  }).sort((a, b) => a.slug.localeCompare(b.slug) ||
    (a.variantId ?? "").localeCompare(b.variantId ?? "")).slice(0, MAX_PRICES);
  if (!rows.length) return null;
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran" }).format(now);
  const token = createHash("sha256").update(JSON.stringify([batchId, day, maxAgeHours, rows])).digest("hex");
  return { batchId, rows, token, maxAgeHours };
}

export async function publishReviewedMarketPrices(
  token: string,
  actor: Actor,
  options: { automatic?: boolean } = {},
) {
  const automatic = options.automatic === true;
  const sourceLabel = automatic ? AUTO_MARKET_SOURCE : MARKET_SOURCE;
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const reviewed = await reviewedMarketPreview(tx, now);
    if (!reviewed || reviewed.token !== token) return null;
    // اعتبار قیمت تا اجرای بعدی ربات + ۲ ساعت مهلت؛ اگر اجرای فردا خطا دهد قیمت منقضی و استعلامی می‌شود.
    const hourMs = 3600_000;
    const expiresAt = new Date(now.getTime() + Math.min(reviewed.maxAgeHours + 2, 48) * hourMs);
    for (const row of reviewed.rows) {
      const data = {
        priceMode: "FIXED" as const, priceAmount: row.amount, priceUnit: row.unit, priceSource: sourceLabel,
        pricePublished: true, priceUpdatedAt: now, priceExpiresAt: expiresAt,
      };
      if (row.variantId) await tx.productVariant.update({ where: { id: row.variantId }, data });
      else await tx.product.update({ where: { id: row.productId }, data });
      await tx.priceEntry.create({
        data: {
          productId: row.productId, variantId: row.variantId, amount: row.amount, unit: row.unit, currency: "TOMAN",
          origin: "SELLER", published: true, source: sourceLabel, createdById: actor.userId ?? null,
          effectiveAt: now, expiresAt, note: `${row.tax} / ${row.delivery} / ${row.domains.join(", ")}`,
        },
      });
    }
    await tx.auditLog.create({
      data: {
        ...actor, action: ACTION, entity: "PriceQuote", entityId: reviewed.batchId,
        meta: { automatic, rows: reviewed.rows.map(({ productId, variantId, amount, unit, tax, delivery, domains, evidence }) =>
          ({ productId, variantId, amount, unit, tax, delivery, domains, quoteIds: evidence.map((q) => q.id) })) },
      },
    });
    return { count: reviewed.rows.length, slugs: [...new Set(reviewed.rows.map((r) => r.slug))] };
  }, { isolationLevel: "Serializable", timeout: 15_000 });
}
