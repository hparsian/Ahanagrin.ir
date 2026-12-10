# بررسی خطاها در GitHub Actions و مرکز لاگ‌ها (`/admin/logs`)

این سند معماری کنترل کیفیت و پایش خطاها در پروژه را پوشش می‌دهد:

1. تمام تست‌ها، ساخت نسخهٔ لینوکسی، دیتابیس آزمایشی (`PostgreSQL 16`) و تست‌های مرورگر (`Playwright`) روی **GitHub Actions** اجرا می‌شوند (بدون وجود محیط آزمایشی روی VPS).
2. مرکز خطاها در پنل (`/admin/logs`) خطاهای واقعی سرور و مرورگر را در محیط تولید ثبت و دسته‌بندی می‌کند.

---

## ۱. جریان بررسی و انتشار در GitHub Actions

```text
[۱] شاخهٔ feature / fix یا PR
      │  (push یا Pull Request)
      ▼
[۲] GitHub Actions — E2E & CI Verification (.github/workflows/e2e.yml)
      │  • PostgreSQL 16 + prisma migrate deploy + db:seed
      │  • npm run typecheck + npm run lint + npm test
      │  • Playwright Chromium E2E علیه .next/standalone
      ├── قرمز ──► بررسی لاگ و Artifact گزارش Playwright در GitHub و رفع عیب
      ▼ سبز
[۳] ادغام در main  ──push──►  Deploy Ahan Agrin to VPS (.github/workflows/deploy-vps.yml)
      │  • اجرای هم‌زمان Build release و E2E & PostgreSQL CI Gate
      ├── اگر یکی قرمز شود ──► استقرار روی VPS متوقف می‌شود
      ▼ هر دو سبز
[۴] انتشار اتمیک روی VPS + بررسی /api/health و scripts/smoke.mjs روی ahanagrin.ir
```

قاعده‌ها:
- روی VPS هیچ محیط آزمایشی (`staging`) یا فایل‌های بیلد اضافی نگهداری نمی‌شود تا دیسک و منابع سرور صرفاً در اختیار سایت زنده باشد.
- هرگونه شکست در `npm ci`، `typecheck`، `lint`، تست‌های Vitest یا سناریوهای Playwright به‌صورت خودکار مانع انتشار به VPS می‌شود و لاگ کامل + گزارش Playwright (`playwright-report`) داخل صفحهٔ اجرای همان workflow در GitHub قابل مشاهده و دانلود است.

---

## ۲. بررسی دودی سایت زنده (`scripts/smoke.mjs`)

```bash
npm run smoke -- --url https://ahanagrin.ir
```

چه چیزی بررسی می‌شود:
- `/api/health` ← کد `200` و `ok: true` (سلامت برنامه و اتصال واقعی PostgreSQL)
- `/api/version` ← کامیت و درخت محتوای در حال اجرا روی سایت زنده
- `/`، `/prices`، `/products`، `/sitemap.xml`، `/robots.txt`، `/admin/login` ← کد `200` و نبود پیام خطای Next
- هدر امنیتی `x-content-type-options: nosniff`

---

## ۳. مرکز خطاها در پنل (`/admin/logs`)

مسیر: **پنل مدیریت → سیستم → خطاها و لاگ‌ها** (`/admin/logs`)، دسترسی: `system.view`.

- **خطای سرور** با `instrumentation.onRequestError` ثبت می‌شود: خطای route handler، server action و رندر صفحه.
- **خطای مرورگر** از `app/error.tsx` و `app/global-error.tsx` به `POST /api/errors` فرستاده می‌شود (فقط هم‌مبدأ، با محدودیت نرخ Fail-Closed).
- خطای تکراری ردیف تازه نمی‌سازد؛ `count` و «آخرین بار» به‌روز می‌شود.
- خطای «حل‌شده» اگر دوباره رخ دهد خودکار به «باز» برمی‌گردد.
- در هیچ لاگی توکن، کوکی، گذرواژه یا بدنهٔ فرم ذخیره نمی‌شود.
