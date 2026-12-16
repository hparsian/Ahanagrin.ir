/**
 * Narrow, idempotent importer for the two steel-deck catalog entries.
 *
 * Default mode is READ ONLY. To write, the operator must first run dry-run,
 * verify the displayed database target, then pass that exact target:
 *   --confirm-database-target=<base64url-token>
 * The token is base64url(JSON.stringify([host, port, database, schema])) and
 * contains only shell-safe characters, so it can be pasted without quoting.
 *
 * Existing products are never updated or deleted. Category and product
 * conflicts are checked before the transaction. No variants, synthetic SKUs,
 * prices, stock claims, or supplier-specific dimensions are created.
 */
import { Prisma, PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { demoCategories, demoProducts } from "../prisma/seed-data/catalog";

dotenv.config();
const prisma = new PrismaClient();
const TARGET_SLUGS = ["ورق-عرشه-فولادی", "گل-میخ-عرشه-فولادی"] as const;
const APPLY = process.argv.includes("--apply");
const CONFIRMATION = "--confirm-production=ahanagrin.ir";
const CONTENT_CONFIRMATION = "--confirm-demo-catalog-content-reviewed=ahanagrin.ir";
const DATABASE_TARGET_PREFIX = "--confirm-database-target=";

function validateGalleryAssets(product: (typeof demoProducts)[number]) {
  const publicRoot = resolve(process.cwd(), "public");
  for (const image of product.gallery ?? []) {
    if (!image.url.startsWith("/") || image.url.includes("..")) {
      throw new Error(`مسیر تصویر نامعتبر است: ${image.url} برای محصول ${product.slug}`);
    }
    const assetPath = resolve(publicRoot, image.url.replace(/^\/+/, ""));
    if (!assetPath.startsWith(publicRoot + sep) || !existsSync(assetPath)) {
      throw new Error(`فایل تصویر در بستهٔ برنامه پیدا نشد: ${image.url} برای محصول ${product.slug}`);
    }
  }
}
function getDatabaseTarget(databaseUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    throw new Error("DATABASE_URL قابل تجزیه نیست؛ مقصد دیتابیس قابل تأیید نیست.");
  }

  if (!["postgres:", "postgresql:"].includes(parsed.protocol)) {
    throw new Error("پروتکل DATABASE_URL پشتیبانی نمی‌شود؛ فقط PostgreSQL مجاز است.");
  }
  const host = parsed.hostname.toLowerCase();
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!host || !database) {
    throw new Error("میزبان یا نام دیتابیس از DATABASE_URL قابل تشخیص نیست.");
  }
  const port = parsed.port || "5432";
  const schema = parsed.searchParams.get("schema") || "public";
  return JSON.stringify([host, port, database, schema]);
}

