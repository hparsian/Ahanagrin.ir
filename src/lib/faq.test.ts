import { describe, expect, it } from "vitest";
import { buildCategoryFaqs, buildLandingFaqs, buildProductFaqs, parseFaqJson } from "@/lib/faq";
import { faqJsonLd } from "@/lib/seo";
import { FALLBACK_SETTINGS } from "@/lib/settings";
import type { PriceDisplay, ProductDetail } from "@/lib/catalog";

function makeSampleProduct(overrides: Partial<ProductDetail> = {}): ProductDetail {
  return {
    id: "prod_1",
    slug: "پروفیل-صنعتی-40x40-ضخامت-25",
    name: "پروفیل صنعتی ۴۰×۴۰ ضخامت ۲٫۵",
    brand: "جهان پروفیل",
    manufacturer: "جهان پروفیل پارس",
    standard: "EN 10219",
    dimensions: "40×40 میلی‌متر",
    thicknessMm: "2.5",
    lengthMm: "6000",
    widthMm: "40",
    unitWeightKg: "18.1",
    unitOfSale: "شاخه ۶ متری",
    availability: "IN_STOCK",
    priceMode: "QUOTE",
    priceAmount: null,
    priceUnit: null,
    pricePublished: false,
    priceUpdatedAt: null,
    priceExpiresAt: null,
    category: { id: "cat_1", name: "پروفیل صنعتی و ساختمانی", slug: "پروفیل-صنعتی-و-ساختمانی", iconKey: "box" },
    image: null,
    images: [],
    featured: true,
    variantCount: 2,
    description: "پروفیل صنعتی مربعی با درز جوش مقاوم برای سازه‌های فلزی و صنعتی.",
    application: "ساخت شاسی و سازه‌های صنعتی",
    specs: { alloy: "ST37" },
    specificationFields: [{ key: "alloy", label: "گرید فولاد", unit: null, type: "text", options: [] }],
    variants: [
      {
        id: "var_1",
        sku: "PRF-40-25",
        displayTitle: "۴۰×۴۰ ضخامت ۲٫۵ میل شاخه ۶ متری",
        manufacturer: "جهان پروفیل",
        standard: "EN 10219",
        dimensions: "40×40",
        thicknessMm: "2.5",
        lengthMm: "6000",
        widthMm: "40",
        unitWeightKg: "18.1",
        unitOfSale: "شاخه ۶ متری",
        availability: "IN_STOCK",
        priceMode: "QUOTE",
        priceAmount: null,
        priceUnit: null,
        pricePublished: false,
        priceUpdatedAt: null,
        priceExpiresAt: null,
        priceSource: null,
        isDefault: true,
        specs: { alloy: "ST37" },
        specValues: [],
      },
      {
        id: "var_2",
        sku: "PRF-40-20",
        displayTitle: "۴۰×۴۰ ضخامت ۲ میل شاخه ۶ متری",
        manufacturer: "جهان پروفیل",
        standard: "EN 10219",
        dimensions: "40×40",
        thicknessMm: "2",
        lengthMm: "6000",
        widthMm: "40",
        unitWeightKg: "14.6",
        unitOfSale: "شاخه ۶ متری",
        availability: "IN_STOCK",
        priceMode: "QUOTE",
        priceAmount: null,
        priceUnit: null,
        pricePublished: false,
        priceUpdatedAt: null,
        priceExpiresAt: null,
        priceSource: null,
        isDefault: false,
        specs: { alloy: "ST37" },
        specValues: [],
      },
    ],
    related: [],
    categoryDescription: null,
    seoTitle: null,
    seoDescription: null,
    tags: [],
    ...overrides,
  };
}

