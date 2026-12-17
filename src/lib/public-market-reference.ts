import { prisma } from "@/lib/db";
import {
  asBasis,
  detectDeliveryLocation,
  detectTaxStatus,
  isExactMarketTarget,
  sanitizeBasisWithAmount,
  SOURCE_METADATA,
  type BotProduct,
} from "@/lib/price-bot";
import {
  consensusForProductTarget,
  MANUAL_SCORE,
  MIN_MATCH_SCORE,
  siteKeyOf,
  type ConsensusQuote,
  type DeliveryLocation,
} from "@/lib/price-consensus";

export type PublicMarketReference = {
  key: string;
  label: string;
  amount: number;
  unit: string;
  checkedAt: Date;
  sourceDomains: string[];
  delivery: DeliveryLocation;
};

// A reversible, explicitly reviewed pilot list. Product slug alone applies only to
// products without active variants; a variant requires product-slug:SKU.
export function reviewedMarketKeys(value: string | undefined): Set<string> {
  return new Set((value ?? "").split(/[,\n]+/).map((part) => part.trim()).filter(Boolean).slice(0, 100));
}

type MarketTarget = BotProduct & { key: string; label: string; unitOfSale: string };
type MarketRow = {
  id: string;
  rawLabel: string;
  amount: unknown;
  matchScore: number;
  basis: string | null;
  fetchedAt: Date;
  declaredAt: Date | null;
  declaredDateOnly: boolean;
  unit: string;
  source: { url: string; name: string };
};

export function projectMarketReference(
  target: MarketTarget,
  rows: readonly MarketRow[],
  checkedAt: Date,
  now: Date,
): PublicMarketReference | null {
  const age = now.getTime() - checkedAt.getTime();
  if (!Number.isFinite(age) || age < 0 || age > 24 * 3600_000) return null;
  const quotes: ConsensusQuote[] = [];
  for (const row of rows) {
    if (
      row.unit !== "تومان" || row.matchScore < MIN_MATCH_SCORE || row.matchScore >= MANUAL_SCORE ||
      !row.declaredAt || !isExactMarketTarget(row.rawLabel, target)
    ) continue;
    const domain = siteKeyOf(row.source.url);
    const source = Object.hasOwn(SOURCE_METADATA, domain) ? SOURCE_METADATA[domain] : null;
    const amount = Number(row.amount);
    const basis = sanitizeBasisWithAmount(asBasis(row.basis), amount);
    if (!row.source.url.startsWith("https://") || !source || !basis || !Number.isSafeInteger(amount) || amount <= 0) continue;
    const rowTax = detectTaxStatus(row.rawLabel);
    const rowDelivery = detectDeliveryLocation(row.rawLabel);
    const sourceUrl = "https://" + domain;
    quotes.push({
      id: row.id, sourceUrl, sourceName: row.source.name, amount, basis, matchScore: row.matchScore,
      taxStatus: rowTax === "UNKNOWN" ? source.defaultTaxStatus : rowTax,
      deliveryLocation: rowDelivery === "UNKNOWN" ? source.defaultDeliveryLocation : rowDelivery,
      fetchedAt: row.fetchedAt, declaredAt: row.declaredAt, declaredDateOnly: row.declaredDateOnly,
    });
  }

  // This public reference quotes before VAT. Do not mix in including-VAT observations.
  const comparable = quotes.filter((quote) => quote.taxStatus === "EXCLUDED");
  const locations: DeliveryLocation[] = ["TEHRAN_WAREHOUSE", "FACTORY", "DESTINATION", "UNKNOWN"];
  const decisions = locations.map((location) => consensusForProductTarget(
    comparable.filter((quote) => quote.deliveryLocation === location),
    target.unitOfSale,
    { now, maxAgeHours: 24, productName: target.name, requireKnownTax: true, requireCurrentTehranDay: true },
  )).flatMap((decision) => decision.ok && !decision.manual && decision.amount > 0 ? [decision] : []);
  const result = decisions.sort((left, right) => right.used.length - left.used.length)[0] ?? null;
  return result ? {
    key: target.key,
    label: target.label,
    amount: result.amount,
    unit: result.resolvedUnit,
    checkedAt,
    delivery: result.deliveryLocation,
    sourceDomains: result.used.map(({ domain }) => domain),
  } : null;
}

