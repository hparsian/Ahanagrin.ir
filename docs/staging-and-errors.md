# محیط آزمایشی (staging) و مرکز خطاها

این سند دو چیز را پوشش می‌دهد:

1. محیط staging روی همان VPS با آدرس `staging.ahanagrin.ir` که **هر تغییر، قبل از سایت زنده، اول آنجا اجرا می‌شود**.
2. مرکز خطا در پنل (`/admin/logs`) که خطاهای سرور و مرورگر را ثبت می‌کند.

---

## ۱. جریان انتشار (برای همهٔ تغییرات، الان و بعد)

```text
[۱] feature branch
      │ PR
      ▼
[۲] staging  ──push──►  Deploy staging
      │                 (بیلد مشترک + استقرار + smoke روی staging.ahanagrin.ir)
      ├── قرمز یا خطای باز در /admin/logs ──► اصلاح روی feature ──► بازگشت به [۲]
      ▼ سبز
[۳] main از staging جلوتر است؟
      ├── بله ──► merge main ➜ staging ──► بازگشت به [۲]
      ▼ خیر
[۴] merge staging ➜ main  ──push──►  Deploy to VPS
      │                                (گیت: کامیت یا درخت گیت staging == main)
      ├── گیت قرمز ──► توقف؛ محتوای آزموده‌نشده منتشر نمی‌شود
      ▼ سبز
[۵] انتشار اتمیک + بررسی دودی سایت زنده
```

قاعده‌ها:

- **هیچ تغییری مستقیم روی `main` کامیت نمی‌شود.** کار روی شاخهٔ feature و merge به `staging` انجام می‌شود.
- استقرار staging خودکار است: هر push روی `staging` → بیلد مشترک، استقرار، سپس بررسی دودی. اگر بررسی شکست بخورد، همان اجرای Actions قرمز می‌شود.
- استقرار production فقط از `main` انجام می‌شود و **قبل از هر دست‌زدن به سرور زنده** یک گیت دارد: staging باید همان **محتوا** را سالم اجرا کند. مقایسه بر پایهٔ درخت گیت است، نه کامیت:
  - هر استقرار، `sourceTree` = `git rev-parse HEAD^{tree}` را در `release.json` می‌نویسد و `/api/version` آن را برمی‌گرداند.
  - گیت وقتی سبز می‌شود که کامیت در حال اجرای staging با کامیت `main` یکی باشد **یا** درخت محتوای آن‌ها یکی باشد.
  - پس merge commit، squash merge، rebase و حتی بخشی از تاریخ متفاوت مجازند، به شرط آنکه فایل‌های نهایی دقیقاً همان چیزی باشند که روی staging آزموده شد.
  - ترتیب توصیه‌شده همین است: اول `main` را در `staging` ادغام (یا rebase) کنید، بگذارید «Deploy staging» سبز شود، سپس `staging` را در `main` ادغام کنید. درخت دومی دقیقاً همان درخت آزموده‌شده است، پس گیت سبز می‌شود.
  - اگر `main` بعد از آزمودن staging کامیت تازه‌ای بگیرد، درخت عوض می‌شود و گیت قرمز می‌ماند؛ آن تغییر را دوباره به `staging` بفرستید و صبر کنید آزمون سبز شود.
  - محیط در حال اجرا هم بررسی می‌شود (`--expect-env staging`) تا نشان‌دادن اشتباه `STAGING_URL` به سایت زنده نتواند گیت را سبز کند.
- بستهٔ اجرایی production و staging از یک workflow مشترک (`.github/workflows/build-release.yml`) ساخته می‌شود؛ پس آنچه روی staging آزموده شد، همان چیزی است که منتشر می‌شود.
- برای رفع فوری خرابی سایت زنده، `workflow_dispatch` با `skip_staging_gate` وجود دارد؛ استفاده از آن باید استثنا باشد و در متن کامیت/PR ذکر شود.

قبل از merge به `main`:

1. Actions → **Deploy staging** سبز باشد.
2. در `staging.ahanagrin.ir/admin/logs` خطای تازه‌ای («باز») ثبت نشده باشد.
3. سناریوی مربوط به تغییر روی staging امتحان شده باشد.

---

## ۲. راه‌اندازی یک‌بارهٔ staging روی سرور

### ۲-۰. روش سریع (توصیه‌شده)

اگر استقرار با پیامی مثل «فایل .env ... یافت نشد» متوقف شد، یعنی پیش‌نیازهای سرور هنوز ساخته نشده‌اند. روی خود VPS (با دسترسی root):

