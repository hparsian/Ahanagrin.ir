import { describe, expect, it } from "vitest";
import { getArticleEditorial, getToolEditorial } from "./editorial-articles";

const articleSlugs = [
  "استانداردهای-فولاد-که-باید-بشناسید",
  "پروفیل-چیست-انواع-و-کاربرد",
  "پروفیل-سبک-و-درب-و-پنجره",
  "تفاوت-استیل-201-304-و-316",
  "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه",
  "راهنمای-انتخاب-ضخامت-قوطی-پروفیل",
  "محاسبه-وزن-پروفیل-و-ورق",
];

const toolSlugs = ["weight-calculator", "profile-calculator", "sheet-calculator"];

describe("published article and calculator follow-through", () => {
  it.each([
    ...articleSlugs.map((slug) => ["blog", slug, getArticleEditorial(slug)] as const),
    ...toolSlugs.map((slug) => ["tools", slug, getToolEditorial(slug)] as const),
  ])("has distinct, readable internal destinations for %s/%s", (family, slug, guide) => {
    expect(guide?.heading).toBeTruthy();
    expect(guide?.intro.length).toBeGreaterThan(80);

    const links = guide?.links ?? [];
    const destinations = links.map((link) => link.href);
    if (family === "blog" && slug === "محاسبه-وزن-پروفیل-و-ورق") {
      expect(destinations).toEqual([
        "/tools/weight-calculator",
        "/جدول-وزن-آهن-آلات",
        "/قیمت-قوطی-پروفیل",
        "/قیمت-ورق-سیاه",
      ]);
    } else {
      expect(destinations).toHaveLength(2);
    }
    expect(new Set(destinations).size).toBe(destinations.length);
    for (const link of links) {
      expect(link.href).toMatch(/^\/(?!\/)[^?#]+$/);
      expect(link.href).not.toBe(`/${family}/${slug}`);
      expect(link.label.length).toBeGreaterThan(10);
    }
  });

  it("does not provide generic fallback or inherited properties for new or unknown slugs", () => {
    for (const slug of ["", "constructor", "__proto__", "new-draft"]) {
      expect(getArticleEditorial(slug)).toBeUndefined();
      expect(getToolEditorial(slug)).toBeUndefined();
    }
  });
});
