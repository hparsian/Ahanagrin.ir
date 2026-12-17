import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  applyArticleEditorialCorrections,
  getArticleEditorialDiagram,
  getArticleEditorialGuide,
  getArticleEditorialModifiedAt,
  resolveArticleEditorialSnippet,
} from "./article-editorial";

export const liveEditorialSlugs = [
  "راهنمای-انتخاب-ضخامت-قوطی-پروفیل",
  "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه",
  "محاسبه-وزن-پروفیل-و-ورق",
  "استانداردهای-فولاد-که-باید-بشناسید",
  "پروفیل-چیست-انواع-و-کاربرد",
  "پروفیل-سبک-و-درب-و-پنجره",
  "تفاوت-استیل-201-304-و-316",
];

describe("article editorial expansions", () => {
  for (const slug of liveEditorialSlugs) {
    it(`adds a useful, sourced comparison without touching slug ${slug}`, () => {
      const guide = getArticleEditorialGuide(slug)!;
      expect(guide.content.trim().split(/\s+/).length).toBeGreaterThan(220);
      expect(guide.content.match(/^## /gm)).toHaveLength(3);
      expect(guide.content).toMatch(/^\|.*\|$/m);
      expect(guide.content.match(/\]\(\/(?!\/)/g)?.length).toBeGreaterThanOrEqual(2);
      expect(guide.content).toMatch(/\]\(https:\/\//);
      expect(guide.chart.items).toHaveLength(3);
      if (guide.chart.kind === "bars") {
        expect(guide.chart.items.every(({ value }) => Number.isFinite(value) && value > 0)).toBe(true);
      }
      const pic = getArticleEditorialDiagram(slug);
      if (pic) {
        expect(readFileSync(`public${pic.src}`, "utf8")).toContain("<svg");
        expect(pic.alt.length).toBeGreaterThan(18);
      }
    });
  }

  it("preserves future editor snippets and handles unknown slugs safely", () => {
    const article = { slug: liveEditorialSlugs[0], title: "عنوان", seoTitle: "عنوان سفارشی", excerpt: "خلاصه", seoDescription: "خلاصهٔ سفارشی" };
    expect(resolveArticleEditorialSnippet(article)).toEqual({ title: "عنوان سفارشی", description: "خلاصهٔ سفارشی" });
    const date = new Date("2026-12-25T05:00:00Z");
    expect(getArticleEditorialModifiedAt(article.slug, date)).toBe(date);
    expect(getArticleEditorialGuide("other")).toBeNull();
    expect(getArticleEditorialGuide("constructor")).toBeNull();
    expect(getArticleEditorialDiagram("constructor")).toBeNull();
    const claim = "در استانداردهای اروپایی، معادل‌ها S235 و S355 هستند.";
    expect(applyArticleEditorialCorrections("استانداردهای-فولاد-که-باید-بشناسید", claim)).not.toBe(claim);
    expect(applyArticleEditorialCorrections("استانداردهای-فولاد-که-باید-بشناسید", "متن اختصاصی")).toBe("متن اختصاصی");
  });
});
