#!/usr/bin/env bash
set -euo pipefail

# اسکریپت استقرار خودکار و ایدمپوتنت روی VPS برای آهن آگرین (ahanagrin.ir)
# سازگار با ساختار symlink روی /var/www/ahanagrin/current و سرویس systemd فعلی سرور.
#
# حالت‌ها:
#   1) اجرا داخل مخزن گیت روی VPS:       bash deploy/deploy-vps.sh
#   2) اجرا پس از rsync مستقیم فایل‌ها:   bash deploy/deploy-vps.sh --skip-git
#   3) استقرار بستهٔ آفلاین CI (tar.gz):  bash deploy/deploy-vps.sh --archive /tmp/ahanagrin-release.tar.gz

APP_BASE="${APP_BASE:-/var/www/ahanagrin}"
APP_DIR="${APP_DIR:-$APP_BASE/app}"
RELEASES_DIR="${RELEASES_DIR:-$APP_BASE/releases}"
SHARED_DIR="${SHARED_DIR:-$APP_BASE/shared}"
UPLOAD_DIR="${UPLOAD_DIR:-/var/lib/ahanagrin/uploads}"
MEDIA_DIR="${MEDIA_DIR:-$SHARED_DIR/media}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/ahanagrin}"
SERVICE_NAME="${SERVICE_NAME:-ahanagrin}"
# فایل unit مخصوص هر محیط (production: deploy/ahanagrin.service، staging: deploy/ahanagrin-staging.service)
SERVICE_FILE="${SERVICE_FILE:-deploy/ahanagrin.service}"
APP_ENV="${APP_ENV:-production}"
# کامیت در حال انتشار؛ در بستهٔ CI از بیرون تنظیم می‌شود و در release.json نوشته می‌شود
DEPLOY_COMMIT="${DEPLOY_COMMIT:-}"
# درخت گیت همان کامیت (`git rev-parse HEAD^{tree}`)؛ گیت staging در production با همین مقدار
# مقایسه می‌شود تا merge/squash/rebase که کامیت را عوض می‌کنند ولی محتوا را نه، انتشار را نشکنند.
DEPLOY_TREE="${DEPLOY_TREE:-}"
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
    --site-url)
      SITE_URL="${2:-$SITE_URL}"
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

# تشخیص مسیر فعال سرویس (پیش‌فرض سرور زنده: /var/www/ahanagrin/current)
detect_active_link() {
  if [[ -L "$APP_BASE/current" ]]; then
    echo "$APP_BASE/current"
    return
  fi
  if [[ -f "/etc/systemd/system/${SERVICE_NAME}.service" ]] && grep -q "$APP_BASE/current" "/etc/systemd/system/${SERVICE_NAME}.service"; then
    echo "$APP_BASE/current"
    return
  fi
  echo "$APP_DIR"
}

# یافتن فایل .env واقعی سرور بدون دستکاری نسخهٔ موجود
# نوشتن اطلاعات نسخه برای /api/version و گیت استقرار (staging باید همان کامیت را نشان دهد)
write_release_meta() {
  local target_dir="$1"
  local commit="${DEPLOY_COMMIT:-}"
  local tree="${DEPLOY_TREE:-}"
  if [[ -z "$commit" ]]; then
    commit="$(git -C "$APP_DIR" rev-parse HEAD 2>/dev/null || true)"
  fi
  if [[ -z "$tree" ]]; then
    tree="$(git -C "$APP_DIR" rev-parse 'HEAD^{tree}' 2>/dev/null || true)"
  fi
  printf '{"commit":"%s","sourceTree":"%s","environment":"%s","deployedAt":"%s"}\n' \
    "${commit:-unknown}" "${tree:-}" "$APP_ENV" "$(date -u +%FT%TZ)" > "$target_dir/release.json"
}

resolve_env_file() {
  if [[ -f "$APP_BASE/.env" ]]; then
    echo "$APP_BASE/.env"
    return
  fi
  if [[ -f "$SHARED_DIR/.env" ]]; then
    echo "$SHARED_DIR/.env"
    return
  fi
  if [[ -f "$APP_DIR/.env" ]]; then
    echo "$APP_DIR/.env"
    return
  fi
  return 1
}

load_env_file() {
  local env_file="$1"
  set -a
  # shellcheck disable=SC1090
  source "$env_file"
  set +a
  UPLOAD_DIR="${UPLOAD_DIR:-/var/lib/ahanagrin/uploads}"
  MEDIA_DIR="${MEDIA_DIR:-$SHARED_DIR/media}"
}

