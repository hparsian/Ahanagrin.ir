import { expect, test } from "@playwright/test";

const examples = [
  "/",
  "/prices",
  "/ورق-اسیدشویی",
  "/قیمت-ورق-فولادی",
  "/products/category/ورق-عرشه-فولادی",
  "/products/قوطی-پروفیل-80x40-ضخامت-3",
  "/blog/تفاوت-ورق-سیاه-روغنی-و-گالوانیزه",
  "/tools/weight-calculator",
  "/privacy",
];

test("guide links are visible and usable across public page types on a narrow phone", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  for (const path of examples) {
    await test.step(path, async () => {
      const response = await page.goto(encodeURI(path), { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      const guide = page.locator('section[aria-labelledby="page-editorial-guide"]');
      await expect(guide.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      const links = await guide.getByRole("link").all();
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        const href = await link.getAttribute("href");
        expect(href).toMatch(/^\/(?!\/)/);
        expect(decodeURI(href!)).not.toBe(path);
      }
      expect(await guide.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
    });
  }
});
