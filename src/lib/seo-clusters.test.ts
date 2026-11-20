import { describe, expect, it } from "vitest";
import {
  HOME_SEO_KEYWORDS,
  SEO_CLUSTERS,
  resolveArticleClusterContext,
  resolveCategoryClusterContext,
  resolveLandingClusterContext,
} from "@/lib/seo-clusters";
import { resolveMatrixDomainForSlug } from "@/components/site/CompetitiveSpecMatrix";
import { demoCategories } from "../../prisma/seed-data/catalog";
import { demoArticles, demoLandings } from "../../prisma/seed-data/content";

describe("معماری خوشه‌های سئو ورق و پروفیل (SEO Topic Clusters)", () => {
  it("همهٔ لینک‌های اسلاگ خوشهٔ پروفیل و ورق در داده‌های لندینگ و دسته‌بندی وجود دارند", () => {
    const landingSlugs = new Set(demoLandings.map((l) => l.slug));
    const categorySlugs = new Set(demoCategories.map((c) => c.slug));
    for (const slug of SEO_CLUSTERS.profile.landingSlugs) {
      expect(landingSlugs.has(slug), `Missing profile landing slug: ${slug}`).toBe(true);
    }
    for (const slug of SEO_CLUSTERS.sheet.landingSlugs) {
      expect(landingSlugs.has(slug), `Missing sheet landing slug: ${slug}`).toBe(true);
    }
    for (const catSlug of SEO_CLUSTERS.profile.categorySlugs) {
      expect(categorySlugs.has(catSlug), `Missing profile category slug: ${catSlug}`).toBe(true);
    }
    for (const catSlug of SEO_CLUSTERS.sheet.categorySlugs) {
      expect(categorySlugs.has(catSlug), `Missing sheet category slug: ${catSlug}`).toBe(true);
    }
    expect(landingSlugs.has("ورق-استیل")).toBe(true);
    expect(landingSlugs.has("ورق-فلاشینگ")).toBe(true);
    expect(landingSlugs.has("ورق-شیروانی")).toBe(true);
    expect(landingSlugs.has("پروفیل-سبک")).toBe(true);
    expect(landingSlugs.has("پروفیل-درب-و-پنجره")).toBe(true);
    expect(landingSlugs.has("پروفیل-استیل")).toBe(true);
    expect(landingSlugs.has("پروفیل-استیل-دکوراتیو")).toBe(true);
  });

  it("برای صفحات لندینگ و گروه، کلمات کلیدی و صفحات هم‌خوشه را صحیح برمی‌گرداند", () => {
    const sheetCtx = resolveLandingClusterContext({ slug: "ورق-استیل", cluster: "ورق فولادی" });
    expect(sheetCtx.clusterDef?.key).toBe("sheet");
    expect(sheetCtx.siblingSlugs).toContain("قیمت-ورق-فولادی");
    expect(sheetCtx.siblingSlugs).toContain("ورق-فلاشینگ");
    expect(sheetCtx.siblingSlugs).not.toContain("ورق-استیل");
    expect(sheetCtx.keywords).toContain("قیمت ورق استیل 304 نگیر");

    const catCtx = resolveCategoryClusterContext("ورق-فلاشینگ");
    expect(catCtx.clusterDef?.key).toBe("sheet");
    expect(catCtx.recommendedLandingSlugs).toContain("ورق-فلاشینگ");

    const profileCatCtx = resolveCategoryClusterContext("قوطی-پروفیل");
    expect(profileCatCtx.clusterDef?.key).toBe("profile");
    expect(profileCatCtx.recommendedLandingSlugs).toContain("پروفیل-مبلی");
    expect(profileCatCtx.recommendedLandingSlugs).toContain("پروفیل-سبک");
    expect(profileCatCtx.recommendedLandingSlugs).toContain("پروفیل-درب-و-پنجره");
    expect(profileCatCtx.recommendedLandingSlugs).toContain("پروفیل-زد");

    const stainlessProfileCatCtx = resolveCategoryClusterContext("پروفیل-استیل");
    expect(stainlessProfileCatCtx.clusterDef?.key).toBe("profile");
    expect(stainlessProfileCatCtx.recommendedLandingSlugs).toContain("پروفیل-استیل");
    expect(stainlessProfileCatCtx.recommendedLandingSlugs).toContain("پروفیل-استیل-دکوراتیو");

    const artCtx = resolveArticleClusterContext({ cluster: "ورق فولادی", tags: ["ورق سیاه"] });
    expect(artCtx.clusterDef?.key).toBe("sheet");
    expect(artCtx.recommendedCategorySlugs).toContain("ورق-سیاه");
    expect(HOME_SEO_KEYWORDS.length).toBeGreaterThan(10);
  });

  it("تمام لندینگ‌های سئو عمق محتوای استاندارد، متاتگ بهینه، FAQ کافی و صفر صفحهٔ یتیم دارند", () => {
    const inboundCounts = Object.fromEntries(demoLandings.map((l) => [l.slug, 0]));
    const countLinks = (md: string, selfSlug?: string) => {
      for (const m of md.matchAll(/\]\(\/([^)#?\s]+)\)/g)) {
        let target = m[1];
        try {
          target = decodeURIComponent(target);
        } catch {
          // ignore malformed URI sequence
        }
        if (inboundCounts[target] !== undefined && target !== selfSlug) {
          inboundCounts[target] += 1;
        }
      }
    };

    for (const landing of demoLandings) {
      const words = landing.contentMd.trim().split(/\s+/).length;
      const h2Count = (landing.contentMd.match(/^##\s+/gm) ?? []).length;
      const h3Count = (landing.contentMd.match(/^###\s+/gm) ?? []).length;

      expect(landing.metaTitle.length, `metaTitle too long: ${landing.slug}`).toBeLessThanOrEqual(58);
      expect(landing.metaDescription.length, `metaDescription length out of bounds: ${landing.slug}`).toBeGreaterThanOrEqual(110);
      expect(words, `thin contentMd on ${landing.slug}`).toBeGreaterThanOrEqual(300);
      expect(h2Count, `missing H2 on ${landing.slug}`).toBeGreaterThanOrEqual(2);
      expect(h3Count, `missing H3 on ${landing.slug}`).toBeGreaterThanOrEqual(1);
      expect(landing.faq.length, `too few FAQs on ${landing.slug}`).toBeGreaterThanOrEqual(3);
      expect(landing.contentMd).not.toContain("نقشه‌برداری");
      expect(landing.contentMd).not.toContain("کاروفناوری");
      countLinks(landing.contentMd, landing.slug);
    }

    for (const article of demoArticles) {
      countLinks(article.contentMd);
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
  });

  it("ماتریس مشخصات فنی رقابتی تمام اسلاگ‌های کلیدی ورق، پروفیل و وزن را پوشش می‌دهد", () => {
    expect(resolveMatrixDomainForSlug("قیمت-ورق-فولادی")).toBe("black-sheet");
    expect(resolveMatrixDomainForSlug("ورق-روغنی")).toBe("oiled-pickled-checker");
    expect(resolveMatrixDomainForSlug("ورق-گالوانیزه")).toBe("galvanized-color-roofing");
    expect(resolveMatrixDomainForSlug("ورق-استیل")).toBe("stainless-sheet");
    expect(resolveMatrixDomainForSlug("خرید-پروفیل")).toBe("profile-box");
    expect(resolveMatrixDomainForSlug("پروفیل-سبک")).toBe("profile-light-furniture");
    expect(resolveMatrixDomainForSlug("پروفیل-درب-و-پنجره")).toBe("profile-window-galv-z");
    expect(resolveMatrixDomainForSlug("پروفیل-استیل")).toBe("profile-stainless");
    expect(resolveMatrixDomainForSlug("وزن-پروفیل")).toBe("weight-tables");
  });
});

