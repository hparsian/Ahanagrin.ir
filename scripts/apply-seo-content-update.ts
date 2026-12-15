/**
 * اعمال ایمن به‌روزرسانی محتوا و SEO برای رکوردهای دقیقاً شناسایی‌شده
 *
 * پیش‌فرض: Dry Run (هیچ تغییری در DB انجام نمی‌شود).
 * برای اجرا:
 *   APPLY_SEO_CONTENT=1 SEO_APPLY_ACKNOWLEDGE=I_UNDERSTAND_THIS_WRITES_TO_TARGET_DB \
 *   npx tsx scripts/apply-seo-content-update.ts --apply
 *
 * فقط فیلدهای مجاز SEO/محتوا تغییر می‌کنند.
 * قیمت، موجودی، شناسه، Slug، تصاویر، وضعیت انتشار و سایر فیلدها دست‌نخورده می‌مانند.
 */
import { PrismaClient } from "@prisma/client";
import { createHash } from "node:crypto";
import dotenv from "dotenv";

dotenv.config();
import { demoArticles } from "../prisma/seed-data/content";
import { demoCategories } from "../prisma/seed-data/catalog";

const prisma = new PrismaClient();

const TARGET_ARTICLE_SLUGS = ["پروفیل-چیست-انواع-و-کاربرد"] as const;
const TARGET_CATEGORY_SLUGS = ["ورق-استیل", "پروفیل-استیل"] as const;

type ArticleAllowedUpdate = {
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  contentMd: string;
  tags: string[];
};

type CategoryAllowedUpdate = {
  seoDescription: string | null;
};

function validateDatabaseTarget() {
  const target = (process.env.SEO_TARGET || "").toLowerCase();
  if (target !== "development" && target !== "production") {
    throw new Error("Refusing to run: SEO_TARGET must be 'development' or 'production'.");
  }
  if (target === "production" && process.env.ALLOW_PRODUCTION_TARGET !== "1") {
    throw new Error("Refusing to run against production without ALLOW_PRODUCTION_TARGET=1.");
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PRODUCTION_RUNTIME !== "1") {
    throw new Error("Refusing to run in NODE_ENV=production without ALLOW_PRODUCTION_RUNTIME=1.");
  }
  const databaseUrl = process.env.DATABASE_URL || "";
  if (!databaseUrl) {
    throw new Error("Refusing to run: DATABASE_URL is missing or empty.");
  }
  try {
    new URL(databaseUrl);
  } catch {
    throw new Error("Refusing to run: DATABASE_URL is invalid.");
  }
  const expectedDbHash = (process.env.SEO_TARGET_DATABASE_URL_HASH || "").toLowerCase();
  if (!expectedDbHash) {
    throw new Error("Refusing to run: SEO_TARGET_DATABASE_URL_HASH is required.");
  }
  const actualDbHash = createHash("sha256").update(databaseUrl).digest("hex");
  if (actualDbHash !== expectedDbHash) {
    throw new Error("Refusing to run: database connection does not match expected target.");
  }
}

async function main() {
  const apply =
    process.argv.includes("--apply") &&
    process.env.APPLY_SEO_CONTENT === "1" &&
    process.env.SEO_APPLY_ACKNOWLEDGE === "I_UNDERSTAND_THIS_WRITES_TO_TARGET_DB";

  console.log(apply ? "MODE: APPLY (changes will be written)" : "MODE: DRY RUN (no changes)");
  console.log("");

  try {
    validateDatabaseTarget();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Database target validation failed.");
    process.exitCode = 1;
    await prisma.$disconnect();
    return;
  }
  console.log(`Target environment label: ${(process.env.SEO_TARGET || "").toLowerCase()}`);

  // Preflight: load all targets first; abort before any write if any mismatch.
  const articlePlans: { slug: string; current: any; proposed: ArticleAllowedUpdate }[] = [];
  const categoryPlans: { slug: string; current: any; proposed: CategoryAllowedUpdate }[] = [];

  for (const slug of TARGET_ARTICLE_SLUGS) {
    const source = demoArticles.find((a) => a.slug === slug);
    if (!source) {
      console.error(`Source article not found in seed data: ${slug}`);
      process.exitCode = 1;
      await prisma.$disconnect();
      return;
    }
    const current = await prisma.article.findUnique({ where: { slug } });
    if (!current) {
      console.error(`Target article not found in DB: ${slug}`);
      process.exitCode = 1;
      await prisma.$disconnect();
      return;
    }

    const proposed: ArticleAllowedUpdate = {
      title: source.title,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      contentMd: source.contentMd,
      tags: source.tags,
    };

    articlePlans.push({ slug, current, proposed });
  }

  for (const slug of TARGET_CATEGORY_SLUGS) {
    const source = demoCategories.find((c) => c.slug === slug);
    if (!source) {
      console.error(`Source category not found in seed data: ${slug}`);
      process.exitCode = 1;
      await prisma.$disconnect();
      return;
    }
    const current = await prisma.category.findUnique({ where: { slug } });
    if (!current) {
      console.error(`Target category not found in DB: ${slug}`);
      process.exitCode = 1;
      await prisma.$disconnect();
      return;
    }

    const proposed: CategoryAllowedUpdate = {
      seoDescription: source.seoDescription,
    };

    categoryPlans.push({ slug, current, proposed });
  }

  // Report current vs proposed.
  for (const plan of articlePlans) {
    console.log(`--- ARTICLE: ${plan.slug} ---`);
    console.log("Current:", {
      title: plan.current.title,
      seoTitle: plan.current.seoTitle,
      seoDescription: plan.current.seoDescription,
      tags: plan.current.tags,
      updatedAt: plan.current.updatedAt,
    });
    console.log("Proposed:", plan.proposed);
    console.log("");
  }

  for (const plan of categoryPlans) {
    console.log(`--- CATEGORY: ${plan.slug} ---`);
    console.log("Current:", {
      seoTitle: plan.current.seoTitle,
      seoDescription: plan.current.seoDescription,
      updatedAt: plan.current.updatedAt,
    });
    console.log("Proposed:", plan.proposed);
    console.log("");
  }

  if (!apply) {
    console.log("Dry run complete. No changes written.");
    await prisma.$disconnect();
    return;
  }

  // Atomic apply with optimistic locking on updatedAt.
  try {
    await prisma.$transaction(async (tx) => {
      for (const plan of articlePlans) {
        const result = await tx.article.updateMany({
          where: { slug: plan.slug, updatedAt: plan.current.updatedAt },
          data: plan.proposed,
        });
        if (result.count !== 1) {
          throw new Error(`Optimistic lock failed or record missing for article ${plan.slug}`);
        }
      }
      for (const plan of categoryPlans) {
        const result = await tx.category.updateMany({
          where: { slug: plan.slug, updatedAt: plan.current.updatedAt },
          data: plan.proposed,
        });
        if (result.count !== 1) {
          throw new Error(`Optimistic lock failed or record missing for category ${plan.slug}`);
        }
      }
    });
    console.log("Apply complete. All target records updated atomically.");
  } catch (error) {
    console.error("Apply failed, transaction rolled back:", error);
    process.exitCode = 1;
  }

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error("Script failed:", error);
  process.exit(1);
});
