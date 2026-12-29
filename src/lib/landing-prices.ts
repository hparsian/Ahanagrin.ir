import { prisma } from "@/lib/db";
import { displayPrice } from "@/lib/catalog";
import { formatMoney, formatJalali } from "@/lib/format";
import type { PublicSettings } from "@/lib/settings";

export type LandingPriceRow = {
  key: string;
  productSlug: string;
  title: string;
  subtitle: string | null;
  priceText: string;
  sheetEstimate?: string;
  updatedAt: Date | null;
};

export type LandingPriceTable = {
  rows: LandingPriceRow[];
  updatedAtText: string | null;
  /** تازه‌ترین زمان به‌روزرسانی نرخ‌های نمایش‌داده‌شده؛ مبنای تاریخ عنوان و dateModified. */
  latestUpdatedAt: Date | null;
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
        select: { id: true, displayTitle: true, dimensions: true, thicknessMm: true, widthMm: true, lengthMm: true, ...priceSelect },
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
      const weight = variant.priceUnit === "کیلوگرم" && product.slug.startsWith("ورق-سیاه")
        ? sheetWeight(Number(variant.widthMm), Number(variant.lengthMm), Number(variant.thicknessMm)) : null;
      rows.push({
        key: variant.id,
        ...(weight ? { sheetEstimate: formatMoney(Math.round(weight * Number(variant.priceAmount)), settings.currency) } : {}),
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
  return { rows: shown, updatedAtText: latest ? formatJalali(latest, true) : null, latestUpdatedAt: latest };
}

/**
 * ورودی جدول نرخ هر صفحهٔ فرود؛ صفحه، متادیتا و نقشهٔ سایت از یک تعریف استفاده می‌کنند.
 * فقط گروه اصلی صفحه؛ گروه‌های مرتبط مقایسه‌ای (مثلاً ورق روغنی در صفحهٔ ورق استیل) نرخ نمی‌گیرند.
 */
export function landingPriceInput(page: {
  slug: string;
  relatedCategorySlugs: string[];
  productSlugs?: string[] | null;
}): { productSlugs: string[]; categorySlugs: string[] } {
  return {
    productSlugs: page.productSlugs ?? [],
    categorySlugs: page.relatedCategorySlugs.includes(page.slug)
      ? [page.slug]
      : page.relatedCategorySlugs.slice(0, 1),
  };
}

/** تاریخ شمسی روز (مثلاً «۴ دی ۱۴۰۵») به وقت تهران. */
export function jalaliDay(date: Date): string {
  return formatJalali(date, false);
}

/**
 * عنوان سئو با تاریخ روز نرخ‌ها، فقط وقتی صفحه نرخ فعال دارد.
 * تاریخ از آخرین به‌روزرسانی واقعی نرخ می‌آید، نه از ساعت درخواست؛ پس عنوان هیچ‌وقت تاریخی جلوتر از داده نشان نمی‌دهد.
 * «قیمت قوطی پروفیل امروز | …» → «قیمت قوطی پروفیل امروز ۴ دی ۱۴۰۵ | …»
 * «قیمت ورق استیل ۳۰۴ | …» → «قیمت ورق استیل ۳۰۴ امروز ۴ دی ۱۴۰۵ | …»
 * «خرید پروفیل و قوطی | …» → «خرید پروفیل و قوطی | قیمت امروز ۴ دی ۱۴۰۵»
 */
export function datedPriceTitle(metaTitle: string, latestUpdatedAt: Date | null): string {
  if (!latestUpdatedAt) return metaTitle;
  const day = jalaliDay(latestUpdatedAt);
  if (metaTitle.includes(day)) return metaTitle;
  const sep = metaTitle.indexOf(" | ");
  const head = sep >= 0 ? metaTitle.slice(0, sep) : metaTitle;
  const tail = sep >= 0 ? metaTitle.slice(sep) : "";
  if (head.includes("امروز")) return `${head.replace("امروز", `امروز ${day}`)}${tail}`;
  if (head.trim().startsWith("قیمت")) return `${head} امروز ${day}${tail}`;
  return `${head} | قیمت امروز ${day}`;
}

/** عنوان صفحهٔ قیمت هر گروه؛ تاریخ فقط از آخرین به‌روزرسانی واقعی نرخ‌های همان گروه می‌آید. */
export function groupPriceTitle(name: string, latest: Date | null): string {
  return latest ? `قیمت ${name} امروز ${jalaliDay(latest)}` : `قیمت روز ${name}`;
}

/** تازه‌ترین زمان انتشار نرخ معتبر در کل سایت (برای صفحهٔ /prices). */
export async function latestPublishedPriceAt(settings: PublicSettings): Promise<Date | null> {
  if (!settings.pricesEnabled) return null;
  const now = new Date();
  const where = {
    pricePublished: true,
    priceMode: "FIXED" as const,
    priceAmount: { not: null },
    // همان قاعدهٔ displayPrice: نرخ کهنه‌تر از priceStaleHours یا منقضی‌شده حساب نمی‌شود.
    priceUpdatedAt: { gte: new Date(now.getTime() - settings.priceStaleHours * 3600 * 1000) },
    OR: [{ priceExpiresAt: null }, { priceExpiresAt: { gt: now } }],
  };
  const [variant, product] = await Promise.all([
    prisma.productVariant.findFirst({
      where: { ...where, isActive: true, product: { isActive: true } },
      orderBy: { priceUpdatedAt: "desc" },
      select: { priceUpdatedAt: true },
    }),
    prisma.product.findFirst({
      where: { ...where, isActive: true },
      orderBy: { priceUpdatedAt: "desc" },
      select: { priceUpdatedAt: true },
    }),
  ]);
  const dates = [variant?.priceUpdatedAt, product?.priceUpdatedAt].filter((d): d is Date => d instanceof Date);
  return dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : null;
}

/**
 * کمترین نرخ فعال (همان قاعدهٔ `displayPrice`) برای هر محصول؛ برای فهرست‌های کوتاه نمونه‌محصول.
 * محصولی که نرخ فعال ندارد در نتیجه نیست و باید «استعلام قیمت» نشان دهد.
 */
export async function getLowestActivePrices(
  productSlugs: string[],
  settings: PublicSettings,
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const slugs = productSlugs.map((s) => s.trim()).filter(Boolean);
  if (!settings.pricesEnabled || !slugs.length) return result;
  const products = await prisma.product.findMany({
    where: { isActive: true, slug: { in: slugs } },
    select: {
      slug: true,
      ...priceSelect,
      variants: {
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
        select: priceSelect,
      },
    },
  });
  for (const product of products) {
    // Only compare prices quoted in the same unit (kg vs sheet/branch would mislead).
    let best: { amount: number; text: string; unit: string | null } | null = null;
    for (const fields of [...product.variants, product]) {
      const price = activePrice(fields, settings);
      if (price.kind !== "price" || fields.priceAmount == null) continue;
      if (best && best.unit !== fields.priceUnit) continue;
      const amount = Number(fields.priceAmount);
      if (!best || amount < best.amount) best = { amount, text: price.text, unit: fields.priceUnit };
    }
    if (best) result.set(product.slug, best.text);
  }
  return result;
}

export function sheetWeight(width: number, length: number, thickness: number) {
  if (![width, length, thickness].every(n => Number.isFinite(n) && n > 0)) return null;
  return width * length * thickness * 7.85 / 1e6;
}
