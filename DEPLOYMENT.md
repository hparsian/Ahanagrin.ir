# راهنمای استقرار روی VPS

این سند فرض می‌کند یک سرور Ubuntu 22.04/24.04 با دسترسی root یا sudo در اختیار دارید و دامنهٔ
`ahanagrin.ir` (و در صورت نیاز `www.ahanagrin.ir`) به IP سرور اشاره می‌کند.

معماری پیشنهادی تک‌سروری و بدون وابستگی به سرویس ابری است:

```
اینترنت ──► Nginx (443/80) ──► Next.js standalone (127.0.0.1:3000) ──► PostgreSQL (127.0.0.1:5432)
```

---

## ۱. پیش‌نیازهای سیستم

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx postgresql postgresql-contrib ufw

# Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v
```

فایروال:

```bash
sudo ufw allow OpenSSH
sudo ufw allow "Nginx Full"
sudo ufw enable
```

> پورت‌های ۳۰۰۰ و ۵۴۳۲ نباید از بیرون قابل دسترسی باشند؛ فقط Nginx باید به برنامه دسترسی داشته باشد.

---

## ۲. کاربر اجرای برنامه

```bash
sudo adduser --system --group --home /var/www/ahanagrin ahanagrin
sudo mkdir -p /var/www/ahanagrin /var/lib/ahanagrin/uploads
sudo chown -R ahanagrin:ahanagrin /var/www/ahanagrin /var/lib/ahanagrin
```

---

## ۳. پایگاه داده

```bash
sudo -u postgres psql <<'SQL'
CREATE USER ahanagrin WITH PASSWORD 'A-STRONG-DB-PASSWORD';
CREATE DATABASE ahanagrin OWNER ahanagrin ENCODING 'UTF8' LC_COLLATE 'C' LC_CTYPE 'C' TEMPLATE template0;
SQL
```

سپس:

```bash
sudo -u postgres psql -d ahanagrin -c "GRANT ALL ON SCHEMA public TO ahanagrin;"
```

رشتهٔ اتصال در `.env`:

```env
DATABASE_URL="postgresql://ahanagrin:A-STRONG-DB-PASSWORD@127.0.0.1:5432/ahanagrin?schema=public"
```

---

## ۴. دریافت کد و تنظیم متغیرها

```bash
sudo -u ahanagrin -H git clone <REPOSITORY_URL> /var/www/ahanagrin/app
cd /var/www/ahanagrin/app
sudo -u ahanagrin -H cp .env.example .env
sudo -u ahanagrin -H nano .env
```

حداقل مقادیر لازم برای تولید:

```env
DATABASE_URL="postgresql://ahanagrin:...@127.0.0.1:5432/ahanagrin?schema=public"
NEXT_PUBLIC_SITE_URL="https://ahanagrin.ir"
NODE_ENV="production"
IP_HASH_SALT="<openssl rand -hex 32>"
UPLOAD_DIR="/var/lib/ahanagrin/uploads"
ADMIN_EMAIL="admin@ahanagrin.ir"
ADMIN_PASSWORD="<گذرواژهٔ قوی؛ پس از seed حذف شود>"
ADMIN_NAME="مدیر ارشد"
```

اختیاری (اطلاع‌رسانی): `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`,
`SMTP_FROM`, `SMS_API_URL`, `SMS_API_KEY`, `SMS_ADMIN_NUMBER`.

> `NEXT_PUBLIC_SITE_URL` در زمان build در خروجی‌های سئو (canonical/OG) استفاده می‌شود؛ پیش از
> `npm run build` مقدار نهایی را تنظیم کنید.

---

## ۵. نصب، migration و ساخت

```bash
cd /var/www/ahanagrin/app
sudo -u ahanagrin -H npm ci
sudo -u ahanagrin -H npx prisma migrate deploy
sudo -u ahanagrin -H npm run build
```

پس از seed اولیه، گذرواژهٔ مدیر را از `.env` حذف کنید (seed ایدمپوتنت است و کاربر موجود را
بازنویسی نمی‌کند، اما نگه‌داشتن گذرواژه در فایل امن نیست):

```bash
sudo -u ahanagrin -H npm run db:seed
sudo -u ahanagrin -H sed -i '/^ADMIN_PASSWORD=/d' .env
```

### آماده‌سازی خروجی standalone

Next.js فایل‌های استاتیک را در بستهٔ standalone کپی نمی‌کند:

```bash
cd /var/www/ahanagrin/app
sudo -u ahanagrin -H cp -r .next/static .next/standalone/.next/static
sudo -u ahanagrin -H cp -r public .next/standalone/public
```

---

## ۶. سرویس systemd

فایل `deploy/ahanagrin.service` را کپی و فعال کنید:

```bash
sudo cp deploy/ahanagrin.service /etc/systemd/system/ahanagrin.service
sudo systemctl daemon-reload
sudo systemctl enable --now ahanagrin
sudo systemctl status ahanagrin
```

بررسی سلامت داخلی:

```bash
curl -I http://127.0.0.1:3000/
```

---

## ۷. Nginx و HTTPS

```bash
sudo cp deploy/nginx-ahanagrin.conf /etc/nginx/sites-available/ahanagrin
sudo ln -s /etc/nginx/sites-available/ahanagrin /etc/nginx/sites-enabled/ahanagrin
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

