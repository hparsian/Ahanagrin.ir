import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { FALLBACK_SETTINGS, getSettings, normalizeSearchConsoleToken, toPublicSettings } from "./settings";

describe("normalizeSearchConsoleToken", () => {
  const token = "qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c";

  it("extracts token from google-site-verification= prefix", () => {
    expect(normalizeSearchConsoleToken(`google-site-verification=${token}`)).toBe(token);
  });

  it("extracts token from full HTML meta tag", () => {
    expect(
      normalizeSearchConsoleToken(`<meta name="google-site-verification" content="${token}" />`),
    ).toBe(token);
  });

  it("preserves raw token and trims whitespace", () => {
    expect(normalizeSearchConsoleToken(`  ${token}  `)).toBe(token);
  });

  it("returns null for empty inputs", () => {
    expect(normalizeSearchConsoleToken("")).toBeNull();
    expect(normalizeSearchConsoleToken("   ")).toBeNull();
    expect(normalizeSearchConsoleToken(null)).toBeNull();
  });

  it("exposes clean token in FALLBACK_SETTINGS", () => {
    expect(FALLBACK_SETTINGS.searchConsoleVerification).toBe(token);
  });
});

describe("toPublicSettings", () => {
  it("falls back to default contact details when a partial DB row has null contact fields", () => {
    const partialRow = {
      id: "singleton",
      brandName: "آهن آگرین",
      brandLatin: "Ahan Agrin",
      slogan: null,
      managerName: null,
      phone: null,
      mobile: null,
      whatsapp: null,
      landline: null,
      email: null,
      officeAddress: null,
      officePostalCode: null,
      officeHours: null,
      officeMapUrl: null,
      warehouseAddress: null,
      warehouseMapUrl: null,
      warehouseNote: null,
      salesCoverage: null,
      deliveryNote: null,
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
      searchConsoleVerification: "qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c",
      whatsappMessageTemplate: null,
      updatedAt: new Date(),
    };
    const result = toPublicSettings(partialRow);
    expect(result.phone).toBe(FALLBACK_SETTINGS.phone);
    expect(result.mobile).toBe(FALLBACK_SETTINGS.mobile);
    expect(result.whatsapp).toBe(FALLBACK_SETTINGS.whatsapp);
    expect(result.officeAddress).toBe(FALLBACK_SETTINGS.officeAddress);
    expect(result.warehouseAddress).toBe(FALLBACK_SETTINGS.warehouseAddress);
    expect(result.warehouse2Address).toBe("شمس‌آباد، بلوار نخلستان، گلشید سه");
    expect(result.searchConsoleVerification).toBe("qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c");

    const legacyRow = { ...partialRow, warehouseAddress: "بازار آهن شادآباد، تهران" };
    const upgraded = toPublicSettings(legacyRow);
    expect(upgraded.warehouseAddress).toBe("بازار آهن شادآباد، اخوان یارلو");
    expect(upgraded.warehouse2Address).toBe("شمس‌آباد، بلوار نخلستان، گلشید سه");
  });
});

describe("getSettings during build phase & Enamad verification", () => {
  it("returns FALLBACK_SETTINGS without console.error during phase-production-build", async () => {
    const prevPhase = process.env.NEXT_PHASE;
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    process.env.NEXT_PHASE = "phase-production-build";
    try {
      const settings = await getSettings();
      expect(settings.brandName).toBe(FALLBACK_SETTINGS.brandName);
      expect(errSpy).not.toHaveBeenCalled();
    } finally {
      if (prevPhase === undefined) {
        delete process.env.NEXT_PHASE;
      } else {
        process.env.NEXT_PHASE = prevPhase;
      }
      errSpy.mockRestore();
    }
  });

  it("includes empty Enamad verification file at public/35373015.txt", () => {
    const filePath = path.join(process.cwd(), "public/35373015.txt");
    expect(fs.existsSync(filePath)).toBe(true);
    expect(fs.readFileSync(filePath, "utf8")).toBe("");
  });
});
