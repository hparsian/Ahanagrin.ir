import { expect, test } from "@playwright/test";

const landings = [
  ["پروفیل-سبک", "استعلام پروفیل سبک و قوطی ۲×۲"],
  ["قیمت-ورق-فولادی", "از کدام ورق قیمت بگیریم؟"],
  ["قیمت-ورق-سیاه", "استعلام ورق سیاه رول یا شیت"],
  ["ورق-روغنی", "استعلام ورق روغنی با گرید و ابعاد مشخص"],
  ["ورق-گالوانیزه", "استعلام ورق گالوانیزه با واحد مشخص"],
];

test.beforeEach(async ({ page, baseURL }) => {
  // Judge the server-rendered page and its layout, not remote font/image availability.
  const appOrigin = new URL(baseURL!).origin;
  await page.route("**/*", (route) => {
    const request = route.request();
    if (new URL(request.url()).origin !== appOrigin || ["image", "font", "media"].includes(request.resourceType())) {
      return route.abort();
    }
    return route.continue();
  });
});

for (const [slug, heading] of landings) {
  test(`quote route and canonical for ${slug}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const response = await page.goto(`/${encodeURIComponent(slug)}`, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    const section = page.getByRole("region", { name: heading, exact: true });
    await expect(section).toBeVisible();
    await expect(section.getByRole("link", { name: "درخواست استعلام قیمت" })).toHaveAttribute("href", /^\/quote(\?|$)/);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(decodeURI(new URL(canonical!).pathname)).toBe(`/${slug}`);
    expect(await section.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    if (slug === "قیمت-ورق-فولادی") {
      const link = await section.getByRole("link", { name: "راهنمای قیمت ورق روغنی" }).getAttribute("href");
      expect(decodeURI(link!)).toBe("/ورق-روغنی");
    }
  });
}

test("sheet catalog provides a price guide without changing catalog canonical", async ({ page }) => {
  const response = await page.goto(`/products/category/${encodeURIComponent("ورق-روغنی")}`, { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);
  const link = await page.getByRole("link", { name: "راهنمای استعلام قیمت ورق روغنی", exact: true }).getAttribute("href");
  expect(decodeURI(link!)).toBe("/ورق-روغنی");
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(decodeURI(new URL(canonical!).pathname)).toBe("/products/category/ورق-روغنی");
});
