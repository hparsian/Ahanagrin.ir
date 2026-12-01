#!/usr/bin/env bash
set -euo pipefail

# اسکریپت استقرار خودکار و ایدمپوتنت روی VPS برای آهن آگرین (ahanagrin.ir)
# قابل اجرا توسط هوش مصنوعی، GitHub Actions یا مدیر سرور.
#
# حالت‌ها:
#   1) اجرا داخل مخزن گیت روی VPS:       bash deploy/deploy-vps.sh
#   2) اجرا پس از rsync مستقیم فایل‌ها:   bash deploy/deploy-vps.sh --skip-git
#   3) استقرار بستهٔ آفلاین CI (tar.gz):  bash deploy/deploy-vps.sh --archive /tmp/ahanagrin-linux-x64.tar.gz

APP_BASE="${APP_BASE:-/var/www/ahanagrin}"
APP_DIR="${APP_DIR:-$APP_BASE/app}"
RELEASES_DIR="${RELEASES_DIR:-$APP_BASE/releases}"
SHARED_DIR="${SHARED_DIR:-$APP_BASE/shared}"
UPLOAD_DIR="${UPLOAD_DIR:-/var/lib/ahanagrin/uploads}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/ahanagrin}"
SERVICE_NAME="${SERVICE_NAME:-ahanagrin}"
SERVICE_USER="${SERVICE_USER:-ahanagrin}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
SITE_URL="${SITE_URL:-https://ahanagrin.ir}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3000/api/health}"
RUN_SEED="${RUN_SEED:-0}"
SKIP_BACKUP="${SKIP_BACKUP:-0}"
SKIP_GIT=0
ARCHIVE_PATH=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-git)
      SKIP_GIT=1
      shift
      ;;
    --archive)
      ARCHIVE_PATH="${2:-}"
      shift 2
      ;;
    --seed)
      RUN_SEED=1
      shift
      ;;
    --skip-backup)
      SKIP_BACKUP=1
      shift
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

run_as_app_user() {
  if [[ "$(id -un)" == "$SERVICE_USER" ]]; then
    bash -c "$1"
  elif id "$SERVICE_USER" >/dev/null 2>&1; then
    sudo -u "$SERVICE_USER" -H bash -c "$1"
  else
    bash -c "$1"
  fi
}

backup_database_and_uploads() {
  if [[ "$SKIP_BACKUP" == "1" ]]; then
    echo "↷ پشتیبان‌گیری پیش از استقرار با SKIP_BACKUP=1 رد شد."
    return 0
  fi

  mkdir -p "$BACKUP_DIR"
  local stamp
  stamp="$(date +%F-%H%M%S)"

  if command -v pg_dump >/dev/null 2>&1 && id postgres >/dev/null 2>&1; then
    if sudo -u postgres psql -lqt | cut -d \| -f 1 | grep -qw ahanagrin; then
      echo "▸ تهیهٔ پشتیبان از پایگاه داده (db-$stamp.dump)..."
      sudo -u postgres pg_dump -Fc ahanagrin > "$BACKUP_DIR/db-$stamp.dump"
      ls -1t "$BACKUP_DIR"/db-*.dump 2>/dev/null | tail -n +15 | xargs -r rm -f
    fi
  fi

  if [[ -d "$UPLOAD_DIR" ]] && [[ -n "$(ls -A "$UPLOAD_DIR" 2>/dev/null || true)" ]]; then
    echo "▸ تهیهٔ پشتیبان از فایل‌های آپلودشده (uploads-$stamp.tar.gz)..."
    tar -czf "$BACKUP_DIR/uploads-$stamp.tar.gz" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"
    ls -1t "$BACKUP_DIR"/uploads-*.tar.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
  fi
}

wait_for_health() {
  local retries=30
  local i=1
  echo "▸ بررسی سلامت سرویس در $HEALTH_URL ..."
  while [[ $i -le $retries ]]; do
    if curl -fsS --max-time 3 "$HEALTH_URL" | grep -q '"ok":true'; then
      echo "✓ سرویس محلی با موفقیت بالا آمد و /api/health سالم است."
      return 0
    fi
    sleep 1
    i=$((i + 1))
  done
  echo "✗ خطا: سرویس در زمان مقرر به $HEALTH_URL پاسخ نداد." >&2
  journalctl -u "$SERVICE_NAME" -n 60 --no-pager >&2 || true
  return 1
}

