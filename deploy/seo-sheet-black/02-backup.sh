#!/usr/bin/env bash
# 02 — پشتیبان واقعی پیش از هر UPDATE. هیچ UPDATE‌ای روی دیتابیس اجرا نمی‌کند.
#
# اجرا (با کاربر سرویس، نه root):
#   sudo -u ahanagrin env DATABASE_URL="$( ... )" bash 02-backup.sh
#
# متغیرهای اختیاری:
#   BACKUP_DIR       مسیر پایهٔ پشتیبان (پیش‌فرض: /var/backups/ahanagrin)
#   MIN_FREE_MB      حداقل فضای آزاد مورد نیاز به مگابایت (پیش‌فرض: 256)
#   ALLOW_ROOT=1     اجازهٔ اجرا با root (فایل‌ها root-owned می‌شوند؛ rollback بعدی ممکن است نخواند)
#   STAMP_OVERRIDE   فقط برای تست: زمان پوشه را ثابت می‌کند
#
# هیچ‌گاه مقدار DATABASE_URL در خروجی چاپ نمی‌شود و به آرگومان هیچ فرمانی هم داده نمی‌شود؛
# اتصال از طریق متغیرهای محیطی PG* (که فقط برای همین پردازه و root خواندنی است) منتقل می‌شود.
set -euo pipefail
umask 077

BACKUP_BASE="${BACKUP_DIR:-/var/backups/ahanagrin}"
STAMP="${STAMP_OVERRIDE:-$(date -u +%Y%m%dT%H%M%SZ)}"
OUT="$BACKUP_BASE/seo-sheet-black-$STAMP"
MIN_FREE_MB="${MIN_FREE_MB:-256}"

fail() { echo "خطا: $*" >&2; exit 1; }

[[ "$MIN_FREE_MB" =~ ^[0-9]+$ ]] || fail "MIN_FREE_MB باید عدد صحیح (مگابایت) باشد، مثلاً MIN_FREE_MB=256"

# ۱) کاربر اجرا: root فایل‌های ۶۰۰ و پوشهٔ ۷۰۰ را root-owned می‌کند و 05-rollback بعدی
#    با کاربر سرویس نمی‌تواند CSV را بخواند؛ پس به‌صورت پیش‌فرض رد می‌شود.
if [[ "${EUID}" -eq 0 && "${ALLOW_ROOT:-0}" != "1" ]]; then
  fail "این اسکریپت را با کاربر سرویس اجرا کنید، نه root: sudo -u ahanagrin bash 02-backup.sh (برای اجبار: ALLOW_ROOT=1)"
fi

[[ -n "${DATABASE_URL:-}" ]] || fail "DATABASE_URL تنظیم نشده است"

# ۲) تجزیهٔ رشتهٔ اتصال به PG* — مقدار خام هرگز در argv قرار نمی‌گیرد
# فقط %XX معتبر decode می‌شود؛ % تنها یا ناقص دست‌نخورده می‌ماند (رمزهایی مثل pa%zz)
urldecode() {
  local rest="$1" out=""
  while [[ "$rest" == *"%"* ]]; do
    out+="${rest%%\%*}"
    rest="${rest#*\%}"
    if [[ "$rest" =~ ^[0-9A-Fa-f]{2} ]]; then
      out+="$(printf "\\x${rest:0:2}")"
      rest="${rest:2}"
    else
      out+="%"
    fi
  done
  printf '%s' "$out$rest"
}

query=""
if [[ "$DATABASE_URL" == *"?"* ]]; then
  query="${DATABASE_URL#*\?}"