function assertWriteAuthorization(databaseTarget: string) {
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
  const confirmationToken = Buffer.from(databaseTarget, "utf8").toString("base64url");
  const expectedTarget = `${DATABASE_TARGET_PREFIX}${confirmationToken}`;
  if (!process.argv.includes(expectedTarget)) {
    throw new Error(
      `مقصد دیتابیس تأیید نشده است. ابتدا dry-run را اجرا و مقصد را بررسی کنید؛ سپس این گزینهٔ امن برای Bash را اضافه کنید: ${expectedTarget}`,
    );
  }
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL تنظیم نشده است.");
  const databaseTarget = getDatabaseTarget(process.env.DATABASE_URL);
  assertWriteAuthorization(databaseTarget);

  const selected = TARGET_SLUGS.map((slug) => {
    const index = demoProducts.findIndex((item) => item.slug === slug);
    if (index < 0) throw new Error(`محصول ${slug} در کاتالوگ Git پیدا نشد.`);
    return { product: demoProducts[index] };
  });

  type CategoryWithSpecFields = Prisma.CategoryGetPayload<{ include: { specFields: true } }>;
  const categoriesByProductSlug = new Map<string, { category: CategoryWithSpecFields | null; definition: (typeof demoCategories)[number]; specFields: Array<{ id?: string; key: string; label: string; unit?: string; required?: boolean; sortOrder: number }> }>();
  const plan = [];
  
  for (const { product } of selected) {
    const definition = demoCategories.find((item) => item.slug === product.categorySlug);
    if (!definition) throw new Error(`تعریف دستهٔ «${product.categorySlug}» در کاتالوگ پیدا نشد.`);

    const category = await prisma.category.findUnique({
      where: { slug: product.categorySlug },
      include: { specFields: true },
    });
    if (category && !category.isActive) {
      throw new Error(`دستهٔ «${product.categorySlug}» در دیتابیس غیرفعال است؛ هیچ تغییری انجام نشد.`);
    }
    if (category) {
      const expectedKeys = new Set(definition.specFields.map((field) => field.key));
      const actualKeys = new Set(category.specFields.map((field) => field.key));
      if (expectedKeys.size !== actualKeys.size || [...expectedKeys].some((key) => !actualKeys.has(key))) {
        throw new Error(`ساختار مشخصات دستهٔ موجود «${product.categorySlug}» با کاتالوگ هم‌خوان نیست؛ اصلاح خودکار انجام نمی‌شود.`);
      }
    }
    // Normalize Prisma's nullable database fields to the importer's definition shape.
    // Prisma returns unit as string | null, while demo definitions use optional string.
    const specFields = (category?.specFields ?? definition.specFields).map((field) => ({
      id: "id" in field ? field.id : undefined,
      key: field.key,
      label: field.label,
      ...(field.unit ? { unit: field.unit } : {}),
      required: field.required ?? false,
      sortOrder: field.sortOrder,
    }));
    categoriesByProductSlug.set(product.slug, { category, definition, specFields });

    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
      select: { id: true, name: true, isActive: true },
    });
    validateGalleryAssets(product);
    const imageCount = product.gallery?.length ?? 0;
    plan.push({
      slug: product.slug,
      name: product.name,
      category: { slug: product.categorySlug, name: definition.name, action: category ? "REUSE_EXISTING" : "CREATE_NEW" },
      action: existing ? "SKIP_ALREADY_EXISTS" : "CREATE",
      existingId: existing?.id ?? null,
      existingActive: existing?.isActive ?? null,
      variants: "NOT_CREATED_NO_VERIFIED_SUPPLIER_SKU",
      images: imageCount,
    });

    if (existing) continue;

  }

  console.log(JSON.stringify({
    mode: APPLY ? "APPLY" : "DRY_RUN_READ_ONLY",
    databaseTarget,
    categories: [...new Map([...categoriesByProductSlug.values()].map(({ definition, category, specFields }) => [definition.slug, {
      slug: definition.slug,
      name: definition.name,
      action: category ? "REUSE_EXISTING" : "CREATE_NEW",
      active: category?.isActive ?? true,
      specFields: specFields.map((field) => ({ key: field.key, required: field.required ?? false })),
    }])).values()],
    products: plan,
  }, null, 2));

  if (!APPLY) {
    console.log("حالت فقط‌خواندنی بود؛ محصول پایه بدون تنوع و SKU ساخته خواهد شد. برای ثبت، مقصد دیتابیس را دقیقاً از خروجی تأیید کنید.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    for (const { product } of selected) {
      const categoryPlan = categoriesByProductSlug.get(product.slug);
      if (!categoryPlan) throw new Error(`دستهٔ محصول ${product.slug} در برنامهٔ واردسازی پیدا نشد.`);
      let category = await tx.category.findUnique({
        where: { slug: product.categorySlug },
        include: { specFields: true },
      });
      if (!category) {
        const definition = categoryPlan.definition;
        category = await tx.category.create({
          data: {
            slug: definition.slug,
            name: definition.name,
            shortName: definition.shortName,
            tagline: definition.tagline,
            description: definition.description,
            iconKey: definition.iconKey,
            sortOrder: definition.sortOrder,
            featured: definition.featured,
            isActive: true,
            seoTitle: definition.seoTitle,
            seoDescription: definition.seoDescription,
            specFields: {
              create: definition.specFields.map((field) => ({
                key: field.key,
                label: field.label,
                unit: field.unit ?? null,
                type: field.type,
                options: field.options ?? [],
                placeholder: field.placeholder ?? null,
                required: field.required ?? false,
                sortOrder: field.sortOrder,
                showInCard: field.showInCard ?? true,
              })),
            },
          },
          include: { specFields: true },
        });
      }
      if (!category.isActive) throw new Error(`دستهٔ «${category.slug}» غیرفعال است؛ تراکنش متوقف شد.`);
      const existing = await tx.product.findUnique({
        where: { slug: product.slug },
        select: { id: true },
      });
      if (existing) continue;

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

        },
      });
    }
  });

  console.log("ثبت صفحات پایهٔ محصولات بدون تنوع و SKU انجام شد. برای تکمیل تنوع‌ها، مدارک واقعی تأمین‌کننده لازم است.");
}

main()
  .catch((error) => {
    console.error("Deck product import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
