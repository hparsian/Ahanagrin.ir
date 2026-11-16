import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // فقط تست‌های واحد زیر src؛ تست‌های Playwright در tests/e2e با اجرای خودشان اجرا می‌شوند
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