extract_db_name() {
  local url="${DATABASE_URL:-}"
  if [[ -z "$url" ]]; then
    echo "ahanagrin"
    return
  fi
  local no_query="${url%%\?*}"
  local db="${no_query##*/}"
  if [[ -n "$db" && "$db" != "$no_query" ]]; then
    echo "$db"
  else
    echo "ahanagrin"
  fi
}

sync_existing_media_dir() {
  local source_dir="$1"
  mkdir -p "$MEDIA_DIR"
  if [[ -d "$source_dir" && ! -L "$source_dir" ]]; then
    if [[ -n "$(ls -A "$source_dir" 2>/dev/null || true)" ]]; then
      echo "▸ انتقال فایل‌های رسانهٔ موجود از $source_dir به $MEDIA_DIR ..."
      cp -an "$source_dir"/. "$MEDIA_DIR"/
    fi
  fi
}

link_shared_media_dir() {
  local target_public_dir="$1"
  mkdir -p "$target_public_dir" "$MEDIA_DIR"
  sync_existing_media_dir "$target_public_dir/media"
  rm -rf "$target_public_dir/media"
  ln -sfn "$MEDIA_DIR" "$target_public_dir/media"
}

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
  local stamp db_name
  stamp="$(date +%F-%H%M%S)"
  db_name="$(extract_db_name)"

  if command -v pg_dump >/dev/null 2>&1; then
    if id postgres >/dev/null 2>&1 && (cd /tmp && sudo -u postgres psql -lqt) | cut -d \| -f 1 | grep -qw "$db_name"; then
      echo "▸ تهیهٔ پشتیبان از پایگاه داده ($db_name -> db-$stamp.dump)..."
      (cd /tmp && sudo -u postgres pg_dump -Fc "$db_name") > "$BACKUP_DIR/db-$stamp.dump"
      ls -1t "$BACKUP_DIR"/db-*.dump 2>/dev/null | tail -n +15 | xargs -r rm -f
    elif [[ -n "${DATABASE_URL:-}" ]]; then
      echo "▸ تهیهٔ پشتیبان از پایگاه داده با DATABASE_URL (db-$stamp.dump)..."
      pg_dump -Fc "${DATABASE_URL%%\?*}" > "$BACKUP_DIR/db-$stamp.dump"
      ls -1t "$BACKUP_DIR"/db-*.dump 2>/dev/null | tail -n +15 | xargs -r rm -f
    fi
  fi

  if [[ -d "$UPLOAD_DIR" ]] && [[ -n "$(ls -A "$UPLOAD_DIR" 2>/dev/null || true)" ]]; then
    echo "▸ تهیهٔ پشتیبان از فایل‌های پیوست (uploads-$stamp.tar.gz)..."
    tar -czf "$BACKUP_DIR/uploads-$stamp.tar.gz" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"
    ls -1t "$BACKUP_DIR"/uploads-*.tar.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
  fi

  if [[ -d "$MEDIA_DIR" ]] && [[ -n "$(ls -A "$MEDIA_DIR" 2>/dev/null || true)" ]]; then
    echo "▸ تهیهٔ پشتیبان از رسانه و تصاویر (media-$stamp.tar.gz)..."
    tar -czf "$BACKUP_DIR/media-$stamp.tar.gz" -C "$(dirname "$MEDIA_DIR")" "$(basename "$MEDIA_DIR")"
    ls -1t "$BACKUP_DIR"/media-*.tar.gz 2>/dev/null | tail -n +15 | xargs -r rm -f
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

ensure_systemd_and_nginx() {
  local src_root="$1"
  local service_path="/etc/systemd/system/${SERVICE_NAME}.service"
  # اگر سرویس از قبل روی سرور تنظیم شده باشد، آن را بازنویسی نمی‌کنیم تا مسیرهای سفارشی سرور خراب نشوند
  if [[ ! -f "$service_path" ]] && [[ -f "$src_root/$SERVICE_FILE" ]] && command -v systemctl >/dev/null 2>&1; then
    echo "▸ نصب فایل systemd ($service_path)..."
    cp "$src_root/$SERVICE_FILE" "$service_path"
    systemctl daemon-reload
    systemctl enable "$SERVICE_NAME" >/dev/null 2>&1 || true
  fi

  # هرگز فایل‌های Nginx و گواهی‌های SSL/Certbot بازنویسی نمی‌شوند؛ فقط بررسی سلامت و reload انجام می‌شود
  if command -v nginx >/dev/null 2>&1 && command -v systemctl >/dev/null 2>&1 && systemctl is-active --quiet nginx; then
    nginx -t && systemctl reload nginx
  fi
}

