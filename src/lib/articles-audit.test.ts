import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractMarkdownHeadings } from "@/components/ui/Prose";
import { getArticleMedia } from "@/lib/category-media";
import { getPublishedArticles, getRelatedArticles, getRelatedProductsBySlugs } from "@/lib/content";
import { articleJsonLd } from "@/lib/seo";
import { SEO_CLUSTERS, resolveArticleClusterContext } from "@/lib/seo-clusters";
import { demoProducts } from "../../prisma/seed-data/catalog";
import { demoArticles, demoLandings } from "../../prisma/seed-data/content";

describe("ممیزی جامع مقالات فنی و بلاگ (Articles Quality & SEO Audit)", () => {
  it("همهٔ ۱۲ مقاله دارای ساختار عمیق، جدول مقایسه‌ای، سرتیترهای H2/H3، متاتگ استاندارد و بدون کلیدواژهٔ نامرتبط هستند", () => {
    expect(demoArticles.length).toBeGreaterThanOrEqual(12);

    const seenSlugs = new Set<string>();
    const productSlugs = new Set(demoProducts.map((p) => p.slug));
    const landingSlugs = new Set(demoLandings.map((l) => l.slug));
    const articleSlugs = new Set(demoArticles.map((a) => a.slug));
    const staticValidPaths = new Set([
      "quote",
      "prices",
      "products",
      "contact",
      "about",
      "blog",
      "tools/weight-calculator",
      "tools/profile-calculator",
      "tools/sheet-calculator",
    ]);

    const clusterKeysCount = new Map<string, number>();

    for (const article of demoArticles) {
      expect(seenSlugs.has(article.slug), `Duplicate article slug: ${article.slug}`).toBe(false);
      seenSlugs.add(article.slug);

      expect(article.title.trim().length, `Short title on ${article.slug}`).toBeGreaterThanOrEqual(15);
      expect(article.excerpt.trim().length, `Short excerpt on ${article.slug}`).toBeGreaterThanOrEqual(70);

      const words = article.contentMd.trim().split(/\s+/).filter(Boolean).length;
      const h2Count = (article.contentMd.match(/^##\s+/gm) ?? []).length;
      const h3Count = (article.contentMd.match(/^###\s+/gm) ?? []).length;
      const hasTable = /^\|.*\|$/m.test(article.contentMd);

      expect(words, `Thin content on ${article.slug} (${words} words)`).toBeGreaterThanOrEqual(320);
      expect(h2Count, `Too few H2 headings on ${article.slug}`).toBeGreaterThanOrEqual(2);
      expect(h3Count, `Too few H3 headings on ${article.slug}`).toBeGreaterThanOrEqual(2);
      expect(hasTable, `Missing Markdown comparison table on ${article.slug}`).toBe(true);

      // نبود واژه‌های نامرتبط درسی در کل فیلدها
      for (const field of [article.title, article.excerpt, article.seoTitle, article.seoDescription, article.contentMd]) {
        expect(field, `Banned off-topic keyword in ${article.slug}`).not.toContain("نقشه‌برداری");
        expect(field, `Banned off-topic keyword in ${article.slug}`).not.toContain("کاروفناوری");
      }

      // استاندارد طول متاتگ‌های سئو
      expect(article.seoTitle.length, `seoTitle too short on ${article.slug}`).toBeGreaterThanOrEqual(30);
      expect(article.seoTitle.length, `seoTitle too long on ${article.slug}`).toBeLessThanOrEqual(60);
      expect(article.seoDescription.length, `seoDescription too short on ${article.slug}`).toBeGreaterThanOrEqual(120);
      expect(article.seoDescription.length, `seoDescription too long on ${article.slug}`).toBeLessThanOrEqual(160);

      // تطابق کامل خوشه و محصولات مرتبط
      const clusterCtx = resolveArticleClusterContext({
        cluster: article.cluster,
        tags: article.tags,
        title: article.title,
      });
      expect(clusterCtx.clusterDef, `Unresolved cluster on ${article.slug}`).not.toBeNull();
      if (clusterCtx.clusterDef) {
        clusterKeysCount.set(
          clusterCtx.clusterDef.key,
          (clusterKeysCount.get(clusterCtx.clusterDef.key) ?? 0) + 1,
        );
      }

      expect(article.relatedProductSlugs.length, `No relatedProductSlugs on ${article.slug}`).toBeGreaterThanOrEqual(1);
      for (const productSlug of article.relatedProductSlugs) {
        expect(productSlugs.has(productSlug), `Unknown productSlug ${productSlug} in ${article.slug}`).toBe(true);
      }

      // اعتبارسنجی تمام لینک‌های داخلی درون متن مقاله
      for (const m of article.contentMd.matchAll(/\]\(\/([^)#?\s]+)\)/g)) {
        let target = m[1];
        try {
          target = decodeURIComponent(target);
        } catch {
          // ignore malformed URI sequence
        }
        const isProductPath = target.startsWith("products/") && productSlugs.has(target.slice("products/".length));
        const isCategoryPath = target.startsWith("products/category/");
        const isBlogPath = target.startsWith("blog/") && articleSlugs.has(target.slice("blog/".length));
        const isValid =
          landingSlugs.has(target) ||
          staticValidPaths.has(target) ||
          isProductPath ||
          isCategoryPath ||
          isBlogPath;

        expect(isValid, `Broken internal link /${target} inside article ${article.slug}`).toBe(true);
      }

      // بررسی تطابق فهرست مطالب (TOC)
      const tocHeadings = extractMarkdownHeadings(article.contentMd);
      expect(tocHeadings.length, `Too few TOC headings for ${article.slug}`).toBeGreaterThanOrEqual(4);
      expect(tocHeadings[0]?.id).toBe("sec-0");
      for (const h of tocHeadings) {
        expect(h.text).not.toContain("**");
        expect(h.text).not.toContain("](");
      }
    }

    // هر ۵ خوشهٔ سئو حداقل ۲ مقالهٔ پشتیبان داشته باشند
    for (const clusterKey of Object.keys(SEO_CLUSTERS)) {
      expect(
        clusterKeysCount.get(clusterKey) ?? 0,
        `Cluster ${clusterKey} should have at least 2 supporting articles`,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it("extractMarkdownHeadings شناسهٔ منظم sec-N تولید و نشانه‌های Markdown را پاک‌سازی می‌کند", () => {
    const md = [
      "## راهنمای **ضخامت** [پروفیل](/خرید-پروفیل)",
      "متن توضیحی",
      "### بررسی کد `ST37` در بازار",
    ].join("\n");

    const headings = extractMarkdownHeadings(md);
    expect(headings).toEqual([
      { id: "sec-0", level: 2, text: "راهنمای ضخامت پروفیل" },
      { id: "sec-1", level: 3, text: "بررسی کد ST37 در بازار" },
    ]);
  });

  it("اسکیمای BlogPosting شامل بخش خوشه، کلیدواژه‌ها، تعداد کلمات و زمان مطالعه است", () => {
    const now = new Date("2026-10-01T08:00:00.000Z");
    const schema = articleJsonLd({
      title: "راهنمای کامل ورق شیروانی و فلاشینگ",
      description: "توضیح تخصصی ورق گالوانیزه و رنگی سقفی",
      slug: "راهنمای-خرید-ورق-شیروانی-و-فلاشینگ",
      publishedAt: now,
      updatedAt: now,
      cluster: "ورق فولادی",
      tags: ["ورق شیروانی", "ورق گالوانیزه"],
      wordCount: 370,
      readMinutes: 5,
    });

    expect(schema["@type"]).toBe("BlogPosting");
    expect(schema.articleSection).toBe("ورق فولادی");
    expect(schema.keywords).toBe("ورق شیروانی, ورق گالوانیزه");
    expect(schema.wordCount).toBe(370);
    expect(schema.timeRequired).toBe("PT5M");
    expect(schema.url).toContain("/blog/");
  });

  it("getRelatedArticles برای تمام خوشه‌ها ۳ مقالهٔ مرتبط با تکمیل از سایر خوشه‌ها برمی‌گرداند و getRelatedProductsBySlugs عناوین واقعی فارسی می‌دهد", async () => {
    const relatedSheet = await getRelatedArticles("تفاوت-ورق-سیاه-روغنی-و-گالوانیزه", "ورق فولادی", 3);
    expect(relatedSheet.length).toBe(3);
    expect(relatedSheet.some((item) => item.slug === "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه")).toBe(false);
    const newest = (await getPublishedArticles(1000)).find(a => a.cluster === "ورق فولادی" && a.slug !== "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه");
    expect(relatedSheet[0]?.cluster).toBe("ورق فولادی");
    expect(relatedSheet[0]?.slug).toBe(newest?.slug);

    const relatedCalc = await getRelatedArticles("محاسبه-وزن-پروفیل-و-ورق", "محاسبات فنی", 3);
    expect(relatedCalc.length).toBe(3);
    expect(relatedCalc.some((item) => item.slug === "محاسبه-وزن-پروفیل-و-ورق")).toBe(false);

    const requestedSlugs = [
      demoProducts[0]!.slug,
      demoProducts[4]!.slug,
      "non-existent-slug",
    ];
    const resolvedProducts = await getRelatedProductsBySlugs(requestedSlugs);
    expect(resolvedProducts.length).toBe(2);
    expect(resolvedProducts[0]?.slug).toBe(demoProducts[0]!.slug);
    expect(resolvedProducts[0]?.name).toBe(demoProducts[0]!.name);
    expect(resolvedProducts[0]?.category?.name).toBeTruthy();
    expect(resolvedProducts[1]?.slug).toBe(demoProducts[4]!.slug);
  });

  it("مقالات منتخب دارای تصویر واقعی انحصاری روی دیسک و سایر مقالات دارای ترسیم مهندسی و alt یکتا هستند", () => {
    const seenAlts = new Set<string>();
    const seenSrcs = new Set<string>();
    for (const article of demoArticles) {
      const media = getArticleMedia(article);
      if (media.src) {
        expect(media.src, `Invalid article cover path on ${article.slug}`).toMatch(/^\/images\/art-[a-z0-9-]+\.(jpg|jpeg|webp|png)$/);
        const filePath = path.join(process.cwd(), "public", media.src.replace(/^\//, ""));
        expect(fs.existsSync(filePath), `Missing article cover file on disk: ${filePath}`).toBe(true);
        expect(seenSrcs.has(media.src), `Duplicate article cover src on ${article.slug}`).toBe(false);
        seenSrcs.add(media.src);
      } else {
        expect(media.visualKind, `Missing visualKind on ${article.slug}`).toBeTruthy();
      }
      expect(media.alt.trim().length, `Short alt on article ${article.slug}`).toBeGreaterThanOrEqual(15);
      expect(seenAlts.has(media.alt), `Duplicate article alt on ${article.slug}`).toBe(false);
      seenAlts.add(media.alt);
    }
    expect(seenSrcs.size).toBe(12);
  });
});
