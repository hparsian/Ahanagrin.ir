import { cache } from "react";
import type { SiteSetting } from "@prisma/client";
import { prisma } from "@/lib/db";

export type PublicSettings = {
  brandName: string;
  brandLatin: string;
  slogan: string | null;
  managerName: string | null;
  phone: string | null;
  mobile: string | null;
  whatsapp: string | null;
  landline: string | null;
  email: string | null;
  officeAddress: string | null;
  officePostalCode: string | null;
  officeHours: string | null;
  officeMapUrl: string | null;
  warehouseAddress: string | null;
  warehouseMapUrl: string | null;
  warehouseNote: string | null;
  salesCoverage: string | null;
  deliveryNote: string | null;
  currency: string;
  logoUrl: string | null;
  aboutShort: string | null;
  priceDisclaimer: string | null;
  pricesEnabled: boolean;
  priceStaleHours: number;
  analyticsEnabled: boolean;
  gaMeasurementId: string | null;
  gtmContainerId: string | null;
  searchConsoleVerification: string | null;
  whatsappMessageTemplate: string | null;
};

export const FALLBACK_SETTINGS: PublicSettings = {
  brandName: "آهن آگرین",
  brandLatin: "Ahan Agrin",
  slogan: null,
  managerName: null,
  phone: null,
  mobile: null,
  whatsapp: null,
  landline: null,
  email: null,
  officeAddress:
    "تهران، صادقیه، بلوار فردوس شرق، ساختمان شماره ۶۸، طبقه ۵، واحد ۲۱",
  officePostalCode: null,
  officeHours: null,
  officeMapUrl: null,
  warehouseAddress: "بازار آهن شادآباد، تهران",
  warehouseMapUrl: null,
  warehouseNote: null,
  salesCoverage: "تهران و سراسر ایران",
  deliveryNote: "ارسال بار به سراسر کشور",
  currency: "TOMAN",
  logoUrl: null,
  aboutShort: null,
  priceDisclaimer: null,
  pricesEnabled: false,
  priceStaleHours: 48,
  analyticsEnabled: false,
  gaMeasurementId: null,
  gtmContainerId: null,
  searchConsoleVerification: null,
  whatsappMessageTemplate: null,
};

/** فقط فیلدهای عمومی — مقادیری مانند ایمیل مدیر کلیدهای محرمانه هرگز به کلاینت نمی‌روند */
export function toPublicSettings(row: SiteSetting | null): PublicSettings {
  if (!row) return FALLBACK_SETTINGS;
  return {
    brandName: row.brandName,
    brandLatin: row.brandLatin,
    slogan: row.slogan,
    managerName: row.managerName,
    phone: row.phone,
    mobile: row.mobile,
    whatsapp: row.whatsapp,
    landline: row.landline,
    email: row.email,
    officeAddress: row.officeAddress,
    officePostalCode: row.officePostalCode,
    officeHours: row.officeHours,
    officeMapUrl: row.officeMapUrl,
    warehouseAddress: row.warehouseAddress,
    warehouseMapUrl: row.warehouseMapUrl,
    warehouseNote: row.warehouseNote,
    salesCoverage: row.salesCoverage,
    deliveryNote: row.deliveryNote,
    currency: row.currency,
    logoUrl: row.logoUrl,
    aboutShort: row.aboutShort,
    priceDisclaimer: row.priceDisclaimer,
    pricesEnabled: row.pricesEnabled,
    priceStaleHours: row.priceStaleHours,
    analyticsEnabled: row.analyticsEnabled,
    gaMeasurementId: row.gaMeasurementId,
    gtmContainerId: row.gtmContainerId,
    searchConsoleVerification: row.searchConsoleVerification,
    whatsappMessageTemplate: row.whatsappMessageTemplate,
  };
}

export const getSettings = cache(async (): Promise<PublicSettings> => {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { id: "singleton" } });
    return toPublicSettings(row);
  } catch (error) {
    console.error("[settings] خواندن تنظیمات ناموفق بود", error);
    return FALLBACK_SETTINGS;
  }
});

export const getFullSettings = cache(async (): Promise<SiteSetting | null> => {
  return prisma.siteSetting.findUnique({ where: { id: "singleton" } });
});

/** متن پیش‌فرض پیام واتس‌اپ بدون ادعای قیمت */
export function whatsappLink(settings: PublicSettings, message?: string): string | null {
  const number = settings.whatsapp || settings.mobile || settings.phone;
  if (!number) return null;
  const normalized = number.replace(/[^\d]/g, "").replace(/^0/, "98");
  const text = message ?? settings.whatsappMessageTemplate ?? "سلام، برای استعلام قیمت محصولات با شما تماس گرفتم.";
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