گواهی SSL:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ahanagrin.ir -d www.ahanagrin.ir --redirect
sudo systemctl status certbot.timer   # تمدید خودکار
```

پس از فعال شدن HTTPS، در `.env` مقدار `NEXT_PUBLIC_SITE_URL` را `https://ahanagrin.ir` بگذارید و
دوباره `npm run build` و `systemctl restart ahanagrin` را اجرا کنید.

---

## ۸. پشتیبان‌گیری

### پایگاه داده (روزانه با cron)

```bash
sudo mkdir -p /var/backups/ahanagrin
sudo tee /usr/local/bin/ahanagrin-backup.sh >/dev/null <<'SH'
#!/usr/bin/env bash
set -euo pipefail
STAMP=$(date +%F-%H%M)
DEST=/var/backups/ahanagrin
sudo -u postgres pg_dump -Fc ahanagrin > "$DEST/db-$STAMP.dump"
tar -czf "$DEST/uploads-$STAMP.tar.gz" -C /var/lib/ahanagrin uploads
# نگه‌داشتن ۱۴ نسخهٔ آخر
ls -1t "$DEST"/db-*.dump | tail -n +15 | xargs -r rm -f
ls -1t "$DEST"/uploads-*.tar.gz | tail -n +15 | xargs -r rm -f
SH
sudo chmod +x /usr/local/bin/ahanagrin-backup.sh
echo "15 2 * * * root /usr/local/bin/ahanagrin-backup.sh >> /var/log/ahanagrin-backup.log 2>&1" | sudo tee /etc/cron.d/ahanagrin-backup
```

نسخه‌ها را روی یک مقصد بیرونی (S3 یا سرور دیگر) هم کپی کنید؛ پشتیبان روی همان سرور در برابر
خرابی دیسک محافظت نمی‌کند.

### بازیابی

```bash
sudo systemctl stop ahanagrin
sudo -u postgres dropdb --if-exists ahanagrin
sudo -u postgres createdb -O ahanagrin ahanagrin
sudo -u postgres pg_restore -d ahanagrin /var/backups/ahanagrin/db-YYYY-MM-DD-HHMM.dump
sudo rm -rf /var/lib/ahanagrin/uploads && sudo mkdir -p /var/lib/ahanagrin/uploads
sudo tar -xzf /var/backups/ahanagrin/uploads-YYYY-MM-DD-HHMM.tar.gz -C /var/lib/ahanagrin
sudo chown -R ahanagrin:ahanagrin /var/lib/ahanagrin/uploads
sudo systemctl start ahanagrin
```

---

## ۹. به‌روزرسانی و rollback

### انتشار نسخهٔ جدید

```bash
cd /var/www/ahanagrin/app
sudo -u ahanagrin -H git fetch --all && sudo -u ahanagrin -H git checkout <TAG_OR_COMMIT>
sudo -u ahanagrin -H npm ci
sudo -u ahanagrin -H npx prisma migrate deploy
sudo -u ahanagrin -H npm run build
sudo -u ahanagrin -H cp -r .next/static .next/standalone/.next/static
sudo -u ahanagrin -H cp -r public .next/standalone/public
sudo systemctl restart ahanagrin
```

قبل از هر انتشار، یک پشتیبان دستی بگیرید:

```bash
sudo /usr/local/bin/ahanagrin-backup.sh
```

### rollback

```bash
cd /var/www/ahanagrin/app
sudo -u ahanagrin -H git checkout <PREVIOUS_TAG>
sudo -u ahanagrin -H npm ci && sudo -u ahanagrin -H npm run build
sudo -u ahanagrin -H cp -r .next/static .next/standalone/.next/static
sudo -u ahanagrin -H cp -r public .next/standalone/public
sudo systemctl restart ahanagrin
```

اگر نسخهٔ جدید migration ناسازگار داشته باشد، پایگاه داده را از پشتیبان قبل از انتشار بازیابی
کنید. **migrationهای این پروژه فقط افزایشی طراحی شده‌اند؛ برای تغییرات مخرب ابتدا پشتیبان بگیرید.**

---

## ۱۰. پس از استقرار (چک‌لیست کوتاه)

