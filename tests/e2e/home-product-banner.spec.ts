import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep banner illustrations in scope; unrelated photography cannot block these checks.
  await page.route(/\.(?:png|jpg|webp)(?:\?|$)|\/_next\/image/, (route) => new URL(route.request().url()).pathname.startsWith("/home-illustrations/") ? route.continue() : route.abort());
});

test("mobile banner fits the viewport and keeps the two buying routes visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 800 });
  const result = await page.goto("/", { waitUntil: "domcontentloaded" });
  expect(result?.ok()).toBe(true);
  const links = page.getByRole("navigation", { name: "گروه‌های تخصصی آهن آگرین" });
  await expect(links.getByRole("link", { name: "پروفیل و قوطی" })).toHaveAttribute("href", "/قیمت-پروفیل");
  await expect(links.getByRole("link", { name: "ورق فولادی" })).toHaveAttribute("href", "/قیمت-ورق-فولادی");
  const banner = page.getByRole("group", { name: "معرفی پروفیل و ورق" });
  await expect(banner.getByRole("button", { name: /پخش/ })).toHaveCount(0);
  await expect(banner.getByRole("button", { name: "پروفیل و قوطی فولادی" })).toHaveAttribute("aria-pressed", "true");
  await banner.getByRole("button", { name: "ورق فولادی" }).focus();
  await page.keyboard.press("Enter");
  await expect(banner.getByRole("button", { name: "ورق فولادی" })).toHaveAttribute("aria-pressed", "true");
  await expect(banner.getByText("سیاه، روغنی و گالوانیزه")).toBeVisible();
  await expect(banner.getByText("تصویر نمایشی", { exact: true })).toBeVisible();
  const illustration = banner.getByRole("img", { name: "تصویر نمایشی چند ورق فولادی تخت روی هم" });
  await expect(illustration).toBeVisible();
  await expect.poll(() => illustration.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(384);
  expect(await banner.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  const box = await banner.boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 320).toBeTruthy();
});

test("desktop banner actually rotates and can be paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const banner = page.getByRole("group", { name: "معرفی پروفیل و ورق" });
  await expect(banner.getByRole("button", { name: "توقف پخش" })).toBeVisible();
  await page.clock.fastForward(8000);
  await expect(banner.getByRole("button", { name: "ورق فولادی" })).toHaveAttribute("aria-pressed", "true");
  await banner.getByRole("button", { name: "توقف پخش" }).click();
  await page.mouse.move(1, 150);
  await expect(banner.getByRole("button", { name: "پخش خودکار" })).toBeVisible();
  await page.clock.fastForward(8000);
  await expect(banner.getByRole("button", { name: "ورق فولادی" })).toHaveAttribute("aria-pressed", "true");
});