export async function getPublicMarketReferences(productId: string, slug: string, now = new Date()): Promise<PublicMarketReference[]> {
  const keys = reviewedMarketKeys(process.env.PUBLIC_CATALOG_MARKET_KEYS);
  if (!keys.has(slug) && ![...keys].some((key) => key.startsWith(`${slug}:`))) return [];

  try {
    const [product, latestRun] = await Promise.all([
      prisma.product.findFirst({
        where: { id: productId, slug, isActive: true, category: { isActive: true } },
        select: {
          id: true, slug: true, name: true, unitOfSale: true, dimensions: true, standard: true,
          manufacturer: true, brand: true, thicknessMm: true, widthMm: true, lengthMm: true,
          variants: {
            where: { isActive: true },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
            select: {
              id: true, sku: true, displayTitle: true, unitOfSale: true, dimensions: true, standard: true,
              manufacturer: true, thicknessMm: true, widthMm: true, lengthMm: true,
            },
          },
        },
      }),
      prisma.auditLog.findFirst({
        where: { entity: "PriceQuote", action: "price_bot.run", entityId: { not: null } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { entityId: true, createdAt: true },
      }),
    ]);
    if (!product || !latestRun?.entityId) return [];

    const targets: MarketTarget[] = [];
    if (!product.variants.length && keys.has(slug)) {
      targets.push({
        ...product, key: slug, label: product.name, variantId: null,
        thicknessMm: product.thicknessMm?.toString(), widthMm: product.widthMm?.toString(), lengthMm: product.lengthMm?.toString(),
      });
    } else {
      for (const variant of product.variants) {
        const key = `${slug}:${variant.sku}`;
        if (!keys.has(key)) continue;
        targets.push({
          ...variant, id: productId, slug, variantId: variant.id, key,
          name: `${product.name} ${variant.displayTitle}`, label: `${variant.displayTitle} · ${variant.sku}`,
          manufacturer: variant.manufacturer ?? product.manufacturer, brand: product.brand,
          dimensions: variant.dimensions ?? product.dimensions, standard: variant.standard ?? product.standard,
          thicknessMm: (variant.thicknessMm ?? product.thicknessMm)?.toString(),
          widthMm: (variant.widthMm ?? product.widthMm)?.toString(),
          lengthMm: (variant.lengthMm ?? product.lengthMm)?.toString(),
        });
      }
    }
    const selected = targets.slice(0, 12);
    if (!selected.length) return [];

    const rows = await prisma.priceQuote.findMany({
      where: {
        productId, batchId: latestRun.entityId, status: "PENDING", unit: "تومان",
        matchScore: { gte: MIN_MATCH_SCORE, lt: MANUAL_SCORE },
        declaredAt: { not: null },
        fetchedAt: { gte: new Date(now.getTime() - 24 * 3600_000), lte: now },
        source: { isActive: true, lastError: null },
        ...(selected[0].variantId === null
          ? { variantId: null }
          : { variantId: { in: selected.flatMap((target) => target.variantId ? [target.variantId] : []) }, variant: { productId, isActive: true } }),
      },
      orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }, { id: "desc" }],
      take: 1000,
      select: {
        id: true, variantId: true, rawLabel: true, amount: true, matchScore: true, basis: true,
        fetchedAt: true, declaredAt: true, declaredDateOnly: true, unit: true,
        source: { select: { name: true, url: true } },
      },
    });
    return selected.flatMap((target) => {
      const row = projectMarketReference(target, rows.filter((entry) => entry.variantId === target.variantId), latestRun.createdAt, now);
      return row ? [row] : [];
    });
  } catch {
    // Market reference is optional; do not make catalog pages fail if it is unavailable.
    return [];
  }
}