fi
url="${DATABASE_URL%%\?*}"
[[ "$url" == *"://"* ]] || fail "DATABASE_URL باید با postgresql:// شروع شود"
rest="${url#*://}"
[[ "$rest" == *"@"* ]] || fail "DATABASE_URL فاقد بخش user:pass@host است"
creds="${rest%@*}"
hostpart="${rest##*@}"
[[ "$hostpart" == */* ]] || fail "DATABASE_URL فاقد نام دیتابیس است"

PGUSER="$(urldecode "${creds%%:*}")"
if [[ "$creds" == *:* ]]; then PGPASSWORD="$(urldecode "${creds#*:}")"; else PGPASSWORD=""; fi
hostport="${hostpart%%/*}"
PGDATABASE="$(urldecode "${hostpart#*/}")"

# هاست: نام/IPv4، یا IPv6 داخل براکت ([2001:db8::1]:5432). PGHOST باید بدون براکت باشد.
host_raw="$hostport"
if [[ "$hostport" == \[* ]]; then
  host_raw="${hostport#\[}"
  host_raw="${host_raw%%\]*}"
  after="${hostport#*\]}"
  PGPORT="${after#:}"
  [[ -n "$PGPORT" ]] || PGPORT=5432
elif [[ "$hostport" == *:* ]]; then
  host_raw="${hostport%:*}"
  PGPORT="${hostport##*:}"
else
  PGPORT=5432
fi
PGHOST="$(urldecode "$host_raw")"

[[ -n "$PGUSER" && -n "$PGDATABASE" && -n "$PGHOST" ]] || fail "رشتهٔ اتصال ناقص است"
[[ "$PGPORT" =~ ^[0-9]+$ ]] || fail "پورت اتصال در DATABASE_URL معتبر نیست"

export PGUSER PGPASSWORD PGHOST PGPORT PGDATABASE
export PGCONNECT_TIMEOUT="${PGCONNECT_TIMEOUT:-10}"
# الزام TLS از query به PGSSLMODE منتقل می‌شود تا با حذف query از دست نرود
if [[ "$query" == *"sslmode="* ]]; then
  PGSSLMODE="$(urldecode "${query#*sslmode=}")"
  PGSSLMODE="${PGSSLMODE%%&*}"
  if [[ -n "$PGSSLMODE" ]]; then
    export PGSSLMODE
  fi
fi
unset DATABASE_URL

command -v pg_dump >/dev/null 2>&1 || fail "pg_dump نصب نیست (کلاینت PostgreSQL لازم است: postgresql-client)"
command -v pg_restore >/dev/null 2>&1 || fail "pg_restore نصب نیست (postgresql-client)"
command -v psql >/dev/null 2>&1 || fail "psql نصب نیست (postgresql-client)"

# ۳) جلوگیری از بازنویسی: مسیر نهایی نباید وجود داشته باشد
if [[ -e "$OUT" || -L "$OUT" ]]; then
  fail "پوشهٔ مقصد از قبل وجود دارد و بازنویسی نمی‌شود: $OUT"
fi
[[ -d "$BACKUP_BASE" ]] || mkdir -p -- "$BACKUP_BASE" || fail "ساخت مسیر پایه ناموفق بود: $BACKUP_BASE"

# ۴) فضای دیسک: حداقل MIN_FREE_MB و در صورت امکان دو برابر حجم دیتابیس + ۶۴ مگابایت
avail_kb="$(df -Pk -- "$BACKUP_BASE" | awk 'NR==2 {print $4}')"
[[ "$avail_kb" =~ ^[0-9]+$ ]] || fail "خواندن فضای آزاد دیسک ناموفق بود: $BACKUP_BASE"
need_kb=$(( MIN_FREE_MB * 1024 ))
db_bytes="$(psql -X -q -A -t -c 'SELECT pg_database_size(current_database())' 2>/dev/null || true)"
if [[ "$db_bytes" =~ ^[0-9]+$ ]]; then
  # حجم دیتابیس به بایت است؛ فضای لازم ≈ دو برابر حجم + ۶۴ مگابایت
  db_need_kb=$(( db_bytes / 1024 * 2 + 65536 ))
  if (( db_need_kb > need_kb )); then
    need_kb=$db_need_kb
  fi
fi
(( avail_kb >= need_kb )) || fail "فضای دیسک کافی نیست: ${avail_kb}KB آزاد، ${need_kb}KB لازم در $BACKUP_BASE"

# ۵) ساخت اتمیک پوشه: mkdir بدون -p و بدون اجازهٔ بازنویسی
CREATED=0
SUCCESS=0
cleanup() {
  local rc=$?
  if (( rc != 0 )) && [[ "$CREATED" == "1" ]] && [[ "$SUCCESS" != "1" ]]; then
    echo "→ پاک‌سازی فایل‌های ناقصِ همین اجرا: $OUT" >&2
    rm -rf -- "$OUT"
  fi
  return $rc
}
trap cleanup EXIT
mkdir -- "$OUT" || fail "ساخت پوشهٔ پشتیبان ناموفق بود: $OUT"
CREATED=1
chmod 700 -- "$OUT"

echo "→ پشتیبان کامل (custom format، قابل pg_restore):"
pg_dump -Fc --no-owner --no-privileges -f "$OUT/full-db.dump"

echo "→ CSV مقادیر فعلیِ دو رکورد (مبنای ROLLBACK):"
psql -X -q -v ON_ERROR_STOP=1 \
  -c "\copy (SELECT id, slug, \"metaTitle\", \"metaDescription\", \"contentMd\", md5(\"contentMd\") AS content_md5, \"updatedAt\" FROM \"LandingPage\" WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه') ORDER BY slug) TO '$OUT/landing-rows.csv' WITH (FORMAT csv, HEADER true)"

echo "→ صحت‌سنجی پشتیبان:"
pg_restore -l -- "$OUT/full-db.dump" > "$OUT/full-db.toc"
test -s "$OUT/full-db.toc" || fail "TOC خالی است؛ dump معتبر نیست"
grep -q 'LandingPage' "$OUT/full-db.toc" || fail "جدول LandingPage در پشتیبان نیست"
[ "$(wc -l < "$OUT/landing-rows.csv")" -ge 3 ] || fail "CSV کمتر از دو رکورد دارد"
( cd -- "$OUT" && sha256sum full-db.dump landing-rows.csv > SHA256SUMS )
chmod 600 -- "$OUT"/* 2>/dev/null || true

SUCCESS=1
echo
echo "✓ پشتیبان در: $OUT"
ls -lh -- "$OUT"
echo
echo "این مسیر و SHA256SUMS را در گزارش ثبت کنید. تا تأیید نشدن، هیچ UPDATE‌ای اجرا نشود."
