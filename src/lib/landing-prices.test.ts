import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sheetWeight, datedPriceTitle, groupPriceTitle, jalaliDay, getLandingPriceTable } from "./landing-prices";
import { FALLBACK_SETTINGS } from "./settings";

const prismaMocks = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: { product: prismaMocks } }));

const now = new Date("2026-12-25T06:00:00Z");
const settings = { ...FALLBACK_SETTINGS, pricesEnabled: true, priceStaleHours: 48 };
const fresh = new Date("2026-12-24T14:00:00Z");
const price = (overrides = {}) => ({
  priceMode: "FIXED",
  priceAmount: 244500,
  priceUnit: "کیلوگرم",
  pricePublished: true,
  priceUpdatedAt: fresh,
  priceExpiresAt: new Date("2026-12-26T16:00:00Z"),
  ...overrides,
});
const product = (slug: string, overrides = {}) => ({
  id: `id-${slug}`,
  slug,
  name: `محصول ${slug}`,
  dimensions: "۲۰×۲۰",
  ...price({ priceMode: "QUOTE" }),
  variants: [],
  ...overrides,
});

describe("landing page live prices", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    prismaMocks.findMany.mockReset();
  });
  afterEach(() => vi.useRealTimers());

  it("returns nothing when prices are disabled, without querying", async () => {
    const result = await getLandingPriceTable({ productSlugs: ["a"], categorySlugs: [] }, { ...settings, pricesEnabled: false });
    expect(result).toBeNull();
    expect(prismaMocks.findMany).not.toHaveBeenCalled();
  });

  it("shows only active published prices, keeps the page's product order and prefers variant prices", async () => {
    prismaMocks.findMany.mockResolvedValue([
      product("b", { ...price() }),
      product("a", {
        variants: [
          { id: "v-ok", displayTitle: "ضخامت ۰٫۹", dimensions: null, ...price({ priceAmount: 165000 }) },
          { id: "v-expired", displayTitle: "منقضی", dimensions: null, ...price({ priceExpiresAt: new Date("2026-12-24T00:00:00Z") }) },
          { id: "v-stale", displayTitle: "قدیمی", dimensions: null, ...price({ priceUpdatedAt: new Date("2026-12-20T00:00:00Z"), priceExpiresAt: null }) },
          { id: "v-unpublished", displayTitle: "منتشرنشده", dimensions: null, ...price({ pricePublished: false }) },
        ],
      }),
      product("c"),
    ]);

    const result = await getLandingPriceTable({ productSlugs: ["a", "b", "c"], categorySlugs: ["x"] }, settings);
    expect(prismaMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true, slug: { in: ["a", "b", "c"] } } }),
    );
    expect(result?.rows.map((row) => row.key)).toEqual(["v-ok", "id-b"]);
    expect(result?.rows[0].title).toBe("محصول a — ضخامت ۰٫۹");
    expect(result?.rows[0].priceText).toContain("کیلوگرم");
    expect(result?.updatedAtText).toBeTruthy();
  });

  it("falls back to related categories and hides the table when no price is active", async () => {
    prismaMocks.findMany.mockResolvedValue([product("c")]);
    const result = await getLandingPriceTable({ productSlugs: [], categorySlugs: ["ورق-استیل"] }, settings);
    expect(prismaMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true, category: { slug: { in: ["ورق-استیل"] } } } }),
    );
    expect(result).toBeNull();
  });
});

describe("datedPriceTitle / تاریخ روز در عنوان صفحه‌های قیمت", () => {
  // 2026-12-25 08:30 UTC = ۴ دی ۱۴۰۵ ساعت ۱۲:۰۰ تهران
  const day = new Date("2026-12-25T08:30:00Z");

  it("بدون نرخ فعال عنوان را تغییر نمی‌دهد", () => {
    expect(datedPriceTitle("قیمت قوطی پروفیل امروز | استعلام", null)).toBe("قیمت قوطی پروفیل امروز | استعلام");
  });

  it("تاریخ را کنار «امروز» قرار می‌دهد", () => {
    expect(datedPriceTitle("قیمت قوطی پروفیل امروز | استعلام قوطی ۴۰×۴۰", day)).toBe(
      "قیمت قوطی پروفیل امروز ۴ دی ۱۴۰۵ | استعلام قوطی ۴۰×۴۰",
    );
  });

  it("به عنوان قیمت‌محور بدون «امروز»، «امروز + تاریخ» اضافه می‌کند", () => {
    expect(datedPriceTitle("قیمت ورق استیل ۳۰۴، ۴۳۰ و دکوراتیو | خرده‌فروشی", day)).toBe(
      "قیمت ورق استیل ۳۰۴، ۴۳۰ و دکوراتیو امروز ۴ دی ۱۴۰۵ | خرده‌فروشی",
    );
  });

  it("عنوان غیرقیمتی را با بخش «قیمت امروز» تکمیل می‌کند و تاریخ را تکرار نمی‌کند", () => {
    const dated = datedPriceTitle("خرید پروفیل و قوطی | راهنمای سایز و ضخامت", day);
    expect(dated).toBe("خرید پروفیل و قوطی | قیمت امروز ۴ دی ۱۴۰۵");
    expect(datedPriceTitle(dated, day)).toBe(dated);
  });

  it("روز را به وقت تهران می‌گیرد (بعد از نیمه‌شب تهران روز بعد است)", () => {
    expect(jalaliDay(new Date("2026-12-25T21:00:00Z"))).toBe("۵ دی ۱۴۰۵");
  });
});

describe("groupPriceTitle / عنوان صفحهٔ قیمت روز هر گروه", () => {
  it("با نرخ فعال تاریخ روز تهران را می‌گیرد", () => {
    expect(groupPriceTitle("ورق گالوانیزه", new Date("2026-12-25T10:12:00Z"))).toBe("قیمت ورق گالوانیزه امروز ۴ دی ۱۴۰۵");
  });
  it("بدون نرخ فعال تاریخ نمی‌گذارد", () => {
    expect(groupPriceTitle("ورق گالوانیزه", null)).toBe("قیمت روز ورق گالوانیزه");
  });
});

it("estimates only sheets with complete dimensions in millimetres", () => {
  expect(sheetWeight(1250, 2500, 2)).toBeCloseTo(49.0625, 4);
  expect(sheetWeight(1000, 2000, 2)).toBeCloseTo(31.4);
  expect(sheetWeight(1250, 0, 2)).toBeNull();
  expect(sheetWeight(1250, 2500, NaN)).toBeNull();
});
