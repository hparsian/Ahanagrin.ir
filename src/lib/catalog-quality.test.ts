import { describe, expect, it } from "vitest";
import { displayPrice } from "@/lib/catalog";
import {
  aboutPageJsonLd,
  buildMetadata,
  collectionPageJsonLd,
  contactPageJsonLd,
  guideArticleJsonLd,
  productJsonLd,
  webApplicationJsonLd,
} from "@/lib/seo";
import { FALLBACK_SETTINGS } from "@/lib/settings";
import { QUOTE_CTA } from "@/lib/constants";
import {
  buildVariantDisplayTitle,
  detectTitleSpecMismatch,
  evaluateProductPublishReadiness,
} from "@/lib/quality";
import { buildInquiryWhatsAppMessage, buildInquiryWhatsAppLink, telegramLink, whatsappLink } from "@/lib/whatsapp";
import { createMockPrisma } from "@/lib/mock-prisma";

describe("کنترل انقضای قیمت و تبدیل خودکار به استعلام", () => {
  const activeSettings = { ...FALLBACK_SETTINGS, pricesEnabled: true, priceStaleHours: 48 };

  it("قیمت منقضی‌شده بر اساس priceExpiresAt را خودکار به حالت استعلامی برمی‌گرداند", () => {
    const expired = displayPrice(
      {
        priceMode: "FIXED",
        pricePublished: true,
        priceAmount: "485000",
        priceUnit: "تومان / شاخه",
        priceUpdatedAt: new Date(Date.now() - 2 * 3600 * 1000),
        priceExpiresAt: new Date(Date.now() - 60 * 1000),
      },
      activeSettings,
    );
    expect(expired.kind).toBe("quote");
    expect(expired.isExpired).toBe(true);
    expect(expired.text).toBe(QUOTE_CTA);
  });

  it("قیمت معتبر با تاریخ انقضای آینده را نمایش می‌دهد", () => {
    const valid = displayPrice(
      {
        priceMode: "FIXED",
        pricePublished: true,
        priceAmount: "485000",
        priceUnit: "تومان / شاخه",
        priceUpdatedAt: new Date(Date.now() - 10 * 60 * 1000),
        priceExpiresAt: new Date(Date.now() + 12 * 3600 * 1000),
      },
      activeSettings,
    );
    expect(valid.kind).toBe("price");
    expect(valid.isExpired).toBe(false);
    expect(valid.text).toContain("۴۸۵٬۰۰۰");
  });

  it("اسکیما productJsonLd بدون Offer معتبر (قیمت منقضی) خروجی null می‌دهد و با چند تنوع معتبر AggregateOffer می‌سازد", () => {
    const expiredSchema = productJsonLd({
      name: "قوطی ۴۰×۴۰",
      slug: "box-40x40",
      description: "توضیح کامل فنی محصول فولادی جهت آزمایش اسکیما.",
      images: [],
      priceMode: "FIXED",
      priceAmount: 485000,
      pricePublished: true,
      priceUpdatedAt: new Date(),
      priceExpiresAt: new Date(Date.now() - 1000),
      currency: "TOMAN",
      availability: "IN_STOCK",
      categoryName: "قوطی و پروفیل",
    });
    expect(expiredSchema).toBeNull();

    const validUntil = new Date(Date.now() + 24 * 3600 * 1000);
    const expectedTehranDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tehran",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(validUntil);
    const activeSchema = productJsonLd({
      name: "قوطی ۴۰×۴۰",
      slug: "box-40x40",
      description: "توضیح کامل فنی محصول فولادی جهت آزمایش اسکیما.",
      images: [],
      priceMode: "FIXED",
      priceAmount: 485000,
      pricePublished: true,
      priceUpdatedAt: new Date(),
      priceExpiresAt: validUntil,
      currency: "TOMAN",
      availability: "IN_STOCK",
      categoryName: "قوطی و پروفیل",
    });
    expect(activeSchema?.["@id"]).toContain("/products/box-40x40#product");
    expect(
      (activeSchema as { offers?: { priceValidUntil?: string; priceCurrency?: string; price?: number; itemCondition?: string } } | null)?.offers,
    ).toMatchObject({
      priceValidUntil: expectedTehranDate,
      priceCurrency: "IRR",
      price: 4850000,
      itemCondition: "https://schema.org/NewCondition",
    });

    const aggregateSchema = productJsonLd({
      name: "قوطی ۴۰×۴۰",
      slug: "box-40x40",
      description: "توضیح کامل فنی محصول فولادی.",
      images: [],
      priceMode: "QUOTE",
      pricePublished: false,
      currency: "TOMAN",
      availability: "IN_STOCK",
      categoryName: "قوطی و پروفیل",
      variantOffers: [
        { sku: "SHS-40-2", priceAmount: 485000, availability: "IN_STOCK", url: "/products/box-40x40?variant=SHS-40-2" },
        { sku: "SHS-40-25", priceAmount: 590000, availability: "IN_STOCK", url: "/products/box-40x40?variant=SHS-40-25" },
      ],
    });
    expect((aggregateSchema as { offers?: { "@type"?: string; priceCurrency?: string; lowPrice?: number; highPrice?: number } }).offers).toMatchObject({
      "@type": "AggregateOffer",
      priceCurrency: "IRR",
      lowPrice: 4850000,
      highPrice: 5900000,
    });
  });
});

