#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
APP_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
cd "$APP_ROOT"

if [[ ! -f "$APP_ROOT/.env" ]]; then
  echo "خطا: فایل .env نسخهٔ فعال پیدا نشد." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
source "$APP_ROOT/.env"
set +a

export NODE_PATH="$APP_ROOT/node_modules${NODE_PATH:+:$NODE_PATH}"
exec "$SCRIPT_DIR/node_modules/.bin/tsx" "$APP_ROOT/scripts/import-deck-products.ts"