- [ ] `https://ahanagrin.ir` با گواهی معتبر باز می‌شود و `http` به `https` ریدایرکت می‌شود
- [ ] `/admin` به `/admin/login` هدایت می‌شود و ورود با گذرواژهٔ جدید کار می‌کند
- [ ] گذرواژهٔ پیش‌فرض توسعه تغییر کرده و `ADMIN_PASSWORD` از `.env` حذف شده است
- [ ] `IP_HASH_SALT` تصادفی و یکتا است
- [ ] `UPLOAD_DIR` خارج از `public` است و مجوز نوشتن برای کاربر سرویس دارد
- [ ] `/sitemap.xml` و `/robots.txt` با دامنهٔ نهایی پاسخ می‌دهند
- [ ] یک استعلام آزمایشی ثبت و در پنل دیده می‌شود؛ سپس حذف/بسته می‌شود
- [ ] cron پشتیبان‌گیری اجرا شده و فایل dump ساخته است
- [ ] در پنل → تنظیمات کسب‌وکار، تلفن/واتس‌اپ/ایمیل واقعی وارد شده است
- [ ] دادهٔ DEMO بازبینی یا حذف شده است

---

## ۱۱. استقرار خودکار توسط هوش مصنوعی و CI/CD

برای اینکه هوش مصنوعی یا خط لولهٔ CI/CD بتواند کل مخزن را با یک دستور یا هر `git push` به VPS و سایت زنده (`https://ahanagrin.ir`) منتقل کند، مسیرهای آماده و محافظت‌شده در مخزن تعبیه شده است (جزئیات کامل در `AGENTS.md`):

1. **اندپوینت سلامت Fail-Closed:** `GET /api/health` وضعیت اجرای برنامه و اتصال واقعی PostgreSQL را می‌سنجد (`200` در سلامت، `503` در خطای دیتابیس، بدون افشای `dbMode`).
2. **استقرار خودکار روی سرور (`deploy/deploy-vps.sh`):**
   - به‌روزرسانی کد (از Git یا `rsync` یا بستهٔ آفلاین `.tar.gz`)
   - پشتیبان‌گیری خودکار `pg_dump` از پایگاه داده و فایل‌های آپلودشده
   - اجرای `npx prisma migrate deploy` (با الگوی افزایشی Expand/Contract)، `npm run build` و همگام‌سازی `.next/static` و `public`
   - ری‌استارت `systemd`، بررسی `/api/health` و **بازگشت خودکار (rollback)** در صورت خطا
3. **پوش یک‌دستوری از محیط محلی یا هوش مصنوعی (`scripts/push-to-vps.sh`):**
   - به‌صورت پیش‌فرض برای جلوگیری از خطای انسانی روی تولید **قفل** است؛ تنها با `--dry-run` یا تنظیم صریح `ENABLE_DIRECT_VPS_DEPLOY=1` (پس از عبور از `lint`، `typecheck` و `test`) اجرا می‌شود:
   ```bash
   ENABLE_DIRECT_VPS_DEPLOY=1 VPS_HOST="SERVER_IP" VPS_USER="root" npm run deploy:vps
   ```
4. **استقرار خودکار با GitHub Actions (`.github/workflows/deploy-vps.yml`، Node 22 LTS):**
   - با تنظیم Secrets مخزن (`VPS_HOST`، `VPS_USER`، `VPS_SSH_KEY`) و Variable با نام `VPS_DEPLOY_ENABLED=true`، با هر push روی شاخهٔ `main` نسخهٔ standalone ساخته شده و به‌صورت اتمیک روی VPS فعال می‌شود.

5. **محیط آزمایشی staging (اجباری پیش از سایت زنده):** `.github/workflows/deploy-staging.yml` با هر push روی شاخهٔ `staging` همان بستهٔ production را روی `staging.ahanagrin.ir` (سرویس `ahanagrin-staging`، پورت ۳۰۰۱، دیتابیس جدا) مستقر می‌کند و با `scripts/smoke.mjs` بررسی می‌کند. استقرار `main` تا زمانی که همان **محتوا** روی staging سبز نباشد انجام نمی‌شود: هر استقرار درخت گیت (`sourceTree`) را در `release.json` می‌نویسد و `/api/version` آن را برمی‌گرداند؛ گیت در `.github/workflows/deploy-vps.yml` با تطابق کامیت **یا** درخت سبز می‌شود، پس merge commit، squash و rebase هم کار می‌کنند. راه‌اندازی یک‌باره و عیب‌یابی: `docs/staging-and-errors.md`.
6. **مرکز خطاها و لاگ‌ها در پنل:** `/admin/logs` خطاهای سرور (`instrumentation`) و مرورگر (`app/error.tsx`، `app/global-error.tsx` → `POST /api/errors` با محافظت Fail-Closed محدودیت نرخ) را با شمارندهٔ تکرار، محیط (`APP_ENV`)، استک و وضعیت «باز/حل‌شده» نشان می‌دهد؛ همان‌جا می‌توان حل/بازگشایی کرد و خطاهای حل‌شدهٔ قدیمی را پاک کرد.


