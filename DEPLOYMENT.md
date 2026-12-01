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
sudo -u ahanagrin -H cp .env.example /var/www/ahanagrin/.env
sudo -u ahanagrin -H nano /var/www/ahanagrin/.env
sudo chown ahanagrin:ahanagrin /var/www/ahanagrin/.env
sudo chmod 0600 /var/www/ahanagrin/.env
sudo -u ahanagrin -H ln -s /var/www/ahanagrin/.env /var/www/ahanagrin/app/.env
```

`app/.env` فقط symlink به فایل اصلی است تا Prisma/Next CLI هنگام build متغیرها را از پوشهٔ پروژه بخوانند؛ secret دوم ساخته نمی‌شود. در مهاجرت VPS موجود که `app/.env` غایب است، بعد از backup و پیش از build می‌توان همین symlink را ساخت. Unit سرویس همچنان فایل اصلی `/var/www/ahanagrin/.env` را می‌خواند.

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
sudo -u ahanagrin -H sed -i '/^ADMIN_PASSWORD=/d' /var/www/ahanagrin/.env
```

### آماده‌سازی خروجی standalone

Next.js فایل‌های استاتیک را در بستهٔ standalone کپی نمی‌کند:

```bash
cd /var/www/ahanagrin/app
sudo -u ahanagrin -H cp -r .next/static .next/standalone/.next/static
sudo -u ahanagrin -H cp -r public .next/standalone/public
```

---

## ۶. سرویس systemd و مهاجرت یک‌باره

VPS آهن‌آگرین از این مسیرهای واقعی استفاده می‌کند:

- Standalone فعلی: `/var/www/ahanagrin/app/.next/standalone`
- فایل EnvironmentFile: `/var/www/ahanagrin/.env` (مالک `ahanagrin`، مجوز `600`)
- Uploadها: `/var/lib/ahanagrin/uploads`
- دیتابیس PostgreSQL: `ahanagrin_db` (از `DATABASE_URL` فایل `.env` سرور تأیید شده است)
- سرویس: `ahanagrin.service`؛ کاربر اجرا: `ahanagrin`

`.env` و uploads از release خارج می‌مانند. Adapter آن‌ها را جابه‌جا یا خودکار restore نمی‌کند. برای مهاجرت از layout فعلی، این مراحل را یک بار و در نشست مدیر سرور اجرا کنید. هیچ مرحله‌ای را اگر `current` از قبل وجود دارد تکرار نکنید.

### نصب helper و مجوز محدود

از ریشهٔ مخزن:

روی workstation، کلید اختصاصی deploy بسازید و فقط فایل `.pub` را به مدیر VPS بدهید:

```powershell
ssh-keygen -t ed25519 -f "$env:USERPROFILE\.ssh\ahanagrin-deploy" -C "ahanagrin-deploy"
```

کلید خصوصی `ahanagrin-deploy` را در فرم انتشار انتخاب کنید؛ هرگز آن را به VPS یا فایل `authorized_keys` کپی نکنید.

