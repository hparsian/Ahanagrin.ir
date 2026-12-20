import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

test("one reviewed click publishes today's comparable quotes, rejects stale previews and cannot replay", async ({ page }) => {
  const url = new URL(process.env.DATABASE_URL ?? "postgresql://invalid/");
  test.skip(process.env.CI !== "true" || Boolean(process.env.E2E_BASE_URL) ||
    url.hostname !== "127.0.0.1" || url.port !== "5432" || url.pathname !== "/ahanagrin" ||
    url.searchParams.get("schema") !== "public", "Temporary CI database only.");
  const db = new PrismaClient();
  const ids: string[] = [];
  const batchId = `e2e-market-${Date.now()}`;
  const slug = "قوطی-پروفیل-40x40-ضخامت-2";
  const variant = await db.productVariant.findFirstOrThrow({
    where: { product: { slug }, isActive: true }, orderBy: { isDefault: "desc" },
  });
  const basePrice = await db.product.findUniqueOrThrow({ where: { id: variant.productId }, select: {
    priceMode: true, pricePublished: true, priceAmount: true, priceUnit: true,
    priceSource: true, priceUpdatedAt: true, priceExpiresAt: true,
  } });
  const settings = await db.siteSetting.findUniqueOrThrow({ where: { id: "singleton" } });
  try {
    await db.product.update({ where: { id: variant.productId }, data: {
      priceMode: "FIXED", pricePublished: true, priceAmount: 169000, priceUnit: "کیلوگرم",
      priceSource: "قیمت دستی آزمایشی", priceUpdatedAt: new Date(), priceExpiresAt: null,
    } });
    await db.siteSetting.update({ where: { id: "singleton" }, data: { pricesEnabled: true, currency: "TOMAN" } });
    await db.productVariant.update({
      where: { id: variant.id },
      data: { pricePublished: false, standard: "EN 10219", manufacturer: "سپاهان",
        dimensions: "40x40", lengthMm: 6000, thicknessMm: 2, unitOfSale: "شاخه" },
    });
    const now = new Date();
    for (let i = 0; i < 3; i++) {
      const source = await db.priceSource.create({
        data: { name: `مرجع آزمایشی ${i + 1}`, url: `https://test-agrin-price-${i}.example/` },
      });
      ids.push(source.id);
      await db.priceQuote.create({ data: {
        sourceId: source.id, productId: variant.productId, variantId: variant.id, batchId,
        rawLabel: "قوطی پروفیل 40x40 ضخامت 2 میل 6 متری سپاهان EN 10219",
        amount: 170000, basis: "KILO", observedBasis: "KILO", observedTax: "EXCLUDED", observedDelivery: "FACTORY",
        matchScore: 12, fetchedAt: now, declaredAt: now, declaredDateOnly: true,
      } });
    }
    await db.auditLog.create({ data: { action: "price_bot.run", entity: "PriceQuote", entityId: batchId } });
    await page.goto("/admin/login");
    await page.locator("#email").fill(process.env.E2E_ADMIN_EMAIL ?? "admin@ahanagrin.local");
    await page.locator("#password").fill(process.env.E2E_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? "ChangeMe1404!");
    await page.locator("form button[type=submit]").click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/admin/price-bot#publish-today");
    const button = page.getByRole("button", { name: "انتشار ۱ قیمت روی سایت" });
    await expect(button).toHaveCount(0); // don't hide a live manual base price behind a variant
    await db.product.update({ where: { id: variant.productId }, data: { pricePublished: false } });
    await page.reload();
    await expect(button).toBeVisible();
    await expect(page.locator("#publish-today")).toContainText("تومان / کیلوگرم");
    expect(await page.locator("#publish-today").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const token = await page.locator('#publish-today input[name="token"]').inputValue();
    const post = (value: string) => page.evaluate(async (token) => (await fetch("/api/admin/price-bot", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "publish_reviewed_today", token }),
    })).status, value);
    expect(await post("0".repeat(64))).toBe(409);
    await db.priceQuote.updateMany({
      where: { batchId, sourceId: ids[0] },
      data: { declaredAt: new Date(now.getTime() - 86_400_000) },
    });
    expect(await post(token)).toBe(409);
    await expect(button).toBeVisible(); // this browser still holds the old snapshot
    expect((await db.productVariant.findUniqueOrThrow({ where: { id: variant.id } })).pricePublished).toBe(false);
    await db.priceQuote.updateMany({ where: { batchId, sourceId: ids[0] }, data: { declaredAt: now } });
    await page.reload();
    await button.click();
    await expect(page.getByText("۱ قیمت روی سایت منتشر شد.", { exact: true })).toBeVisible();
    const entry = await db.priceEntry.findFirstOrThrow({
      where: { productId: variant.productId, variantId: variant.id, source: "نرخ روز بازار، تأیید مدیر آهن آگرین" },
    });
    expect(entry).toMatchObject({ origin: "MARKET", published: true, unit: "کیلوگرم", currency: "TOMAN" });
    expect(Number(entry.amount)).toBe(170000);
    expect(await post(token)).toBe(409);
    expect(await db.auditLog.count({ where: { action: "price.publish_reviewed_market", entityId: batchId } })).toBe(1);
    // Assert the public server response without waiting on third-party media/analytics.
    const board = await page.request.get("/prices", { timeout: 15_000 });
    expect(board.ok()).toBe(true);
    expect(await board.text()).toMatch(/۱۷۰[٬,]۰۰۰/);
  } finally {
    await db.$transaction([
      db.product.update({ where: { id: variant.productId }, data: basePrice }),
      db.auditLog.deleteMany({ where: { entityId: batchId } }),
      db.priceSource.deleteMany({ where: { id: { in: ids } } }),
      db.priceEntry.deleteMany({ where: { variantId: variant.id, source: "نرخ روز بازار، تأیید مدیر آهن آگرین" } }),
      db.productVariant.update({ where: { id: variant.id }, data: {
        standard: variant.standard, manufacturer: variant.manufacturer, dimensions: variant.dimensions,
        unitOfSale: variant.unitOfSale, lengthMm: variant.lengthMm, thicknessMm: variant.thicknessMm,
        priceMode: variant.priceMode, priceAmount: variant.priceAmount, pricePublished: variant.pricePublished,
        priceUnit: variant.priceUnit, priceUpdatedAt: variant.priceUpdatedAt, priceExpiresAt: variant.priceExpiresAt,
        priceSource: variant.priceSource,
      } }),
      db.siteSetting.update({ where: { id: "singleton" }, data: {
        pricesEnabled: settings.pricesEnabled, currency: settings.currency,
      } }),
    ]);
    await db.$disconnect();
  }
});
