import { prisma } from "@/lib/db";
import { formatJalali } from "@/lib/format";

export type PriceHistoryPoint = {
  id: string;
  productName: string;
  amount: number;
  unit: string;
  source: string | null;
  effectiveAtIso: string;
  effectiveAtLabel: string;
};

/**
 * دریافت تاریخچهٔ واقعی قیمت‌های منتشرشده برای یک گروه محصول از جدول PriceEntry
 * در نبود رکورد واقعی، آرایهٔ خالی برمی‌گرداند تا هرگز نمودار ساختگی رسم نشود.
 */
export async function getCategoryPriceHistory(categorySlug: string): Promise<PriceHistoryPoint[]> {
  try {
    const category = await prisma.category.findFirst({
      where: { slug: categorySlug, isActive: true },
      select: { id: true },
    });
    if (!category) return [];

    const products = await prisma.product.findMany({
      where: { categoryId: category.id, isActive: true },
      select: { id: true, name: true },
    });
    if (!products.length) return [];

    const productNameById = new Map(products.map((p) => [p.id, p.name]));
    const productIds = products.map((p) => p.id);

    const entries = await prisma.priceEntry.findMany({
      where: {
        published: true,
        productId: { in: productIds },
      },
      orderBy: { effectiveAt: "asc" },
      take: 180,
      select: {
        id: true,
        productId: true,
        amount: true,
        unit: true,
        source: true,
        effectiveAt: true,
      },
    });

    return entries
      .map((entry) => {
        const num = Number(entry.amount.toString());
        if (!Number.isFinite(num) || num <= 0) return null;
        const dt = entry.effectiveAt instanceof Date ? entry.effectiveAt : new Date(entry.effectiveAt);
        return {
          id: entry.id,
          productName: productNameById.get(entry.productId) ?? "محصول",
          amount: num,
          unit: entry.unit,
          source: entry.source ?? null,
          effectiveAtIso: dt.toISOString(),
          effectiveAtLabel: formatJalali(dt),
        };
      })
      .filter((item): item is PriceHistoryPoint => Boolean(item));
  } catch {
    return [];
  }
}