```bash
set -euo pipefail
if id ahanagrin-deploy >/dev/null 2>&1; then
  echo "ahanagrin-deploy already exists; inspect it and stop before continuing." >&2
  exit 1
fi
if getent group ahanagrin-deploy >/dev/null; then
  echo "ahanagrin-deploy group already exists; inspect it and stop before continuing." >&2
  exit 1
fi
sudo test ! -e /usr/local/sbin/ahanagrin-deploy-ops
sudo test ! -e /etc/sudoers.d/ahanagrin-deploy
sudo test ! -e /var/www/ahanagrin/incoming
sudo test ! -e /var/www/ahanagrin/releases
sudo groupadd --system ahanagrin-deploy
sudo useradd --create-home --home-dir /var/lib/ahanagrin-deploy \
  --shell /bin/bash --gid ahanagrin-deploy ahanagrin-deploy
DEPLOY_ACCOUNT_PASSWORD=$(openssl rand -hex 32)
printf 'ahanagrin-deploy:%s\n' "$DEPLOY_ACCOUNT_PASSWORD" | sudo chpasswd
unset DEPLOY_ACCOUNT_PASSWORD
sudo install -d -o ahanagrin-deploy -g ahanagrin-deploy -m 0700 /var/lib/ahanagrin-deploy/.ssh
sudo test ! -e /var/lib/ahanagrin-deploy/.ssh/authorized_keys
DEPLOY_PUBLIC_KEY='ssh-ed25519 REPLACE_WITH_THE_APPROVED_DEPLOYMENT_PUBLIC_KEY'
printf 'restrict %s\n' "$DEPLOY_PUBLIC_KEY" | sudo tee /var/lib/ahanagrin-deploy/.ssh/authorized_keys >/dev/null
sudo chown ahanagrin-deploy:ahanagrin-deploy /var/lib/ahanagrin-deploy/.ssh/authorized_keys
sudo chmod 0600 /var/lib/ahanagrin-deploy/.ssh/authorized_keys
sudo install -o root -g root -m 0755 deploy/ahanagrin-deploy-ops.cjs /usr/local/sbin/ahanagrin-deploy-ops
sudo install -o root -g root -m 0440 deploy/ahanagrin-deploy.sudoers /etc/sudoers.d/ahanagrin-deploy
sudo visudo -cf /etc/sudoers.d/ahanagrin-deploy
sudo install -d -o root -g ahanagrin-deploy -m 2770 /var/www/ahanagrin/incoming
sudo install -d -o root -g root -m 0755 /var/www/ahanagrin/releases
if ! sudo test -e /var/backups/ahanagrin; then
  sudo install -d -o root -g root -m 0700 /var/backups/ahanagrin
fi
sudo test -d /var/backups/ahanagrin
sudo test ! -L /var/backups/ahanagrin
sudo chown root:root /var/backups/ahanagrin
sudo chmod 0700 /var/backups/ahanagrin
```

کلید را با کلید عمومیِ اختصاصی deployment جایگزین کنید؛ کلید خصوصی فقط روی workstation بماند. برای جلوگیری از account-locked و حفظ ورود کلید عمومی، یک گذرواژهٔ تصادفی 256-bit ایجاد، ثبت و بلافاصله از shell پاک می‌شود؛ آن را ذخیره یا ارسال نکنید. حساب جدید `ahanagrin-deploy` عضو گروه `sudo` نیست و مجوز SSH key آن با `restrict`، forwarding و PTY را می‌بندد. حساب فعلی `agrinadmin` را تغییر ندهید؛ این حساب مدیر VPS است و عضویت موجودش در گروه sudo با رمز عبور همچنان اختیار مدیریتی دارد. حساب deployment فقط می‌تواند در `incoming` فایل بگذارد و از طریق sudoers helper ثابت را اجرا کند؛ به `.env` و backup root-only دسترسی ندارد.

فایل sudoers حساب deployment را فقط به helper ثابت با عملیات `prepare`, `activate` و `rollback` محدود می‌کند. عملیات دستی `backup` و `verify` فقط مدیر سرور یا cron روت اجرا می‌کنند. Helper تعداد و قالب شناسهٔ release را اعتبارسنجی می‌کند و مسیر دیتابیس، uploads، سرویس و Health Check در کد ثابت است. هیچ مجوز مستقیمی برای `systemctl`, `pg_dump`, `tar`, shell روت یا فایل backup اعطا نمی‌شود.

برای مهاجرت یک‌باره می‌توان به‌جای اجرای دستی مراحل ساخت حساب، Backup، release اولیه و تعویض unit از اسکریپت repository استفاده کرد. اسکریپت و کلید عمومی را در home مدیر VPS قرار دهید؛ source build باید clone تمیز همان commit باشد:

```bash
sudo install -o root -g root -m 0750 \
  /home/agrinadmin/ahanagrin-vps-migrate-once.sh \
  /usr/local/sbin/ahanagrin-vps-migrate-once
sudo /usr/local/sbin/ahanagrin-vps-migrate-once \
  /home/agrinadmin/ahanagrin-build-<short-sha> \
  <full-40-character-commit-sha>
```

