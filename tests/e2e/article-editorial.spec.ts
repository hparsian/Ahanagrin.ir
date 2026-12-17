import { expect, test } from "@playwright/test";

const liveSlugs = [
  "راهنمای-انتخاب-ضخامت-قوطی-پروفیل",
  "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه",
  "محاسبه-وزن-پروفیل-و-ورق",
  "استانداردهای-فولاد-که-باید-بشناسید",
  "پروفیل-چیست-انواع-و-کاربرد",
  "پروفیل-سبک-و-درب-و-پنجره",
  "تفاوت-استیل-201-304-و-316",
];

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) =>
    ["image", "font", "media"].includes(route.request().resourceType()) ? route.abort() : route.continue()
  );
});
for (const slug of liveSlugs) {
  test(`editorial guide media, mobile tables and canonical for ${slug}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const path = `/blog/${slug}`;
    const res = await page.goto(encodeURI(path), { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(decodeURI(new URL(canonical!).pathname)).toBe(path);
    const article = page.getByRole("article").filter({ has: page.getByRole("heading", { level: 1 }) });
    await expect(article.locator("figure img").first()).toHaveAttribute("alt", /.{12,}/);
    await expect(article.locator("figure[aria-labelledby=editorial-chart-title]")).toBeVisible();
    await expect(article.locator(".article-prose table").last()).toBeVisible();
    expect(await article.locator(".article-prose table").evaluateAll((tables) =>
      tables.every((table) => table.scrollWidth <= (table.parentElement?.clientWidth ?? 0) + 1)
    )).toBe(true);
    const schema = await article.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.map((node) => JSON.parse(node.textContent ?? "{}")).find((item) => item["@type"] === "BlogPosting")
    );
    expect(schema.dateModified).toBeTruthy();
    expect(schema.image[0]).toMatch(/\.(?:jpg|jpeg|png|webp|svg)(?:\?|$)/i);
  });
}
