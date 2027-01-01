import { describe, expect, it } from "vitest";
import { reviewCategoryEditorial, reviewLandingEditorial, reviewProductSnippet } from "./editorial-review";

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

  it("separates stainless profile category and landing intents without overriding custom admin edits", () => {
    const cat = reviewCategoryEditorial(
      "پروفیل-استیل",
      "پروفیل استیل ۲۰۱، ۳۰۴، ۳۱۶ و طلایی | قیمت قوطی استیل",
      "خرید و استعلام قیمت قوطی و پروفیل استیل ۲۰۱، ۳۰۴ و ۳۱۶؛ بررسی ابعاد مقطع، ضخامت دیواره، وزن شاخه و پرداخت‌های براق، خش‌دار و طلایی PVD از آهن آگرین.",
    );
    expect(cat.seoTitle).toBe("کاتالوگ پروفیل استیل | گرید، ابعاد و وجه نمای قاب");
    expect(cat.seoDescription).toContain("کاتالوگ انواع قوطی");

    const customCat = reviewCategoryEditorial("پروفیل-استیل", "عنوان سفارشی مدیر", "توضیح سفارشی مدیر");
    expect(customCat.seoTitle).toBe("عنوان سفارشی مدیر");
    expect(customCat.seoDescription).toBe("توضیح سفارشی مدیر");

    const baseLanding = { title: "عنوان", metaDescription: "توضیح", summary: "خلاصه", contentMd: "" };
    expect(
      reviewLandingEditorial({
        ...baseLanding,
        slug: "خرید-پروفیل",
        metaTitle: "خرید پروفیل و قوطی | راهنمای انتخاب و استعلام شادآباد",
      }).metaTitle,
    ).toBe("خرید پروفیل و قوطی | کنترل تاب و محل درز جوش");
    expect(
      reviewLandingEditorial({
        ...baseLanding,
        slug: "پروفیل-استیل-دکوراتیو",
        metaTitle: "قیمت پروفیل استیل دکوراتیو و طلایی PVD | سایز و خرید",
      }).metaTitle,
    ).toBe("خرید پروفیل استیل دکوراتیو طلایی PVD | تحویل قاب");
  });

  it("refines stainless sheet, cold-rolled sheet, and flashing metadata only on exact baselines", () => {
    const base = { title: "عنوان", summary: "خلاصه", contentMd: "" };
    const stainless = reviewLandingEditorial({
      ...base,
      slug: "ورق-استیل",
      metaTitle: "قیمت ورق استیل ۳۰۴ نگیر و ۴۳۰ بگیر | وزن و خرده‌فروشی",
      metaDescription: "ورق استیل از کجا بخرم؟ راهنمای قیمت و وزن ورق استیل ۳۰۴ نگیر، ۳۱۶ و ۴۳۰ بگیر، بررسی علمی مقاومت به خوردگی، خرده‌فروشی و ورق استیل دکوراتیو در آهن آگرین.",
    });
    expect(stainless.metaTitle).toBe("قیمت ورق استیل ۳۰۴ و ۴۳۰ | سطح و فیلم محافظ");
    expect(stainless.metaDescription).toContain("گندمی");
    expect(stainless.metaDescription).toContain("آینه‌ای");

    const customStainless = reviewLandingEditorial({
      ...base,
      slug: "ورق-استیل",
      metaTitle: "عنوان اختصاصی",
      metaDescription: "توضیح اختصاصی",
    });
    expect(customStainless.metaTitle).toBe("عنوان اختصاصی");
    expect(customStainless.metaDescription).toBe("توضیح اختصاصی");

    expect(
      reviewLandingEditorial({
        ...base,
        slug: "ورق-فلاشینگ",
        metaTitle: "عنوان",
        metaDescription: "ورق فلاشینگ چیست؟ بررسی قیمت ورق فلاشینگ دیوار، جان‌پناه و نما؛ جدول ضخامت‌های استاندارد (۰٫۵ تا ۲ میل)، نحوه محاسبه عرض بازشده، وزن و سفارش ساخت.",
      }).metaDescription,
    ).toContain("قرنیز، آبرو");

    expect(
      reviewLandingEditorial({
        ...base,
        slug: "ورق-روغنی",
        metaTitle: "عنوان",
        metaDescription: "راهنمای خرید و استعلام قیمت ورق روغنی نورد سرد فولاد مبارکه و هفت‌الماس؛ بررسی وزن ورق آهن ۱ میل روغنی، تفاوت گریدهای ST12 تا ST14 و کاربردهای صنعتی.",
      }).metaDescription,
    ).toContain("شادآباد");
  });
});
