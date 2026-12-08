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

import path from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const readArg = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
};

const baseUrl = String(readArg("url") || process.env.SMOKE_URL || "https://ahanagrin.ir").replace(/\/+$/, "");
const expectCommit = readArg("expect-commit") || process.env.EXPECT_COMMIT || "";
const expectTree = readArg("expect-tree") || process.env.EXPECT_TREE || "";
const expectEnv = readArg("expect-env") || process.env.EXPECT_ENV || "";
const requireCommit = args.includes("--require-commit");
const timeoutMs = Number(readArg("timeout") || 20000);

const MIN_SHA = 7;
const sameSha = (a, b) => {
  const left = String(a ?? "").toLowerCase();
  const right = String(b ?? "").toLowerCase();
  if (left.length < MIN_SHA || right.length < MIN_SHA) return false;
  if (left === "unknown" || right === "unknown") return false;
  return left === right || left.startsWith(right) || right.startsWith(left);
};

/**
 * آیا نسخهٔ در حال اجرا همان محتوایی را دارد که می‌خواهیم منتشر کنیم؟
 *
 * مقایسهٔ کامیت تنها پس از merge کافی نیست: merge/squash/rebase یک کامیت تازه می‌سازد
 * که کامیت staging نیست، در حالی که محتوای فایل‌ها دقیقاً همان است. پس درخت گیت
 * (`git rev-parse HEAD^{tree}`) معیار اصلی است و تطابق کامیت هم پذیرفته می‌شود.
 */
export function matchesRelease(running, expected) {
  const commit = String(running?.commit ?? "");
  const tree = String(running?.sourceTree ?? "");
  const expectedCommit = String(expected?.commit ?? "");
  const expectedTree = String(expected?.tree ?? "");

  if (expectedCommit && sameSha(commit, expectedCommit)) return { ok: true, basis: "commit" };
  if (expectedTree && sameSha(tree, expectedTree)) return { ok: true, basis: "tree" };
  return { ok: false, basis: null };
}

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
    const commit = String(version.json?.commit ?? "unknown");
    const runningTree = String(version.json?.sourceTree ?? "");
    const environment = String(version.json?.environment ?? "?");
    record(
      version.status === 200,
      "GET /api/version",
      `HTTP ${version.status} — ${commit.slice(0, 7)} (${environment})${runningTree ? ` درخت ${runningTree.slice(0, 7)}` : ""}`,
    );

    if (expectEnv) {
      const ok = environment.toLowerCase() === expectEnv.toLowerCase();
      record(
        ok,
        `محیط در حال اجرا «${expectEnv}» است`,
        ok ? undefined : `اجرا: ${environment} — انتظار: ${expectEnv}`,
      );
    }

    if (expectCommit || expectTree) {
      const match = matchesRelease({ commit, sourceTree: runningTree }, { commit: expectCommit, tree: expectTree });
      const expectedLabel = [expectCommit && `کامیت ${expectCommit.slice(0, 7)}`, expectTree && `درخت ${expectTree.slice(0, 7)}`]
        .filter(Boolean)
        .join(" / ");
      const runningLabel = `${commit.slice(0, 7)}${runningTree ? ` / ${runningTree.slice(0, 7)}` : ""}`;

      if (match.ok) {
        record(
          true,
          match.basis === "commit"
            ? "کامیت در حال اجرا همان کامیت در حال انتشار است"
            : "محتوای در حال اجرا همان محتوای در حال انتشار است (درخت گیت یکسان؛ merge/squash مجاز)",
          runningLabel,
        );
      } else if (requireCommit) {
        record(false, "نسخهٔ در حال اجرا با نسخهٔ در حال انتشار یکی نیست", `اجرا: ${runningLabel} — انتظار: ${expectedLabel}`);
      } else {
        record(true, "نسخهٔ توزیع‌شده با انتظار یکی نیست (فقط هشدار)", `${runningLabel} ≠ ${expectedLabel}`);
      }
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

const invokedDirectly = process.argv[1]
  ? pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url
  : false;

if (invokedDirectly) {
  main().catch((error) => {
    console.error("خطای غیرمنتظره در بررسی دودی:", error);
    process.exit(1);
  });
}
