import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const narrowWidths = [320, 390, 820];
const source = "E2E fixture source (not a commercial quote)";
const sampleProduct = "قوطی-پروفیل-40x40-ضخامت-2";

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

for (const width of narrowWidths) {
  test(`price board fits a ${width}px screen even without published rates`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto("/prices");
    expect(response?.ok()).toBe(true);
    const board = page.getByTestId("live-price-board");
    await expect(board.getByRole("textbox", { name: /جست‌وجوی محصول/ })).toBeVisible();
    await expect(board.getByRole("region", { name: "نرخ‌های منتشرشدهٔ فعال" })).toBeVisible();
    await expect(board.getByRole("table", { includeHidden: true })).toBeHidden();
    expect(await board.evaluate((element) => element.scrollWidth > element.clientWidth + 1)).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);
  });
}

test("published mobile rate discloses expiry and the same source as desktop", async ({ page }) => {
  test.skip(!hasDisposableDatabase(), "Uses only the temporary PostgreSQL service in GitHub CI.");
  const db = new PrismaClient();
  try {
    const settings = await db.siteSetting.findUniqueOrThrow({
      where: { id: "singleton" },
      select: { pricesEnabled: true, priceStaleHours: true },
    });
    const variant = await db.productVariant.findFirstOrThrow({
      where: { isActive: true, product: { slug: sampleProduct } },
      orderBy: [{ isDefault: "desc" }, { id: "asc" }],
      select: {
        id: true,
        sku: true,
        priceMode: true,
        pricePublished: true,
        priceAmount: true,
        priceUnit: true,
        priceUpdatedAt: true,
        priceExpiresAt: true,
        priceSource: true,
      },
    });
    const { id, sku, ...originalPrice } = variant;
    const validAt = new Date();
    await db.$transaction([
      db.siteSetting.update({ where: { id: "singleton" }, data: { pricesEnabled: true, priceStaleHours: 24 } }),
      db.productVariant.update({
        where: { id },
        data: {
          priceMode: "FIXED",
          pricePublished: true,
          priceAmount: 12345,
          priceUnit: "کیلوگرم",
          priceUpdatedAt: validAt,
          priceExpiresAt: new Date(validAt.getTime() + 3600000),
          priceSource: source,
        },
      }),
    ]);
    try {
      for (const width of narrowWidths) {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto("/prices");
        expect(response?.ok()).toBe(true);
        const card = page.getByTestId("published-price-cards").getByRole("article").filter({ hasText: sku });
        await expect(card).toBeVisible();
        await expect(card.getByText(/^به‌روزرسانی:/)).toBeVisible();
        await expect(card.getByText(/^اعتبار تا:/)).toBeVisible();
        await expect(card.getByText(source, { exact: true })).toBeHidden();
        await card.getByText("منبع نرخ", { exact: true }).press("Enter");
        await expect(card.getByText(source, { exact: true })).toBeVisible();
        expect(await card.evaluate((element) => element.scrollWidth > element.clientWidth + 1)).toBe(false);
        expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);
      }
      await page.setViewportSize({ width: 1280, height: 900 });
      const row = page.getByRole("table", { name: "جدول قیمت منتشرشدهٔ محصولات و سایزها" }).getByRole("row").filter({ hasText: sku });
      await expect(row.getByText(`منبع: ${source}`, { exact: true })).toBeVisible();
      await expect(row.getByText(/^اعتبار تا:/)).toBeVisible();
    } finally {
      await db.$transaction([
        db.siteSetting.update({ where: { id: "singleton" }, data: settings }),
        db.productVariant.update({ where: { id }, data: originalPrice }),
      ]);
    }
  } finally {
    await db.$disconnect();
  }
});
