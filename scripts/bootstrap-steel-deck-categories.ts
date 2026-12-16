/**
 * Narrow, idempotent bootstrap for exactly two steel-deck catalog categories.
 *
 * Default mode is read-only (dry run). This script NEVER runs the general seed,
 * changes products/prices/orders, updates existing category data, or overwrites
 * existing specification fields.
 *
 * Production apply requires all of:
 *   NODE_ENV=production
 *   ALLOW_CATEGORY_BOOTSTRAP=1
 *   CONFIRM_CATEGORY_BOOTSTRAP=CREATE_ONLY_TWO_AHANAGRIN_CATEGORIES
 *   DATABASE_URL pointing to database "ahanagrin_db"
 *   --apply
 */
import { PrismaClient } from "@prisma/client";
import { demoCategories } from "../prisma/seed-data/catalog";

const prisma = new PrismaClient();

const TARGET_SLUGS = ["ورق-عرشه-فولادی", "گل-میخ-و-برش-گیر"] as const;
const CATEGORY_IMAGES: Record<(typeof TARGET_SLUGS)[number], string> = {
  "ورق-عرشه-فولادی": "/images/category-steel-deck.webp",
  "گل-میخ-و-برش-گیر": "/images/category-shear-stud.webp",
};

function assertProductionApplyAllowed() {
  if (process.env.NODE_ENV !== "production") {
    throw new Error("Apply mode requires NODE_ENV=production.");
  }
  if (process.env.ALLOW_CATEGORY_BOOTSTRAP !== "1") {
    throw new Error("Set ALLOW_CATEGORY_BOOTSTRAP=1 to explicitly enable this operation.");
  }
  if (process.env.CONFIRM_CATEGORY_BOOTSTRAP !== "CREATE_ONLY_TWO_AHANAGRIN_CATEGORIES") {
    throw new Error("The exact confirmation phrase is missing.");
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is required.");
  let databaseName = "";
  try {
    databaseName = new URL(databaseUrl).pathname.replace(/^\/+/, "");
  } catch {
    throw new Error("DATABASE_URL is not a valid PostgreSQL URL.");
  }
  if (databaseName !== "ahanagrin_db") {
    throw new Error(`Refusing to write to database "${databaseName}". Expected "ahanagrin_db".`);
  }
}

async function main() {
  const apply = process.argv.includes("--apply");
  if (apply) assertProductionApplyAllowed();

  const categories = TARGET_SLUGS.map((slug) => {
    const category = demoCategories.find((item) => item.slug === slug);
    if (!category) throw new Error(`Missing reviewed category definition: ${slug}`);
    return category;
  });

  const plan = [];
  for (const category of categories) {
    const existing = await prisma.category.findUnique({
      where: { slug: category.slug },
      select: { id: true },
    });
    const missingFields = existing
      ? await prisma.specificationField.findMany({
          where: { categoryId: existing.id, key: { in: category.specFields.map((field) => field.key) } },
          select: { key: true },
        })
      : [];
    const existingKeys = new Set(missingFields.map((field) => field.key));
    plan.push({
      slug: category.slug,
      categoryAction: existing ? "keep-existing" : "create",
      fieldsToCreate: existing
        ? category.specFields.filter((field) => !existingKeys.has(field.key)).map((field) => field.key)
        : category.specFields.map((field) => field.key),
      fieldCount: category.specFields.length,
    });
  }

  console.log(JSON.stringify({ mode: apply ? "APPLY" : "DRY_RUN", scope: TARGET_SLUGS, plan }, null, 2));
  if (!apply) {
    console.log("Read-only dry run complete. No database rows were changed.");
    return;
  }

  const result = await prisma.$transaction(async (tx) => {
    let categoriesCreated = 0;
    let fieldsCreated = 0;

    for (const category of categories) {
      let saved = await tx.category.findUnique({ where: { slug: category.slug } });
      if (!saved) {
        saved = await tx.category.create({
          data: {
            slug: category.slug,
            name: category.name,
            shortName: category.shortName,
            tagline: category.tagline,
            iconKey: category.iconKey,
            featured: category.featured,
            sortOrder: category.sortOrder,
            description: category.description,
            seoTitle: category.seoTitle,
            seoDescription: category.seoDescription,
            imageUrl: CATEGORY_IMAGES[category.slug as (typeof TARGET_SLUGS)[number]],
            imageAlt: category.name,
            isActive: true,
          },
        });
        categoriesCreated += 1;
      }

      for (const field of category.specFields) {
        const existingField = await tx.specificationField.findUnique({
          where: { categoryId_key: { categoryId: saved.id, key: field.key } },
          select: { id: true },
        });
        if (existingField) continue;

        await tx.specificationField.create({
          data: {
            categoryId: saved.id,
            key: field.key,
            label: field.label,
            unit: field.unit ?? null,
            type: field.type,
            options: field.options ?? [],
            placeholder: field.placeholder ?? null,
            required: field.required ?? false,
            sortOrder: field.sortOrder,
            showInCard: field.showInCard ?? true,
          },
        });
        fieldsCreated += 1;
      }
    }

    return { categoriesCreated, fieldsCreated };
  });

  console.log(JSON.stringify({ success: true, ...result }, null, 2));
  console.log("Only the two allowlisted categories and their missing spec fields were created. Existing rows were preserved.");
}

main()
  .catch((error) => {
    console.error("Steel-deck category bootstrap failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
