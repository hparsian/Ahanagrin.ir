#!/usr/bin/env bash
# 05 — اجرای ROLLBACK دقیق از CSV پشتیبانِ مرحلهٔ 02.
# استفاده:  bash 05-rollback.sh /var/backups/ahanagrin/seo-sheet-black-<STAMP>/landing-rows.csv
# پیش‌نیاز: DATABASE_URL در محیط تنظیم باشد. این اسکریپت فقط دو رکورد ثبت‌شده در CSV را برمی‌گرداند.
set -euo pipefail
CSV="${1:?مسیر landing-rows.csv را به‌عنوان آرگومان بدهید}"
: "${DATABASE_URL:?DATABASE_URL تنظیم نشده است}"
DBURL="${DATABASE_URL%%\?*}"
[ -r "$CSV" ] || { echo "فایل CSV خواندنی نیست: $CSV"; exit 1; }
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "→ بازگشت از: $CSV"
sed "s#__CSV__#${CSV}#" "$HERE/05-rollback.sql" | psql "$DBURL" -v ON_ERROR_STOP=1

echo
echo "→ وضعیت پس از بازگشت:"
psql "$DBURL" -v ON_ERROR_STOP=1 -c \
  'SELECT slug, "metaTitle", md5("contentMd") AS content_md5 FROM "LandingPage" WHERE slug IN ('"'"'قیمت-ورق-سیاه'"'"','"'"'خرید-ورق-سیاه'"'"') ORDER BY slug;'