describe("کنترل کیفیت فنی و ساختار تنوع محصول (بخش ۱۰.۴)", () => {
  it("تعارض ضخامت و ابعاد بین عنوان و فیلدهای فنی را تشخیص می‌دهد", () => {
    const warnings = detectTitleSpecMismatch({
      name: "قوطی پروفیل ۴۰×۴۰ ضخامت ۲ میل ۶ متری",
      dimensions: "60×60 میلی‌متر",
      thicknessMm: 2.5,
      lengthMm: 12000,
    });
    expect(warnings.length).toBe(3);
  });

  it("عنوان استاندارد تنوع را از مشخصات می‌سازد", () => {
    const title = buildVariantDisplayTitle({
      productName: "قوطی ساختمانی",
      dimensions: "40×40",
      thicknessMm: "2",
      lengthMm: 6000,
      standard: "EN 10219",
      manufacturer: "جهان پروفیل",
    });
    expect(title).toContain("40×40");
    expect(title).toContain("ضخامت 2 میلی‌متر");
    expect(title).toContain("طول 6 متر");
    expect(title).toContain("کارخانه جهان پروفیل");
  });

  it("جلوی انتشار محصول فعال بدون مشخصات و تنوع را می‌گیرد", () => {
    const blocked = evaluateProductPublishReadiness({
      name: "تیرآهن آزمایشی",
      slug: "test-beam",
      categoryId: "cat_1",
      description: "این یک متن آزمایشی با طول کافی برای بررسی کنترل کیفیت محصول است.",
      isActive: true,
      specs: {},
      variantsCount: 0,
    });
    expect(blocked.ready).toBe(false);
    expect(blocked.errors.length).toBeGreaterThan(0);

    const allowed = evaluateProductPublishReadiness({
      name: "تیرآهن IPE 14",
      slug: "ipe-14",
      categoryId: "cat_1",
      description: "این یک متن آزمایشی با طول کافی برای بررسی کنترل کیفیت محصول است.",
      isActive: true,
      dimensions: "IPE 140",
      standard: "DIN 1025-5",
      unitWeightKg: 155,
      variantsCount: 1,
    });
    expect(allowed.ready).toBe(true);
    expect(allowed.errors).toEqual([]);
  });
});

