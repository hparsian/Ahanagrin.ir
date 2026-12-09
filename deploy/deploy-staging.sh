#!/usr/bin/env bash
set -euo pipefail

# استقرار محیط آزمایشی آهن آگرین روی همان VPS، جدا از سایت زنده.
#   دامنه:  https://staging.ahanagrin.ir  (Nginx → 127.0.0.1:3001)
#   مسیر:   /var/www/ahanagrin-staging
#   سرویس:  ahanagrin-staging.service
#   دیتابیس: از DATABASE_URL داخل /var/www/ahanagrin-staging/shared/.env
#
# همهٔ منطق استقرار (نسخه‌های اتمیک، migration، rollback، healthcheck) در deploy-vps.sh است؛
# این فایل فقط مسیرها و نام سرویس را برای staging تنظیم می‌کند.

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

export APP_BASE="${APP_BASE:-/var/www/ahanagrin-staging}"
export APP_DIR="${APP_DIR:-$APP_BASE/current}"
export SERVICE_NAME="${SERVICE_NAME:-ahanagrin-staging}"
export SERVICE_FILE="${SERVICE_FILE:-deploy/ahanagrin-staging.service}"
export UPLOAD_DIR="${UPLOAD_DIR:-/var/lib/ahanagrin-staging/uploads}"
export BACKUP_DIR="${BACKUP_DIR:-/var/backups/ahanagrin-staging}"
export DEPLOY_BRANCH="${DEPLOY_BRANCH:-staging}"
export APP_ENV="${APP_ENV:-staging}"
export SITE_URL="${SITE_URL:-https://staging.ahanagrin.ir}"
export HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3001/api/health}"
export DEPLOY_COMMIT="${DEPLOY_COMMIT:-${GITHUB_SHA:-}}"
# درخت گیت این کامیت؛ در release.json نوشته می‌شود تا production بتواند محتوای آزموده‌شده را
# حتی پس از merge/squash بشناسد.
export DEPLOY_TREE="${DEPLOY_TREE:-${GITHUB_TREE:-}}"

exec bash "$SCRIPT_DIR/deploy-vps.sh" "$@"
