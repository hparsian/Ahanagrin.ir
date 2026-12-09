# AGENTS.md — راهنمای استقرار خودکار و عملیات برای هوش مصنوعی (ahanagrin.ir)

این فایل ساختار مخزن، قراردادهای VPS و مسیرهای آماده برای **پوش کامل مخزن به VPS و سایت زنده** توسط عامل‌های هوش مصنوعی یا CI/CD را مشخص می‌کند.

---

## ۱. مشخصات معماری و سرور زنده

- **پشته:** Next.js 15 (`output: "standalone"`), React 19, TypeScript, Prisma 6 + PostgreSQL
- **دامنهٔ زنده:** `https://ahanagrin.ir`
- **سرویس سیستم:** `ahanagrin.service` (فایل: `deploy/ahanagrin.service`، پورت داخلی `127.0.0.1:3000`)
- **ریورس‌پروکسی:** Nginx (`deploy/nginx-ahanagrin.conf`) روی پورت‌های `80` / `443`
- **مسیر روی VPS:**
  - برنامهٔ فعال: `/var/www/ahanagrin/app` (فولدر یا symlink به نسخهٔ فعال)
  - نسخه‌های اتمیک CI: `/var/www/ahanagrin/releases/<timestamp>`
  - فایل محیطی مشترک: `/var/www/ahanagrin/shared/.env` (یا `/var/www/ahanagrin/app/.env`)
  - آپلودهای دائمی: `/var/lib/ahanagrin/uploads`
  - پشتیبان‌ها: `/var/backups/ahanagrin`
- **اندپوینت سلامت (Healthcheck):** `GET /api/health` → خروجی JSON با `"ok": true` و کد `200`

---

## ۲. چک‌لیست اجباری پیش از هر استقرار

پیش از پوش به سرور زنده، هوش مصنوعی باید این دستورات را بدون خطا اجرا کند:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

---

## ۳. سه مسیر استقرار آماده به سرور VPS

### مسیر A: پوش خودکار از طریق GitHub Actions (توصیه‌شده برای استقرار مداوم)
فایل گردش‌کار: `.github/workflows/deploy-vps.yml`

1. در تنظیمات مخزن GitHub بخش **Secrets** این مقادیر را ثبت کنید:
   - `VPS_HOST` (آی‌پی یا هاست سرور)
   - `VPS_USER` (مثلاً `root` یا کاربر دارای دسترسی `sudo` برای `systemctl` و `pg_dump`)
   - `VPS_SSH_KEY` (کلید خصوصی SSH)
   - `VPS_PORT` (اختیاری، پیش‌فرض `22`)
2. در بخش **Variables** مقدار `VPS_DEPLOY_ENABLED=true` را بگذارید تا با هر `git push` روی شاخهٔ `main` به‌صورت خودکار تست، بیلد آفلاین لینوکس و استقرار اتمیک روی VPS انجام شود (یا دستی از Actions → **Deploy Ahan Agrin to VPS** اجرا کنید).
3. این گردش‌کار به‌صورت خودکار پشتیبان دیتابیس می‌گیرد، `migrate deploy` اجرا می‌کند، symlink را اتمیک عوض می‌کند و اگر `/api/health` پاسخ ندهد به نسخهٔ قبلی rollback می‌کند.

### مسیر B: پوش مستقیم از ترمینال هوش مصنوعی یا سیستم محلی (`npm run deploy:vps`)
اسکریپت: `scripts/push-to-vps.sh` (الگوی متغیرها: `deploy/vps.env.example`)

> **هشدار ایمنی:** پوش مستقیم از سیستم محلی به تولید به‌صورت پیش‌فرض **غیرفعال** است و تنها با
> تنظیم صریح `ENABLE_DIRECT_VPS_DEPLOY=1` (یا `--dry-run`) اجرا می‌شود. مسیر رسمی و ایمن، استقرار از طریق شاخهٔ `staging` و CI است.

```bash
# پیش‌نمایش بدون تغییر سرور:
VPS_HOST="SERVER_IP" VPS_USER="root" bash scripts/push-to-vps.sh --dry-run

# همگام‌سازی کامل با تأیید صریح استقرار مستقیم:
ENABLE_DIRECT_VPS_DEPLOY=1 VPS_HOST="SERVER_IP" VPS_USER="root" VPS_SSH_KEY="~/.ssh/id_ed25519" npm run deploy:vps

# یا در حالت گیت (push به origin + pull و deploy روی VPS):
ENABLE_DIRECT_VPS_DEPLOY=1 VPS_HOST="SERVER_IP" DEPLOY_MODE="git" npm run deploy:vps
```

### مسیر C: اجرا مستقیماً روی خود VPS
اسکریپت: `deploy/deploy-vps.sh`

