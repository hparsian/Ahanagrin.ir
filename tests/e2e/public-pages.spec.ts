import { test, expect } from "@playwright/test";

test.describe("صفحات عمومی", () => {
  test("صفحهٔ اصلی با عنوان و منوی فارسی بالا می‌آید", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/آهن آگرین/);
    expect(await page.locator("html").getAttribute("dir")).toBe("rtl");
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
  });

  test("تابلوی قیمت روز صفحهٔ اصلی در موبایل بدون اسکرول افقی نمایش داده می‌شود", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const board = page.locator("#home-price-board");
    await expect(board).toBeVisible();
    await expect(board.locator("[data-price-status]").first()).toBeVisible();
    const overflow = await board.evaluate((el) => ({
      boardOverflow: el.scrollWidth > el.clientWidth,
      docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }));
    expect(overflow.boardOverflow).toBe(false);
    expect(overflow.docOverflow).toBe(false);
  });

  test("فهرست محصولات و صفحهٔ گروه با نامک فارسی باز می‌شوند", async ({ page }) => {
    await page.goto("/products");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const response = await page.goto("/products/category/قوطی-پروفیل");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("قوطی");
  });

  test("صفحهٔ فرود سئو رندر می‌شود و canonical دارد", async ({ page }) => {
    const response = await page.goto("/خرید-پروفیل");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروفیل");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  });

  test("صفحهٔ ناموجود ۴۰۴ برمی‌گرداند", async ({ page }) => {
    const response = await page.goto("/این-صفحه-وجود-ندارد");
    expect(response?.status()).toBe(404);
  });

  test("محاسبه‌گر وزن نتیجه و هشدار وزن نظری را نشان می‌دهد", async ({ page }) => {
    await page.goto("/tools/weight-calculator");
    // واحد نمایش نتیجه kg است و عنوان ستون «وزن نظری (kg/m)»
    await expect(page.getByText(/وزن نظری \(kg\/m\)/).first()).toBeVisible();
    await expect(page.getByText(/[\d۰-۹][\d.,۰-۹]*\s*kg/).first()).toBeVisible();
    await expect(page.getByText(/تلرانس ضخامت/).first()).toBeVisible();
  });

  test("robots و sitemap در دسترس‌اند", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Sitemap:");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("<sitemapindex");

    const catalog = await request.get("/sitemaps/catalog");
    expect(catalog.status()).toBe(200);
    expect(await catalog.text()).toContain("/products/");
  });

  test("صفحهٔ محصول و صفحهٔ فرود اسکیمای داینامیک FAQPage JSON-LD و آکاردئون پرسش‌ها را دارند", async ({ page }) => {
    await page.goto("/products/پروفیل-صنعتی-40x40-ضخامت-25");
    await expect(page.locator("#product-faq-heading")).toBeVisible();
    const productFaqJson = await page.locator("#product-faq-schema").textContent();
    expect(productFaqJson).toBeTruthy();
    const productFaq = JSON.parse(productFaqJson!);
    expect(productFaq["@type"]).toBe("FAQPage");
    expect(productFaq.mainEntity.length).toBeGreaterThanOrEqual(3);

    await page.goto("/خرید-پروفیل");
    await expect(page.locator("#faq-heading")).toBeVisible();
    const landingFaqJson = await page.locator("#landing-faq-schema").textContent();
    expect(landingFaqJson).toBeTruthy();
    const landingFaq = JSON.parse(landingFaqJson!);
    expect(landingFaq["@type"]).toBe("FAQPage");
    expect(landingFaq.mainEntity.length).toBeGreaterThanOrEqual(3);
  });

  test("پنل برای کاربر ناشناس به صفحهٔ ورود هدایت می‌شود", async ({ page }) => {
    await page.goto("/admin/inquiries");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("button", { name: /ورود/ }).first()).toBeVisible();
  });
});
