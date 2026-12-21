import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

test("market review cannot publish sales; the seller form records an explicit sourced price", async ({ page }) => {
  const url = new URL(process.env.DATABASE_URL ?? "postgresql://invalid/");
  test.skip(
    process.env.CI !== "true" || Boolean(process.env.E2E_BASE_URL) ||
      url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" ||
      url.port !== "5432" || url.pathname !== "/ahanagrin" ||
      url.searchParams.get("schema") !== "public",
    "Uses only the temporary PostgreSQL service in CI.",
  );

  const db = new PrismaClient();
  const marker = "Local seller price boundary fixture";
  const select = {
    id: true, priceMode: true, priceAmount: true, priceUnit: true, pricePublished: true,
    priceSource: true, priceUpdatedAt: true, priceExpiresAt: true,
  } as const;

  try {
    const { id, ...original } = await db.product.findUniqueOrThrow({
      where: { slug: "قوطی-پروفیل-40x40-ضخامت-2" }, select,
    });
    const variant = await db.productVariant.findFirstOrThrow({
      where: { productId: id, isActive: true }, select,
    });
    const { id: variantId, ...originalVariant } = variant;
    let marketSourceId: string | undefined;
    let runLogId: string | undefined;
    try {
      const now = new Date();
      const oldBatchId = new Date(now.getTime() - 3_600_000).toISOString();
      const source = await db.priceSource.create({
        data: { name: "نمونه بازار آزمایشی", url: "https://price-boundary.example.test/" },
      });
      marketSourceId = source.id;
      await db.priceQuote.create({
        data: {
          sourceId: source.id, productId: id, rawLabel: "نمونه بازار آزمایشی بدون تاریخ",
          amount: 90000, basis: "KILO", matchScore: 8, batchId: oldBatchId, fetchedAt: now,
        },
      });
      const latestRun = await db.auditLog.create({
        data: { entity: "PriceQuote", action: "price_bot.run", entityId: now.toISOString(), meta: { total: 0, matched: 0 } },
      });
      runLogId = latestRun.id;

      await page.goto("/admin/login");
      await page.locator("#email").fill(process.env.E2E_ADMIN_EMAIL ?? "admin@ahanagrin.local");
      await page.locator("#password").fill(process.env.E2E_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? "ChangeMe1404!");
      await page.locator("form button[type=submit]").click();
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto("/admin/price-bot");
      await expect(page.getByRole("heading", { name: "ربات قیمت محصولات" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "قیمت محصولات داخل سایت", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "انتشار قیمت‌های دارای اجماع" })).toHaveCount(0);

      const response = await page.evaluate(async () => {
        const res = await fetch("/api/admin/price-bot", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "publish_all" }),
        });
        return { status: res.status, body: await res.json() };
      });
      expect(response.status).toBe(409);
      expect(response.body.message).toContain("پیشنهاد بازار قیمت فروش نیست");
      const unchanged = await db.product.findUniqueOrThrow({ where: { id }, select });
      expect(unchanged).toEqual({ id, ...original });

      await page.goto("/admin/prices");
      await expect(page.getByRole("button", { name: "بررسی منابع بازار" })).toBeVisible();
      const publicationBoxes = page.getByRole("checkbox", { name: "تأیید قیمت فروش و انتشار در سایت" });
      await expect(publicationBoxes.first()).not.toBeChecked();
      await expect(publicationBoxes.last()).not.toBeChecked();

      const form = page.locator("form").filter({ has: page.getByRole("button", { name: "ثبت قیمت", exact: true }) });
      await form.locator("select[name=productId]").selectOption(id);
      await form.locator("select[name=variantId]").selectOption(variantId);
      await form.locator("input[name=amount]").fill("۸۵۰۰۰");
      await form.locator("select[name=unit]").selectOption("کیلوگرم");
      await form.locator("input[name=source]").fill(marker);
      await publicationBoxes.first().check();
      await form.getByRole("button", { name: "ثبت قیمت", exact: true }).click();
      await expect(page.getByText("قیمت با تاریخ انقضا ثبت و منتشر شد.")).toBeVisible();
      const [price] = await db.priceEntry.findMany({ where: { productId: id, source: marker } });
      expect(price).toMatchObject({
        origin: "SELLER", currency: "TOMAN", published: true, unit: "کیلوگرم", variantId,
        effectiveAt: expect.any(Date), expiresAt: expect.any(Date),
      });
      expect(Number(price.amount)).toBe(85000);
      const current = await db.productVariant.findUniqueOrThrow({ where: { id: variantId }, select });
      expect(current).toMatchObject({ priceMode: "FIXED", pricePublished: true, priceUpdatedAt: price.effectiveAt });
      expect(Number(current.priceAmount)).toBe(85000);
      expect(price.expiresAt!.getTime() - price.effectiveAt.getTime()).toBe(24 * 3_600_000);
    } finally {
      await db.$transaction([
        db.product.update({ where: { id }, data: original }),
        db.productVariant.update({ where: { id: variantId }, data: originalVariant }),
        db.priceEntry.deleteMany({ where: { productId: id, source: marker } }),
        ...(marketSourceId ? [db.priceSource.delete({ where: { id: marketSourceId } })] : []),
        ...(runLogId ? [db.auditLog.delete({ where: { id: runLogId } })] : []),
      ]);
    }
  } finally {
    await db.$disconnect();
  }
});
