#!/usr/bin/env bash
# 02 — پشتیبان واقعی پیش از هر UPDATE. هیچ UPDATE‌ای اجرا نمی‌کند.
# اجرا روی VPS:  sudo -u ahanagrin bash 02-backup.sh
set -euo pipefail
: "${DATABASE_URL:?DATABASE_URL تنظیم نشده است}"
DBURL="${DATABASE_URL%%\?*}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="${BACKUP_DIR:-/var/backups/ahanagrin}/seo-sheet-black-$STAMP"
mkdir -p "$OUT"; chmod 700 "$OUT"

echo "→ پشتیبان کامل (custom format، قابل pg_restore):"
pg_dump "$DBURL" -Fc --no-owner --no-privileges -f "$OUT/full-db.dump"

echo "→ پشتیبان دیتای جدول مربوطه:"
pg_dump "$DBURL" -Fc --no-owner --no-privileges -t '"LandingPage"' -f "$OUT/landingpage.dump"

echo "→ CSV مقادیر فعلیِ دو رکورد (مبنای ROLLBACK):"
psql "$DBURL" -v ON_ERROR_STOP=1 \
  -c "\copy (SELECT id, slug, \"metaTitle\", \"metaDescription\", \"contentMd\", md5(\"contentMd\") AS content_md5, \"updatedAt\" FROM \"LandingPage\" WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه') ORDER BY slug) TO '$OUT/landing-rows.csv' WITH (FORMAT csv, HEADER true)"

echo "→ صحت‌سنجی پشتیبان:"
pg_restore -l "$OUT/full-db.dump" > "$OUT/full-db.toc"
test -s "$OUT/full-db.toc" || { echo "پشتیبان TOC خالی است!"; exit 1; }
grep -q 'TABLE DATA public LandingPage' "$OUT/full-db.toc" || { echo "جدول LandingPage در پشتیبان نیست!"; exit 1; }
[ "$(wc -l < "$OUT/landing-rows.csv")" -ge 3 ] || { echo "CSV کمتر از دو رکورد دارد!"; exit 1; }
( cd "$OUT" && sha256sum full-db.dump landingpage.dump landing-rows.csv > SHA256SUMS )

echo
echo "✓ پشتیبان در: $OUT"
ls -lh "$OUT"
echo
echo "این مسیر و SHA256SUMS را در گزارش ثبت کنید. تا تأیید نشدن، هیچ UPDATE‌ای اجرا نشود."
