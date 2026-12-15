import { describe, expect, it } from "vitest";
import {
  HOME_SEO_KEYWORDS,
  SEO_CLUSTERS,
  SPOKE_KEYWORDS,
  resolveArticleClusterContext,
  resolveCategoryClusterContext,
  resolveLandingClusterContext,
  resolveProductClusterContext,
} from "@/lib/seo-clusters";
import { resolveMatrixDomainForSlug } from "@/components/site/CompetitiveSpecMatrix";
import { demoCategories } from "../../prisma/seed-data/catalog";
import { demoArticles, demoLandings } from "../../prisma/seed-data/content";

describe("معماری ۵گانهٔ خوشه‌های سئو (SEO Topic Clusters)", () => {
  it("همهٔ اسلاگ‌های لندینگ و دسته‌بندی در ۵ خوشهٔ پروفیل، ورق، سازه‌ای، استانداردها و محاسبات معتبر و بدون یتیم هستند", () => {
    const landingSlugs = new Set(demoLandings.map((l) => l.slug));
    const categorySlugs = new Set(demoCategories.map((c) => c.slug));

    for (const cluster of Object.values(SEO_CLUSTERS)) {
      expect(landingSlugs.has(cluster.hubSlug), `Missing hubSlug for ${cluster.key}: ${cluster.hubSlug}`).toBe(true);
      expect(cluster.hubHref).toBe(`/${cluster.hubSlug}`);
      for (const slug of cluster.landingSlugs) {
        expect(landingSlugs.has(slug), `Missing ${cluster.key} landing slug: ${slug}`).toBe(true);
      }
      for (const catSlug of cluster.categorySlugs) {
        expect(categorySlugs.has(catSlug), `Missing ${cluster.key} category slug: ${catSlug}`).toBe(true);
      }
    }

    // پوشش ۱۰۰٪ تمام ۱۳ گروه محصولی در خوشه‌های اصلی محصول
    for (const cat of demoCategories) {
      const catCtx = resolveCategoryClusterContext(cat.slug);
      expect(catCtx.clusterDef, `Orphan category without cluster: ${cat.slug}`).not.toBeNull();
      expect(["profile", "sheet", "structural"]).toContain(catCtx.clusterDef?.key);
      expect(catCtx.recommendedLandingSlugs.length).toBeGreaterThanOrEqual(2);
      expect(
        (cat.seoDescription ?? "").length,
        `Short or missing category seoDescription on ${cat.slug}`,
      ).toBeGreaterThanOrEqual(115);
      expect(
        (cat.seoDescription ?? "").length,
        `Overlong category seoDescription on ${cat.slug}`,
      ).toBeLessThanOrEqual(165);
    }

    // پوشش ۱۰۰٪ تمام صفحات فرود و مقالات بدون هیچ صفحهٔ یتیم
    for (const landing of demoLandings) {
      const landingCtx = resolveLandingClusterContext({
        slug: landing.slug,
        cluster: landing.cluster,
        relatedCategorySlugs: landing.relatedCategorySlugs,
      });
      expect(landingCtx.clusterDef, `Orphan landing without cluster: ${landing.slug}`).not.toBeNull();
      expect(SPOKE_KEYWORDS[landing.slug]?.length ?? 0, `Missing SPOKE_KEYWORDS for ${landing.slug}`).toBeGreaterThanOrEqual(3);
    }

    for (const article of demoArticles) {
      const artCtx = resolveArticleClusterContext({
        cluster: article.cluster,
        tags: article.tags,
        title: article.title,
      });
      expect(artCtx.clusterDef, `Orphan article without cluster: ${article.slug}`).not.toBeNull();
    }
  });

  it("مسیردهی دقیق خوشه‌ها، جلوگیری از هم‌نوع‌خواری کلمات کلیدی و اولویت‌بندی رتبه‌دار لندینگ‌ها", () => {
    const sheetCtx = resolveLandingClusterContext({ slug: "ورق-استیل", cluster: "ورق فولادی" });
    expect(sheetCtx.clusterDef?.key).toBe("sheet");
    expect(sheetCtx.siblingSlugs[0]).toBe("قیمت-ورق-فولادی");
    expect(sheetCtx.siblingSlugs).not.toContain("ورق-استیل");
    expect(sheetCtx.keywords).toContain("قیمت ورق استیل 304 نگیر");

    // عدم تزریق کلمات کلیدی ورق استیل به زیرصفحهٔ نامرتبط ورق آجدار (anti-cannibalization)
    const checkerCtx = resolveLandingClusterContext({ slug: "ورق-آجدار", cluster: "ورق فولادی" });
    expect(checkerCtx.keywords[0]).toContain("آجدار");
    expect(checkerCtx.keywords).not.toContain("قیمت ورق استیل 304 نگیر");

    // صفحهٔ وزن پروفیل باید به خوشهٔ محاسبات فنی و لینک‌های میان‌خوشه‌ای متصل شود
    const profileWeightCtx = resolveLandingClusterContext({ slug: "وزن-پروفیل", cluster: "محاسبات فنی" });
    expect(profileWeightCtx.clusterDef?.key).toBe("calculator");
    expect(profileWeightCtx.siblingSlugs[0]).toBe("جدول-وزن-آهن-آلات");
    expect(profileWeightCtx.siblingSlugs).toContain("خرید-پروفیل");

    // دسته‌بندی‌های خوشهٔ سازه‌ای
    expect(resolveCategoryClusterContext("تیرآهن").clusterDef?.key).toBe("structural");
    expect(resolveCategoryClusterContext("میلگرد").clusterDef?.key).toBe("structural");
    expect(resolveCategoryClusterContext("نبشی-و-ناودانی").clusterDef?.key).toBe("structural");
    expect(resolveCategoryClusterContext("لوله-فولادی").clusterDef?.key).toBe("structural");
    expect(resolveCategoryClusterContext("تیرآهن").recommendedLandingSlugs[0]).toBe("قیمت-تیرآهن");
    expect(resolveCategoryClusterContext("نبشی-و-ناودانی").recommendedLandingSlugs[0]).toBe("نبشی-و-ناودانی");

    // کانتکست محصول
    const prodCtx = resolveProductClusterContext({
      productName: "تیرآهن IPE 160 ذوب آهن",
      categorySlug: "تیرآهن",
      tags: ["تیرآهن ۱۶", "ذوب آهن"],
      standard: "DIN 1025",
    });
    expect(prodCtx.clusterDef?.key).toBe("structural");
    expect(prodCtx.keywords).toContain("تیرآهن IPE 160 ذوب آهن");
    expect(prodCtx.keywords).toContain("استاندارد DIN 1025");
    expect(prodCtx.calculatorHref).toBe("/tools/weight-calculator");
    expect(prodCtx.recommendedLandingSlugs[0]).toBe("قیمت-تیرآهن");

    // دسته‌بندی ورق سیاه و اولویت‌بندی لندینگ اختصاصی محصولات ورق و پروفیل
    const blackSheetCatCtx = resolveCategoryClusterContext("ورق-سیاه");
    expect(blackSheetCatCtx.clusterDef?.key).toBe("sheet");
    const studCategoryCtx = resolveCategoryClusterContext("گل-میخ-و-برش-گیر");
    expect(studCategoryCtx.clusterDef?.key).toBe("sheet");
    expect(studCategoryCtx.keywords).toContain("قیمت گل‌میخ ۱۹×۱۰۰");
    expect(studCategoryCtx.recommendedLandingSlugs.length).toBeGreaterThanOrEqual(2);
    expect(SPOKE_KEYWORDS["ورق-گالوانیزه"]).toContain("ورق عرشه فولادی گالوانیزه");
    expect(SPOKE_KEYWORDS["ورق-گالوانیزه"]).toContain("قیمت ورق عرشه فولادی");
    expect(SPOKE_KEYWORDS["ورق-گالوانیزه"]).not.toContain("گل‌میخ عرشه فولادی");
    expect(blackSheetCatCtx.keywords).toContain("ورق سیاه گرم نورد");
    expect(blackSheetCatCtx.recommendedLandingSlugs).toEqual(
      expect.arrayContaining(["خرید-ورق-سیاه", "قیمت-ورق-سیاه"]),
    );

    const lightProfileProdCtx = resolveProductClusterContext({
      productName: "قوطی سبک ۲۰×۲۰ ضخامت ۰.۹",
      categorySlug: "پروفیل-صنعتی-و-ساختمانی",
    });
    expect(lightProfileProdCtx.recommendedLandingSlugs[0]).toBe("پروفیل-سبک");

    const roofingSheetProdCtx = resolveProductClusterContext({
      productName: "ورق شیروانی کرکره ۶ متری",
      categorySlug: "ورق-رنگی",
    });
    expect(roofingSheetProdCtx.recommendedLandingSlugs[0]).toBe("ورق-شیروانی");

    const windowProfileProdCtx = resolveProductClusterContext({
      productName: "پروفیل درب و پنجره کلافی ۵۰۸",
      categorySlug: "پروفیل-صنعتی-و-ساختمانی",
    });
    expect(windowProfileProdCtx.recommendedLandingSlugs[0]).toBe("پروفیل-درب-و-پنجره");

    // رتبه‌بندی هوشمند مقالات بر اساس عنوان و برچسب‌ها
    const artCtx = resolveArticleClusterContext({
      cluster: "ورق فولادی",
      title: "راهنمای کامل ورق گالوانیزه و شیروانی",
      tags: ["ورق گالوانیزه", "ورق رنگی"],
    });
    expect(artCtx.clusterDef?.key).toBe("sheet");
    expect(artCtx.recommendedLandingSlugs[0]).toBe("ورق-گالوانیزه");
    expect(artCtx.recommendedCategorySlugs).toContain("ورق-سیاه");
    expect(HOME_SEO_KEYWORDS.length).toBeGreaterThan(12);
  });

  it("تمام ۳۳ لندینگ سئو عمق محتوای استاندارد، متاتگ بهینه، FAQ کافی، صفر لینک شکسته و صفر صفحهٔ یتیم دارند", () => {
    const landingSlugs = new Set(demoLandings.map((l) => l.slug));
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
    const inboundCounts = Object.fromEntries(demoLandings.map((l) => [l.slug, 0]));

    const inspectLinks = (md: string, sourceSlug: string, isLanding = false) => {
      for (const m of md.matchAll(/\]\(\/([^)#?\s]+)\)/g)) {
        let target = m[1];
        try {
          target = decodeURIComponent(target);
        } catch {
          // ignore malformed URI sequence
        }
        const isKnownStatic =
          staticValidPaths.has(target) ||
          target.startsWith("products/") ||
          target.startsWith("blog/");
        expect(
          landingSlugs.has(target) || isKnownStatic,
          `Broken internal link /${target} inside ${sourceSlug}`,
        ).toBe(true);

        if (inboundCounts[target] !== undefined && (!isLanding || target !== sourceSlug)) {
          inboundCounts[target] += 1;
        }
      }
    };

    for (const landing of demoLandings) {
      const words = landing.contentMd.trim().split(/\s+/).length;
      const h2Count = (landing.contentMd.match(/^##\s+/gm) ?? []).length;
      const h3Count = (landing.contentMd.match(/^###\s+/gm) ?? []).length;

      expect(landing.metaTitle.length, `metaTitle too long: ${landing.slug}`).toBeLessThanOrEqual(58);
      expect(landing.metaDescription.length, `metaDescription too short: ${landing.slug}`).toBeGreaterThanOrEqual(110);
      expect(landing.metaDescription.length, `metaDescription too long: ${landing.slug}`).toBeLessThanOrEqual(162);
      expect(words, `thin contentMd on ${landing.slug}`).toBeGreaterThanOrEqual(300);
      expect(h2Count, `missing H2 on ${landing.slug}`).toBeGreaterThanOrEqual(2);
      expect(h3Count, `missing H3 on ${landing.slug}`).toBeGreaterThanOrEqual(1);
      expect(landing.faq.length, `too few FAQs on ${landing.slug}`).toBeGreaterThanOrEqual(3);
      expect(landing.contentMd).not.toContain("نقشه‌برداری");
      expect(landing.contentMd).not.toContain("کاروفناوری");
      inspectLinks(landing.contentMd, landing.slug, true);
    }

    for (const article of demoArticles) {
      expect(article.seoTitle.length, `article seoTitle too long: ${article.slug}`).toBeLessThanOrEqual(60);
      expect(article.seoDescription.length, `article seoDescription too short: ${article.slug}`).toBeGreaterThanOrEqual(110);
      expect(article.seoDescription.length, `article seoDescription too long: ${article.slug}`).toBeLessThanOrEqual(162);
      inspectLinks(article.contentMd, article.slug, false);
    }

    for (const landing of demoLandings) {
      expect(inboundCounts[landing.slug], `Orphan landing detected: ${landing.slug}`).toBeGreaterThanOrEqual(1);
    }
    expect(inboundCounts["خرید-پروفیل"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["خرید-ورق-سیاه"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["وزن-پروفیل"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["محاسبه-وزن-ورق"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["جدول-وزن-آهن-آلات"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["استانداردهای-فولاد"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["راهنمای-خرید-آهن-آلات"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["قیمت-تیرآهن"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["قیمت-میلگرد"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["نبشی-و-ناودانی"]).toBeGreaterThanOrEqual(2);
    expect(inboundCounts["لوله-فولادی"]).toBeGreaterThanOrEqual(2);
  });

  it("ماتریس مشخصات فنی رقابتی تمام اسلاگ‌های ورق، پروفیل، مقاطع سازه‌ای و وزن را پوشش می‌دهد", () => {
    expect(resolveMatrixDomainForSlug("قیمت-ورق-فولادی")).toBe("black-sheet");
    expect(resolveMatrixDomainForSlug("ورق-روغنی")).toBe("oiled-pickled-checker");
    expect(resolveMatrixDomainForSlug("ورق-گالوانیزه")).toBe("galvanized-color-roofing");
    expect(resolveMatrixDomainForSlug("ورق-استیل")).toBe("stainless-sheet");
    expect(resolveMatrixDomainForSlug("خرید-پروفیل")).toBe("profile-box");
    expect(resolveMatrixDomainForSlug("پروفیل-سبک")).toBe("profile-light-furniture");
    expect(resolveMatrixDomainForSlug("پروفیل-درب-و-پنجره")).toBe("profile-window-galv-z");
    expect(resolveMatrixDomainForSlug("پروفیل-استیل")).toBe("profile-stainless");
    expect(resolveMatrixDomainForSlug("وزن-پروفیل")).toBe("weight-tables");
    expect(resolveMatrixDomainForSlug("راهنمای-خرید-آهن-آلات")).toBe("structural-sections");
    expect(resolveMatrixDomainForSlug("قیمت-تیرآهن")).toBe("structural-sections");
    expect(resolveMatrixDomainForSlug("قیمت-میلگرد")).toBe("structural-sections");
    expect(resolveMatrixDomainForSlug("نبشی-و-ناودانی")).toBe("structural-sections");
    expect(resolveMatrixDomainForSlug("لوله-فولادی")).toBe("structural-sections");
  });
});
