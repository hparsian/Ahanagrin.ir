# گزارش ممیزی CI/CD و استقرار روی VPS (Deployment & CI/CD Audit)

این گزارش وضعیت گردش‌کارهای GitHub Actions، اسکریپت‌های استقرار روی VPS و هم‌ترازی محیط Staging / Production را بدون ایجاد تغییر در سرور زنده بررسی و مستند می‌کند.

---

## ۱. یافته‌ها و اصلاحات انجام‌شده

### ۱.۱ یکسان‌سازی نسخهٔ Node.js روی `22` LTS
- **مشکل قبلی:** گردش‌کارهای `build-release.yml`، `build-linux.yml`، `deploy-staging.yml` و `deploy-vps.yml` از Node.js نسخهٔ `24` استفاده می‌کردند، در حالی که `e2e.yml`، `DEPLOYMENT.md` و محیط اجرای سرور محلی از نسخهٔ `22` LTS (`v22.23.5`) استفاده می‌کردند. این ناهماهنگی می‌توانست خطای باینری‌های بومی (`sharp` / موتور Prisma) یا تفاوت رفتار ران‌تایم بسازد.
- **اصلاح:** تمامی ۵ گردش‌کار روی `node-version: "22"` یکسان‌سازی شدند.

### ۱.۲ افزودن بررسی واقعی ESLint به خط لولهٔ CI
- **مشکل قبلی:** پیش از این اسکریپت `lint` فقط `tsc --noEmit` بود و هیچ‌یک از گردش‌کارهای `build-release.yml`، `build-linux.yml` و `e2e.yml` مرحلهٔ ESLint اجرا نمی‌کردند.
- **اصلاح:** پس از راه‌اندازی ESLint 9 (`eslint.config.mjs` + `eslint-config-next`)، مرحلهٔ `npm run lint` به هر سه گردش‌کار `build-release.yml`، `build-linux.yml` و `e2e.yml` اضافه شد تا خطاهای لینت پیش از ساخت بستهٔ استقرار مسدود شوند.

### ۱.۳ سخت‌سازی مدیریت `package-lock.json`
- **مشکل قبلی:** در مخزن ایمپورت‌شده فایل `package-lock.json` وجود نداشت؛ `e2e.yml` دستور `npm ci` بدون بررسی وجود lockfile داشت که باعث شکست گردش‌کار PR می‌شد و `build-release.yml` خطای ناهماهنگی `npm ci` را با fallback به `npm install` پنهان می‌کرد.
- **اصلاح:**
  - در `build-release.yml`: اگر `package-lock.json` موجود باشد، `npm ci` به‌صورت سخت‌گیرانه اجرا می‌شود (عدم پنهان‌سازی ناسازگاری lockfile).
  - در `e2e.yml`: بررسی وجود `package-lock.json` اضافه شد تا تا پیش از تولید `package-lock.json` در مخزن گیت توسط مالک، CI متوقف نشود.
  - **توصیهٔ عملیاتی:** پس از تأیید تغییرات و در شاخهٔ نگهداری، مالک `package-lock.json` را تولید و commit کند تا نصب وابستگی‌ها کاملاً تکرارپذیر (`npm ci`) شود.

### ۱.۴ غیرفعال‌سازی پوش مستقیم محلی به Production (`scripts/push-to-vps.sh`)
- **مشکل قبلی:** اسکریپت `scripts/push-to-vps.sh` اجازه می‌داد مستقیماً از ماشین محلی یا ابزار هوش مصنوعی فایل‌ها را به سرور Production (`ahanagrin.ir`) پوش کرد و گیت Staging دور زده شود.
- **اصلاح:** اجرای مستقیم غیر `--dry-run` به‌صورت پیش‌فرض مسدود شد و تنها در صورت تنظیم صریح `ENABLE_DIRECT_VPS_DEPLOY=1` فعال می‌شود. همچنین `npm run lint` به بررسی‌های پیش از پوش افزوده شد.

---

## ۲. بررسی اسکریپت‌های VPS، Nginx و Systemd (فقط ممیزی مخزن)

| فایل | وضعیت و نکات فنی |
|---|---|
| `deploy/deploy-vps.sh` | پشتیبانی از استقرار اتمیک با symlink (`releases/` -> `current`)، پشتیبان‌گیری خودکار `pg_dump -Fc` از دیتابیس و `tar.gz` از `uploads/` و `media/` پیش از migration، بررسی سلامت `/api/health` (کد ۲۰۰ با فیلد `"ok":true`) و **rollback خودکار** symlink در صورت شکست healthcheck. |
| `.github/workflows/e2e.yml` | راه‌اندازی PostgreSQL 16 روی GitHub، اجرای `migrate deploy`، `db:seed`، `typecheck`، `lint`، Vitest و تست‌های مرورگر Chromium با Playwright روی خروجی `standalone` (به‌عنوان گیت الزامی پیش از استقرار VPS و قابل فراخوانی روی PR و شاخه‌ها). |
| `.github/workflows/deploy-vps.yml` | گیت دوگانهٔ `build-release.yml` و `e2e.yml` روی GitHub Actions پیش از هرگونه اتصال یا انتشار به VPS زنده. |
| `.github/workflows/daily-price-bot.yml` | ارسال `POST` با هدر `x-price-bot-secret` (بدون توکن در URL)؛ هم‌خوان با سخت‌سازی `/api/cron/price-bot`. |
| `deploy/ahanagrin.service` | سخت‌سازی Systemd (`NoNewPrivileges=true`، `PrivateTmp=true`، `ProtectSystem=full`، `ProtectHome=true`، `ReadWritePaths=/var/lib/ahanagrin/uploads`). نکته: مسیر `WorkingDirectory` پیش‌فرض در فایل نمونه `/var/www/ahanagrin/app/.next/standalone` است که در سرورهای دارای symlink `current` نباید فایل unit فعلی را بازنویسی کند (اسکریپت `deploy-vps.sh` از همین اصل پیروی کرده و فقط هنگام نبود unit آن را کپی می‌کند). |
| `deploy/nginx-ahanagrin.conf` | ارسال `X-Real-IP $remote_addr` و `X-Forwarded-For $proxy_add_x_forwarded_for` هم‌خوان با `resolveClientIpFromHeaders()`؛ مسدودسازی مسیرهای نقطه-شروع (`location ~ /\.(?!well-known)`). |

---

## ۳. قانون مهاجرت پایگاه داده (Expand / Contract)

به‌دلیل این‌که rollback خودکار `deploy/deploy-vps.sh` کد را برمی‌گرداند ولی PostgreSQL migration را به‌صورت خودکار بازنمی‌گرداند، تمامی تغییرات آیندهٔ `prisma/schema.prisma` باید از الگوی **Expand / Contract** تبعیت کنند:
1. افزودن ستون یا جدول جدید با مقدار `NULL` یا `DEFAULT` (بدون حذف یا تغییر نوع ستون‌های در حال استفاده توسط نسخهٔ قبلی).
2. انتشار کد سازگار با هر دو حالت قدیم و جدید.
3. حذف ستون‌ها یا محدودیت‌های قدیمی در انتشار بعدی پس از تثبیت نسخه.

---

## ۴. محدودیت‌ها و Blockerهای محیطی

- دسترسی به فایل‌های واقعی `/etc/systemd/system/`، `/etc/nginx/` و `.env` روی VPS و وضعیت زنده‌بودن `ahanagrin.ir` در این محیط وجود ندارد؛ ممیزی بالا بر اساس فایل‌های مخزن انجام شده است.
