import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLandingPriceTable } from "./landing-prices";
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
