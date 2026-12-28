import { describe, expect, it } from "vitest";
import { productDatedDescription, productDatedTitle, productLivePrice } from "./product-price-seo";
import type { PublicSettings } from "./settings";

const settings = { pricesEnabled: true, priceStaleHours: 48, currency: "TOMAN" } as unknown as PublicSettings;
const now = Date.now();
const fresh = (amount: number, hoursAgo: number, unit = "کیلوگرم") => ({
  priceMode: "FIXED" as const,
  pricePublished: true,
  priceAmount: String(amount),
  priceUnit: unit,
  priceUpdatedAt: new Date(now - hoursAgo * 3600_000),
  priceExpiresAt: null,
});

describe("عنوان و توضیح سئوی محصول با تاریخ روز", () => {
  it("کمترین نرخ زندهٔ هم‌واحد و تازه‌ترین تاریخ را برمی‌گرداند", () => {
    const live = productLivePrice(
      [fresh(220_000, 3), fresh(210_900, 1), fresh(9_000_000, 0.5, "شاخه"), { ...fresh(100_000, 100) }],
      settings,
    );
    expect(live?.minAmount).toBe(210_900);
    expect(live?.unit).toBe("کیلوگرم");
    expect(live?.latestUpdatedAt.getTime()).toBe(now - 0.5 * 3600_000);
  });

  it("بدون نرخ زنده عنوان و توضیح قبلی می‌ماند", () => {
    const live = productLivePrice([{ ...fresh(200_000, 1), pricePublished: false }, fresh(1, 100)], settings);
    expect(live).toBeNull();
    expect(productDatedTitle("ورق روغنی ضخامت ۲", live, "قبلی")).toBe("قبلی");
    expect(productDatedDescription(live, "توضیح")).toBe("توضیح");
  });

  it("عنوان با «قیمت … امروز <تاریخ>» شروع می‌شود و طولانی نمی‌شود", () => {
    const live = { minAmount: 210_900, unit: "کیلوگرم", latestUpdatedAt: new Date("Sun 2026-12-27 12:00 PM (UTC+03:30)") };
    const title = productDatedTitle("ورق روغنی ضخامت ۲", live, "قبلی");
    expect(title.startsWith("قیمت ورق روغنی ضخامت ۲ امروز ۶ دی ۱۴۰۵")).toBe(true);
    expect(title).toContain("تومان");
    const long = productDatedTitle("پروفیل استیل ۲۰۱ (سایز ۲۰×۲۰ و ۴۰×۴۰) اقتصادی و صنعتی", live, "قبلی");
    expect(long).toBe("قیمت پروفیل استیل ۲۰۱ (سایز ۲۰×۲۰ و ۴۰×۴۰) اقتصادی و صنعتی امروز ۶ دی ۱۴۰۵");
    const desc = productDatedDescription(live, "ورق روغنی ".repeat(40));
    expect(desc.startsWith("قیمت امروز ۶ دی ۱۴۰۵")).toBe(true);
    expect(desc.length).toBeLessThanOrEqual(160);
  });
});