اسکریپت پیش از تغییر، active health check، مسیرهای واقعی و commit source را اعتبارسنجی می‌کند؛ در صورت قطع‌شدن پس از نصب حساب/مجوزها، فقط وضعیت جزئیِ مورد انتظار را می‌پذیرد و پیش از ادامه مالکیت، گروه‌ها، مجوزها و کلید محدود SSH را می‌سنجد. Backupهای موجود را نگه می‌دارد و جابه‌جا یا حذف نمی‌کند. فقط مجوز دایرکتوری Backup را به `root:root 0700` محدود می‌کند تا سرویس نتواند Backupها را تغییر دهد؛ وجود symlink در این مسیر باعث توقف می‌شود. سپس Backup جدید دیتابیس و uploads می‌گیرد و صحت آرشیو و checksumها را می‌سنجد. پس از restart، Health Check با حداکثر ۱۰ تلاش و فاصلهٔ ۲ ثانیه انجام می‌شود تا زمان آماده‌شدن برنامه در نظر گرفته شود. اگر راه‌اندازی یا Health Check نهایی شکست بخورد، unit قبلی بازگردانده، restart و مجدداً health-check می‌شود؛ شکست خود rollback نیز صریح گزارش می‌شود. مسیرهای `current` و release/backup برای بررسی باقی می‌مانند؛ پس از شکست، وضعیت را بررسی کنید و اسکریپت را کورکورانه دوباره اجرا نکنید. این مسیر migration دیتابیس یا restore داده اجرا نمی‌کند. اگر این اسکریپت را اجرا می‌کنید، مراحل دستی زیر را نیز اجرا نکنید.

پیش از تغییر unit، از DB و uploads backup بگیرید و اعتبار آن را بررسی کنید:

```bash
BACKUP_ID=migration-$(date -u +%Y%m%d%H%M%S)
sudo /usr/local/sbin/ahanagrin-deploy-ops backup "$BACKUP_ID"
sudo /usr/local/sbin/ahanagrin-deploy-ops verify "$BACKUP_ID"
```

Backup در `/var/backups/ahanagrin/$BACKUP_ID/` با مجوز root-only نگه‌داری می‌شود. PostgreSQL با `pg_dump -Fc` از دیتابیس `ahanagrin_db` dump می‌گیرد؛ uploads از `/var/lib/ahanagrin/uploads` آرشیو می‌شود. Helper `pg_restore --list`, `tar -tzf` و SHA-256 هر دو فایل را بررسی می‌کند. این بررسی سلامت آرشیو است، نه آزمون restore کامل. Backup روی همان دیسک در برابر خرابی VPS محافظت نمی‌کند؛ نسخهٔ رمزگذاری‌شده را جداگانه به مقصد خارج از سرور انتقال دهید.

### ساخت release اولیه بدون حذف یا جابه‌جایی نسخهٔ زنده

سایت را قبل از مهاجرت بررسی کنید و مطمئن شوید Health Check فعلی موفق است. سپس:

```bash
set -euo pipefail
sudo test -d /var/www/ahanagrin/app/.next/standalone
sudo test -f /var/www/ahanagrin/.env
sudo test -d /var/lib/ahanagrin/uploads
sudo test ! -e /var/www/ahanagrin/current
sudo test ! -L /var/www/ahanagrin/current
sudo chown root:root /var/www/ahanagrin
sudo chmod 0755 /var/www/ahanagrin
INITIAL_RELEASE_ID=initial-$(date -u +%Y%m%d%H%M%S)
INITIAL_RELEASE=/var/www/ahanagrin/releases/$INITIAL_RELEASE_ID
sudo test ! -e "$INITIAL_RELEASE"
sudo install -d -o root -g root -m 0755 "$INITIAL_RELEASE"
sudo cp -a /var/www/ahanagrin/app/.next/standalone/. "$INITIAL_RELEASE/"
sudo chown -R root:ahanagrin "$INITIAL_RELEASE"
sudo chmod -R u=rwX,g=rX,o= "$INITIAL_RELEASE"
sudo ln -s "$INITIAL_RELEASE" /var/www/ahanagrin/current
```

ریشهٔ `/var/www/ahanagrin` و دایرکتوری‌های `releases` root-owned می‌مانند تا پروسهٔ وب با کاربر `ahanagrin` نتواند symlink نسخهٔ فعال را جابه‌جا کند؛ فقط helper روت آن را تغییر می‌دهد. نسخهٔ فعلی در `app/.next/standalone` دست‌نخورده باقی می‌ماند و قابل بازگشت است. پیش از نصب unit جدید، نسخهٔ فعلی unit را نگه دارید:

