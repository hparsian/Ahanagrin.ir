import { describe, expect, it } from "vitest";
import { reviewLandingEditorial, reviewProductSnippet } from "./editorial-review";

describe("review of published copy", () => {
  it("uses a product-specific snippet in place of the generic catalog snippet", () => {
    const name = "ورق سیاه ضخامت ۲ عرض ۱۲۵۰";
    const baseline = `${name} — مشاهدهٔ مشخصات فنی و درخواست استعلام قیمت از آهن آگرین.`;
    expect(reviewProductSnippet("ورق-سیاه-ضخامت-2-عرض-1250", name, baseline, "")).toContain("نوع برش");
    expect(reviewProductSnippet("ورق-سیاه-ضخامت-2-عرض-1250", name, "متن اختصاصی مدیر", "")).toBe("متن اختصاصی مدیر");
  });

  it("removes the generic cheaper-than claim only when there is an exact published match", () => {
    const page = {
      slug: "ورق-اسیدشویی", metaTitle: "عنوان", title: "عنوان", metaDescription: "توضیح دستی",
      summary: "خلاصه دستی",
      contentMd: "| **قیمت نسبی بازار** | اقتصادی‌ترین گزینه | کمی بالاتر از ورق سیاه، ارزان‌تر از روغنی | بالاتر به‌دلیل فرآیند نورد سرد |",
    };
    const result = reviewLandingEditorial(page);
    expect(result.metaDescription).toBe(page.metaDescription);
    expect(result.summary).toBe(page.summary);
    expect(result.contentMd).toContain("مبنای مقایسهٔ هزینه");
    expect(result.contentMd).not.toContain("ارزان‌تر از روغنی");
    expect(reviewLandingEditorial({ ...page, slug: "صفحه-دیگر" }).contentMd).toBe(page.contentMd);
  });
});
