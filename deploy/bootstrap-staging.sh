#!/usr/bin/env bash
set -euo pipefail

# راه‌اندازی یک‌بارهٔ محیط آزمایشی (staging) روی همان VPS.
#
#   sudo bash deploy/bootstrap-staging.sh --domain staging.ahanagrin.ir
#   sudo bash deploy/bootstrap-staging.sh --domain staging.ahanagrin.ir --with-certbot
#
# چه کاری می‌کند (همه ایدمپوتنت؛ اجرای دوباره چیزی را خراب نمی‌کند):
#   ۱) ساخت دایرکتوری‌های staging و کاربر سیستمی (اگر نباشد)
#   ۲) ساخت نقش و پایگاه دادهٔ جدا برای staging (اگر نباشد)
#   ۳) نوشتن /var/www/ahanagrin-staging/shared/.env با رمزهای تصادفی — هرگز بازنویسی نمی‌شود
#   ۴) نصب کانفیگ Nginx محیط آزمایشی و بارگذاری مجدد آن
#   ۵) با --with-certbot: صدور گواهی HTTPS برای دامنه (نیاز به DNS آماده)
#
# کد برنامه، بیلد و migration را GitHub Actions انجام می‌دهد؛ این اسکریپت فقط پیش‌نیازها را
# آماده می‌کند. پس از اجرا، workflow «Deploy staging» را دوباره اجرا کنید.

DOMAIN="staging.ahanagrin.ir"
APP_BASE="/var/www/ahanagrin-staging"
UPLOAD_DIR="/var/lib/ahanagrin-staging/uploads"
BACKUP_DIR="/var/backups/ahanagrin-staging"
SERVICE_USER="ahanagrin"
DB_NAME="ahanagrin_staging"
DB_USER="ahanagrin_staging"
ADMIN_EMAIL="admin@ahanagrin.ir"
ADMIN_NAME="مدیر"
WITH_CERTBOT=0
SKIP_NGINX=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain) DOMAIN="${2:?--domain نیاز به مقدار دارد}"; shift 2 ;;
    --app-base) APP_BASE="${2:?}"; shift 2 ;;
    --db-name) DB_NAME="${2:?}"; shift 2 ;;
    --db-user) DB_USER="${2:?}"; shift 2 ;;
    --admin-email) ADMIN_EMAIL="${2:?}"; shift 2 ;;
    --admin-name) ADMIN_NAME="${2:?}"; shift 2 ;;
    --with-certbot) WITH_CERTBOT=1; shift ;;
    --skip-nginx) SKIP_NGINX=1; shift ;;
    -h|--help)
      sed -n '3,20p' "$0"
      exit 0
      ;;
    *) echo "گزینهٔ ناشناخته: $1" >&2; exit 1 ;;
  esac
done

SHARED_DIR="$APP_BASE/shared"
ENV_FILE="$SHARED_DIR/.env"
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"

log() { printf '▸ %s\n' "$*"; }
die() { printf '✗ %s\n' "$*" >&2; exit 1; }

if [[ "${EUID}" -ne 0 ]]; then
  die "این اسکریپت باید با sudo اجرا شود: sudo bash deploy/bootstrap-staging.sh --domain $DOMAIN"
fi

random_secret() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex 24
  else
    head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n'
  fi
}

# ---------------------------------------------------------------- ۱) کاربر و دایرکتوری‌ها

if id "$SERVICE_USER" >/dev/null 2>&1; then
  log "کاربر سیستمی «$SERVICE_USER» از قبل وجود دارد."
else
  log "ساخت کاربر سیستمی «$SERVICE_USER»..."
  useradd --system --create-home --shell /usr/sbin/nologin "$SERVICE_USER"
fi

log "ساخت دایرکتوری‌های staging..."
mkdir -p "$SHARED_DIR" "$APP_BASE/releases" "$UPLOAD_DIR" "$UPLOAD_DIR/media" "$BACKUP_DIR"
chown -R "$SERVICE_USER:$SERVICE_USER" "$APP_BASE" "$UPLOAD_DIR" "$BACKUP_DIR"

# ---------------------------------------------------------- ۲) نقش و پایگاه دادهٔ جدا

if ! command -v psql >/dev/null 2>&1; then
  die "psql پیدا نشد؛ ابتدا PostgreSQL را روی سرور نصب کنید."
fi

