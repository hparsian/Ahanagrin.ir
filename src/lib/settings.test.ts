import { describe, expect, it } from "vitest";
import type { SiteSetting } from "@prisma/client";
import {
  FALLBACK_SETTINGS,
  normalizeSearchConsoleToken,
  toPublicSettings,
} from "./settings";
import { telegramLinkForNumber, whatsappLink, whatsappLinkForNumber } from "./whatsapp";
import { settingsFormSchema } from "./validation/schemas";
import { organizationJsonLd } from "./seo";

function makeSiteSetting(overrides: Partial<SiteSetting> = {}): SiteSetting {
  return {
    id: "singleton",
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
    email: "agrin.sazan@gmail.com",
    officeAddress: "تهران",
    officePostalCode: null,
    officeHours: null,
    officeMapUrl: null,
    warehouseAddress: "بازار آهن شادآباد",
    warehouseMapUrl: null,
    warehouseNote: null,
    salesCoverage: "تهران و سراسر ایران",
    deliveryNote: "ارسال به سراسر کشور",
    currency: "TOMAN",
    logoUrl: null,
    aboutShort: null,
    priceDisclaimer: null,
    pricesEnabled: false,
    priceStaleHours: 48,
    emailNotificationsEnabled: false,
    notificationEmail: null,
    smsNotificationsEnabled: false,
    analyticsEnabled: false,
    gaMeasurementId: null,
    gtmContainerId: null,
    searchConsoleVerification: null,
    whatsappMessageTemplate: null,
    comingSoonEnabled: false,
    comingSoonMessage: null,
    updatedAt: new Date("2026-11-25T00:00:00Z"),
    ...overrides,
  };
}

describe("settings & secondary mobile / coming soon", () => {
  it("toPublicSettings مقادیر mobile2، whatsapp2 و comingSoon را نگاشت می‌کند", () => {
    const row = makeSiteSetting({
      mobile2: "09120001122",
      whatsapp2: "09120001122",
      comingSoonEnabled: true,
      comingSoonMessage: "سایت به‌زودی راه‌اندازی می‌شود.",
    });
    const pub = toPublicSettings(row);
    expect(pub.mobile2).toBe("09120001122");
    expect(pub.whatsapp2).toBe("09120001122");
    expect(pub.comingSoonEnabled).toBe(true);
    expect(pub.comingSoonMessage).toBe("سایت به‌زودی راه‌اندازی می‌شود.");
  });

  it("toPublicSettings در نبود رکورد، پیش‌فرض امن برمی‌گرداند", () => {
    const pub = toPublicSettings(null);
    expect(pub).toEqual(FALLBACK_SETTINGS);
    expect(pub.comingSoonEnabled).toBe(false);
    expect(pub.mobile2).toBeNull();
  });

  it("لینک‌های واتس‌اپ و تلگرام برای شمارهٔ دوم و fallback درست ساخته می‌شوند", () => {
    expect(whatsappLinkForNumber("09120001122", "سلام")).toBe(
      "https://wa.me/989120001122?text=%D8%B3%D9%84%D8%A7%D9%85",
    );
    expect(telegramLinkForNumber("09120001122")).toBe("https://t.me/+989120001122");
    expect(
      whatsappLink({
        whatsapp: null,
        mobile: null,
        whatsapp2: "09120001122",
        mobile2: null,
      }),
    ).toContain("https://wa.me/989120001122");
  });

  it("settingsFormSchema فیلدهای mobile2، whatsapp2 و comingSoon را اعتبارسنجی می‌کند", () => {
    const ok = settingsFormSchema.safeParse({
      brandName: "آهن آگرین",
      brandLatin: "Ahan Agrin",
      mobile2: "09121112233",
      whatsapp2: "09121112233",
      comingSoonEnabled: true,
      comingSoonMessage: "در حال آماده‌سازی نسخه جدید",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.mobile2).toBe("09121112233");
      expect(ok.data.whatsapp2).toBe("09121112233");
      expect(ok.data.comingSoonEnabled).toBe(true);
      expect(ok.data.comingSoonMessage).toBe("در حال آماده‌سازی نسخه جدید");
    }

    const tooLong = settingsFormSchema.safeParse({
      brandName: "آهن آگرین",
      comingSoonMessage: "آ".repeat(1205),
    });
    expect(tooLong.success).toBe(false);
  });

  it("organizationJsonLd شمارهٔ دوم متمایز را در contactPoint می‌افزاید", () => {
    const ld = organizationJsonLd({
      ...FALLBACK_SETTINGS,
      mobile2: "09121112233",
    });
    expect(ld.contactPoint).toHaveLength(2);
    expect(ld.contactPoint?.[1]?.telephone).toBe("09121112233");
  });

});

describe("normalizeSearchConsoleToken", () => {
  const token = "qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c";

  it("extracts and validates the Google Search Console verification token", () => {
    expect(normalizeSearchConsoleToken(`google-site-verification=${token}`)).toBe(token);
    expect(
      normalizeSearchConsoleToken(`<meta name="google-site-verification" content="${token}" />`),
    ).toBe(token);
    expect(normalizeSearchConsoleToken(`  ${token}  `)).toBe(token);
    expect(normalizeSearchConsoleToken("")).toBeNull();
    expect(normalizeSearchConsoleToken("   ")).toBeNull();
    expect(normalizeSearchConsoleToken(null)).toBeNull();
    expect(FALLBACK_SETTINGS.searchConsoleVerification).toBe(token);
  });
});