deploy_archive_release() {
  local archive="$1"
  if [[ ! -s "$archive" ]]; then
    echo "خطا: فایل بستهٔ استقرار در مسیر $archive یافت نشد." >&2
    exit 1
  fi

  local env_file
  if ! env_file="$(resolve_env_file)"; then
    echo "خطا: فایل .env در $APP_BASE/.env یا $SHARED_DIR/.env یا $APP_DIR/.env یافت نشد." >&2
    exit 1
  fi

  load_env_file "$env_file"

  local active_link
  active_link="$(detect_active_link)"

  mkdir -p "$RELEASES_DIR" "$UPLOAD_DIR" "$MEDIA_DIR"
  local stamp release_dir previous_target=""
  stamp="$(date -u +%Y%m%d%H%M%S)"
  release_dir="$RELEASES_DIR/release-$stamp"

  if [[ -L "$active_link" ]]; then
    previous_target="$(readlink -f "$active_link" || true)"
  elif [[ -d "$active_link" ]]; then
    previous_target="$APP_BASE/legacy-backup-$stamp"
    mv "$active_link" "$previous_target"
  fi

  # حفظ رسانه‌های بارگذاری‌شدهٔ قبلی پیش از سوئیچ به نسخهٔ جدید
  if [[ -n "$previous_target" ]]; then
    sync_existing_media_dir "$previous_target/public/media"
  fi
  sync_existing_media_dir "$APP_DIR/public/media"

  backup_database_and_uploads

  echo "▸ استخراج بسته در $release_dir ..."
  mkdir -p "$release_dir"
  tar -xzf "$archive" -C "$release_dir"
  write_release_meta "$release_dir"
  ln -sfn "$env_file" "$release_dir/.env"
  link_shared_media_dir "$release_dir/public"
  if id "$SERVICE_USER" >/dev/null 2>&1; then
    chown -R "$SERVICE_USER:$SERVICE_USER" "$release_dir" "$UPLOAD_DIR" "$MEDIA_DIR"
  fi

  echo "▸ اجرای Prisma migrate deploy..."
  if [[ -x "$release_dir/db-tools/migrate-deploy.sh" ]]; then
    run_as_app_user "cd '$release_dir' && ./db-tools/migrate-deploy.sh"
  else
    run_as_app_user "cd '$release_dir' && npx prisma migrate deploy"
  fi

  if [[ "$RUN_SEED" == "1" ]] && [[ -x "$release_dir/db-tools/seed.sh" ]]; then
    echo "▸ اجرای seed پایگاه داده..."
    run_as_app_user "cd '$release_dir' && ./db-tools/seed.sh"
  fi

  echo "▸ سوئیچ اتمیک به نسخهٔ جدید ($active_link -> $release_dir)..."
  ln -sfn "$release_dir" "$active_link"
  ensure_systemd_and_nginx "$release_dir"

  echo "▸ راه‌اندازی مجدد سرویس $SERVICE_NAME..."
  systemctl restart "$SERVICE_NAME"

  if ! wait_for_health; then
    if [[ -n "$previous_target" && -d "$previous_target" ]]; then
      echo "⚠ بازگشت خودکار (rollback) به نسخهٔ قبلی: $previous_target" >&2
      ln -sfn "$previous_target" "$active_link"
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

  local env_file
  if ! env_file="$(resolve_env_file)"; then
    echo "خطا: فایل .env در $APP_BASE/.env یا $SHARED_DIR/.env یا $APP_DIR/.env یافت نشد." >&2
    exit 1
  fi

  load_env_file "$env_file"

  if [[ ! -e "$APP_DIR/.env" ]]; then
    ln -sfn "$env_file" "$APP_DIR/.env"
  fi

  sync_existing_media_dir "$APP_DIR/public/media"
  sync_existing_media_dir "$APP_DIR/.next/standalone/public/media"

  mkdir -p "$UPLOAD_DIR" "$MEDIA_DIR"
  if id "$SERVICE_USER" >/dev/null 2>&1; then
    chown -R "$SERVICE_USER:$SERVICE_USER" "$APP_DIR" "$UPLOAD_DIR" "$MEDIA_DIR"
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
      npm ci --no-audit --no-fund || npm install --no-audit --no-fund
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
    ln -sfn '$env_file' .next/standalone/.env
  "

  link_shared_media_dir "$APP_DIR/.next/standalone/public"
  write_release_meta "$APP_DIR/.next/standalone"
  if id "$SERVICE_USER" >/dev/null 2>&1; then
    chown -R "$SERVICE_USER:$SERVICE_USER" "$MEDIA_DIR"
  fi

  local active_link
  active_link="$(detect_active_link)"
  if [[ "$active_link" == "$APP_BASE/current" ]]; then
    ln -sfn "$APP_DIR/.next/standalone" "$APP_BASE/current"
  fi

  ensure_systemd_and_nginx "$APP_DIR"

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
        ln -sfn '$env_file' .next/standalone/.env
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
