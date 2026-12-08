#!/usr/bin/env node
/**
 * بررسی دودی (smoke) یک محیط — staging یا سایت زنده.
 *
 *   node scripts/smoke.mjs --url https://staging.ahanagrin.ir
 *   node scripts/smoke.mjs --url https://staging.ahanagrin.ir --expect-commit "$GITHUB_SHA" --require-commit
 *
 * چه چیزی بررسی می‌شود: پاسخ سالم /api/health، کامیت در حال اجرا (/api/version)،
 * وضعیت ۲۰۰ صفحه‌های عمومی و پنل، نبود متن خطای Next در HTML، و هدرهای امنیتی پایه.
 */

const args = process.argv.slice(2);
const readArg = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};

const baseUrl = String(readArg("url") || process.env.SMOKE_URL || "https://ahanagrin.ir").replace(/\/+$/, "");
const expectCommit = readArg("expect-commit") || process.env.EXPECT_COMMIT || "";
const requireCommit = args.includes("--require-commit");
const timeoutMs = Number(readArg("timeout") || 20000);

const pages = [
  { path: "/", name: "صفحهٔ اصلی" },
  { path: "/prices", name: "جدول قیمت‌ها" },
  { path: "/products", name: "فهرست محصولات" },
  { path: "/sitemap.xml", name: "نقشهٔ سایت" },
  { path: "/robots.txt", name: "robots.txt" },
  { path: "/admin/login", name: "ورود پنل" },
];

const ERROR_MARKERS = ["Application error", "Internal Server Error", "This page could not be found"];

let failures = 0;
const results = [];

function record(ok, label, detail) {
  if (!ok) failures += 1;
  results.push({ ok, label, detail });
  const mark = ok ? "✓" : "✗";
  console.log(`${mark} ${label}${detail ? ` — ${detail}` : ""}`);
}

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { accept: "application/json", "user-agent": "AhanAgrinSmoke/1.0" },
    signal: AbortSignal.timeout(timeoutMs),
    redirect: "follow",
  });
  const text = await response.text();
  return { status: response.status, text, json: (() => { try { return JSON.parse(text); } catch { return null; } })() };
}

async function main() {
  console.log(`بررسی ${baseUrl}${expectCommit ? ` (انتظار کامیت ${expectCommit.slice(0, 7)})` : ""}\n`);

  // ۱) سلامت و پایگاه داده
  try {
    const health = await getJson("/api/health");
    const ok = health.status === 200 && health.json?.ok === true;
    record(ok, "GET /api/health", `HTTP ${health.status}${ok ? "" : " — پایگاه داده یا برنامه سالم نیست"}`);
  } catch (error) {
    record(false, "GET /api/health", error instanceof Error ? error.message : String(error));
  }

  // ۲) نسخهٔ در حال اجرا و تطابق کامیت
  try {
    const version = await getJson("/api/version");
    const commit = version.json?.commit ?? "unknown";
    record(version.status === 200, "GET /api/version", `HTTP ${version.status} — ${commit.slice(0, 7)} (${version.json?.environment ?? "?"})`);
    if (expectCommit) {
      const matches = commit !== "unknown" && commit.startsWith(expectCommit.slice(0, 7));
      if (matches) record(true, "کامیت staging با کامیت در حال انتشار یکی است");
      else if (requireCommit) record(false, "کامیت staging با کامیت در حال انتشار یکی نیست", `اجرا: ${commit.slice(0, 7)} — انتظار: ${expectCommit.slice(0, 7)}`);
      else record(true, "کامیت توزیع‌شده با انتظار یکی نیست (فقط هشدار)", `${commit.slice(0, 7)} ≠ ${expectCommit.slice(0, 7)}`);
    }
  } catch (error) {
    record(false, "GET /api/version", error instanceof Error ? error.message : String(error));
  }

  // ۳) صفحه‌های عمومی و پنل
  for (const page of pages) {
    try {
      const response = await fetch(`${baseUrl}${page.path}`, {
        headers: { "user-agent": "AhanAgrinSmoke/1.0" },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "follow",
      });
      const text = await response.text();
      const marker = ERROR_MARKERS.find((needle) => text.includes(needle));
      const ok = response.status === 200 && !marker;
      record(ok, `GET ${page.path} (${page.name})`, `HTTP ${response.status}${marker ? ` — «${marker}»` : ""}`);

      if (page.path === "/") {
        const nosniff = response.headers.get("x-content-type-options");
        record(nosniff === "nosniff", "هدر امنیتی x-content-type-options");
        if (baseUrl.includes("staging.")) {
          const robots = response.headers.get("x-robots-tag") ?? "";
          record(/noindex/i.test(robots), "هدر noindex محیط آزمایشی", robots || "تنظیم نشده");
        }
      }
    } catch (error) {
      record(false, `GET ${page.path} (${page.name})`, error instanceof Error ? error.message : String(error));
    }
  }

  console.log(`\n${failures === 0 ? "همهٔ بررسی‌ها سبز بود." : `${failures} بررسی ناموفق بود.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("خطای غیرمنتظره در بررسی دودی:", error);
  process.exit(1);
});