```bash
cd /var/www/ahanagrin/app        # نسخهٔ مخزن روی سرور (یا هر کلون تازه)
git pull --ff-only
sudo bash deploy/bootstrap-staging.sh --domain staging.ahanagrin.ir
# با HTTPS:
sudo bash deploy/bootstrap-staging.sh --domain staging.ahanagrin.ir --with-certbot
```

این اسکریپت ایدمپوتنت است و کاربر سیستمی، دایرکتوری‌ها، پایگاه دادهٔ جدا، `shared/.env` (با رمزهای تصادفی)، unit سرویس و کانفیگ Nginx را درست می‌کند؛ اجرای دوباره چیزی را بازنویسی نمی‌کند و به دیتابیس/مسیرهای سایت زنده دست نمی‌زند. سپس از Actions دکمهٔ «Deploy staging» را اجرا کنید.

اختیاری: `--db-name`، `--db-user`، `--admin-email`، `--admin-name`، `--skip-nginx`.

بخش‌های زیر همان کارها را دستی توضیح می‌دهند (برای وقتی که اسکریپت را نمی‌خواهید).

### ۲-۱. شاخهٔ گیت

```bash
git checkout -b staging
git push -u origin staging
```

در GitHub → Settings → Branches، برای `main` قاعدهٔ محافظت فعال کنید (نیاز به PR و سبز بودن checks). این کار مانع پوش مستقیم به سایت زنده می‌شود.

### ۲-۲. پایگاه دادهٔ جدا

staging هرگز نباید به دیتابیس سایت زنده وصل شود:

```bash
sudo -u postgres psql -c "CREATE USER ahanagrin_staging WITH PASSWORD 'رمز-تصادفی-قوی';"
sudo -u postgres createdb -O ahanagrin_staging ahanagrin_staging
```

### ۲-۳. دایرکتوری‌ها و فایل محیطی

```bash
sudo mkdir -p /var/www/ahanagrin-staging/shared /var/lib/ahanagrin-staging/uploads /var/lib/ahanagrin-staging/media /var/backups/ahanagrin-staging
sudo chown -R ahanagrin:ahanagrin /var/www/ahanagrin-staging /var/lib/ahanagrin-staging /var/backups/ahanagrin-staging

sudo tee /var/www/ahanagrin-staging/shared/.env >/dev/null <<'EOF'
APP_ENV=staging
DATABASE_URL=postgresql://ahanagrin_staging:رمز-تصادفی-قوی@127.0.0.1:5432/ahanagrin_staging
NEXT_PUBLIC_SITE_URL=https://staging.ahanagrin.ir
IP_HASH_SALT=یک-نمک-تصادفی-جدا
UPLOAD_DIR=/var/lib/ahanagrin-staging/uploads
ADMIN_EMAIL=admin@ahanagrin.ir
ADMIN_NAME=مدیر
ADMIN_PASSWORD=یک-رمز-جدا-برای-محیط-آزمایشی
EOF
sudo chown ahanagrin:ahanagrin /var/www/ahanagrin-staging/shared/.env
sudo chmod 600 /var/www/ahanagrin-staging/shared/.env
```

> `ADMIN_PASSWORD` فقط در اولین seed استفاده می‌شود. برای ساختن دادهٔ نمونه یک‌بار
> `RUN_SEED=1` را به استقرار staging بدهید یا `npm run db:seed` را روی سرور اجرا کنید.

### ۲-۴. سرویس systemd و Nginx

```bash
sudo cp deploy/ahanagrin-staging.service /etc/systemd/system/ahanagrin-staging.service
sudo systemctl daemon-reload
sudo systemctl enable ahanagrin-staging

sudo cp deploy/nginx-ahanagrin-staging.conf /etc/nginx/sites-available/ahanagrin-staging
sudo ln -sf /etc/nginx/sites-available/ahanagrin-staging /etc/nginx/sites-enabled/ahanagrin-staging
sudo nginx -t && sudo systemctl reload nginx
```

DNS: یک رکورد `A` برای `staging.ahanagrin.ir` به IP سرور. برای HTTPS:

```bash
sudo certbot --nginx -d staging.ahanagrin.ir
```

این محیط با هدر `X-Robots-Tag: noindex` و `robots.txt` مسدود سرو می‌شود.

### ۲-۵. تنظیمات GitHub