DB_EXISTS="$(runuser -u postgres -- psql -tAc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'")"
DB_PASSWORD=""
if [[ "$DB_EXISTS" == "1" ]]; then
  log "پایگاه دادهٔ «$DB_NAME» از قبل وجود دارد؛ رمز آن دست‌نخورده می‌ماند."
  if [[ -f "$ENV_FILE" ]]; then
    DB_PASSWORD="$(sed -n 's#^DATABASE_URL=postgresql://[^:]*:\([^@]*\)@.*#\1#p' "$ENV_FILE" | head -1)"
  else
    # پایگاه داده هست ولی .env نداریم (مثلاً نصب قبلی نیمه‌کاره): رمز تازه می‌گذاریم تا URL کار کند.
    DB_PASSWORD="$(random_secret)"
    log "پایگاه داده هست ولی فایل محیطی نیست؛ رمز نقش «$DB_USER» بازنشانی می‌شود."
    runuser -u postgres -- psql -v ON_ERROR_STOP=1 \
      -c "ALTER ROLE \"$DB_USER\" WITH LOGIN PASSWORD '$DB_PASSWORD';" \
      || die "بازنشانی رمز نقش $DB_USER ناموفق بود (آیا مالک پایگاه داده $DB_NAME همین نقش است؟)"
  fi
else
  DB_PASSWORD="$(random_secret)"
  log "ساخت نقش «$DB_USER» و پایگاه دادهٔ «$DB_NAME»..."
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 \
    -c "CREATE ROLE \"$DB_USER\" LOGIN PASSWORD '$DB_PASSWORD';" \
    || die "ساخت نقش پایگاه داده ناموفق بود."
  runuser -u postgres -- psql -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"$DB_NAME\" OWNER \"$DB_USER\";" \
    || die "ساخت پایگاه داده ناموفق بود."
fi

# --------------------------------------------------------------- ۳) فایل محیطی اختصاصی

if [[ -f "$ENV_FILE" ]]; then
  log "فایل $ENV_FILE از قبل وجود دارد؛ بازنویسی نشد."
  if ! grep -q '^APP_ENV=' "$ENV_FILE"; then
    printf 'APP_ENV=staging\n' >> "$ENV_FILE"
    log "خط APP_ENV=staging به فایل محیطی اضافه شد."
  fi
else
  [[ -n "$DB_PASSWORD" ]] || die "رمز پایگاه داده در دسترس نیست؛ یا .env را دستی بسازید یا نقش $DB_USER را پاک کنید."
  ADMIN_PASSWORD="$(random_secret)"
  IP_SALT="$(random_secret)"
  BOT_SECRET="$(random_secret)"
  log "نوشتن $ENV_FILE با رمزهای تصادفی..."

  umask 077
  cat > "$ENV_FILE" <<EOF
# محیط آزمایشی آهن آگرین — توسط deploy/bootstrap-staging.sh ساخته شد.
# این فایل محرمانه است: مالک $SERVICE_USER و دسترسی 600.
APP_ENV=staging
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@127.0.0.1:5432/$DB_NAME
NEXT_PUBLIC_SITE_URL=https://$DOMAIN
IP_HASH_SALT=$IP_SALT
UPLOAD_DIR=$UPLOAD_DIR
ALLOWED_DEV_ORIGINS=
ADMIN_EMAIL=$ADMIN_EMAIL
ADMIN_NAME=$ADMIN_NAME
ADMIN_PASSWORD=$ADMIN_PASSWORD
PRICE_BOT_SECRET=$BOT_SECRET
EOF
  umask 022
  chown "$SERVICE_USER:$SERVICE_USER" "$ENV_FILE"
  chmod 600 "$ENV_FILE"
  log "رمز ورود مدیر آزمایشی در $ENV_FILE (کلید ADMIN_PASSWORD) است؛ برای seed لازم می‌شود."
fi

# اطمینان از اینکه کاربر استقرار (VPS_USER) بتواند .env را بخواند.
# deploy-vps.sh با کاربر SSH (نه root) اجرا می‌شود و load_env_file فایل را source می‌کند؛
# اگر .env فقط برای ahanagrin قابل‌خواندن باشد، استقرار با «Permission denied» می‌افتد.
DEPLOY_USER="${SUDO_USER:-}"
if [[ -n "$DEPLOY_USER" && "$DEPLOY_USER" != "root" && "$DEPLOY_USER" != "$SERVICE_USER" ]]; then
  if id "$DEPLOY_USER" >/dev/null 2>&1; then
    usermod -aG "$SERVICE_USER" "$DEPLOY_USER" 2>/dev/null || true
    chgrp "$SERVICE_USER" "$ENV_FILE" 2>/dev/null || true
    chmod 640 "$ENV_FILE"
    log "کاربر «$DEPLOY_USER» به گروه «$SERVICE_USER» اضافه شد تا بتواند $ENV_FILE را بخواند."
    log "(برای اعمال گروه، نشست SSH جدید لازم است؛ workflow خودش نشست جدید باز می‌کند.)"
  fi
