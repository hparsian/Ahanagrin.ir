import { test, expect } from "@playwright/test";
import { mockExternalAssets } from "./setup";

test.beforeEach(async ({ page }) => {
  await mockExternalAssets(page);
});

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

  test("صفحهٔ محصول، دسته‌بندی و فرود اسکیمای داینامیک FAQPage JSON-LD و آکاردئون پرسش‌ها را دارند", async ({ page }) => {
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

    await page.goto("/products/category/ورق-سیاه");
    await expect(page.locator("#category-faq-heading")).toBeVisible();
    const catFaqJson = await page.locator("#category-faq-schema").textContent();
    expect(catFaqJson).toBeTruthy();
    const catFaq = JSON.parse(catFaqJson!);
    expect(catFaq["@type"]).toBe("FAQPage");
    expect(catFaq.mainEntity.length).toBeGreaterThanOrEqual(3);
  });

  test("زیرصفحات خوشهٔ ورق و پروفیل (هاب و اسپوک‌ها) با کد ۲۰۰ و لینک‌های خوشه‌ای بارگذاری می‌شوند", async ({ page }) => {
    const clusterRoutes = [
      { path: "/قیمت-ورق-فولادی", heading: "ورق" },
      { path: "/ورق-استیل", heading: "استیل" },
      { path: "/ورق-فلاشینگ", heading: "فلاشینگ" },
      { path: "/ورق-شیروانی", heading: "شیروانی" },
      { path: "/ورق-اسیدشویی", heading: "اسیدشویی" },
      { path: "/ورق-آجدار", heading: "آجدار" },
      { path: "/پروفیل-مبلی", heading: "مبلی" },
      { path: "/پروفیل-گالوانیزه", heading: "گالوانیزه" },
      { path: "/پروفیل-زد", heading: "زد" },
    ];
    for (const item of clusterRoutes) {
      const res = await page.goto(item.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(item.heading);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    }

    // بررسی عدم وجود محتوای نامرتبط پزشکی در صفحه فلاشینگ
    await page.goto("/ورق-فلاشینگ");
    const flashingText = await page.locator("article").textContent();
    expect(flashingText).not.toContain("پزشکی");

    // بررسی دسته‌بندی‌های جدید ورق استیل و فلاشینگ
    for (const catPath of ["/products/category/ورق-استیل", "/products/category/ورق-فلاشینگ"]) {
      const catRes = await page.goto(catPath);
      expect(catRes?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });

  test("محاسبه‌گرهای ورق بدون نمودار ساختگی در محیط نمونه کار می‌کنند", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const toolRes = await page.goto("/tools/sheet-calculator");
    expect(toolRes?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("ورق");

    const docOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(docOverflow).toBe(false);

    // تعویض تب‌ها: استیل (۳۰۴ نگیر -> ۴۳۰ بگیر) و فلاشینگ
    await page.getByRole("tab", { name: /ورق استیل/ }).click();
    await expect(page.getByText(/نگیر \(غیرمغناطیسی\)/)).toBeVisible();
    await page.locator("#s-grade").selectOption("430");
    await expect(page.getByText(/بگیر \(جذب آهنربا\)/)).toBeVisible();

    await page.getByRole("tab", { name: /ورق فلاشینگ/ }).click();
    await expect(page.getByText(/عرض بازشده/).first()).toBeVisible();

    // بررسی صفحه ورق گالوانیزه و نمودار قیمت بدون عددسازی
    await page.goto("/ورق-گالوانیزه");
    if (process.env.CI === "true" && !process.env.E2E_BASE_URL) {
      // The isolated seed intentionally contains no recorded seller series.
      await expect(page.getByRole("group", { name: "انتخاب بازه زمانی نمودار" })).toHaveCount(0);
    }
    await expect(page.locator("#embedded-sheet-calculator")).toBeVisible();
  });

  test("نقشهٔ سایت pages شامل محاسبه‌گرهای ورق و پروفیل و صفحات جدید است", async ({ request }) => {
    const pagesXml = await request.get("/sitemaps/pages");
    expect(pagesXml.status()).toBe(200);
    const body = await pagesXml.text();
    expect(body).toContain("/tools/sheet-calculator");
    expect(body).toContain("/tools/profile-calculator");

    const contentXml = await request.get("/sitemaps/content");
    expect(contentXml.status()).toBe(200);
    const contentBody = await contentXml.text();
    expect(decodeURIComponent(contentBody)).toContain("/blog/پروفیل-چیست-انواع-و-کاربرد");
  });

  test("زیرصفحات خوشهٔ جدید پروفیل (سبک، درب و پنجره، استیل، دکوراتیو) و دسته‌بندی پروفیل استیل کار می‌کنند", async ({ page }) => {
    const profileRoutes = [
      { path: "/پروفیل-سبک", heading: "پروفیل سبک" },
      { path: "/پروفیل-درب-و-پنجره", heading: "در و پنجره" },
      { path: "/پروفیل-استیل", heading: "پروفیل استیل" },
      { path: "/پروفیل-استیل-دکوراتیو", heading: "دکوراتیو" },
      { path: "/تفاوت-انواع-پروفیل", heading: "پروفیل چیست" },
      { path: "/قیمت-پروفیل", heading: "پروفیل" },
    ];
    for (const item of profileRoutes) {
      const res = await page.goto(item.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(item.heading);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    }

    // بررسی نمایش ترسیم فنی مقاطع در صفحه انواع پروفیل
    await page.goto("/تفاوت-انواع-پروفیل");
    await expect(page.locator("#profile-types-visual")).toBeVisible();

    // بررسی جداسازی معنای آموزشی (نقشه‌برداری / کاروفناوری) از صفحات تجاری پروفیل
    for (const commercialPath of ["/خرید-پروفیل", "/قیمت-پروفیل", "/تفاوت-انواع-پروفیل", "/پروفیل-سبک", "/پروفیل-درب-و-پنجره"]) {
      await page.goto(commercialPath);
      const articleText = await page.locator("article").textContent();
      expect(articleText).not.toContain("نقشه‌برداری");
      expect(articleText).not.toContain("کاروفناوری");
    }

    // بررسی مقالهٔ آموزشی جامع و صفحه گروه + محصول پروفیل استیل
    const blogRes = await page.goto("/blog/پروفیل-چیست-انواع-و-کاربرد");
    expect(blogRes?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروفیل چیست");

    const catRes = await page.goto("/products/category/پروفیل-استیل");
    expect(catRes?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروفیل استیل");

    const prodRes = await page.goto("/products/پروفیل-استیل-304-نگیر");
    expect(prodRes?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("۳۰۴");
  });

  test("محاسبه‌گر تخصصی پروفیل در موبایل بدون نمودار ساختگی کار می‌کند", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const toolRes = await page.goto("/tools/profile-calculator");
    expect(toolRes?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("پروفیل");
    const calcTitle = await page.title();
    expect(calcTitle).not.toMatch(/آهن آگرین.*آهن آگرین/);

    const docOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(docOverflow).toBe(false);

    // تب محاسبه قیمت شاخه و کل
    await page.getByRole("tab", { name: /محاسبه قیمت شاخه/ }).click();
    await page.locator("#pr-kg").fill("40000");
    await expect(page.getByText(/قیمت هر شاخه/).first()).toBeVisible();

    // تب پروفیل استیل ۲۰۱ / ۳۰۴ / ۳۱۶
    await page.getByRole("tab", { name: /پروفیل استیل/ }).click();
    await page.locator("#st-grade").selectOption("316");
    await expect(page.locator("dd").filter({ hasText: "استیل 316" })).toBeVisible();

    // تب جدول وزن مرجع
    await page.getByRole("tab", { name: /جدول وزن کارخانه‌ای/ }).click();
    await expect(page.getByText(/قوطی سبک ۲۰×۲۰/).first()).toBeVisible();

    // بررسی صفحه قیمت پروفیل (نمودار واقعی + ماشین‌حساب تعبیه‌شده + ماتریس مشخصات)
    await page.goto("/قیمت-پروفیل");
    if (process.env.CI === "true" && !process.env.E2E_BASE_URL) {
      // The isolated seed intentionally contains no recorded seller series.
      await expect(page.getByRole("group", { name: "انتخاب بازه زمانی نمودار" })).toHaveCount(0);
    }
    await expect(page.locator("#embedded-profile-calculator")).toBeVisible();
    await expect(page.locator("#profile-box-matrix")).toBeVisible();
    const matrixOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(matrixOverflow).toBe(false);
  });

  test("ماتریس فنی رقابتی در صفحات ورق، پروفیل سبک و پروفیل استیل در موبایل بدون اسکرول افقی رندر می‌شود", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const checks = [
      { path: "/قیمت-ورق-فولادی", selector: "#sheet-spec-matrix" },
      { path: "/پروفیل-سبک", selector: "#profile-light-matrix" },
      { path: "/پروفیل-استیل", selector: "#profile-stainless-matrix" },
    ];
    for (const item of checks) {
      const res = await page.goto(item.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator(item.selector)).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    }
  });

  test("پنل برای کاربر ناشناس به صفحهٔ ورود هدایت می‌شود", async ({ page }) => {
    await page.goto("/admin/inquiries");
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("button", { name: /ورود/ }).first()).toBeVisible();
  });
});
