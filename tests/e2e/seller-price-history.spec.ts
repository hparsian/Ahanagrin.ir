import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { AUTO_MARKET_SOURCE, MARKET_SERIES_LABEL, MARKET_SOURCE } from "../../src/lib/market-price-labels";

const productPath = "/products/" + encodeURIComponent("قوطی-پروفیل-40x40-ضخامت-2");
const sheetLandingPath = "/" + encodeURIComponent("قیمت-ورق-فولادی");
const testSource = "E2E seller archive fixture (not a commercial offer)";

function hasDisposableDatabase() {
  if (process.env.CI !== "true" || process.env.E2E_BASE_URL || !process.env.DATABASE_URL) return false;
  const url = new URL(process.env.DATABASE_URL);
  return (
    url.protocol === "postgresql:" &&
    url.hostname === "127.0.0.1" &&
    url.port === "5432" &&
    url.pathname === "/ahanagrin" &&
    url.searchParams.get("schema") === "public"
  );
}

test("seller charts honor exact variants, Tehran gaps, sheet landing and the site-wide price switch", async ({ page }) => {
  test.skip(!hasDisposableDatabase(), "Uses only an isolated CI PostgreSQL service.");
  const db = new PrismaClient();
  const ids: string[] = [];
  let originalPricesEnabled: boolean | undefined;
  try {
    const settings = await db.siteSetting.findUniqueOrThrow({
      where: { id: "singleton" },
      select: { pricesEnabled: true },
    });
    originalPricesEnabled = settings.pricesEnabled;
    const product = await db.product.findUniqueOrThrow({
      where: { slug: "قوطی-پروفیل-40x40-ضخامت-2" },
      select: { id: true, variants: { where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { id: "asc" }], take: 2 } },
    });
    expect(product.variants).toHaveLength(2);
    const [target, otherVariant] = product.variants;
    const sheet = await db.product.findUniqueOrThrow({
      where: { slug: "ورق-سیاه-ضخامت-2-عرض-1250" },
      select: { id: true, variants: { where: { isActive: true }, take: 1 } },
    });

    for (const [productId, variantId] of [
      [product.id, target.id],
      [sheet.id, sheet.variants[0]?.id ?? null],
    ] as const) {
      for (const [pastDays, published, origin] of [
        [1, true, "SELLER"],
        [3, true, "SELLER"],
        [2, false, "SELLER"],
        [2, true, "MARKET"],
      ] as const) {
        const effectiveAt = new Date(Date.now() - pastDays * 86400000);
        const point = await db.priceEntry.create({
          data: {
            productId,
            variantId,
            amount: 125000 + pastDays,
            currency: "TOMAN",
            origin,
            unit: "کیلوگرم",
            source: testSource,
            published,
            effectiveAt,
            expiresAt: new Date(effectiveAt.getTime() + 8 * 3600000),
          },
          select: { id: true },
        });
        ids.push(point.id);
      }
    }

    await page.setViewportSize({ width: 390, height: 900 });
    await db.siteSetting.update({ where: { id: "singleton" }, data: { pricesEnabled: true } });
    const productWithVariant = `${productPath}?variant=${encodeURIComponent(target.sku)}`;
    const productHeading = "نمودار نرخ‌های ثبت‌شدهٔ این محصول";
    const sheetHeading = "نمودار نرخ‌های ثبت‌شدهٔ ورق فولادی";
    for (const [path, heading] of [[productWithVariant, productHeading], [sheetLandingPath, sheetHeading]]) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.ok()).toBe(true);
      const chart = page.getByRole("region", { name: heading });
      await expect(chart).toBeVisible();
      await expect(chart.getByText(`منبع ثبت‌شده: ${testSource}`)).toBeVisible();
      await expect(chart.getByText(/نرخ‌های فروشِ ثبت‌شده/)).toBeVisible();
      await expect(chart.getByText(/واحد مبنا: تومان \/ کیلوگرم/)).toBeVisible();
      await expect(chart.locator("svg circle")).toHaveCount(2);
      await expect(chart.locator("svg polyline")).toHaveCount(0);
      expect(await chart.evaluate((element) => element.scrollWidth > element.clientWidth + 1)).toBe(false);
      if (path === productWithVariant) {
        const variants = page.getByRole("radiogroup", { name: "انتخاب تنوع محصول" });
        const alternative = variants.getByRole("radio", { name: new RegExp(otherVariant.displayTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) });
        await alternative.press("Space");
        await expect(alternative).toHaveAttribute("aria-checked", "true");
        await expect(chart).toHaveCount(0);
      }
    }

    for (const [pastDays, origin, source] of [
      [1, "MARKET", AUTO_MARKET_SOURCE],
      [2, "SELLER", MARKET_SOURCE], // Legacy bot row, not a seller quote.
    ] as const) {
      const row = await db.priceEntry.create({
        data: {
          productId: product.id, variantId: otherVariant.id, currency: "TOMAN", amount: 125000 + pastDays,
          unit: "کیلوگرم", origin, source, published: true, effectiveAt: new Date(Date.now() - pastDays * 86400000),
        },
        select: { id: true },
      });
      ids.push(row.id);
    }
    await page.goto(`${productPath}?variant=${encodeURIComponent(otherVariant.sku)}`, { waitUntil: "domcontentloaded" });
    const marketChart = page.getByRole("region", { name: productHeading });
    await expect(marketChart.getByText(`منبع ثبت‌شده: ${MARKET_SERIES_LABEL}`)).toBeVisible();
    await expect(marketChart.getByText(/نرخ‌های بازارِ ثبت‌شده/)).toBeVisible();
    await expect(marketChart.getByText(/نرخ‌های فروشِ ثبت‌شده/)).toHaveCount(0);
    await expect(marketChart.locator("svg circle")).toHaveCount(2);

    await db.siteSetting.update({ where: { id: "singleton" }, data: { pricesEnabled: false } });
    for (const [path, heading] of [[productWithVariant, productHeading], [sheetLandingPath, sheetHeading]]) {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.ok()).toBe(true);
      await expect(page.getByRole("region", { name: heading })).toHaveCount(0);
      expect(await response?.text()).not.toContain(testSource);
    }
  } finally {
    try {
      if (ids.length) await db.priceEntry.deleteMany({ where: { id: { in: ids } } });
      if (originalPricesEnabled !== undefined) {
        await db.siteSetting.update({ where: { id: "singleton" }, data: { pricesEnabled: originalPricesEnabled } });
      }
    } finally {
      await db.$disconnect();
    }
  }
});
