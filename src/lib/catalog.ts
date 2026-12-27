import { cache } from "react";
import type { AvailabilityStatus, PriceMode } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { PublicSettings } from "@/lib/settings";
import { AVAILABILITY_LABEL, QUOTE_CTA } from "@/lib/constants";
import { formatMoney, formatNumber } from "@/lib/format";

export type CategoryCard = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  tagline: string | null;
  description: string | null;
  iconKey: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  productCount: number;
  featured: boolean;
};

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  standard: string | null;
  dimensions: string | null;
  unitOfSale: string;
  availability: AvailabilityStatus;
  priceMode: PriceMode;
  priceAmount: string | null;
  priceUnit: string | null;
  pricePublished: boolean;
  priceUpdatedAt: Date | null;
  priceExpiresAt: Date | null;
  category: { id: string; name: string; slug: string; iconKey: string | null };
  image: { url: string; alt: string } | null;
  featured: boolean;
  variantCount: number;
  /** نرخ‌های منتشرشدهٔ سایزها؛ کارت وقتی محصول خودش نرخ فعال ندارد کمترین نرخ فعال سایز را «از …» نشان می‌دهد. */
  variantPrices?: VariantPriceFields[];
};

export type VariantPriceFields = Pick<
  ProductCardData,
  "priceMode" | "pricePublished" | "priceAmount" | "priceUpdatedAt" | "priceUnit" | "priceExpiresAt"
>;

export type ProductVariantSpecValue = {
  key: string;
  label: string;
  value: string;
  unit: string | null;
};

export type ProductVariantDetail = {
  id: string;
  sku: string;
  displayTitle: string;
  manufacturer: string | null;
  standard: string | null;
  dimensions: string | null;
  thicknessMm: string | null;
  lengthMm: string | null;
  widthMm: string | null;
  unitWeightKg: string | null;
  unitOfSale: string;
  availability: AvailabilityStatus;
  priceMode: PriceMode;
  priceAmount: string | null;
  priceUnit: string | null;
  pricePublished: boolean;
  priceUpdatedAt: Date | null;
  priceExpiresAt: Date | null;
  priceSource: string | null;
  isDefault: boolean;
  specs: Record<string, string>;
  specValues: ProductVariantSpecValue[];
};

export type ProductDetail = ProductCardData & {
  updatedAt?: Date | null;
  priceSource?: string | null;
  description: string;
  application: string | null;
  manufacturer: string | null;
  thicknessMm: string | null;
  lengthMm: string | null;
  widthMm: string | null;
  unitWeightKg: string | null;
  specs: Record<string, string>;
  specificationFields: {
    key: string;
    label: string;
    unit: string | null;
    type: string;
    options: string[];
    helpText?: string | null;
    showInCard?: boolean;
  }[];
  variants: ProductVariantDetail[];
  images: { url: string; alt: string }[];
  related: ProductCardData[];
  categoryDescription: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  tags: string[];
};

const cardSelect = {
  id: true,
  slug: true,
  name: true,
  brand: true,
  standard: true,
  dimensions: true,
  unitOfSale: true,
  availability: true,
  priceMode: true,
  priceAmount: true,
  priceUnit: true,
  pricePublished: true,
  priceUpdatedAt: true,
  priceExpiresAt: true,
  featured: true,
  category: { select: { id: true, name: true, slug: true, iconKey: true } },
  images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 1 },
  _count: { select: { variants: { where: { isActive: true } } } },
  variants: {
    where: { isActive: true, pricePublished: true, priceMode: "FIXED", priceAmount: { not: null } },
    orderBy: { sortOrder: "asc" },
    take: 80,
    select: {
      priceMode: true,
      priceAmount: true,
      priceUnit: true,
      pricePublished: true,
      priceUpdatedAt: true,
      priceExpiresAt: true,
    },
  },
} as const;

