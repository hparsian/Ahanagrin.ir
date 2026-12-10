# سیاست امنیت و مدل سخت‌سازی — AhanAgrin.ir

این سند کنترل‌های امنیتی، مرزهای اعتماد و رویهٔ گزارش آسیب‌پذیری‌های مخزن **آهن آگرین (`hparsian/Ahanagrin.ir`)** را مستند می‌کند.

---

## ۱. محیط پشتیبانی‌شده و مرجع استقرار

- **معماری عملیاتی:** Next.js 15 (App Router، خروجی `standalone`) + PostgreSQL 14+ + Prisma 6 در پشت ریورس‌پروکسی Nginx (`deploy/nginx-ahanagrin.conf`) و سرویس systemd (`deploy/ahanagrin.service`).
- **شاخهٔ توسعه و آزمون CI:** کار روی شاخه‌های feature / fix و اجرای کامل تست‌های E2E با PostgreSQL 16 و Playwright در GitHub Actions (`e2e.yml`)؛ هیچ محیط آزمایشی روی VPS اجرا نمی‌شود.
- **شاخهٔ تولید:** `main` (`https://ahanagrin.ir`) — استقرار به VPS تنها پس از عبور هم‌زمان `build-release.yml` و `e2e.yml` در `deploy-vps.yml`.

---

## ۲. کنترل‌های امنیتی فعال در کد

### الف) شکست امن پایگاه داده و سلامت سرویس (Fail-Closed)
- در محیط تولید (`NODE_ENV=production`) استفاده از مخزن حافظه‌ای `mock-prisma` به‌طور کامل ممنوع است (`src/lib/db.ts` و `src/lib/mock-prisma.ts`). در نبود `DATABASE_URL` یا قطعی PostgreSQL، سرور به‌جای برگرداندن دادهٔ آزمایشی با خطا متوقف می‌شود.
- اندپوینت `GET /api/health` در تولید اتصال واقعی PostgreSQL (`SELECT 1`) را با `pingDatabase()` می‌سنجد، در صورت خرابی کد HTTP `503` برمی‌گرداند و جزئیات حالت دیتابیس یا پیام‌های داخلی را افشا نمی‌کند.
- در `prisma/seed.ts` هیچ گذرواژهٔ ثابتی در کد جایگزین `ADMIN_PASSWORD` نشده است؛ در تولید مقدار قوی و صریح از متغیر محیطی الزامی است.

### ب) محدودسازی نرخ، جلوگیری از جعل IP و بررسی هم‌مبدأ (CSRF / Same-Origin)
- تابع `consumeRateLimit` (`src/lib/rate-limit.ts`) به‌صورت پیش‌فرض **Fail-Closed** عمل می‌کند؛ یعنی در صورت خطای ارتباطی با جدول `RateLimit`، درخواست‌های حساس (ورود به پنل، ارسال فرم استعلام/پیش‌فاکتور، جستجوی سنگین و ثبت خطا در `/api/errors` با کد `503` + `Retry-After`) به‌صورت امن متوقف می‌شوند.
- تابع `resolveClientIpFromHeaders` (`src/lib/auth/session.ts`) برای جلوگیری از دور زدن محدودیت نرخ، هدر `x-real-ip` (تنظیم‌شده از `$remote_addr` در Nginx) را بر `x-forwarded-for` ترجیح می‌دهد و در غیاب آن، **راست‌ترین IP معتبر** را انتخاب می‌کند.
- تابع `verifySameOriginHeaders` (`src/lib/security.ts`) در تمام Server Actionها و مسیرهای تغییردهنده، مطابقت `Origin` را با `Host`/`x-forwarded-host` می‌سنجد و درخواست‌های بدون `Origin` را تنها در صورت `sec-fetch-site: same-origin` می‌پذیرد (و `sec-fetch-site: none` را مسدود می‌کند).