describe("تولید پویای پرسش‌های متداول و اسکیمای FAQPage JSON-LD", () => {
  it("برای صفحهٔ محصول در حالت استعلامی، FAQهای واقعی از مشخصات فنی و تنوع‌ها و تنظیمات می‌سازد", () => {
    const product = makeSampleProduct();
    const quotePrice: PriceDisplay = {
      kind: "quote",
      text: "جهت استعلام قیمت تماس بگیرید",
      detail: null,
      updatedAt: null,
      expiresAt: null,
      isExpired: false,
    };

    const faqs = buildProductFaqs({
      product,
      activeVariant: product.variants[0],
      price: quotePrice,
      settings: FALLBACK_SETTINGS,
    });

    expect(faqs.length).toBe(4);
    expect(faqs[0].question).toContain(product.name);
    expect(faqs[0].answer).toContain("021-44069168");
    expect(faqs[1].answer).toContain("EN 10219");
    expect(faqs[1].answer).toContain("ST37");
    expect(faqs[2].answer).toContain("بازار آهن شادآباد، اخوان یارلو");
    expect(faqs[2].answer).toContain("شمس‌آباد، بلوار نخلستان، گلشید سه");
    expect(faqs[3].answer).toContain("۱۸٫۱ کیلوگرم");

    const schema = faqJsonLd(faqs);
    expect(schema?.["@type"]).toBe("FAQPage");
    expect(schema?.mainEntity).toHaveLength(4);
    expect(schema?.mainEntity[0]["@type"]).toBe("Question");
    expect(schema?.mainEntity[0].acceptedAnswer["@type"]).toBe("Answer");
  });

  it("برای صفحهٔ محصول با قیمت منتشرشده، قیمت مرجع را در پاسخ FAQ منعکس می‌کند", () => {
    const product = makeSampleProduct({ priceMode: "FIXED", pricePublished: true, priceAmount: "650000" });
    const activePrice: PriceDisplay = {
      kind: "price",
      text: "۶۵۰٬۰۰۰ تومان / شاخه",
      detail: null,
      updatedAt: new Date(),
      expiresAt: null,
      isExpired: false,
    };

    const faqs = buildProductFaqs({
      product,
      activeVariant: null,
      price: activePrice,
      settings: FALLBACK_SETTINGS,
    });

    expect(faqs[0].answer).toContain("۶۵۰٬۰۰۰ تومان / شاخه");
  });

  it("برای صفحات لندینگ بدون FAQ ذخیره‌شده، FAQهای پویا و اسکیمای معتبر تولید می‌کند", () => {
    const faqs = buildLandingFaqs({
      title: "خرید تیرآهن",
      cluster: "تیرآهن و مقاطع سازه‌ای",
      storedFaq: null,
      relatedCategories: [{ name: "تیرآهن و ناودانی", productCount: 14 }],
      sampleProducts: [{ name: "تیرآهن IPE 14 ذوب‌آهن" }],
      settings: FALLBACK_SETTINGS,
    });

    expect(faqs.length).toBe(3);
    expect(faqs[0].answer).toContain("تیرآهن و ناودانی");
    expect(faqs[0].answer).toContain("تیرآهن IPE 14 ذوب‌آهن");
    expect(faqs[2].answer).toContain("بازار آهن شادآباد، اخوان یارلو");
    expect(faqs[2].answer).toContain("شمس‌آباد، بلوار نخلستان، گلشید سه");

    const schema = faqJsonLd(faqs);
    expect(schema?.["@type"]).toBe("FAQPage");
    expect(schema?.mainEntity).toHaveLength(3);
  });

  it("پرسش‌های اختصاصی CMS را حفظ و موارد پویای غیرتکراری را اضافه می‌کند", () => {
    const stored = [
      { question: "آیا پروفیل گالوانیزه برای فضای باز مناسب است؟", answer: "بله با توجه به ضخامت پوشش روی مناسب است." },
    ];
    expect(parseFaqJson(stored)).toHaveLength(1);

    const faqs = buildLandingFaqs({
      title: "خرید پروفیل فولادی",
      cluster: "راهنمای خرید پروفیل",
      storedFaq: stored,
      relatedCategories: [{ name: "قوطی پروفیل", productCount: 12 }],
      sampleProducts: [],
      settings: FALLBACK_SETTINGS,
    });

    expect(faqs[0].question).toBe(stored[0].question);
    expect(faqs.length).toBeGreaterThan(1);
    const schema = faqJsonLd(faqs);
    expect(schema?.mainEntity.length).toBe(faqs.length);
  });

  it("برای صفحات دسته‌بندی (Category Hub)، FAQهای تخصصی گروه و اسکیمای FAQPage تولید می‌کند", () => {
    const faqs = buildCategoryFaqs({
      categoryName: "ورق سیاه",
      shortName: "ورق سیاه ST37",
      productCount: 8,
      standards: ["ST37", "ST52"],
      specFieldLabels: ["ضخامت", "عرض رول", "کارخانه سازنده"],
      sampleProducts: [{ name: "ورق سیاه ضخامت ۲" }],
      settings: FALLBACK_SETTINGS,
    });

    expect(faqs.length).toBeGreaterThanOrEqual(3);
    expect(faqs[0].answer).toContain("ورق سیاه");
    expect(faqs[1].answer).toContain("ST37");
    expect(faqs[1].answer).toContain("ضخامت");
    const schema = faqJsonLd(faqs);
    expect(schema?.["@type"]).toBe("FAQPage");
    expect(schema?.mainEntity.length).toBe(faqs.length);
  });
});
