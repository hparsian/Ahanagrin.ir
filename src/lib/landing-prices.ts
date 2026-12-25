import { prisma } from "@/lib/db";
import { displayPrice } from "@/lib/catalog";
import { formatJalali } from "@/lib/format";
import type { PublicSettings } from "@/lib/settings";

export type LandingPriceRow = {
  key: string;
  productSlug: string;
  title: string;
  subtitle: string | null;
  priceText: string;
  updatedAt: Date | null;
};

export type LandingPriceTable = {
  rows: LandingPriceRow[];
  updatedAtText: string | null;
};

const priceSelect = {
  priceMode: true,
  priceAmount: true,
  priceUnit: true,
  pricePublished: true,
  priceUpdatedAt: true,
  priceExpiresAt: true,
} as const;

type PriceFields = {
  priceMode: Parameters<typeof displayPrice>[0]["priceMode"];
  priceAmount: { toString(): string } | null;
  priceUnit: string | null;
  pricePublished: boolean;
  priceUpdatedAt: Date | null;
  priceExpiresAt: Date | null;
};

function activePrice(fields: PriceFields, settings: PublicSettings) {
  return displayPrice(
    {
      priceMode: fields.priceMode,
      pricePublished: fields.pricePublished,
      priceAmount: fields.priceAmount == null ? null : String(fields.priceAmount),
      priceUpdatedAt: fields.priceUpdatedAt,
      priceExpiresAt: fields.priceExpiresAt ?? null,
      priceUnit: fields.priceUnit,
    },
    settings,
  );
}

/**
 * نرخ‌های فعال (منتشرشده، تاریخ‌دار و منقضی‌نشده) برای صفحه‌های فرود قیمت‌محور.
 * اگر صفحه فهرست محصول مشخص دارد فقط همان محصولات، وگرنه محصولات گروه‌های مرتبط.
 * همان قاعدهٔ `displayPrice` صفحهٔ /prices اعمال می‌شود؛ نرخ منقضی هرگز نمایش داده نمی‌شود.
 */
export async function getLandingPriceTable(
  input: { productSlugs: string[]; categorySlugs: string[]; limit?: number },
  settings: PublicSettings,
): Promise<LandingPriceTable | null> {
  if (!settings.pricesEnabled) return null;
  const productSlugs = input.productSlugs.map((s) => s.trim()).filter(Boolean);
  const categorySlugs = input.categorySlugs.map((s) => s.trim()).filter(Boolean);
  if (!productSlugs.length && !categorySlugs.length) return null;
  const limit = input.limit ?? 8;

  const products = await prisma.product.findMany({
    where: productSlugs.length
      ? { isActive: true, slug: { in: productSlugs } }
      : { isActive: true, category: { slug: { in: categorySlugs } } },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    take: 60,
    select: {
      id: true,
      slug: true,
      name: true,
      dimensions: true,
      ...priceSelect,
      variants: {
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
        select: { id: true, displayTitle: true, dimensions: true, ...priceSelect },
      },
    },
  });

  const order = new Map(productSlugs.map((slug, index) => [slug, index]));
  if (productSlugs.length) {
    products.sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0));
  }

  const rows: LandingPriceRow[] = [];
  for (const product of products) {
    let hasVariantPrice = false;
    for (const variant of product.variants) {
      const price = activePrice(variant, settings);
      if (price.kind !== "price") continue;
      hasVariantPrice = true;
      rows.push({
        key: variant.id,
        productSlug: product.slug,
        title: `${product.name} — ${variant.displayTitle}`,
        subtitle: variant.dimensions ?? product.dimensions,
        priceText: price.text,
        updatedAt: price.updatedAt,
      });
    }
    if (!hasVariantPrice) {
      const price = activePrice(product, settings);
      if (price.kind === "price") {
        rows.push({
          key: product.id,
          productSlug: product.slug,
          title: product.name,
          subtitle: product.dimensions,
          priceText: price.text,
          updatedAt: price.updatedAt,
        });
      }
    }
  }

  if (!rows.length) return null;
  const shown = rows.slice(0, limit);
  const latest = shown.reduce<Date | null>(
    (acc, row) => (row.updatedAt && (!acc || row.updatedAt > acc) ? row.updatedAt : acc),
    null,
  );
  return { rows: shown, updatedAtText: latest ? formatJalali(latest, true) : null };
}
