import { prisma } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { tehranDay, type PriceHistoryPoint, type PriceHistorySeries } from "@/lib/price-series";

const DAY_MS = 86_400_000;
const LOOKBACK_DAYS = 90;

/** One explicitly labelled reference, never a category average or mixed-unit series. */
export async function getReferencePriceHistory(
  categorySlugs: readonly string[],
  now = new Date(),
): Promise<PriceHistorySeries | null> {
  const throughDay = tehranDay(now);
  // One extra UTC day includes the earliest local day across the offset boundary.
  const since = new Date(now.getTime() - LOOKBACK_DAYS * DAY_MS);
  try {
    const sharedWhere = {
      published: true,
      amount: { gt: 0 },
      source: { not: null },
      effectiveAt: { gte: since, lte: now },
    };
    const recent = await prisma.priceEntry.findFirst({
      where: {
        ...sharedWhere,
        AND: [{ source: { not: "" } }, { unit: { not: "" } }],
        product: { isActive: true, category: { isActive: true, slug: { in: [...categorySlugs] } } },
        OR: [
          { variant: { isActive: true } },
          { variantId: null, product: { variants: { none: { isActive: true } } } },
        ],
      },
      orderBy: [{ effectiveAt: "desc" }, { id: "desc" }],
      select: {
        productId: true,
        variantId: true,
        unit: true,
        source: true,
        product: { select: { name: true } },
        variant: { select: { displayTitle: true, manufacturer: true } },
      },
    });
    if (!recent?.source?.trim()) return null;

    const entries = await prisma.priceEntry.findMany({
      where: {
        ...sharedWhere,
        source: recent.source,
        productId: recent.productId,
        variantId: recent.variantId,
        unit: recent.unit,
      },
      orderBy: [{ effectiveAt: "desc" }, { id: "desc" }],
      take: 1000,
      select: { id: true, amount: true, effectiveAt: true },
    });

    const byDay = new Map<number, PriceHistoryPoint>();
    for (const entry of entries) {
      const dt = new Date(entry.effectiveAt);
      const day = tehranDay(dt);
      const amount = Number(entry.amount);
      if (day <= throughDay - LOOKBACK_DAYS || byDay.has(day) || !Number.isFinite(amount) || amount <= 0) continue;
      byDay.set(day, { id: entry.id, amount, day, dateLabel: formatJalali(dt) });
    }
    const label = [...new Set([recent.product.name, recent.variant?.displayTitle, recent.variant?.manufacturer].filter(Boolean))].join(" · ");
    return byDay.size ? {
      label,
      unit: recent.unit,
      throughDay,
      points: [...byDay.values()].reverse(),
    } : null;
  } catch {
    return null;
  }
}
