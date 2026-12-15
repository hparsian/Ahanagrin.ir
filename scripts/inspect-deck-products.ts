import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const TARGETS = [
  { productSlug: "ورق-عرشه-فولادی", categorySlug: "ورق-گالوانیزه" },
  { productSlug: "گل-میخ-عرشه-فولادی", categorySlug: "گل-میخ-و-برش-گیر" },
] as const;

function getDatabaseTarget(databaseUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw new Error("DATABASE_URL is invalid; refusing to inspect an unknown target.");
  }
  if (!["postgres:", "postgresql:"].includes(parsed.protocol)) {
    throw new Error("Only PostgreSQL DATABASE_URL is supported.");
  }
  const host = parsed.hostname.toLowerCase();
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!host || !database) throw new Error("Database host/name could not be determined.");
  return `${host}:${parsed.port || "5432"}/${database}`;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");
  const databaseTarget = getDatabaseTarget(process.env.DATABASE_URL);
  const categorySlugs = [...new Set(TARGETS.map((item) => item.categorySlug))];

  const categories = await prisma.category.findMany({
    where: { slug: { in: categorySlugs } },
    select: {
      id: true,
      slug: true,
      name: true,
      isActive: true,
      specFields: { select: { key: true, label: true, required: true } },
    },
  });
  const categoriesBySlug = new Map(categories.map((item) => [item.slug, item]));

  const products = [];
  for (const target of TARGETS) {
    const product = await prisma.product.findUnique({
      where: { slug: target.productSlug },
      include: {
        category: { select: { slug: true, name: true } },
        images: { orderBy: { sortOrder: "asc" }, select: { url: true, alt: true } },
        variants: {
          orderBy: { sortOrder: "asc" },
          select: {
            sku: true,
            displayTitle: true,
            isActive: true,
            availability: true,
            priceMode: true,
            pricePublished: true,
            specValues: { select: { key: true, label: true, value: true, unit: true } },
          },
        },
      },
    });
    products.push({
      requestedSlug: target.productSlug,
      expectedCategorySlug: target.categorySlug,
      found: Boolean(product),
      product: product ? {
        id: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        isActive: product.isActive,
        availability: product.availability,
        priceMode: product.priceMode,
        pricePublished: product.pricePublished,
        imageCount: product.images.length,
        images: product.images,
        variants: product.variants,
      } : null,
      category: categoriesBySlug.get(target.categorySlug) ?? null,
    });
  }

  const similar = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: "عرشه" } },
        { name: { contains: "گل میخ" } },
        { slug: { contains: "عرشه" } },
        { slug: { contains: "گل-میخ" } },
      ],
    },
    select: { id: true, slug: true, name: true, isActive: true },
    orderBy: { name: "asc" },
  });

  console.log(JSON.stringify({
    readOnly: true,
    databaseTarget,
    categories: categorySlugs.map((slug) => ({
      slug,
      found: categoriesBySlug.has(slug),
      active: categoriesBySlug.get(slug)?.isActive ?? null,
      name: categoriesBySlug.get(slug)?.name ?? null,
      specFields: categoriesBySlug.get(slug)?.specFields ?? [],
    })),
    products,
    similarProducts: similar,
  }, null, 2));
}

main()
  .catch((error) => {
    console.error("Inspection failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