describe("ساختار سئو فنی و اسکیماهای JSON-LD", () => {
  it("برای صفحات بدون عکس تصویر OpenGraph پیش‌فرض تنظیم می‌کند و فیلترها را noindex می‌گذارد", () => {
    const meta = buildMetadata({
      title: "کاتالوگ محصولات",
      description: "توضیح تست",
      path: "/products",
      noindex: true,
    });
    expect(meta.robots).toEqual({ index: false, follow: false, nocache: true });
    const ogImages = (meta.openGraph as { images?: { url: string }[] } | undefined)?.images;
    expect(ogImages?.[0]?.url).toContain("/opengraph-image");
  });

  it("اسکیماهای CollectionPage و WebApplication و راهنما و تماس را صحیح می‌سازد", () => {
    const col = collectionPageJsonLd({
      name: "گروه پروفیل",
      description: "توضیح گروه",
      path: "/products",
      items: [{ name: "قوطی ۴۰", href: "/products/box-40" }],
    });
    expect(col["@type"]).toBe("CollectionPage");
    expect(col.mainEntity?.["@type"]).toBe("ItemList");

    const calc = webApplicationJsonLd({
      name: "محاسبه‌گر وزن",
      description: "محاسبه وزن آهن",
      path: "/tools/weight-calculator",
    });
    expect(calc["@type"]).toBe("WebApplication");
    expect(calc.isAccessibleForFree).toBe(true);

    expect(aboutPageJsonLd("درباره").url).toContain("/about");
    expect(contactPageJsonLd("تماس").url).toContain("/contact");
    expect(guideArticleJsonLd({ title: "راهنما", description: "متن", path: "/guide", updatedAt: new Date() })["@type"]).toBe("Article");
  });
});

describe("لینک داینامیک واتس‌اپ و مخزن داده تنوع‌ها", () => {
  it("پیام ساختاریافته واتس‌اپ شامل مشخصات و کد پیگیری می‌سازد", () => {
    const msg = buildInquiryWhatsAppMessage({
      brandName: "آهن آگرین",
      productName: "قوطی پروفیل ۴۰×۴۰",
      variantTitle: "ضخامت ۲ میلی‌متر · شاخه ۶ متری",
      quantity: 25,
      unit: "شاخه",
      city: "تهران",
      trackingCode: "AG-104200",
    });
    expect(msg).toContain("آهن آگرین");
    expect(msg).toContain("قوطی پروفیل ۴۰×۴۰");
    expect(msg).toContain("AG-104200");

    const url = buildInquiryWhatsAppLink(
      { ...FALLBACK_SETTINGS, whatsapp: null, mobile: "09120001122" },
      { productName: "ورق سیاه", trackingCode: "AG-999111" },
    );
    expect(url).toMatch(/^https:\/\/wa\.me\/989120001122\?text=/);

    expect(whatsappLink(FALLBACK_SETTINGS)).toMatch(/^https:\/\/wa\.me\/989375958151\?text=/);
    expect(telegramLink(FALLBACK_SETTINGS)).toBe("https://t.me/+989375958151");
  });

  it("در mock-prisma تنوع‌های محصول و فیلتر رابطه‌ای variants.some را پشتیبانی می‌کند", async () => {
    const mock = createMockPrisma();
    const variants = await mock.productVariant.findMany({ take: 5 });
    expect(variants.length).toBeGreaterThan(0);

    const first = variants[0];
    const matchedProducts = await mock.product.findMany({
      where: {
        variants: {
          some: { sku: first.sku, isActive: true },
        },
      },
    });
    expect(matchedProducts.some((p) => p.id === first.productId)).toBe(true);

    const updated = await mock.productVariant.updateMany({
      where: { productId: first.productId, id: { not: first.id } },
      data: { isDefault: false },
    });
    expect(typeof updated.count).toBe("number");
  });

  it("شماره ۰۹۱۲۶۵۴۱۹۷۸ را در ثابت‌ها و اسکیما ساختاریافته ارائه می‌دهد", async () => {
    const { SECONDARY_MOBILE } = await import("@/lib/constants");
    const { organizationJsonLd } = await import("@/lib/seo");
    expect(SECONDARY_MOBILE).toBe("09126541978");
    const schema = organizationJsonLd(FALLBACK_SETTINGS);
    expect(
      schema.contactPoint?.some((cp: { telephone?: string | null }) => cp.telephone === "09126541978"),
    ).toBe(true);
  });
});
