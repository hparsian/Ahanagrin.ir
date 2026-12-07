import { describe, expect, it } from "vitest";
import { legacySlugBase } from "@/lib/slug";
import { hasInquiryPrefill } from "@/lib/seo";

describe("legacySlugBase (نامک‌های قدیمی با پسوند ترتیبی)", () => {
  it("پسوند -1/-2/-3 را کنار می‌گذارد", () => {
    expect(legacySlugBase("products-1")).toBe("products");
    expect(legacySlugBase("terms-1")).toBe("terms");
    expect(legacySlugBase("pre-invoice-1")).toBe("pre-invoice");
    expect(legacySlugBase("ورق-استیل-1")).toBe("ورق-استیل");
    expect(legacySlugBase("ورق-سیاه-ضخامت-10-3")).toBe("ورق-سیاه-ضخامت-10");
  });

  it("نامک بدون پسوند عددی را دست نمی‌زند", () => {
    expect(legacySlugBase("products")).toBeNull();
    expect(legacySlugBase("ورق-استیل")).toBeNull();
    expect(legacySlugBase("")).toBeNull();
  });

  it("پسوندهای غیرمنتظره را رد می‌کند", () => {
    expect(legacySlugBase("-1")).toBeNull();
    expect(legacySlugBase("پروفیل-")).toBeNull();
    expect(legacySlugBase("پروفیل-1234")).toBeNull();
  });

  it("برای نامک معتبری که خودش با عدد تمام می‌شود هم فقط نامک پایه را برمی‌گرداند", () => {
    // محافظ اصلی، بررسی وجود نامک پایه در دیتابیس است؛ این تابع خودش ریدایرکت نمی‌کند.
    expect(legacySlugBase("قوطی-پروفیل-40x40-ضخامت-2")).toBe("قوطی-پروفیل-40x40-ضخامت");
  });
});

describe("hasInquiryPrefill (نسخه‌های پارامتری فرم استعلام)", () => {
  it("با هر پارامتر پیش‌پر‌کردن فعال می‌شود", () => {
    expect(hasInquiryPrefill({ product: "ورق-سیاه-ضخامت-6" })).toBe(true);
    expect(hasInquiryPrefill({ variant: "AG-006-A" })).toBe(true);
    expect(hasInquiryPrefill({ category: "ورق-استیل" })).toBe(true);
    expect(hasInquiryPrefill({ productName: "ورق گالوانیزه 0.5 میل" })).toBe(true);
    expect(hasInquiryPrefill({ qty: "2" })).toBe(true);
  });

  it("برای صفحهٔ تمیز فرم غیرفعال است", () => {
    expect(hasInquiryPrefill({})).toBe(false);
    expect(hasInquiryPrefill({ utm_source: "google" })).toBe(false);
    expect(hasInquiryPrefill({ product: "" })).toBe(false);
    expect(hasInquiryPrefill({ product: undefined })).toBe(false);
    expect(hasInquiryPrefill({ product: [] })).toBe(false);
  });
});
