import { expect, test } from "@playwright/test";

const pages = [
  { path: "/blog/تفاوت-ورق-سیاه-روغنی-و-گالوانیزه", selector: ".article-prose table" },
  { path: "/products/قوطی-پروفیل-40x40-ضخامت-2", selector: 'section[aria-labelledby="specs"] table' },
];

for (const { path, selector } of pages) {
  for (const width of [320, 390]) {
    test(`technical tables on ${path} keep long values visible at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto(encodeURI(path), { waitUntil: "domcontentloaded" });
      expect(response?.ok()).toBe(true);
      const table = page.locator(selector).first();
      await expect(table).toBeVisible();
      const geometry = await table.evaluate((element) => {
        const cell = element.querySelector<HTMLElement>("td")!;
        const text = document.createElement("span");
        text.textContent = "SKU-AG-" + "WIDTH1250THICKNESS2".repeat(7);
        text.dir = "ltr";
        cell.append(text);
        // Keep the text node visible and measure clipping in both the cell and its parent table.
        return {
          cellWidth: cell.clientWidth,
          cellScroll: cell.scrollWidth,
          tableWidth: element.parentElement!.clientWidth,
          tableScroll: element.scrollWidth,
          textWidth: text.getBoundingClientRect().width,
          pageWidth: document.documentElement.clientWidth,
          pageScroll: document.documentElement.scrollWidth,
        };
      });
      expect(geometry.textWidth).toBeLessThanOrEqual(geometry.cellWidth + 1);
      expect(geometry.cellScroll).toBeLessThanOrEqual(geometry.cellWidth + 1);
      expect(geometry.tableScroll).toBeLessThanOrEqual(geometry.tableWidth + 1);
      expect(geometry.pageScroll).toBeLessThanOrEqual(geometry.pageWidth + 1);
    });
  }
}

test("desktop keeps a semantic technical specifications table", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const response = await page.goto(encodeURI(pages[1].path), { waitUntil: "domcontentloaded" });
  expect(response?.ok()).toBe(true);
  const table = page.locator(pages[1].selector);
  await expect(table).toBeVisible();
  await expect(table.getByRole("rowheader").first()).toBeVisible();
  await expect(table.getByRole("cell").first()).toBeVisible();
});
