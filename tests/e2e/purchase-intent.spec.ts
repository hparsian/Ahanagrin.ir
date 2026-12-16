import { expect, test } from "@playwright/test";

const landings = [
  ["پروفیل-سبک", "استعلام پروفیل سبک و قوطی ۲×۲"],
  ["قیمت-ورق-فولادی", "از کدام ورق قیمت بگیریم؟"],
  ["قیمت-ورق-سیاه", "استعلام ورق سیاه رول یا شیت"],
  ["ورق-روغنی", "استعلام ورق روغنی با گرید و ابعاد مشخص"],
  ["ورق-گالوانیزه", "استعلام ورق گالوانیزه با واحد مشخص"],
];

test("priority landing pages expose crawlable quote routes and canonical addresses", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const [slug, heading] of landings) {
    await page.goto(`/${slug}`);
    const section = page.getByRole("region", { name: heading, exact: true });
    await expect(section).toBeVisible();
    await expect(section.getByRole("link", { name: "درخواست استعلام قیمت" })).toHaveAttribute("href", /^\/quote(\?|$)/);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(decodeURI(new URL(canonical!).pathname)).toBe(`/${slug}`);
    expect(await section.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    if (slug === "قیمت-ورق-فولادی") {
      await expect(section.getByRole("link", { name: "راهنمای قیمت ورق روغنی" })).toHaveAttribute("href", "/ورق-روغنی");
    }
  }
});

test("sheet catalog provides a price guide without changing catalog canonical", async ({ page }) => {
  await page.goto("/products/category/ورق-روغنی");
  await expect(page.getByRole("link", { name: "راهنمای استعلام قیمت ورق روغنی", exact: true })).toHaveAttribute("href", "/ورق-روغنی");
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(decodeURI(new URL(canonical!).pathname)).toBe("/products/category/ورق-روغنی");
});
