import { test, expect } from "@playwright/test";
import { mockExternalAssets } from "./setup";

test.beforeEach(async ({ page }) => {
  await mockExternalAssets(page);
});

/**
 * فرم استعلام نباید سریع‌تر از ۲ ثانیه پس از باز شدن ارسال شود (ضد ربات)،
 * بنابراین پیش از ارسال کمی صبر می‌کنیم.
 */
async function waitForFormTimer(page: import("@playwright/test").Page) {
  await page.waitForTimeout(2500);
}

test.describe("فرم استعلام قیمت", () => {
  test("درخواست معتبر ثبت می‌شود و کد پیگیری می‌گیرد", async ({ page }) => {
    await page.goto("/quote");
    await waitForFormTimer(page);

    // شمارهٔ یکتا تا محدودیت روزانهٔ شمارهٔ تلفن در اجراهای بعدی مزاحمت نکند
    // محدود کردن انتخابگرها به فرم استعلام (تا meta description صفحه گرفته نشود)
    const form = page.locator("form", { has: page.locator('[name="phone"]') });
    const suffix = String(Date.now()).slice(-7);
    await form.locator('[name="name"]').fill("تست خودکار فروش");
    await form.locator('[name="phone"]').fill(`0912${suffix}`);
    await form.locator('[name="productNameText"]').fill("قوطی ۴۰×۴۰ ضخامت ۲");
    await form.locator('[name="quantity"]').fill("12");
    await form.locator('[name="city"]').fill("تهران");
    await form.locator('[name="description"]').fill("ثبت خودکار توسط تست E2E");

    await form.locator('button[type="submit"]').click();

    await expect(page.getByRole("heading", { name: "درخواست شما ثبت شد" })).toBeVisible({
      timeout: 20_000,
    });
    // کد پیگیری با فونت monospace سیستمی رندر می‌شود؛ بررسی متن، مستقل از فونت محیط است
    await expect(page.locator("p.font-mono").first()).toHaveText(/AG-[A-Z0-9]{6}/);
    await expect(page.getByText("این یک «درخواست استعلام» است").first()).toBeVisible();
  });

  test("شمارهٔ تلفن نامعتبر در سمت سرور رد می‌شود", async ({ page }) => {
    await page.goto("/quote");
    await waitForFormTimer(page);

    const form = page.locator("form", { has: page.locator('[name="phone"]') });
    await form.locator('[name="name"]').fill("تست اعتبارسنجی");
    await form.locator('[name="phone"]').fill("123");
    await form.locator('[name="city"]').fill("تهران");
    await form.locator('button[type="submit"]').click();

    await expect(form.getByText("شمارهٔ تماس معتبر نیست")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "درخواست شما ثبت شد" })).toHaveCount(0);
  });
});