در releaseهای جدید، فقط `.next/cache` برای کاربر سرویس `ahanagrin` نوشتنی می‌شود تا cache تصاویر Next.js کار کند؛ باقی فایل‌های release برای سرویس فقط‌خواندنی هستند.

```bash
UNIT_BACKUP=/etc/systemd/system/ahanagrin.service.pre-release-migration
sudo test ! -e "$UNIT_BACKUP"
sudo cp -a /etc/systemd/system/ahanagrin.service "$UNIT_BACKUP"
sudo install -o root -g root -m 0644 deploy/ahanagrin.service /etc/systemd/system/ahanagrin.service
sudo systemctl daemon-reload
sudo systemctl restart ahanagrin.service
curl --fail --show-error --max-time 10 http://127.0.0.1:3000/ >/dev/null
sudo systemctl is-active --quiet ahanagrin.service
```

اگر restart یا Health Check شکست خورد، برگردید به unit قبلی و نسخهٔ قبلی را فعال کنید:

```bash
sudo cp -a "$UNIT_BACKUP" /etc/systemd/system/ahanagrin.service
sudo systemctl daemon-reload
sudo systemctl restart ahanagrin.service
curl --fail --show-error --max-time 10 http://127.0.0.1:3000/ >/dev/null
```

در این حالت symlink `current` و release اولیه را حذف نکنید؛ unit قبلی از مسیر قدیمی استفاده می‌کند و امکان بررسی و تکرار مهاجرت باقی می‌ماند.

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

### Backup هنگام انتشار و backup زمان‌بندی‌شده

```bash
sudo tee /usr/local/sbin/ahanagrin-daily-backup >/dev/null <<'SH'
#!/usr/bin/env bash
set -euo pipefail
BACKUP_ID="daily-$(date -u +%Y%m%d%H%M%S)"
/usr/local/sbin/ahanagrin-deploy-ops backup "$BACKUP_ID"
/usr/local/sbin/ahanagrin-deploy-ops verify "$BACKUP_ID"
SH
sudo chown root:root /usr/local/sbin/ahanagrin-daily-backup
sudo chmod 0755 /usr/local/sbin/ahanagrin-daily-backup
echo "15 2 * * * root /usr/local/sbin/ahanagrin-daily-backup >> /var/log/ahanagrin-backup.log 2>&1" | sudo tee /etc/cron.d/ahanagrin-backup
```

`prepare` در انتشار همان backup را پیش از upload ایجاد و بررسی می‌کند. فایل‌ها شامل `database.dump`، `uploads.tar.gz` و `manifest.json` با SHA-256 هستند؛ مسیرهای منبع در helper ثابت‌اند و محتوای `.env` وارد backup یا گزارش نمی‌شود. Backupها در `/var/backups/ahanagrin/<ID>` با مالک root و مجوز `0700/0600` نگه‌داری می‌شوند. حذف خودکار نسخه‌های قدیمی فعال نیست. نسخهٔ رمزگذاری‌شده را به مقصد خارج از VPS منتقل و سیاست نگه‌داری را جداگانه تنظیم کنید؛ backup روی همان دیسک در برابر خرابی VPS محافظت نمی‌کند.

### Restore داده (دستی و با توقف سرویس)

Restore خودکار نیست. اگر بازگرداندن داده واقعاً لازم شد، ابتدا backup مقصد را بررسی و یک emergency backup از وضعیت فعلی بسازید. این عملیات DB را جایگزین می‌کند؛ در زمان restore درخواست‌های سایت متوقف خواهند بود:

