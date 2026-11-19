import { describe, expect, it } from "vitest";
import {
  HOME_SEO_KEYWORDS,
  SEO_CLUSTERS,
  resolveArticleClusterContext,
  resolveCategoryClusterContext,
  resolveLandingClusterContext,
} from "@/lib/seo-clusters";
import { demoCategories } from "../../prisma/seed-data/catalog";
import { demoLandings } from "../../prisma/seed-data/content";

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
});
