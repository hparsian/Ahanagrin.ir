import { expect, test } from "@playwright/test";

test("mobile banner fits the viewport and keeps the two buying routes visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 800 });
  const result = await page.goto("/", { waitUntil: "domcontentloaded" });
  expect(result?.ok()).toBe(true);
  await expect(page.locator("#hero-title")).toHaveCSS("color", "rgb(255, 255, 255)");
  const links = page.getByRole("navigation", { name: "گروه‌های تخصصی آهن آگرین" });
  await expect(links.getByRole("link", { name: "قیمت پروفیل و قوطی" })).toHaveAttribute("href", "/قیمت-پروفیل");
  await expect(links.getByRole("link", { name: "قیمت ورق فولادی" })).toHaveAttribute("href", "/قیمت-ورق-فولادی");
  const banner = page.getByRole("group", { name: "گالری تصاویر انبار و مقاطع فولادی آهن آگرین" });
  await expect(banner.getByRole("button", { name: /پخش/ })).toHaveCount(0);
  await expect(banner.getByRole("button", { name: "نمایش انبار مرکزی پروفیل و ورق" })).toHaveAttribute("aria-pressed", "true");
  await banner.getByRole("button", { name: "نمایش ورق سیاه نورد گرم" }).focus();
  await page.keyboard.press("Enter");
  await expect(banner.getByRole("button", { name: "نمایش ورق سیاه نورد گرم" })).toHaveAttribute("aria-pressed", "true");
  await expect(banner.getByText("شیت و رول ST37 و ST52 آماده برش و ارسال سراسری")).toBeVisible();
  const illustration = banner.getByRole("img", {
    name: "شیت‌ها و کویل‌های ورق سیاه نورد گرم ST37 و ST52 انباشته‌شده در سالن انبار",
  });
  await expect(illustration).toBeVisible();
  await expect.poll(() => illustration.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  // The old price-board preview was replaced by PriceTicker, which renders only when real published prices exist.
  const ticker = page.getByRole("region", { name: "نوار قیمت روز" });
  if (await ticker.count()) {
    await expect(ticker.getByRole("link", { name: /قیمت روز/ })).toHaveAttribute("href", "/prices");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await banner.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  const box = await banner.boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 320).toBeTruthy();
});

test("desktop banner actually rotates and can be paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const banner = page.getByRole("group", { name: "گالری تصاویر انبار و مقاطع فولادی آهن آگرین" });
  await expect(banner.getByRole("button", { name: "توقف پخش خودکار" })).toBeVisible();
  await page.clock.fastForward(7500);
  await expect(banner.getByRole("button", { name: "نمایش گالری ورق و پروفیل استیل" })).toHaveAttribute("aria-pressed", "true");
  await banner.getByRole("button", { name: "توقف پخش خودکار" }).click();
  await page.mouse.move(1, 150);
  await expect(banner.getByRole("button", { name: "پخش خودکار گالری" })).toBeVisible();
  await page.clock.fastForward(7500);
  await expect(banner.getByRole("button", { name: "نمایش گالری ورق و پروفیل استیل" })).toHaveAttribute("aria-pressed", "true");
});
