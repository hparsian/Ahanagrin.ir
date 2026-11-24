#!/usr/bin/env bash
# Read-only Ahan Agrin deployment audit.
# This script never prints .env contents and never changes files or services.
set -u

APP_DIR="${APP_DIR:-/home/agrinadmin/Ahanagrin.ir}"
PROD_DIR="${PROD_DIR:-/var/www/ahanagrin/app}"
SERVICE="${SERVICE:-ahanagrin}"

section() { printf '\n===== %s =====\n' "$1"; }

section "HOST"
hostname 2>/dev/null || true
date -u '+UTC %Y-%m-%d %H:%M:%S' 2>/dev/null || true
uname -a 2>/dev/null || true

section "LOCAL REPOSITORY"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" status --short --branch 2>&1 || true
  printf '\n-- HEAD --\n'
  git -C "$APP_DIR" log -1 --format='%h %s' 2>&1 || true
  printf '\n-- changed tracked files --\n'
  git -C "$APP_DIR" diff --name-only 2>&1 || true
  printf '\n-- untracked files --\n'
  git -C "$APP_DIR" ls-files --others --exclude-standard 2>&1 || true
else
  printf 'Repository not found at configured path: %s\n' "$APP_DIR"
fi

section "LOCAL MIGRATION FILE NAMES"
if [ -d "$APP_DIR/prisma/migrations" ]; then
  find "$APP_DIR/prisma/migrations" -mindepth 2 -maxdepth 2 -type f -name migration.sql -printf '%P\n' 2>/dev/null | sort
else
  printf 'No migrations directory found.\n'
fi

section "PRODUCTION PATH METADATA"
for path in /var/www/ahanagrin "$PROD_DIR" /var/www/ahanagrin/.env "$PROD_DIR/.env" /var/lib/ahanagrin/uploads; do
  if [ -e "$path" ] || [ -L "$path" ]; then
    stat -c '%A %U:%G %n' "$path" 2>/dev/null || ls -ld "$path" 2>/dev/null || true
  else
    printf 'MISSING %s\n' "$path"
  fi
done

section "SYSTEMD SERVICE (SAFE PROPERTIES ONLY)"
if command -v systemctl >/dev/null 2>&1; then
  systemctl is-active "$SERVICE" 2>&1 || true
  systemctl show "$SERVICE" \
    -p User -p Group -p WorkingDirectory -p ExecStart -p EnvironmentFiles -p FragmentPath \
    --no-pager 2>&1 || true
else
  printf 'systemctl not available.\n'
fi

section "WEB AND DATABASE SERVICE STATUS"
if command -v systemctl >/dev/null 2>&1; then
  printf 'nginx: '
  systemctl is-active nginx 2>&1 || true
  printf 'postgresql: '
  systemctl is-active postgresql 2>&1 || true
fi
if command -v psql >/dev/null 2>&1; then
  psql --version 2>&1 || true
fi
if command -v pg_isready >/dev/null 2>&1; then
  pg_isready 2>&1 || true
fi

section "LOCAL HTTP HEALTH CHECK"
if command -v curl >/dev/null 2>&1; then
  curl --max-time 5 -sS -o /dev/null -w 'HTTP %{http_code}\n' http://127.0.0.1:3000/ 2>&1 || true
else
  printf 'curl not available.\n'
fi

section "BACKUP FILE METADATA (NO CONTENTS)"
for dir in /home/agrinadmin/backups /var/backups/ahanagrin; do
  if [ -d "$dir" ]; then
    printf '%s\n' "-- $dir --"
    find "$dir" -maxdepth 1 -type f -printf '%TY-%Tm-%Td %TH:%TM %s bytes %f\n' 2>/dev/null | sort | tail -n 20
  else
    printf 'MISSING %s\n' "$dir"
  fi
done

section "END"
printf 'Read-only audit completed. No .env values, passwords, tokens, or database contents were printed.\n'
