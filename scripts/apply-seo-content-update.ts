/**
 * اعمال ایمن به‌روزرسانی محتوا و SEO برای رکوردهای دقیقاً شناسایی‌شده
 *
 * پیش‌فرض: Dry Run (هیچ تغییری در DB انجام نمی‌شود).
 * برای اجرا: APPLY_SEO_CONTENT=1 npx tsx scripts/apply-seo-content-update.ts --apply
 *
 * فقط فیلدهای مجاز SEO/محتوا تغییر می‌کنند. قیمت، موجودی، شناسه، Slug،
 * تصاویر، وضعیت انتشار و سایر فیلدها دست‌نخورده می‌مانند.
 */
import { PrismaClient } from "@prisma/client";
import { demoArticles } from "../prisma/seed-data/content";
import { demoCategories } from "../prisma/seed-data/catalog";

const prisma = new PrismaClient();

const TARGET_ARTICLE_SLUGS = ["پروفیل-چیست-انواع-و-کاربرد"];
const TARGET_CATEGORY_SLUGS = ["ورق-استیل", "پروفیل-استیل"];

async function main() {
  const apply = process.argv.includes("--apply") && process.env.APPLY_SEO_CONTENT === "1";
  console.log(apply ? "MODE: APPLY (changes will be written)" : "MODE: DRY RUN (no changes)");
  console.log("");

  let hasMismatch = false;

  // Articles
  for (const slug of TARGET_ARTICLE_SLUGS) {
    const source = demoArticles.find((a) => a.slug === slug);
    if (!source) {
      console.error(`Source article not found in seed data: ${slug}`);
      hasMismatch = true;
      continue;
    }
    const existing = await prisma.article.findUnique({ where: { slug } });
    if (!existing) {
      console.error(`Target article not found in DB: ${slug}`);
      hasMismatch = true;
      continue;
    }

    const allowedUpdate = {
      title: source.title,
      excerpt: source.excerpt,
      contentMd: source.contentMd,
      cluster: source.cluster,
      readMinutes: source.readMinutes,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
      tags: source.tags,
      relatedProductSlugs: source.relatedProductSlugs,
    };

    console.log(`--- ARTICLE: ${slug} ---`);
    console.log("Current:", {
      title: existing.title,
      seoTitle: existing.seoTitle,
      seoDescription: existing.seoDescription,
      readMinutes: existing.readMinutes,
      tags: existing.tags,
    });
    console.log("Proposed:", {
      title: allowedUpdate.title,
      seoTitle: allowedUpdate.seoTitle,
      seoDescription: allowedUpdate.seoDescription,
      readMinutes: allowedUpdate.readMinutes,
      tags: allowedUpdate.tags,
    });

    if (apply) {
      await prisma.article.update({ where: { slug }, data: allowedUpdate });
      console.log("Applied article update.");
    }
  }

  // Categories
  for (const slug of TARGET_CATEGORY_SLUGS) {
    const source = demoCategories.find((c) => c.slug === slug);
    if (!source) {
      console.error(`Source category not found in seed data: ${slug}`);
      hasMismatch = true;
      continue;
    }
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (!existing) {
      console.error(`Target category not found in DB: ${slug}`);
      hasMismatch = true;
      continue;
    }

    const allowedUpdate = {
      tagline: source.tagline,
      description: source.description,
      seoTitle: source.seoTitle,
      seoDescription: source.seoDescription,
    };

    console.log(`--- CATEGORY: ${slug} ---`);
    console.log("Current:", {
      tagline: existing.tagline,
      seoTitle: existing.seoTitle,
      seoDescription: existing.seoDescription,
    });
    console.log("Proposed:", {
      tagline: allowedUpdate.tagline,
      seoTitle: allowedUpdate.seoTitle,
      seoDescription: allowedUpdate.seoDescription,
    });

    if (apply) {
      await prisma.category.update({ where: { slug }, data: allowedUpdate });
      console.log("Applied category update.");
    }
  }

  if (hasMismatch) {
    console.error("\nMismatch detected. No further action.");
    process.exitCode = 1;
  }

  if (!apply) {
    console.log("\nDry run complete. No changes written.");
  }

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error("Script failed:", error);
  process.exit(1);
});