elif [[ -z "$DEPLOY_USER" ]]; then
  log "هشدار: اسکریپت مستقیم با root اجرا شد؛ اگر VPS_USER غیر از root/ahanagrin است، .env را دستی قابل‌خواندن کنید: chmod 640 + chgrp."
fi

# -------------------------------------------------------------------- ۴) Nginx

if [[ "$SKIP_NGINX" == "1" ]]; then
  log "نصب Nginx رد شد (--skip-nginx)."
elif ! command -v nginx >/dev/null 2>&1; then
  log "Nginx نصب نیست؛ این مرحله رد شد. بعداً deploy/nginx-ahanagrin-staging.conf را نصب کنید."
else
  LOCAL_CONF="$REPO_ROOT/deploy/nginx-ahanagrin-staging.conf"
  if [[ -f "$LOCAL_CONF" ]]; then
    SRC_CONF="$LOCAL_CONF"
  else
    SRC_CONF="$(mktemp)"
    cat > "$SRC_CONF" <<'NGINX_EOF'
# Nginx — staging (embedded fallback for bootstrap-staging.sh)
upstream ahanagrin_staging_app {
    server 127.0.0.1:3001;
    keepalive 16;
}

server {
    listen 80;
    listen [::]:80;
    server_name staging.ahanagrin.ir;

    client_max_body_size 8m;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    add_header X-Robots-Tag "noindex, nofollow, noarchive" always;
    add_header X-Environment "staging" always;

    location = /robots.txt {
        add_header Content-Type text/plain;
        return 200 "User-agent: *\nDisallow: /\n";
    }

    location /_next/static/ {
        proxy_pass http://ahanagrin_staging_app;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://ahanagrin_staging_app;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 60s;
        proxy_send_timeout 60s;
        proxy_buffering off;
    }

    location ~ /\.(?!well-known) {
        deny all;
    }
}
NGINX_EOF
    log "کانفیگ Nginx محلی پیدا نشد؛ از نسخهٔ جاسازی‌شده استفاده می‌شود."
  fi
  TMP_CONF="$(mktemp)"
  sed "s/staging\.ahanagrin\.ir/$DOMAIN/g" "$SRC_CONF" > "$TMP_CONF"
  TARGET_CONF="/etc/nginx/sites-available/ahanagrin-staging"

  if [[ -f "$TARGET_CONF" ]] && cmp -s "$TMP_CONF" "$TARGET_CONF"; then
    log "کانفیگ Nginx از قبل به‌روز است."
  else
    if [[ -f "$TARGET_CONF" ]]; then
      cp "$TARGET_CONF" "$TARGET_CONF.bak.$(date -u +%Y%m%d%H%M%S)"
      log "نسخهٔ قبلی کانفیگ Nginx پشتیبان‌گیری شد."
    fi
    install -m 0644 "$TMP_CONF" "$TARGET_CONF"
    log "کانفیگ Nginx در $TARGET_CONF نصب شد."
  fi
  rm -f "$TMP_CONF"

  ln -sfn "$TARGET_CONF" /etc/nginx/sites-enabled/ahanagrin-staging
  if nginx -t; then
    systemctl reload nginx
    log "Nginx با موفقیت بارگذاری مجدد شد."
  else
    die "پیکربندی Nginx نامعتبر است؛ با «nginx -t» بررسی کنید."
  fi
fi

# ------------------------------------------------------------------ ۵) HTTPS (اختیاری)

if [[ "$WITH_CERTBOT" == "1" ]]; then
  if command -v certbot >/dev/null 2>&1; then
    log "درخواست گواهی HTTPS برای $DOMAIN..."
    certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$ADMIN_EMAIL" --redirect \
      || die "صدور گواهی ناموفق بود؛ DNS دامنه را بررسی کنید و بعداً «certbot --nginx -d $DOMAIN» را اجرا کنید."
  else
    log "certbot نصب نیست؛ HTTPS را بعداً با «certbot --nginx -d $DOMAIN» بگیرید."
  fi
fi

cat <<EOF

✓ پیش‌نیازهای staging آماده است.

  دامنه:        https://$DOMAIN
  فایل محیطی:   $ENV_FILE
  پایگاه داده:  $DB_NAME (کاربر $DB_USER)
  مسیرها:       $APP_BASE — آپلود: $UPLOAD_DIR

قدم‌های بعدی:
  ۱) رکورد DNS نوع A برای $DOMAIN به IP همین سرور.
  ۲) Actions → «Deploy staging» → Run workflow (یا push روی شاخهٔ staging).
  ۳) برای ساختن دادهٔ نمونه فقط در اولین استقرار، RUN_SEED=1 را به اسکریپت استقرار بدهید؛
     در غیر این صورت پنل مدیر خالی است و نمی‌توانید وارد شوید.
  ۴) بررسی: curl -fsS https://$DOMAIN/api/version
EOF
