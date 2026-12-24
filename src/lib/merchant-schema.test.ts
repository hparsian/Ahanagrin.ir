import { describe, expect, it } from "vitest";
import { productJsonLd } from "./seo";

type Json = Record<string, any>;

const base = {
  name: "قوطی ۴۰×۴۰",
  slug: "box-40x40",
  description: "توضیح کامل فنی محصول فولادی جهت آزمایش اسکیما.",
  images: [],
  currency: "TOMAN",
  availability: "IN_STOCK" as const,
  categoryName: "قوطی پروفیل",
  categorySlug: "قوطی-پروفیل",
};

describe("Merchant listing structured data (GSC fixes)", () => {
  it("هر Offer شامل shippingDetails و hasMerchantReturnPolicy معتبر است و قیمت حمل ساختگی ندارد", () => {
    const schema = productJsonLd({
      ...base,
      sku: "AG-001",
      priceMode: "FIXED",
      priceAmount: 485000,
      pricePublished: true,
      priceUpdatedAt: new Date(),
      priceExpiresAt: new Date(Date.now() + 3600_000),
    }) as Json;
    const offer = schema.offers;
    expect(offer.url).toBe(schema.url);
    expect(offer.shippingDetails["@type"]).toBe("OfferShippingDetails");
    expect(offer.shippingDetails.shippingDestination.addressCountry).toBe("IR");
    const dt = offer.shippingDetails.deliveryTime;
    for (const part of [dt.handlingTime, dt.transitTime]) {
      expect(Number.isInteger(part.minValue)).toBe(true);
      expect(part.maxValue).toBeGreaterThanOrEqual(part.minValue);
      expect(part.unitCode).toBe("DAY");
    }
    if (offer.shippingDetails.shippingRate) {
      expect(offer.shippingDetails.shippingRate.currency).toBe(offer.priceCurrency);
    }
    expect(offer.hasMerchantReturnPolicy.applicableCountry).toBe("IR");
    expect(offer.hasMerchantReturnPolicy.returnPolicyCategory).toMatch(/^https:\/\/schema\.org\/MerchantReturn/);
  });

  it("brand، sku، mpn و category (کد Google Product Category) را بدون GTIN ساختگی می‌سازد", () => {
    const schema = productJsonLd({
      ...base,
      sku: "AG-001",
      priceMode: "FIXED",
      priceAmount: 485000,
      pricePublished: true,
      priceUpdatedAt: new Date(),
      priceExpiresAt: new Date(Date.now() + 3600_000),
    }) as Json;
    expect(schema.brand).toEqual({ "@type": "Brand", name: "آهن آگرین" });
    expect(schema.sku).toBe("AG-001");
    expect(schema.mpn).toBe("AG-001");
    expect(schema.gtin).toBeUndefined();
    expect(schema.category[0]).toMatchObject({ "@type": "CategoryCode", codeValue: "115" });
    expect(schema.aggregateRating).toBeUndefined();
    expect(schema.review).toBeUndefined();

    const rebar = productJsonLd({
      ...base,
      categoryName: "میلگرد",
      categorySlug: "میلگرد",
      brand: "ذوب‌آهن اصفهان",
      priceMode: "FIXED",
      priceAmount: 300000,
      pricePublished: true,
      priceUpdatedAt: new Date(),
      priceExpiresAt: new Date(Date.now() + 3600_000),
    }) as Json;
    expect(rebar.category[0].codeValue).toBe("503777");
    expect(rebar.brand.name).toBe("ذوب‌آهن اصفهان");
    expect(rebar.sku).toBe("AG-box-40x40");
  });

  it("در AggregateOffer هر Offer داخلی هم شرایط ارسال/مرجوعی دارد و به آدرس canonical اشاره می‌کند", () => {
    const schema = productJsonLd({
      ...base,
      priceMode: "QUOTE",
      pricePublished: false,
      variantOffers: [
        { sku: "SHS-40-2", priceAmount: 485000, availability: "IN_STOCK", url: "/products/box-40x40?variant=SHS-40-2" },
        { sku: "SHS-40-25", priceAmount: 590000, availability: "IN_STOCK", url: "/products/box-40x40?variant=SHS-40-25" },
      ],
    }) as Json;
    for (const offer of schema.offers.offers) {
      expect(offer.url).toBe(schema.url);
      expect(offer.shippingDetails).toBeDefined();
      expect(offer.hasMerchantReturnPolicy).toBeDefined();
    }
    expect(() => JSON.parse(JSON.stringify(schema))).not.toThrow();
  });
});
