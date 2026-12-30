import { describe, expect, it } from "vitest";

import { getCategoryEditorial, getProductEditorial } from "./editorial-catalog";

describe("catalog editorial guides", () => {
  it("uses genuinely different explanations for comparable products", () => {
    const guides = [
      getProductEditorial("قوطی-پروفیل-40x40-ضخامت-2"),
      getProductEditorial("قوطی-پروفیل-50x50-ضخامت-2"),
      getProductEditorial("قوطی-پروفیل-80x40-ضخامت-3"),
    ];
    expect(guides.every((g) => g?.checks?.length === 2)).toBe(true);
    expect(new Set(guides.map((g) => g?.intro)).size).toBe(guides.length);
  });

  it("links all three square profile examples to the fit guide", () => {
    for (const slug of ["پروفیل-سبک-20x20-ضخامت-09", "پروفیل-ساختمانی-20x20-ضخامت-15", "پروفیل-صنعتی-40x40-ضخامت-25"]) {
      expect(getProductEditorial(slug)?.links.map(item => item.href)).toContain("/blog/قوطی-داخل-قوطی");
    }
  });

  it("links frame purchases to the miter guide", () => {
    for (const entry of [getCategoryEditorial("پروفیل-استیل"), getProductEditorial("پروفیل-استیل-دکوراتیو-طلایی"), getProductEditorial("پروفیل-درب-و-پنجره-لنگه-و-چهارچوب")]) {
      expect(entry?.links.map(item => item.href)).toContain("/blog/محاسبه-برش-فارسی-بر-پروفیل");
    }
  });

  it("links sheet categories to the thickness measurement guide", () => {
    for (const slug of ["ورق-سیاه", "ورق-روغنی", "ورق-گالوانیزه"]) {
      expect(getCategoryEditorial(slug)?.links.map(item => item.href)).toContain("/blog/اندازه-گیری-ضخامت-ورق");
    }
  });

  it("connects deck sheet and shear-stud purchases without self-links", () => {
    const sheet = getCategoryEditorial("ورق-عرشه-فولادی");
    const stud = getProductEditorial("گل-میخ-عرشه-فولادی", "گل-میخ-و-برش-گیر");
    for (const entry of [sheet, stud, getProductEditorial("ورق-عرشه-فولادی")]) {
      expect(entry?.links.map(({ href }) => href)).toContain("/blog/متره-ورق-عرشه-و-گل-میخ");
    }
    expect(sheet?.links.map(({ href }) => href)).toContain("/products/category/گل-میخ-و-برش-گیر");
    expect(stud?.links.map(({ href }) => href)).toContain("/products/ورق-عرشه-فولادی");
    expect(stud?.links.some(({ href }) => href === "/products/گل-میخ-عرشه-فولادی")).toBe(false);
  });

  it("only adds known category links, with no duplicate URL", () => {
    const slug = "ورق-سیاه-ضخامت-2-عرض-1250";
    const baseline = getProductEditorial(slug);
    expect(getProductEditorial(slug, "not-a-live-category")).toEqual(baseline);
    const categoryHref = "/products/category/ورق-سیاه";
    expect(getProductEditorial(slug, "ورق-سیاه")?.links.filter(({ href }) => href === categoryHref)).toHaveLength(1);
    expect(getProductEditorial("گل-میخ-عرشه-فولادی", "گل-میخ-و-برش-گیر")?.links
      .filter(({ href }) => href === "/products/category/گل-میخ-و-برش-گیر")).toHaveLength(1);
  });

  it("does not display filler guides for unpublished or unmatched URLs", () => {
    expect(getCategoryEditorial("__proto__")).toBeUndefined();
    expect(getProductEditorial("missing-in-catalog", "ورق-روغنی")).toBeUndefined();
  });
});
