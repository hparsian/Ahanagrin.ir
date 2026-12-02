import { describe, expect, it } from "vitest";
import { articleJsonLd, organizationJsonLd, productJsonLd } from "./seo";
import { FALLBACK_SETTINGS } from "./settings";
import {
  navigationFormSchema,
  redirectFormSchema,
  trackingLookupSchema,
} from "./validation/schemas";
import { lookupInquiryStatus } from "./inquiries";
import { prisma } from "./db";

describe("Schema.org structured data accuracy", () => {
  it("در productJsonLd وضعیت OUT_OF_STOCK را به OutOfStock و UNKNOWN را به LimitedAvailability نگاشت می‌دهد", () => {
    const outOfStock = productJsonLd({
      name: "تست",
      slug: "test",
      description: "توضیح تست محصول فولادی",
      images: [],
      priceMode: "FIXED",
      priceAmount: 50000,
      pricePublished: true,
      priceUpdatedAt: new Date(),
      priceExpiresAt: new Date(Date.now() + 3600_000),
      currency: "TOMAN",
      availability: "OUT_OF_STOCK",
      categoryName: "ورق سیاه",
    });
    expect((outOfStock as { offers?: { availability?: string } }).offers?.availability).toBe(
      "https://schema.org/OutOfStock",
    );

    const unknownAvail = productJsonLd({
      name: "تست",
      slug: "test",
      description: "توضیح تست محصول فولادی",
      images: [],
      priceMode: "FIXED",
      priceAmount: 50000,
      pricePublished: true,
      priceUpdatedAt: new Date(),
      priceExpiresAt: new Date(Date.now() + 3600_000),
      currency: "TOMAN",
      availability: "UNKNOWN",
      categoryName: "ورق سیاه",
    });
    expect((unknownAvail as { offers?: { availability?: string } }).offers?.availability).toBe(
      "https://schema.org/LimitedAvailability",
    );
  });

  it("در articleJsonLd اگر publishedAt خالی باشد از updatedAt به‌عنوان datePublished استفاده می‌کند", () => {
    const updated = new Date("2026-10-10T10:00:00.000Z");
    const json = articleJsonLd({
      title: "راهنمای پروفیل",
      description: "شرح راهنما",
      slug: "guide",
      publishedAt: null,
      updatedAt: updated,
    });
    expect(json.datePublished).toBe(updated.toISOString());
  });

  it("organizationJsonLd حتی با نبود phone فیلد telephone را از mobile/landline/fallback پر می‌کند", () => {
    const org = organizationJsonLd({
      ...FALLBACK_SETTINGS,
      phone: null,
      mobile: "09375958151",
      landline: null,
    });
    expect(org.telephone).toBe("09375958151");
    expect(org.department).toHaveLength(2);
    expect(JSON.stringify(org.department)).toContain("بازار آهن شادآباد، اخوان یارلو");
    expect(JSON.stringify(org.department)).toContain("شمس‌آباد، بلوار نخلستان، گلشید سه");
  });
});

describe("Redirect, Navigation & Tracking Lookup schemas", () => {
  it("مسیرهای خطرناک در ریدایرکت و منو را رد می‌کند", () => {
    expect(
      redirectFormSchema.safeParse({ fromPath: "/old", toPath: "//evil.com", statusCode: 301 }).success,
    ).toBe(false);
    expect(
      redirectFormSchema.safeParse({ fromPath: "/old", toPath: "javascript:alert(1)", statusCode: 301 }).success,
    ).toBe(false);
    expect(
      redirectFormSchema.safeParse({ fromPath: "/old", toPath: "/new-page", statusCode: 301 }).success,
    ).toBe(true);
    expect(
      navigationFormSchema.safeParse({ label: "لینک", href: "javascript:void(0)" }).success,
    ).toBe(false);
  });

  it("کد پیگیری با ارقام فارسی را عادی‌سازی می‌کند", () => {
    const ok = trackingLookupSchema.safeParse({
      trackingCode: "ag-ab۱۲۳۴",
      phone: "۰۹۱۲۱۲۳۴۵۶۷",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.trackingCode).toBe("AG-AB1234");
      expect(ok.data.phone).toBe("09121234567");
    }
  });
});

describe("lookupInquiryStatus", () => {
  it("تنها در صورت تطابق هم‌زمان کد پیگیری و شماره تماس، اطلاعات غیرحساس پرونده را برمی‌گرداند", async () => {
    const customer = await prisma.customer.upsert({
      where: { phone: "09129998877" },
      create: { phone: "09129998877", name: "تست پیگیری" },
      update: {},
    });
    const inquiry = await prisma.inquiry.create({
      data: {
        trackingCode: "AG-TST998",
        type: "QUOTE",
        status: "IN_PROGRESS",
        name: "کاربر تست",
        phone: "09129998877",
        productNameText: "قوطی ۴۰×۴۰",
        quantity: 20,
        unit: "شاخه",
        city: "تهران",
        adminNote: "یادداشت داخلی محرمانه",
        customerId: customer.id,
      },
    });
    await prisma.inquiryEvent.create({
      data: { inquiryId: inquiry.id, status: "IN_PROGRESS", note: "یادداشت داخلی کارکنان" },
    });
    await prisma.inquiryEvent.create({
      data: { inquiryId: inquiry.id, status: null, note: "یادداشت صرفاً داخلی بدون تغییر وضعیت" },
    });

    const wrongPhone = await lookupInquiryStatus("AG-TST998", "09120000000");
    expect(wrongPhone).toBeNull();

    const matched = await lookupInquiryStatus("ag-tst998", "۰۹۱۲۹۹۹۸۸۷۷");
    expect(matched).not.toBeNull();
    expect(matched?.trackingCode).toBe("AG-TST998");
    expect(matched?.status).toBe("IN_PROGRESS");
    expect(matched?.events).toHaveLength(1);
    expect(JSON.stringify(matched)).not.toContain("یادداشت");
  });
});
