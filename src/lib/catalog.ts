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
  category: { id: string; name: string; slug: string; iconKey: string | null };
  image: { url: string; alt: string } | null;
  featured: boolean;
};

export type ProductDetail = ProductCardData & {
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
  }[];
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
  featured: true,
  category: { select: { id: true, name: true, slug: true, iconKey: true } },
  images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 1 },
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
  featured: boolean;
  category: { id: string; name: string; slug: string; iconKey: string | null };
  images: { url: string; alt: string }[];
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
    featured: row.featured,
    category: row.category,
    image: row.images[0] ?? null,
  };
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
    productCount: row._count.products,
    featured: row.featured,
  }));
});

export const getFeaturedCategories = cache(async (): Promise<CategoryCard[]> => {
  const all = await getCategories();
  const featured = all.filter((c) => c.featured);
  return featured.length >= 3 ? featured.slice(0, 6) : all.slice(0, 6);
});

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

  return { ...category, products: products.map(mapCard) };
});

export type ProductQuery = {
  categorySlug?: string;
  q?: string;
  page?: number;
  pageSize?: number;
  featured?: boolean;
};

export async function getProducts(query: ProductQuery = {}) {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, query.pageSize ?? 12));
  const where = {
    isActive: true,
    ...(query.featured ? { featured: true } : {}),
    ...(query.categorySlug ? { category: { slug: query.categorySlug, isActive: true } } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: "insensitive" as const } },
            { description: { contains: query.q, mode: "insensitive" as const } },
            { tags: { has: query.q } },
            { brand: { contains: query.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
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

  return {
    ...mapCard(row),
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
    images: row.images.map((img) => ({ url: img.url, alt: img.alt })),
    related: relatedRows.map(mapCard),
    categoryDescription: row.category.description,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    tags: row.tags,
  } as ProductDetail;
}

export type PriceDisplay = {
  kind: "price" | "stale" | "quote";
  text: string;
  detail: string | null;
  updatedAt: Date | null;
};

/** قیمت نمایشی؛ هر قیمت کهنه به‌صراحت مشخص می‌شود و هیچ‌گاه به‌عنوان قیمت روز جا نمی‌زند. */
export function displayPrice(
  product: Pick<
    ProductCardData,
    "priceMode" | "pricePublished" | "priceAmount" | "priceUpdatedAt" | "priceUnit"
  >,
  settings: PublicSettings,
): PriceDisplay {
  if (!settings.pricesEnabled || product.priceMode !== "FIXED" || !product.pricePublished || !product.priceAmount) {
    return { kind: "quote", text: QUOTE_CTA, detail: null, updatedAt: null };
  }
  const amount = Number(product.priceAmount);
  const staleMs = settings.priceStaleHours * 3600 * 1000;
  const isStale = !product.priceUpdatedAt || Date.now() - product.priceUpdatedAt.getTime() > staleMs;
  const base = formatMoney(amount, settings.currency);
  const unit = product.priceUnit ? ` / ${product.priceUnit}` : "";
  return {
    kind: isStale ? "stale" : "price",
    text: `${base}${unit}`,
    detail: isStale ? "این قیمت قدیمی است و مبنای فروش نیست؛ استعلام بگیرید." : null,
    updatedAt: product.priceUpdatedAt,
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
