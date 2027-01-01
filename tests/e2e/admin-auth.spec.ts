import { test, expect } from "@playwright/test";

const EMAIL = process.env.E2E_ADMIN_EMAIL ?? "admin@ahanagrin.local";
const PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? "ChangeMe1404!";

test.describe("ورود به پنل مدیریت", () => {
  test("گذرواژهٔ نادرست پذیرفته نمی‌شود", async ({ page }) => {
    await page.goto("/admin/login");
    await page.locator("#email").fill(EMAIL);
    await page.locator("#password").fill("wrong-password-123");
    await page.locator("form button[type=submit]").click();

    await expect(page.getByText("ایمیل یا گذرواژه نادرست است.")).toBeVisible({ timeout: 20_000 });
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("ورود موفق داشبورد را نشان می‌دهد و خروج نشست را می‌بندد", async ({ page }) => {
    await page.goto("/admin/login");
    await page.locator("#email").fill(EMAIL);
    await page.locator("#password").fill(PASSWORD);
    await page.locator("form button[type=submit]").click();

    await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("داشبورد");
    await expect(page.getByRole("link", { name: /استعلام/ }).first()).toBeVisible();

    const desktop = page.viewportSize();
    await page.setViewportSize({ width: 320, height: 800 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    if (desktop) await page.setViewportSize(desktop);

    // صفحهٔ محافظت‌شده با نشست باز می‌شود
    await page.goto("/admin/inquiries");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page).not.toHaveURL(/\/admin\/login/);

    // خروج باید نشست را باطل کند
    await page.locator("form button", { hasText: "خروج" }).first().click();
    await expect(page).toHaveURL(/\/admin\/login/, { timeout: 20_000 });

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