type RawCard = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  standard: string | null;
  dimensions: string | null;
  unitOfSale: string;
  availability: AvailabilityStatus;
  priceMode: PriceMode;
  priceAmount: unknown;
  priceUnit: string | null;
  pricePublished: boolean;
  priceUpdatedAt: Date | null;
  priceExpiresAt?: Date | null;
  featured: boolean;
  category: { id: string; name: string; slug: string; iconKey: string | null };
  images: { url: string; alt: string }[];
  _count?: { variants?: number };
  variants?: {
    priceMode: PriceMode;
    priceAmount: unknown;
    priceUnit: string | null;
    pricePublished: boolean;
    priceUpdatedAt: Date | null;
    priceExpiresAt?: Date | null;
  }[];
};

function mapCard(row: RawCard): ProductCardData {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    standard: row.standard,
    dimensions: row.dimensions,
    unitOfSale: row.unitOfSale,
    availability: row.availability,
    priceMode: row.priceMode,
    priceAmount: row.priceAmount == null ? null : String(row.priceAmount),
    priceUnit: row.priceUnit,
    pricePublished: row.pricePublished,
    priceUpdatedAt: row.priceUpdatedAt,
    priceExpiresAt: row.priceExpiresAt ?? null,
    featured: row.featured,
    category: row.category,
    image: row.images[0] ?? null,
    variantCount: row._count?.variants ?? 0,
    variantPrices: (row.variants ?? []).map((variant) => ({
      priceMode: variant.priceMode,
      priceAmount: variant.priceAmount == null ? null : String(variant.priceAmount),
      priceUnit: variant.priceUnit,
      pricePublished: variant.pricePublished,
      priceUpdatedAt: variant.priceUpdatedAt,
      priceExpiresAt: variant.priceExpiresAt ?? null,
    })),
  };
}

/**
 * نرخ نمایشی کارت محصول: نرخ خود محصول، وگرنه کمترین نرخ فعال سایزها (هم‌واحد با اولین نرخ فعال) با پیشوند «از».
 * همان قاعدهٔ انقضای `displayPrice` برای هر سایز اعمال می‌شود.
 */
export function cardDisplayPrice(product: ProductCardData, settings: PublicSettings): PriceDisplay & { fromVariants: boolean } {
  const own = displayPrice(product, settings);
  if (own.kind === "price" || !product.variantPrices?.length) return { ...own, fromVariants: false };
  let best: { amount: number; unit: string | null; price: PriceDisplay } | null = null;
  for (const variant of product.variantPrices) {
    const price = displayPrice(variant, settings);
    if (price.kind !== "price" || variant.priceAmount == null) continue;
    if (best && best.unit !== variant.priceUnit) continue;
    const amount = Number(variant.priceAmount);
    if (!best || amount < best.amount) best = { amount, unit: variant.priceUnit, price };
  }
  if (!best) return { ...own, fromVariants: false };
  return { ...best.price, text: `از ${best.price.text}`, fromVariants: true };
}

export const getCategories = cache(async (): Promise<CategoryCard[]> => {
  const rows = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      shortName: true,
      tagline: true,
      description: true,
      iconKey: true,
      imageUrl: true,
      imageAlt: true,
      featured: true,
      _count: { select: { products: { where: { isActive: true } } } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.shortName,
    tagline: row.tagline,
    description: row.description,
    iconKey: row.iconKey,
    imageUrl: row.imageUrl,
    imageAlt: row.imageAlt,
    productCount: row._count.products,
    featured: row.featured,
  }));
});

export const getFeaturedCategories = cache(async (): Promise<CategoryCard[]> => {
  const all = await getCategories();
  const featured = all.filter((c) => c.featured);
  return featured.length >= 3 ? featured.slice(0, 6) : all.slice(0, 6);
});

export type ProductSort = "featured" | "newest" | "name";

export type CategoryFilterInput = {
  q?: string;
  availability?: AvailabilityStatus;
  standard?: string;
  sort?: ProductSort;
};

