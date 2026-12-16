import { expect, test } from "@playwright/test";

const productPath = "/products/" + encodeURIComponent("قوطی-پروفیل-40x40-ضخامت-2");

for (const width of [320, 390, 820]) {
  test(`variant comparison fits at ${width}px and remains keyboard-operable`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto(productPath, { waitUntil: "domcontentloaded" });
    expect(response?.ok()).toBe(true);
    const comparison = page.getByRole("region", { name: /جدول مقایسهٔ تنوع‌ها/ });
    const cards = comparison.getByRole("list", { name: "مقایسهٔ تنوع‌ها در نمایشگر باریک" });
    await expect(cards).toBeVisible();
    await expect(comparison.getByRole("table", { includeHidden: true })).toBeHidden();
    const card = cards.getByRole("listitem").last();
    for (const label of ["ابعاد / ضخامت", "وزن نظری واحد", "وضعیت", "قیمت"]) {
      await expect(card.getByText(label, { exact: true })).toBeVisible();
    }

    const choices = cards.getByRole("button");
    const chosen = choices.last();
    const first = choices.first();
    if (await chosen.getAttribute("aria-pressed") === "true") {
      await first.press("Enter");
      await expect(first).toHaveAttribute("aria-pressed", "true");
    }
    await chosen.press("Space");
    await expect(chosen).toHaveAttribute("aria-pressed", "true");
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await expect(page).toHaveURL(/[?&]variant=[^&]+/);
    const configurator = page.getByRole("radiogroup", { name: "انتخاب تنوع محصول" });
    await expect(configurator.getByRole("radio", { checked: true })).toHaveCount(1);
    await expect(configurator.getByRole("radio").last()).toHaveAttribute("aria-checked", "true");

    const comparisonOverflow = await comparison.evaluate((region) =>
      [region, ...region.querySelectorAll<HTMLElement>("ul, li, button, dl, dd")].some(
        (element) => element.scrollWidth > element.clientWidth + 1,
      ),
    );
    expect(comparisonOverflow).toBe(false);
    const documentGeometry = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const scrollWidth = document.documentElement.scrollWidth;
      const offenders = scrollWidth > viewport + 1
        ? [...document.querySelectorAll<HTMLElement>("body *")]
            .map((element) => ({ element, rect: element.getBoundingClientRect() }))
            .filter(({ rect }) => rect.width > 0 && (rect.left < -1 || rect.right > viewport + 1))
            .map(({ element, rect }) => ({
              tag: element.tagName,
              id: element.id,
              className: element.getAttribute("class")?.slice(0, 130),
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
            }))
            .slice(0, 25)
        : [];
      return { viewport, scrollWidth, offenders };
    });
    expect(documentGeometry.scrollWidth, JSON.stringify(documentGeometry)).toBeLessThanOrEqual(documentGeometry.viewport + 1);
  });
}

test("desktop keeps a semantic comparison table", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const response = await page.goto(productPath, { waitUntil: "domcontentloaded" });
  expect(response?.ok()).toBe(true);
  const comparison = page.getByRole("region", { name: /جدول مقایسهٔ تنوع‌ها/ });
  await expect(comparison.getByRole("table")).toBeVisible();
  await expect(comparison.getByRole("columnheader", { name: "وزن نظری واحد" })).toBeVisible();
  await expect(comparison.getByRole("list", { includeHidden: true })).toBeHidden();
});
