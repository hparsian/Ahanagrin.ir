import type { Page } from "@playwright/test";

// 1x1 transparent PNG so E2E tests do not stall on external trustseal.enamad.ir availability
const TRANSPARENT_PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

export async function mockExternalAssets(page: Page): Promise<void> {
  await page.route("https://trustseal.enamad.ir/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "image/png",
      body: TRANSPARENT_PIXEL_PNG,
    });
  });
}