### ج) احراز هویت، نشست و هدرهای HTTP
- نشست‌های مدیریتی در `src/lib/auth/session.ts` با توکن ۳۲ بایتی تصادفی و ذخیرهٔ هش SHA-256 در پایگاه داده مدیریت می‌شوند (`HttpOnly`، `SameSite=Lax` در تولید، `Secure` در HTTPS).
- تنظیمات هدرهای امنیتی در `next.config.ts` شامل `Content-Security-Policy` (با `frame-ancestors 'self'` و `object-src 'none'` و `base-uri 'self'` در تولید)، `X-Frame-Options: SAMEORIGIN` در تولید، `X-Content-Type-Options: nosniff`، `Strict-Transport-Security`، `Referrer-Policy` و `Permissions-Policy` است.

### د) دسترسی فایل و آپلود
- بارگذاری فایل در فرم پیش‌فاکتور و مدیریت رسانه، نوع واقعی بایت‌ها (magic bytes در `hasValidFileSignature`)، اندازه، مجوز نقش و ذخیره خارج از مسیر عمومی (`UPLOAD_DIR`) را بررسی می‌کند.
- دسترسی و حذف فایل‌های پیوست استعلام (`/admin/inquiries/[id]/attachment`) و رسانه (`deleteMediaAction`) از طریق `resolvePathInsideRoot` (`src/lib/security.ts`) محدود به ریشهٔ مجاز است و هر کاراکتر یا توالی `..` و بایت صفر (`\0`) پیش از دسترسى به فایل‌سیستم رد می‌شود.

### هـ) امنیت ربات قیمت روز و مسیر Cron
- دریافت دادهٔ خارجی در `src/lib/price-bot.ts` با اعتبارسنجی آدرس عمومی (`normalizeSourceUrl`)، مسدودسازی IPهای خصوصی/لوپ‌بک/متادیتای ابری (`169.254.169.254`, `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, ULA/Link-local IPv6)، بازبینی DNS پیش از اتصال و در تمام ریدایرکت‌ها (`assertSafePublicUrl` در `fetchSourceHtml`)، محدودیت ۳ ریدایرکت، تایم‌اوت ۱۵ ثانیه و سقف پاسخ ۵ مگابایت محافظت شده است.
- اجرای زمان‌بندی‌شده در `POST /api/cron/price-bot` تنها متد `POST` را می‌پذیرد (`GET` → `405`)، توکن در Query String (`?token=`) را با `400` رد می‌کند، راز `PRICE_BOT_SECRET` را در زمان ثابت (`safeCompare`) مقایسه می‌کند و در صورت اجرای هم‌زمان کد `409` برمی‌گرداند.
- انتشار خودکار قیمت تنها با اجماع حداقل **۳ مرجع مستقل معتبر** مجاز است، هرگز پرچم نمایش عمومی قیمت (`SiteSetting.pricesEnabled`) را به‌صورت خودکار تغییر نمی‌دهد و در خطای دریافت، صف `PENDING` قبلی را حفظ می‌کند.

---

## ۳. قوانین نگهداری و امنیت عملیات

1. فایل‌های `.env`، کلیدهای SSH، رمزهای دیتابیس و توکن‌های Cron هرگز نباید وارد مخزن Git شوند.
2. از پوش مستقیم از سیستم محلی به سرور زنده خودداری شود (`scripts/push-to-vps.sh` به‌صورت پیش‌فرض مسدود است و نیازمند `ENABLE_DIRECT_VPS_DEPLOY=1` و تأیید صریح است).
3. تغییر ساختار دیتابیس باید به‌صورت **افزایشی (Expand/Contract)** طراحی شود تا بدون از دست رفتن داده قابل بازگشت باشد.

---

## ۴. گزارش آسیب‌پذیری

در صورت شناسایی خطای امنیتی یا نشت احتمالی:
- جزئیات، مسیر بازتولید و اثر احتمالی را به‌صورت محرمانه در اختیار مالک مخزن (`agrin.sazan@gmail.com`) قرار دهید.
- تا پیش از انتشار اصلاحیهٔ تأییدشده در CI و `main`، از افشای عمومی آسیب‌پذیری یا ارسال بارهای آزمایشی روی سرویس زنده خودداری کنید.