```bash
set -euo pipefail
BACKUP_ID=REPLACE_WITH_VERIFIED_ID
[[ "$BACKUP_ID" =~ ^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$ ]]
sudo /usr/local/sbin/ahanagrin-deploy-ops verify "$BACKUP_ID"
sudo /usr/local/sbin/ahanagrin-deploy-ops backup "before-restore-$(date -u +%Y%m%d%H%M%S)"
sudo systemctl stop ahanagrin.service
sudo -u postgres dropdb --if-exists ahanagrin
sudo -u postgres createdb -O ahanagrin ahanagrin
sudo -u postgres pg_restore --exit-on-error --no-owner --role=ahanagrin \
  -d ahanagrin "/var/backups/ahanagrin/$BACKUP_ID/database.dump"
RESTORE_TMP="/var/lib/ahanagrin/.restore-$BACKUP_ID"
OLD_UPLOADS="/var/lib/ahanagrin/uploads.before-restore-$BACKUP_ID"
sudo test ! -e "$RESTORE_TMP"
sudo test ! -e "$OLD_UPLOADS"
sudo install -d -o root -g root -m 0700 "$RESTORE_TMP"
sudo tar -xzf "/var/backups/ahanagrin/$BACKUP_ID/uploads.tar.gz" -C "$RESTORE_TMP"
sudo test -d "$RESTORE_TMP/uploads"
sudo mv /var/lib/ahanagrin/uploads "$OLD_UPLOADS"
sudo mv "$RESTORE_TMP/uploads" /var/lib/ahanagrin/uploads
sudo chown -R ahanagrin:ahanagrin /var/lib/ahanagrin/uploads
sudo systemctl start ahanagrin.service
curl --fail --show-error --max-time 10 http://127.0.0.1:3000/ >/dev/null
```

پوشهٔ `uploads.before-restore-*` را تا پایان بررسی دستی نگه دارید؛ هیچ دستور cleanup خودکاری اجرا نمی‌شود.

---

## ۹. انتشار و rollback

### انتشار با WebControl Center

- در UI از پورت SSH تأییدشدهٔ سرور، `ahanagrin-deploy` و host key ثبت‌شده با قالب `[host]:port` استفاده کنید.
- برای VPS بررسی‌شده، میزبان `87.107.155.102` و پورت `9011` است؛ پروفایل adapter برای host, port, user, deploy root, service و Health Check دیگر، انتشار AhanAgrin را رد می‌کند.
- Artifact را از `.next/standalone` انتخاب کنید؛ پس از build باید شامل `server.js`، `.next` و `node_modules` runtime باشد. فایل‌های `.env` و uploads نباید داخل Artifact باشند.
- تنظیمات AhanAgrin دقیقاً: ریشه `/var/www/ahanagrin`، سرویس `ahanagrin` و Health Check برابر `http://127.0.0.1:3000/`. این ترکیب به helper محدود AhanAgrin می‌رود؛ کاربر، ریشه و Health Check اشتباه رد می‌شوند.
- Adapter قبل از upload `prepare` را اجرا می‌کند: backup PostgreSQL دیتابیس `ahanagrin_db` و `/var/lib/ahanagrin/uploads`، بررسی checksum/archive و ثبت current قبلی. سپس Artifact در `incoming` بارگذاری می‌شود.
- Helper root-owned فقط payload را به `releases/<ID>` منتقل می‌کند، فقط `.next/cache` را برای نوشتن cache runtime در اختیار کاربر سرویس می‌گذارد، `current` را اتمیک عوض می‌کند، سرویس را restart و Health Check را اجرا می‌کند. Adapter migration دیتابیس یا اجرای npm انجام نمی‌دهد؛ migration باید جداگانه و با روش سازگار انجام شود.

### Rollback کد

در شکست فعال‌سازی یا Health Check، Deployment Manager از helper می‌خواهد `current` را به release قبلی برگرداند، سرویس را restart کند و سلامت release قبلی را نیز بررسی کند. اگر restart یا Health Check در rollback هم شکست بخورد، وضعیت failure و خطای rollback جداگانه گزارش می‌شود؛ backupها و releaseها باقی می‌مانند.

rollback خودکار **فقط کد** را برمی‌گرداند و دیتابیس/uploads را دست‌نخورده نگه می‌دارد؛ adapter داده‌ای را تغییر نمی‌دهد. برای بازگرداندن کد به‌صورت دستی، از شناسهٔ انتشار ناموفق استفاده کنید:

```bash
FAILED_RELEASE_ID=REPLACE_WITH_RELEASE_ID
sudo /usr/local/sbin/ahanagrin-deploy-ops rollback "$FAILED_RELEASE_ID"
```

اگر تغییر schema لازم باشد، migrationهای سازگارِ افزایشی را جداگانه اعمال کنید؛ restore داده فقط با توقف سرویس و اجرای صریح مراحل بخش ۸ انجام شود، چون ممکن است نوشته‌های پس از backup را حذف کند.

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