```bash
# به‌روزرسانی از گیت + پشتیبان‌گیری + migration + build + restart + healthcheck:
cd /var/www/ahanagrin/app
sudo bash deploy/deploy-vps.sh

# اگر فایل‌ها قبلاً با rsync کپی شده‌اند:
sudo bash deploy/deploy-vps.sh --skip-git

# استقرار بستهٔ آفلاین ساخته‌شده توسط CI:
sudo bash deploy/deploy-vps.sh --archive /tmp/ahanagrin-release-<sha>.tar.gz
```

---

## ۴. قوانین ایمنی برای هوش مصنوعی

1. **هرگز** فایل `.env` واقعی سرور، کلید SSH یا گذرواژه‌ها را وارد Git نکنید.
2. **هرگز** در استقرار عادی `npm run db:seed` را خودکار اجرا نکنید؛ فقط در نصب اولیه یا در صورت درخواست صریح با `--seed` / `RUN_SEED=1`.
3. همیشه پیش از migration پشتیبان `pg_dump` گرفته می‌شود (در `deploy/deploy-vps.sh` به‌صورت خودکار فعال است).
4. تغییرات اسکیمای Prisma باید با الگوی **افزایشی (Expand/Contract)** طراحی شوند تا حذف یا تغییر مخرب ستون‌ها بدون قطعی و بازگشت‌پذیر انجام شود.
5. پس از هر استقرار، صحت پاسخ `GET /api/health` (کد `200` بدون خطای دیتابیس، کد `503` در اختلال دیتابیس) و صفحات `/`, `/prices`, `/products`, `/sitemap.xml` را تأیید کنید.
6. اندپوینت زمان‌بندی ربات قیمت (`POST /api/cron/price-bot`) فقط متد `POST` و کلید هدر (`x-price-bot-secret` یا `Authorization: Bearer`) را می‌پذیرد و هیچ‌گاه نباید `SiteSetting.pricesEnabled` را خودکار تغییر دهد.

---

## ۵. محیط آزمایشی staging — الزامی برای هر تغییر

هیچ تغییری نباید مستقیم روی سایت زنده برود. ترتیب اجباری:

1. کار روی شاخهٔ feature و merge به شاخهٔ **`staging`** (نه `main`).
2. گردش‌کار `.github/workflows/deploy-staging.yml` بسته را می‌سازد، روی `staging.ahanagrin.ir` مستقر می‌کند و با `scripts/smoke.mjs` بررسی می‌کند.
3. اگر بررسی سبز بود و در `/admin/logs` خطای تازه‌ای نبود، merge به `main` انجام می‌شود.
4. گردش‌کار `.github/workflows/deploy-vps.yml` پیش از هر استقرار، گیت staging دارد: staging باید همان **محتوا** را سالم اجرا کند. هر استقرار `sourceTree` (درخت گیت، `git rev-parse HEAD^{tree}`) را در `release.json` می‌نویسد و `/api/version` آن را برمی‌گرداند؛ گیت با تطابق کامیت **یا** درخت سبز می‌شود. بنابراین merge commit، squash و rebase هم درست کار می‌کنند و فقط محتوای آزموده‌نشده متوقف می‌شود.

- بستهٔ هر دو محیط از `.github/workflows/build-release.yml` می‌آید؛ آن را دو نسخه نکنید.
- محیط staging: مسیر `/var/www/ahanagrin-staging`، سرویس `ahanagrin-staging.service`، پورت `3001`، دیتابیس جدا، هدر `noindex`.
- برای رفع فوری خرابی، فقط با `workflow_dispatch` و `skip_staging_gate` می‌توان گیت را رد کرد و دلیل آن باید ثبت شود.
- راه‌اندازی یک‌بارهٔ سرور staging: `sudo bash deploy/bootstrap-staging.sh --domain staging.ahanagrin.ir` (ایدمپوتنت؛ `.env` موجود را بازنویسی نمی‌کند).
- راهنمای راه‌اندازی کامل: `docs/staging-and-errors.md`.

---

## ۶. مرکز خطاها

- خطاهای سرور با `src/instrumentation.ts` (`onRequestError`) و خطاهای مرورگر با مرزهای خطا به `POST /api/errors` در جدول `ErrorLog` ثبت می‌شوند.
- پنل: **سیستم → خطاها و لاگ‌ها** (`/admin/logs`، دسترسی `system.view`). خطاهای باز باید پیش از merge به `main` بررسی شوند.
- در هیچ لاگی توکن، کوکی، گذرواژه یا بدنهٔ فرم ذخیره نمی‌شود؛ فقط پیام، استک، مسیر و متادیتای کوتاه.