export const getCategoryBySlug = cache(async (slug: string) => {
  const category = await prisma.category.findFirst({
    where: { slug, isActive: true },
    include: {
      parent: { select: { name: true, slug: true } },
      children: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      specFields: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!category) return null;

  const products = await prisma.product.findMany({
    where: { categoryId: category.id, isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: cardSelect,
  });

  const standards = Array.from(
    new Set(products.map((p) => p.standard?.trim()).filter((s): s is string => Boolean(s))),
  );

  return { ...category, products: products.map(mapCard), standards };
});

export type ProductQuery = {
  categorySlug?: string;
  q?: string;
  availability?: AvailabilityStatus;
  standard?: string;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
  featured?: boolean;
};

export async function getProducts(query: ProductQuery = {}) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, query.pageSize ?? 12));
  const term = query.q?.trim();

  const where = {
    isActive: true,
    ...(query.featured ? { featured: true } : {}),
    ...(query.categorySlug ? { category: { slug: query.categorySlug, isActive: true } } : {}),
    ...(query.availability ? { availability: query.availability } : {}),
    ...(query.standard ? { standard: { contains: query.standard, mode: "insensitive" as const } } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: "insensitive" as const } },
            { description: { contains: term, mode: "insensitive" as const } },
            { tags: { has: term } },
            { brand: { contains: term, mode: "insensitive" as const } },
            { standard: { contains: term, mode: "insensitive" as const } },
            { dimensions: { contains: term, mode: "insensitive" as const } },
            {
              variants: {
                some: {
                  isActive: true,
                  OR: [
                    { sku: { contains: term, mode: "insensitive" as const } },
                    { displayTitle: { contains: term, mode: "insensitive" as const } },
                    { dimensions: { contains: term, mode: "insensitive" as const } },
                  ],
                },
              },
            },
          ],
        }
      : {}),
  };

  const orderBy =
    query.sort === "name"
      ? [{ name: "asc" as const }]
      : query.sort === "newest"
        ? [{ createdAt: "desc" as const }]
        : [{ featured: "desc" as const }, { sortOrder: "asc" as const }, { createdAt: "desc" as const }];

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: cardSelect,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    items: rows.map(mapCard),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export const getFeaturedProducts = cache(async (limit = 8): Promise<ProductCardData[]> => {
  const rows = await prisma.product.findMany({
    where: { isActive: true, featured: true },
    orderBy: { sortOrder: "asc" },
    take: limit,
    select: cardSelect,
  });
  if (rows.length) return rows.map(mapCard);
  const fallback = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: cardSelect,
  });
  return fallback.map(mapCard);
});

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const row = await prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: {
        include: { specFields: { orderBy: { sortOrder: "asc" } } },
      },
      images: { orderBy: { sortOrder: "asc" } },
      variants: {
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
        include: { specValues: { orderBy: { sortOrder: "asc" } } },
      },
      related: { where: { isActive: true }, take: 4, select: cardSelect },
    },
  });
  if (!row) return null;

  const relatedRows = row.related.length
    ? row.related
    : await prisma.product.findMany({
        where: { categoryId: row.categoryId, isActive: true, id: { not: row.id } },
        take: 4,
        select: cardSelect,
      });

  const specs = (row.specs ?? {}) as Record<string, string>;
  const allowedFields = row.category.specFields;

  const variants: ProductVariantDetail[] = (row.variants ?? []).map((v) => ({
    id: v.id,
    sku: v.sku,
    displayTitle: v.displayTitle,
    manufacturer: v.manufacturer,
    standard: v.standard,
    dimensions: v.dimensions,
    thicknessMm: v.thicknessMm == null ? null : String(v.thicknessMm),
    lengthMm: v.lengthMm == null ? null : String(v.lengthMm),
    widthMm: v.widthMm == null ? null : String(v.widthMm),
    unitWeightKg: v.unitWeightKg == null ? null : String(v.unitWeightKg),
    unitOfSale: v.unitOfSale,
    availability: v.availability,
    priceMode: v.priceMode,
    priceAmount: v.priceAmount == null ? null : String(v.priceAmount),
    priceUnit: v.priceUnit,
    pricePublished: v.pricePublished,
    priceUpdatedAt: v.priceUpdatedAt,
    priceExpiresAt: v.priceExpiresAt ?? null,
    priceSource: v.priceSource,
    isDefault: v.isDefault,
    specs: (v.specs ?? {}) as Record<string, string>,
    specValues: (v.specValues ?? []).map((sv) => ({
      key: sv.key,
      label: sv.label,
      value: sv.value,
      unit: sv.unit,
    })),
  }));

  return {
    ...mapCard(row),
    updatedAt: row.updatedAt,
    priceSource: row.priceSource ?? null,
    variantCount: variants.length,
    description: row.description,
    application: row.application,
    manufacturer: row.manufacturer,
    thicknessMm: row.thicknessMm == null ? null : String(row.thicknessMm),
    lengthMm: row.lengthMm == null ? null : String(row.lengthMm),
    widthMm: row.widthMm == null ? null : String(row.widthMm),
    unitWeightKg: row.unitWeightKg == null ? null : String(row.unitWeightKg),
    specs,
    specificationFields: allowedFields.map((f) => ({
      key: f.key,
      label: f.label,
      unit: f.unit,
      type: f.type,
      options: f.options,
      helpText: f.helpText,
      showInCard: f.showInCard,
    })),
    variants,
    images: row.images.map((img) => ({ url: img.url, alt: img.alt })),
    related: relatedRows.map(mapCard),
    categoryDescription: row.category.description,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    tags: row.tags,
  };
}