sync_systemd_and_nginx() {
  local src_root="$1"
  if [[ -f "$src_root/deploy/ahanagrin.service" ]] && command -v systemctl >/dev/null 2>&1; then
    if [[ ! -f /etc/systemd/system/ahanagrin.service ]] || ! cmp -s "$src_root/deploy/ahanagrin.service" /etc/systemd/system/ahanagrin.service; then
      echo "▸ به‌روزرسانی فایل systemd ($SERVICE_NAME.service)..."
      cp "$src_root/deploy/ahanagrin.service" /etc/systemd/system/ahanagrin.service
      systemctl daemon-reload
      systemctl enable "$SERVICE_NAME" >/dev/null 2>&1 || true
    fi
  fi

  if command -v nginx >/dev/null 2>&1 && [[ -f /etc/nginx/sites-enabled/ahanagrin ]]; then
    nginx -t && systemctl reload nginx
  fi
}

deploy_archive_release() {
  local archive="$1"
  if [[ ! -s "$archive" ]]; then
    echo "خطا: فایل بستهٔ استقرار در مسیر $archive یافت نشد." >&2
    exit 1
  fi

  local env_file=""
  if [[ -f "$SHARED_DIR/.env" ]]; then
    env_file="$SHARED_DIR/.env"
  elif [[ -f "$APP_DIR/.env" ]]; then
    mkdir -p "$SHARED_DIR"
    cp "$APP_DIR/.env" "$SHARED_DIR/.env"
    chmod 600 "$SHARED_DIR/.env"
    env_file="$SHARED_DIR/.env"
  else
    echo "خطا: فایل .env در $SHARED_DIR/.env یا $APP_DIR/.env یافت نشد." >&2
    exit 1
  fi

  mkdir -p "$RELEASES_DIR" "$UPLOAD_DIR"
  local stamp release_dir previous_target=""
  stamp="$(date -u +%Y%m%d%H%M%S)"
  release_dir="$RELEASES_DIR/$stamp"

  if [[ -L "$APP_DIR" ]]; then
    previous_target="$(readlink -f "$APP_DIR" || true)"
  elif [[ -d "$APP_DIR" ]]; then
    previous_target="$APP_BASE/legacy-backup-$stamp"
    mv "$APP_DIR" "$previous_target"
  fi

  backup_database_and_uploads

  echo "▸ استخراج بسته در $release_dir ..."
  mkdir -p "$release_dir"
  tar -xzf "$archive" -C "$release_dir"
  ln -sfn "$env_file" "$release_dir/.env"
  if id "$SERVICE_USER" >/dev/null 2>&1; then
    chown -R "$SERVICE_USER:$SERVICE_USER" "$release_dir" "$UPLOAD_DIR" "$SHARED_DIR"
  fi

  echo "▸ اجرای Prisma migrate deploy..."
  set -a
  # shellcheck disable=SC1090
  source "$env_file"
  set +a

  if [[ -x "$release_dir/db-tools/migrate-deploy.sh" ]]; then
    run_as_app_user "cd '$release_dir' && ./db-tools/migrate-deploy.sh"
  else
    run_as_app_user "cd '$release_dir' && npx prisma migrate deploy"
  fi

  if [[ "$RUN_SEED" == "1" ]] && [[ -x "$release_dir/db-tools/seed.sh" ]]; then
    echo "▸ اجرای seed پایگاه داده..."
    run_as_app_user "cd '$release_dir' && ./db-tools/seed.sh"
  fi

  echo "▸ سوئیچ اتمیک به نسخهٔ جدید ($APP_DIR -> $release_dir)..."
  ln -sfn "$release_dir" "$APP_DIR"
  sync_systemd_and_nginx "$release_dir"

  echo "▸ راه‌اندازی مجدد سرویس $SERVICE_NAME..."
  systemctl restart "$SERVICE_NAME"

  if ! wait_for_health; then
    if [[ -n "$previous_target" && -d "$previous_target" ]]; then
      echo "⚠ بازگشت خودکار (rollback) به نسخهٔ قبلی: $previous_target" >&2
      ln -sfn "$previous_target" "$APP_DIR"
      systemctl restart "$SERVICE_NAME" || true
    fi
    exit 1
  fi

  # نگه‌داشتن ۵ نسخهٔ آخر در releases
  ls -1dt "$RELEASES_DIR"/* 2>/dev/null | tail -n +6 | xargs -r rm -rf
  echo "✓ استقرار اتمیک با موفقیت کامل شد."
}

deploy_in_place() {
  if [[ ! -d "$APP_DIR" ]]; then
    echo "خطا: مسیر برنامه ($APP_DIR) وجود ندارد." >&2
    exit 1
  fi

  local env_file="$APP_DIR/.env"
  if [[ ! -f "$env_file" ]]; then
    if [[ -f "$SHARED_DIR/.env" ]]; then
      ln -sfn "$SHARED_DIR/.env" "$env_file"
    else
      echo "خطا: فایل .env در $APP_DIR یافت نشد." >&2
      exit 1
    fi
  fi

  mkdir -p "$UPLOAD_DIR"
  if id "$SERVICE_USER" >/dev/null 2>&1; then
    chown -R "$SERVICE_USER:$SERVICE_USER" "$APP_DIR" "$UPLOAD_DIR"
  fi

  local prev_commit=""
  if [[ "$SKIP_GIT" == "0" && -d "$APP_DIR/.git" ]]; then
    prev_commit="$(run_as_app_user "cd '$APP_DIR' && git rev-parse HEAD")"
  fi

  backup_database_and_uploads

  if [[ "$SKIP_GIT" == "0" && -d "$APP_DIR/.git" ]]; then
    echo "▸ دریافت آخرین کد از گیت (شاخهٔ $DEPLOY_BRANCH)..."
    run_as_app_user "cd '$APP_DIR' && git fetch --all --prune && git checkout '$DEPLOY_BRANCH' && git pull --ff-only origin '$DEPLOY_BRANCH'"
  fi

  echo "▸ نصب وابستگی‌ها و ساخت خروجی تولید..."
  run_as_app_user "
    set -euo pipefail
    cd '$APP_DIR'
    set -a && source '$env_file' && set +a
    if [[ -f package-lock.json ]]; then
      npm ci
    else
      npm install --no-audit --no-fund
    fi
    npx prisma generate
    npx prisma migrate deploy
    if [[ '$RUN_SEED' == '1' ]]; then
      npm run db:seed
    fi
    NODE_ENV=production npm run build
    rm -rf .next/standalone/.next/static .next/standalone/public
    mkdir -p .next/standalone/.next
    cp -a .next/static .next/standalone/.next/static
    cp -a public .next/standalone/public
  "

  sync_systemd_and_nginx "$APP_DIR"

  echo "▸ راه‌اندازی مجدد سرویس $SERVICE_NAME..."
  systemctl restart "$SERVICE_NAME"

  if ! wait_for_health; then
    if [[ -n "$prev_commit" ]]; then
      echo "⚠ بازگشت خودکار (rollback) به کامیت قبلی: $prev_commit" >&2
      run_as_app_user "
        set -euo pipefail
        cd '$APP_DIR'
        set -a && source '$env_file' && set +a
        git checkout '$prev_commit'
        npm ci || npm install --no-audit --no-fund
        npx prisma generate
        NODE_ENV=production npm run build
        rm -rf .next/standalone/.next/static .next/standalone/public
        mkdir -p .next/standalone/.next
        cp -a .next/static .next/standalone/.next/static
        cp -a public .next/standalone/public
      " || true
      systemctl restart "$SERVICE_NAME" || true
    fi
    exit 1
  fi

  if [[ -n "$SITE_URL" ]]; then
    echo "▸ بررسی آدرس عمومی سایت ($SITE_URL/api/health)..."
    curl -fsS --max-time 10 "$SITE_URL/api/health" >/dev/null && echo "✓ سایت زنده ($SITE_URL) در دسترس است." || echo "⚠ هشدار: بررسی عمومی $SITE_URL موفق نبود (DNS/SSL را بررسی کنید)."
  fi
}

if [[ -n "$ARCHIVE_PATH" ]]; then
  deploy_archive_release "$ARCHIVE_PATH"
else
  deploy_in_place
fi
