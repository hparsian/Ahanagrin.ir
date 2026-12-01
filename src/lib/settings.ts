import { cache } from "react";
import type { SiteSetting } from "@prisma/client";
import { prisma } from "@/lib/db";
import { CONTACT_EMAIL } from "@/lib/constants";

export type PublicSettings = {
  brandName: string;
  brandLatin: string;
  slogan: string | null;
  managerName: string | null;
  phone: string | null;
  mobile: string | null;
  whatsapp: string | null;
  mobile2: string | null;
  whatsapp2: string | null;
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
  comingSoonEnabled: boolean;
  comingSoonMessage: string | null;
};

export function normalizeSearchConsoleToken(raw?: string | null): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (!value) return null;

  // اگر کاربر کل تگ <meta name="google-site-verification" content="..." /> را وارد کرده باشد
  const contentMatch = value.match(/content\s*=\s*["']([^"']+)["']/i);
  if (contentMatch?.[1]) {
    value = contentMatch[1].trim();
  }

  // حذف پیشوند رکورد TXT یا name=value مثل google-site-verification=...
  value = value.replace(/^google-site-verification\s*=\s*/i, "").trim();
  value = value.replace(/^["']|["']$/g, "").trim();

  return value || null;
}

const DEFAULT_SEARCH_CONSOLE_TOKEN =
  normalizeSearchConsoleToken(process.env.GOOGLE_SITE_VERIFICATION) ??
  "qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c";

export const FALLBACK_SETTINGS: PublicSettings = {
  brandName: "آهن آگرین",
  brandLatin: "Ahan Agrin",
  slogan: null,
  managerName: null,
  phone: "021-44069168",
  mobile: "09375958151",
  whatsapp: "00989375958151",
  mobile2: null,
  whatsapp2: null,
  landline: "021-44069168",
  email: CONTACT_EMAIL,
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
  searchConsoleVerification: DEFAULT_SEARCH_CONSOLE_TOKEN,
  whatsappMessageTemplate: null,
  comingSoonEnabled: false,
  comingSoonMessage: null,
};

const BUILD_SETTINGS: PublicSettings = {
  ...FALLBACK_SETTINGS,
  phone: null,
  mobile: null,
  whatsapp: null,
  mobile2: null,
  whatsapp2: null,
  landline: null,
  email: null,
  officeAddress: null,
  warehouseAddress: null,
  salesCoverage: null,
  deliveryNote: null,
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
    mobile2: row.mobile2,
    whatsapp2: row.whatsapp2,
    landline: row.landline,
    email: row.email || FALLBACK_SETTINGS.email,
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
    searchConsoleVerification:
      normalizeSearchConsoleToken(row.searchConsoleVerification) ??
      normalizeSearchConsoleToken(process.env.GOOGLE_SITE_VERIFICATION),
    whatsappMessageTemplate: row.whatsappMessageTemplate,
    comingSoonEnabled: row.comingSoonEnabled,
    comingSoonMessage: row.comingSoonMessage,
  };
}

export const getSettings = cache(async (): Promise<PublicSettings> => {
  try {
    const row = await prisma.siteSetting.findUnique({ where: { id: "singleton" } });
    return toPublicSettings(row);
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build" && !process.env.DATABASE_URL) {
      console.warn("[settings] using non-contact build defaults; runtime database access remains required");
      return BUILD_SETTINGS;
    }
    throw error;
  }
});

export const getFullSettings = cache(async (): Promise<SiteSetting | null> => {
  return prisma.siteSetting.findUnique({ where: { id: "singleton" } });
});

export {
  whatsappLink,
  whatsappLinkForNumber,
  telegramLink,
  telegramLinkForNumber,
  buildInquiryWhatsAppMessage,
  buildInquiryWhatsAppLink,
  type WhatsAppSettingsLike,
} from "@/lib/whatsapp";
