/**
 * اجرای خروجی تولید (Next standalone) برای تست‌های E2E — همان مسیری که روی سرور اجرا می‌شود.
 * فایل‌های استاتیک و public در بستهٔ standalone کپی نمی‌شوند، بنابراین اینجا کپی می‌شوند.
 */
import { cp, access } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

await access(path.join(standalone, "server.js")).catch(() => {
  console.error("خروجی standalone پیدا نشد؛ ابتدا «npm run build» را اجرا کنید.");
  process.exit(1);
});

await cp(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"), {
  recursive: true,
}).catch(() => undefined);
await cp(path.join(root, "public"), path.join(standalone, "public"), { recursive: true }).catch(
  () => undefined,
);

process.env.PORT = process.env.PORT ?? "3000";
process.env.HOSTNAME = process.env.HOSTNAME ?? "127.0.0.1";

await import(path.join(standalone, "server.js"));
