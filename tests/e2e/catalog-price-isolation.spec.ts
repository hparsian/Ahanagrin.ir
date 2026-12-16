import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

test("saving the catalog form does not reconfirm a published price", async ({ page }) => {
  const url = new URL(process.env.DATABASE_URL ?? "postgresql://invalid/");
  test.skip(
    process.env.CI !== "true" || Boolean(process.env.E2E_BASE_URL) ||
      url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" ||
      url.port !== "5432" || url.pathname !== "/ahanagrin" ||
      url.searchParams.get("schema") !== "public",
    "Uses only the temporary PostgreSQL service in CI.",
  );
  const db = new PrismaClient();
  const select = {
    priceMode: true, pricePublished: true, priceAmount: true, priceUnit: true,
    priceUpdatedAt: true, priceExpiresAt: true, priceSource: true, seoTitle: true,
  } as const;
  try {
    const where = { slug: "قوطی-پروفیل-40x40-ضخامت-2" };
    const original = await db.product.findUniqueOrThrow({ where, select: { ...select, id: true } });
    const { id, ...restore } = original;
    const fixture = {
      priceMode: "FIXED", pricePublished: true, priceAmount: 12345,
      priceUnit: "کیلوگرم", priceSource: "Local regression fixture",
      priceUpdatedAt: new Date(Date.now() - 3_600_000),
      priceExpiresAt: new Date(Date.now() + 3_600_000),
    } as const;
    const updatedSeo = "عنوان آزمایشی برای بررسی تغییر ندادن تاریخ نرخ";
    const historyFilter = { productId: id };
    const originalIds = (await db.priceEntry.findMany({ where: historyFilter, select: { id: true } })).map((entry) => entry.id);
    try {
      await db.product.update({ where, data: fixture });
      await page.goto("/admin/login");
      await page.locator("#email").fill(process.env.E2E_ADMIN_EMAIL ?? "admin@ahanagrin.local");
      await page.locator("#password").fill(process.env.E2E_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? "ChangeMe1404!");
      await page.locator("form button[type=submit]").click();
      await expect(page).toHaveURL(/\/admin$/);
      await page.goto("/admin/products/" + id);
      await expect(page.getByRole("link", { name: "قیمت‌ها", exact: true }).last()).toHaveAttribute("href", "/admin/prices");
      await expect(page.locator("input[name=priceAmount]")).toHaveCount(0);
      await page.locator("input[name=seoTitle]").fill(updatedSeo);
      await page.getByRole("button", { name: "ذخیرهٔ محصول", exact: true }).click();
      await expect(page.getByText(/^محصول ذخیره شد/)).toBeVisible();
      const saved = await db.product.findUniqueOrThrow({ where, select });
      expect({ ...saved, priceAmount: Number(saved.priceAmount) }).toEqual({ ...fixture, seoTitle: updatedSeo });
      expect((await db.priceEntry.findMany({ where: historyFilter, select: { id: true } })).map((entry) => entry.id).sort()).toEqual(originalIds.sort());
    } finally {
      await db.$transaction([
        db.product.update({ where, data: restore }),
        db.priceEntry.deleteMany({ where: { ...historyFilter, id: { notIn: originalIds } } }),
      ]);
    }
  } finally {
    await db.$disconnect();
  }
});
