#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
APP_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
cd "$APP_ROOT"

if [[ ! -f "$APP_ROOT/.env" ]]; then
  echo "خطا: فایل .env نسخهٔ فعال پیدا نشد." >&2
  exit 1
fi

export NODE_PATH="$APP_ROOT/node_modules"
node - "$APP_ROOT/.env" "$SCRIPT_DIR/node_modules/.bin/tsx" "$APP_ROOT/scripts/import-deck-products.ts" <<'NODE'
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
const [envPath, executable, scriptPath] = process.argv.slice(2);
const source = fs.readFileSync(envPath, "utf8");
for (const rawLine of source.split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith("#")) continue;
  const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
  if (!match || match[1] === "NODE_OPTIONS" || process.env[match[1]] !== undefined) continue;
  let value = match[2].trim();
  if (value.startsWith('"') && value.lastIndexOf('"') > 0) {
    value = value.slice(1, value.lastIndexOf('"'))
      .replace(/\\n/g, "\n").replace(/\\r/g, "\r")
      .replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  } else if (value.startsWith("'") && value.lastIndexOf("'") > 0) {
    value = value.slice(1, value.lastIndexOf("'"));
  } else {
    value = value.replace(/\s+#.*$/, "").trim();
  }
  process.env[match[1]] = value;
}
// Do not pass Node or dynamic-loader overrides to the importer process.
const childEnv = { ...process.env };
delete childEnv.NODE_OPTIONS;
for (const key of Object.keys(childEnv)) {
  if (key.startsWith("LD_") || key.startsWith("DYLD_")) delete childEnv[key];
}
const result = spawnSync(executable, [scriptPath], { stdio: "inherit", env: childEnv });
if (result.error) throw result.error;
process.exit(result.status === null ? 1 : result.status);
NODE
