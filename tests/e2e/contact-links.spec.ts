import { expect, test } from "@playwright/test";

const productPath = "/products/" + encodeURIComponent("قوطی-پروفیل-40x40-ضخامت-2");

for (const path of ["/", "/contact", productPath]) {
  test(path + " does not advertise an unverified Bale destination", async ({ page }) => {
    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /پیام‌رسان بله|^بله/ })).toHaveCount(0);
    await expect(page.locator("a[href^='tel:'][aria-label*='بله'], a[href^='tel:'][title*='بله']")).toHaveCount(0);
    await expect(page.locator("a[href^='tel:']").first()).toHaveAttribute("href", /^tel:[+0-9]/);
    if (path === "/contact") {
      const sales = page.getByRole("link", { name: /تلفن همراه فروش/ }).first();
      await expect(sales).toHaveAttribute("href", /^tel:[+0-9]/);
      await expect(sales).toContainText("تماس");
    }
  });
}