Secrets (همان‌های production): `VPS_HOST`، `VPS_USER`، `VPS_SSH_KEY`، `VPS_PORT` (اختیاری).

Variables:

| نام | مقدار |
| --- | --- |
| `STAGING_URL` | `https://staging.ahanagrin.ir` |
| `SITE_URL` | `https://ahanagrin.ir` |
| `VPS_DEPLOY_ENABLED` | `true` (برای اجرای خودکار production) |

---

## ۳. بررسی دودی (smoke)

```bash
npm run smoke -- --url https://staging.ahanagrin.ir
npm run smoke -- --url https://staging.ahanagrin.ir \
  --expect-commit "$(git rev-parse HEAD)" \
  --expect-tree "$(git rev-parse 'HEAD^{tree}')" \
  --expect-env staging --require-commit
```

چه چیزی بررسی می‌شود:

- `/api/health` → `200` و `ok: true` (یعنی اتصال پایگاه داده هم سالم است)
- `/api/version` → کامیت، درخت محتوا (`sourceTree`) و محیط در حال اجرا؛ در گیت production باید کامیت یا درخت با نسخهٔ `main` یکی باشد
- `/`، `/prices`، `/products`، `/sitemap.xml`، `/robots.txt`، `/admin/login` → `200` و نبود متن خطای Next
- هدر `x-content-type-options: nosniff` و در staging هدر `noindex`

خروجی غیرصفر یعنی شکست؛ همین اسکریپت در هر دو workflow استفاده می‌شود.

---

## ۴. مرکز خطاها در پنل

مسیر: **پنل مدیریت → سیستم → خطاها و لاگ‌ها** (`/admin/logs`)، دسترسی: `system.view`.

- **خطای سرور** با `instrumentation.onRequestError` ثبت می‌شود: خطای route handler، server action و رندر صفحه.
- **خطای مرورگر** از `app/error.tsx` و `app/global-error.tsx` به `POST /api/errors` فرستاده می‌شود (فقط هم‌مبدأ، با محدودیت نرخ ۲۰ درخواست در دقیقه).
- خطای تکراری ردیف تازه نمی‌سازد؛ `count` و «آخرین بار» به‌روز می‌شود.
- خطای «حل‌شده» اگر دوباره رخ دهد خودکار به «باز» برمی‌گردد.
- هر خطا: پیام، استک (قابل بازکردن)، مسیر، متد، محیط، مرورگر و متادیتای کوتاه. **هیچ توکن، کوکی یا بدنهٔ فرم ذخیره نمی‌شود.**
- اقدام‌ها: «حل شد»، «بازگشایی»، و پاک‌سازی خطاهای حل‌شدهٔ قدیمی‌تر از ۳۰ روز (ثبت آن در گزارش رویدادها).

محیط (staging یا production) از `APP_ENV` خوانده می‌شود و در ستون «محیط» و فیلتر بالای صفحه دیده می‌شود؛ بنابراین خطاهای هر محیط جدا بررسی می‌شوند.

---

## ۵. عیب‌یابی

| نشانه | بررسی |
| --- | --- |
| Deploy staging قرمز با «فایل .env ... یافت نشد» | پیش‌نیازهای سرور ساخته نشده؛ `sudo bash deploy/bootstrap-staging.sh --domain staging.ahanagrin.ir` را روی VPS اجرا کنید |
| Deploy staging قرمز با «محیط staging سالم نیست» | `sudo journalctl -u ahanagrin-staging -n 80` و `/var/www/ahanagrin-staging/shared/.env` |
| production با پیام «این محتوا روی staging آزموده نشده» متوقف شد | ابتدا همان تغییر را به `staging` بفرستید و صبر کنید «Deploy staging» سبز شود؛ سپس در `main` ادغام کنید. اگر `main` کامیت دیگری هم دارد، آن را هم به `staging` بفرستید |
| `/api/version` مقدار `sourceTree` خالی می‌دهد | استقرار با اسکریپت قدیمی انجام شده؛ یک‌بار از مسیر Actions دوباره deploy کنید |
| `/api/version` کامیت `unknown` می‌دهد | استقرار بدون `DEPLOY_COMMIT` اجرا شده؛ از مسیر Actions دوباره deploy کنید |
| خطاها در پنل ثبت نمی‌شوند | `APP_ENV` و اتصال دیتابیس را بررسی کنید؛ `journalctl` پیام `[error-log]` می‌دهد |
| staging در گوگل ایندکس شده | هدر `noindex` و `robots.txt` را در Nginx بررسی کنید |
