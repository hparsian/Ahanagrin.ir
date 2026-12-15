/**
 * Narrow, idempotent importer for the two steel-deck catalog entries.
 *
 * Default mode is READ ONLY. To write, the operator must explicitly pass:
 *   APP_ENV=production NODE_ENV=production npm run db:import-deck-products -- --apply --confirm-production=ahanagrin.ir --confirm-demo-catalog-content-reviewed=ahanagrin.ir
 *
 * Existing products are never updated or deleted. Existing category, product,
 * or SKU conflicts are reported and stop the transaction. No prices or stock
 * claims are created.
 */
import { Prisma, PrismaClient } from "@prisma/client";
import { demoProducts, getDemoVariantsForProduct } from "../prisma/seed-data/catalog";

const prisma = new PrismaClient();
const TARGET_SLUGS = ["ورق-عرشه-فولادی", "گل-میخ-عرشه-فولادی"] as const;
const APPLY = process.argv.includes("--apply");
const CONFIRMATION = "--confirm-production=ahanagrin.ir";
const CONTENT_CONFIRMATION = "--confirm-demo-catalog-content-reviewed=ahanagrin.ir";

function assertWriteAuthorization() {
  if (!APPLY) return;
  if (!process.argv.includes(CONFIRMATION)) {
    throw new Error(`برای نوشتن باید ${CONFIRMATION} نیز ارسال شود.`);
  }
  if (!process.argv.includes(CONTENT_CONFIRMATION)) {
    throw new Error(`چون داده‌های منبع DEMO هستند، برای نوشتن باید ${CONTENT_CONFIRMATION} نیز ارسال شود.`);
  }
  if (process.env.NODE_ENV !== "production" || process.env.APP_ENV !== "production") {
    throw new Error("نوشتن فقط با NODE_ENV=production و APP_ENV=production مجاز است.");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL تنظیم نشده است.");
  }
}

async function main() {
  assertWriteAuthorization();
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL تنظیم نشده است.");

  const selected = TARGET_SLUGS.map((slug) => {
    const index = demoProducts.findIndex((item) => item.slug === slug);
    if (index < 0) throw new Error(`محصول ${slug} در کاتالوگ Git پیدا نشد.`);
    return { product: demoProducts[index], index };
  });

  type CategoryWithSpecFields = Prisma.CategoryGetPayload<{ include: { specFields: true } }>;
  const categoriesByProductSlug = new Map<string, CategoryWithSpecFields>();
  const plan = [];
  for (const { product, index } of selected) {
    const category = await prisma.category.findUnique({
      where: { slug: product.categorySlug },
      include: { specFields: true },
    });
    if (!category || !category.isActive) {
      throw new Error(`دستهٔ فعال «${product.categorySlug}» برای محصول «${product.slug}» در دیتابیس مقصد وجود ندارد؛ هیچ تغییری انجام نشد.`);
    }
    categoriesByProductSlug.set(product.slug, category);

    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
      select: { id: true, name: true, isActive: true },
    });
    const variants = getDemoVariantsForProduct(product, index);
    const imageCount = product.gallery?.length ?? 0;
    plan.push({
      slug: product.slug,
      name: product.name,
      action: existing ? "SKIP_ALREADY_EXISTS" : "CREATE",
      existingId: existing?.id ?? null,
      existingActive: existing?.isActive ?? null,
      variants: variants.length,
      images: imageCount,
    });

    if (existing) continue;
    for (const variant of variants) {
      const skuOwner = await prisma.productVariant.findUnique({
        where: { sku: variant.sku },
        select: { productId: true },
      });
      if (skuOwner) {
        throw new Error(`SKU ${variant.sku} قبلاً برای محصول دیگری استفاده شده؛ عملیات متوقف شد.`);
      }
    }
  }

  console.log(JSON.stringify({
    mode: APPLY ? "APPLY" : "DRY_RUN_READ_ONLY",
    categories: [...categoriesByProductSlug.values()].map((category) => ({ slug: category.slug, active: category.isActive })),
    products: plan,
  }, null, 2));

  if (!APPLY) {
    console.log("حالت فقط‌خواندنی بود؛ برای ثبت، دستور صریح مستندشده را اجرا کنید.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    for (const { product, index } of selected) {
      const category = categoriesByProductSlug.get(product.slug);
      if (!category) throw new Error(`دستهٔ محصول ${product.slug} در برنامهٔ واردسازی پیدا نشد.`);
      const existing = await tx.product.findUnique({
        where: { slug: product.slug },
        select: { id: true },
      });
      if (existing) continue;

      const variants = getDemoVariantsForProduct(product, index);
      await tx.product.create({
        data: {
          slug: product.slug,
          name: product.name,
          categoryId: category.id,
          brand: product.brand ?? null,
          manufacturer: product.manufacturer ?? null,
          description: product.description,
          application: product.application ?? null,
          standard: product.standard ?? null,
          dimensions: product.dimensions ?? null,
          thicknessMm: product.thicknessMm ?? null,
          lengthMm: product.lengthMm ?? null,
          widthMm: product.widthMm ?? null,
          unitOfSale: product.unitOfSale,
          availability: "UNKNOWN",
          priceMode: "QUOTE",
          pricePublished: false,
          specs: product.specs as Prisma.InputJsonValue,
          tags: product.tags ?? [],
          featured: product.featured ?? false,
          isActive: true,
          seoTitle: product.seoTitle ?? null,
          seoDescription: product.seoDescription ?? null,
          images: {
            create: (product.gallery ?? []).map((image, imageIndex) => ({
              url: image.url,
              alt: image.alt,
              sortOrder: imageIndex + 1,
            })),
          },
          variants: {
            create: variants.map((variant, variantIndex) => ({
              sku: variant.sku,
              displayTitle: variant.displayTitle,
              manufacturer: variant.manufacturer ?? null,
              standard: variant.standard ?? null,
              dimensions: variant.dimensions ?? null,
              thicknessMm: variant.thicknessMm ?? null,
              lengthMm: variant.lengthMm ?? null,
              widthMm: variant.widthMm ?? null,
              unitWeightKg: variant.unitWeightKg ?? null,
              unitOfSale: variant.unitOfSale,
              availability: "UNKNOWN",
              priceMode: "QUOTE",
              pricePublished: false,
              isDefault: Boolean(variant.isDefault),
              isActive: true,
              sortOrder: variantIndex + 1,
              specs: variant.specs as Prisma.InputJsonValue,
              specValues: {
                create: category.specFields.flatMap((field) => {
                  const value = variant.specs[field.key];
                  if (value === undefined || value === null || String(value).trim() === "") return [];
                  return [{
                    specFieldId: field.id,
                    key: field.key,
                    label: field.label,
                    value: String(value),
                    unit: field.unit ?? null,
                    sortOrder: field.sortOrder,
                  }];
                }),
              },
            })),
          },
        },
      });
    }
  });

  console.log("ثبت محصولات در یک تراکنش انجام شد. برای تأیید نهایی، اسکریپت بازبینی را دوباره اجرا کنید.");
}

main()
  .catch((error) => {
    console.error("Deck product import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
