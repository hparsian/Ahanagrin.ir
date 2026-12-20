import { prisma } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { isMarketPriceSource, MARKET_SERIES_LABEL } from "@/lib/market-price-labels";
import { tehranDay, type PriceHistoryPoint, type PriceHistorySeries } from "@/lib/price-series";

const DAY_MS = 86_400_000;
const LOOKBACK_DAYS = 90;
const MAX_ARCHIVE_ROWS = 900;

type ArchiveRow = {
  id: string;
  productId: string;
  variantId: string | null;
  amount: unknown;
  unit: string;
  source: string | null;
  origin: string | null;
  currency: string | null;
  effectiveAt: Date;
  expiresAt: Date | null;
  product: { name: string };
  variant: { displayTitle: string; manufacturer: string | null } | null;
};

function recordedBasis(unit: string, currency: string | null): { currencyLabel: "ریال" | "تومان"; unit: string } | null {
  const currencyLabel = currency === "TOMAN" ? "تومان" : currency === "RIAL" ? "ریال" : null;
  if (!currencyLabel) return null;
  const basis = unit.trim();
  const explicit = /^(تومان|ریال)\s*\/\s*(.+)$/.exec(basis);
  if (explicit && explicit[1] !== currencyLabel) return null;
  const physicalUnit = (explicit ? explicit[2] : basis).trim();
  if (!physicalUnit || /(تومان|ریال)/.test(physicalUnit)) return null;
  return { currencyLabel, unit: physicalUnit };
}

function sharedHistoryQuery(now: Date) {
  return {
    where: {
      published: true,
      origin: { in: ["SELLER", "MARKET"] },
      currency: { in: ["TOMAN", "RIAL"] },
      amount: { gt: 0 },
      source: { not: null },
      AND: [{ source: { not: "" } }, { unit: { not: "" } }],
      effectiveAt: { gte: new Date(now.getTime() - LOOKBACK_DAYS * DAY_MS), lte: now },
    },
    orderBy: [{ effectiveAt: "desc" as const }, { id: "desc" as const }],
    take: MAX_ARCHIVE_ROWS,
    select: {
      id: true,
      productId: true,
      variantId: true,
      amount: true,
      unit: true,
      source: true,
      origin: true,
      currency: true,
      effectiveAt: true,
      expiresAt: true,
      product: { select: { name: true } },
      variant: { select: { displayTitle: true, manufacturer: true } },
    },
  };
}

/** Input is ordered newest first by effective timestamp, then a stable ID tie-breaker. */
function collectSeries(rows: readonly ArchiveRow[], now: Date) {
  const throughDay = tehranDay(now);
  const groups = new Map<string, {
    variantId: string | null;
    series: Omit<PriceHistorySeries, "points">;
    points: Map<number, PriceHistoryPoint>;
  }>();
  for (const row of rows) {
    const source = row.source?.trim();
    if (!source || (row.variantId !== null && !row.variant)) continue;
    // Exact bot labels identify older market rows stored before explicit MARKET origin.
    const marketRow = isMarketPriceSource(source);
    if (row.origin !== "SELLER" && (row.origin !== "MARKET" || !marketRow)) continue;
    const kind = marketRow ? "market" : "seller";
    const basis = recordedBasis(row.unit, row.currency);
    if (!basis) continue;

    const dt = row.effectiveAt;
    const ts = dt.getTime();
    if (!Number.isFinite(ts) || ts > now.getTime() || (row.expiresAt !== null && row.expiresAt.getTime() <= ts)) continue;
    const day = tehranDay(dt);
    if (day < throughDay - LOOKBACK_DAYS + 1) continue;

    const amount = Number(row.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0) continue;
    // قیمت خودکار ربات و قیمت تأییدشدهٔ مدیر یک سری روزانهٔ پیوستهٔ بازار می‌سازند
    // تا نمودار روزهای متوالی با تغییر برچسب انتشار قطع نشود.
    const sourceKey = marketRow ? null : source;
    const sourceLabel = marketRow ? MARKET_SERIES_LABEL : source;
    const key = JSON.stringify([row.productId, row.variantId, basis.currencyLabel, basis.unit, kind, sourceKey]);
    let group = groups.get(key);
    if (!group) {
      const label = [...new Set([row.product.name, row.variant?.displayTitle, row.variant?.manufacturer].filter(Boolean))].join(" · ");
      group = { variantId: row.variantId, series: { label, source: sourceLabel, kind, throughDay, ...basis }, points: new Map() };
      groups.set(key, group);
    }
    if (!group.points.has(day)) group.points.set(day, { id: row.id, amount, day, dateLabel: formatJalali(dt) });
  }
  return [...groups.values()].flatMap(({ variantId, series, points }) =>
    points.size >= 2 ? [{ variantId, series: { ...series, points: [...points.values()].reverse() } }] : [],
  );
}

/** One recorded reference with an eligible multi-day series, never a category average. */
export async function getReferencePriceHistory(categorySlugs: readonly string[], now = new Date()): Promise<PriceHistorySeries | null> {
  const query = sharedHistoryQuery(now);
  try {
    const rows = await prisma.priceEntry.findMany({
      ...query,
      where: {
        ...query.where,
        product: { isActive: true, category: { isActive: true, slug: { in: [...categorySlugs] } } },
        OR: [
          { variant: { isActive: true } },
          { variantId: null, product: { variants: { none: { isActive: true } } } },
        ],
      },
    });
    return collectSeries(rows, now)[0]?.series ?? null;
  } catch {
    return null;
  }
}

/** Best eligible archive per exact sellable target. No base/variant fallbacks. */
export async function getProductPriceHistories(
  productId: string,
  variantIds: readonly string[],
  now = new Date(),
): Promise<{ variantId: string | null; series: PriceHistorySeries }[]> {
  const query = sharedHistoryQuery(now);
  try {
    const rows = await prisma.priceEntry.findMany({
      ...query,
      where: {
        ...query.where,
        productId,
        product: { isActive: true, category: { isActive: true } },
        ...(variantIds.length > 0
          ? { variantId: { in: variantIds.slice(0, 12) }, variant: { isActive: true } }
          : { variantId: null }),
      },
    });
    const byVariant = new Map<string | null, PriceHistorySeries>();
    for (const { variantId, series } of collectSeries(rows, now)) {
      if (!byVariant.has(variantId)) byVariant.set(variantId, series);
    }
    return [...byVariant.entries()].map(([variantId, series]) => ({ variantId, series }));
  } catch {
    return [];
  }
}
