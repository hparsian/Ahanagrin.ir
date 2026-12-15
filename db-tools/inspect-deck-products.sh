#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
APP_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
export PATH="$SCRIPT_DIR/node_modules/.bin:$APP_ROOT/node_modules/.bin:$PATH"
export NODE_PATH="$APP_ROOT/node_modules:$SCRIPT_DIR/node_modules${NODE_PATH:+:$NODE_PATH}"
exec "$SCRIPT_DIR/node_modules/.bin/tsx" "$APP_ROOT/scripts/inspect-deck-products.ts" "$@"