export type PriceDisplay = {
  kind: "price" | "stale" | "quote";
  text: string;
  detail: string | null;
  updatedAt: Date | null;
  expiresAt: Date | null;
  isExpired: boolean;
};

/**
 * قیمت نمایشی با کنترل انقضا (`priceExpiresAt` و `priceStaleHours`).
 * هر قیمت منقضی‌شده به‌صورت خودکار به وضعیت «نیازمند استعلام» بازمی‌گردد و به‌عنوان قیمت معتبر نمایش داده نمی‌شود.
 */
export function displayPrice(
  product: Pick<
    ProductCardData,
    "priceMode" | "pricePublished" | "priceAmount" | "priceUpdatedAt" | "priceUnit" | "priceExpiresAt"
  >,
  settings: PublicSettings,
): PriceDisplay {
  if (!settings.pricesEnabled || product.priceMode !== "FIXED" || !product.pricePublished || !product.priceAmount) {
    return { kind: "quote", text: QUOTE_CTA, detail: null, updatedAt: null, expiresAt: null, isExpired: false };
  }

  const nowMs = Date.now();
  const expiresAt = product.priceExpiresAt ? new Date(product.priceExpiresAt) : null;
  const staleMs = settings.priceStaleHours * 3600 * 1000;
  const updatedAt = product.priceUpdatedAt ? new Date(product.priceUpdatedAt) : null;

  const explicitlyExpired = expiresAt !== null && nowMs > expiresAt.getTime();
  const staleByHours = !updatedAt || nowMs - updatedAt.getTime() > staleMs;

  if (explicitlyExpired) {
    return {
      kind: "quote",
      text: QUOTE_CTA,
      detail: "اعتبار قیمت قبلی به پایان رسیده است؛ برای قیمت روز استعلام بگیرید.",
      updatedAt,
      expiresAt,
      isExpired: true,
    };
  }

  const amount = Number(product.priceAmount);
  const base = formatMoney(amount, settings.currency);
  const unit = product.priceUnit ? ` / ${product.priceUnit}` : "";

  if (staleByHours) {
    return {
      kind: "stale",
      text: QUOTE_CTA,
      detail: `آخرین قیمت ثبت‌شده (${base}${unit}) قدیمی شده و مبنای فروش نیست؛ جهت قیمت روز استعلام بگیرید.`,
      updatedAt,
      expiresAt,
      isExpired: true,
    };
  }

  return {
    kind: "price",
    text: `${base}${unit}`,
    detail: null,
    updatedAt,
    expiresAt,
    isExpired: false,
  };
}

export function productSpecSummary(
  product: Pick<ProductCardData, "dimensions" | "brand" | "standard">,
): string[] {
  return [product.dimensions, product.brand, product.standard].filter(Boolean) as string[];
}

export function availabilityLabel(status: AvailabilityStatus): string {
  return AVAILABILITY_LABEL[status];
}

export function formatDimension(value: string | null): string | null {
  if (!value) return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return `${formatNumber(num, num % 1 === 0 ? 0 : 2)} میلی‌متر`;
}
