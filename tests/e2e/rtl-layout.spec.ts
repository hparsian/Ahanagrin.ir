import { expect, test } from "@playwright/test";
import { mockExternalAssets } from "./setup";

const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560];

for (const path of ["/", "/blog", "/products", "/quote", "/prices", "/tools/weight-calculator", "/tools/sheet-calculator", "/قیمت-ورق-سیاه"]) {
  test(`RTL content fits the viewport on ${path}`, async ({ page }) => {
    await mockExternalAssets(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("main h1").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth),
        { message: `${path} overflows at ${width}px` }).toBeLessThanOrEqual(width);
    }
  });
}

test("Escape returns mobile menu focus to the trigger", async ({ page }) => {
  await mockExternalAssets(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "باز کردن منو" });
  await trigger.click();
  const panel = page.getByRole("navigation", { name: "منوی موبایل" });
  await panel.getByRole("link").first().focus();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});
