#!/usr/bin/env bash
set -Eeuo pipefail

DEPLOY_ROOT=/var/www/ahanagrin
APP_ROOT="$DEPLOY_ROOT/app"
SOURCE_ROOT_INPUT="${1:-}"
EXPECTED_COMMIT="${2:-}"
[[ -n "$SOURCE_ROOT_INPUT" && -n "$EXPECTED_COMMIT" ]] || {
  printf 'Usage: sudo bash %s <build-source-path> <40-character-commit>\n' "$0" >&2
  exit 64
}
SOURCE_ROOT="$(realpath -e -- "$SOURCE_ROOT_INPUT")"
HELPER_SOURCE="$SOURCE_ROOT/deploy/ahanagrin-deploy-ops.cjs"
SUDOERS_SOURCE="$SOURCE_ROOT/deploy/ahanagrin-deploy.sudoers"
SERVICE_SOURCE="$SOURCE_ROOT/deploy/ahanagrin.service"
PUBLIC_KEY=/home/agrinadmin/ahanagrin-deploy.pub
BACKUP_ROOT=/var/backups/ahanagrin
UPLOADS=/var/lib/ahanagrin/uploads
UNIT=/etc/systemd/system/ahanagrin.service
UNIT_BACKUP=/etc/systemd/system/ahanagrin.service.pre-release-migration
UNIT_CHANGED=0

fail() {
  printf 'Migration stopped: %s\n' "$*" >&2
  exit 1
}

restore_unit() {
  if [[ "$UNIT_CHANGED" == 1 ]]; then
    cp -a "$UNIT_BACKUP" "$UNIT"
    systemctl daemon-reload
    systemctl restart ahanagrin.service || true
    UNIT_CHANGED=0
  fi
}

on_error() {
  local status=$?
  restore_unit
  printf 'Migration failed (exit %s). Existing standalone app was preserved.\n' "$status" >&2
  exit "$status"
}
trap on_error ERR

[[ "$EUID" -eq 0 ]] || fail "Run with sudo."
[[ -d "$APP_ROOT/.next/standalone" && ! -L "$APP_ROOT/.next/standalone" ]] || fail "Existing standalone directory is missing or is a symlink."
[[ -f /var/www/ahanagrin/.env && ! -L /var/www/ahanagrin/.env ]] || fail "The production .env file is missing or is a symlink."
[[ -d "$UPLOADS" && ! -L "$UPLOADS" ]] || fail "The production uploads directory is missing or is a symlink."
[[ "$SOURCE_ROOT" == /home/agrinadmin/ahanagrin-build-* ]] || fail "Build source must be under /home/agrinadmin/ahanagrin-build-<commit>."
[[ "$EXPECTED_COMMIT" =~ ^[0-9a-f]{40}$ ]] || fail "Expected commit must be a full lowercase Git SHA."
[[ -f "$HELPER_SOURCE" && -f "$SUDOERS_SOURCE" && -f "$SERVICE_SOURCE" && -f "$PUBLIC_KEY" ]] || fail "Bootstrap inputs are incomplete."
[[ "$(git -C "$SOURCE_ROOT" rev-parse HEAD)" == "$EXPECTED_COMMIT" ]] || fail "Build source commit does not match the reviewed commit."
[[ -z "$(git -C "$SOURCE_ROOT" status --porcelain)" ]] || fail "Build source worktree is not clean."
[[ "$(wc -l < "$PUBLIC_KEY")" -eq 1 ]] || fail "Deployment public key must be exactly one line."
ssh-keygen -lf "$PUBLIC_KEY" >/dev/null || fail "Deployment public key is invalid."
[[ "$(systemctl is-active ahanagrin.service)" == active ]] || fail "The existing service is not active."
curl --fail --silent --show-error --max-time 10 http://127.0.0.1:3000/ >/dev/null || fail "The existing health check failed."

for path in \
  /usr/local/sbin/ahanagrin-deploy-ops \
  /etc/sudoers.d/ahanagrin-deploy \
  /var/lib/ahanagrin-deploy \
  /var/lib/ahanagrin-deploy/.ssh/authorized_keys \
  "$DEPLOY_ROOT/current" \
  "$DEPLOY_ROOT/releases" \
  "$DEPLOY_ROOT/shared" \
  "$DEPLOY_ROOT/incoming" \
  "$UNIT_BACKUP"; do
  [[ ! -e "$path" && ! -L "$path" ]] || fail "Refusing to overwrite existing path: $path"
done
if id ahanagrin-deploy >/dev/null 2>&1 || getent group ahanagrin-deploy >/dev/null 2>&1; then
  fail "The deployment user or group already exists; inspect the partial setup before retrying."
fi

if [[ -L "$BACKUP_ROOT" || ! -d "$BACKUP_ROOT" ]]; then
  fail "Backup root must be an existing real directory."
fi
if find "$BACKUP_ROOT" -mindepth 1 -maxdepth 1 -print -quit | grep -q .; then
  fail "Backup root is not empty; inspect it before changing ownership."
fi

if find "$APP_ROOT/.next/standalone" \( -type l -o -name '.env' -o -name '.env.*' -o -name uploads \) -print -quit | grep -q .; then
  fail "Existing standalone contains a symlink or excluded sensitive data."
fi

visudo -c >/dev/null

groupadd --system ahanagrin-deploy
useradd --create-home --home-dir /var/lib/ahanagrin-deploy \
  --shell /bin/bash --gid ahanagrin-deploy ahanagrin-deploy
deploy_password="$(openssl rand -hex 32)"
printf 'ahanagrin-deploy:%s\n' "$deploy_password" | chpasswd
unset deploy_password

install -d -o ahanagrin-deploy -g ahanagrin-deploy -m 0700 /var/lib/ahanagrin-deploy/.ssh
printf 'restrict %s\n' "$(cat "$PUBLIC_KEY")" > /var/lib/ahanagrin-deploy/.ssh/authorized_keys
chown ahanagrin-deploy:ahanagrin-deploy /var/lib/ahanagrin-deploy/.ssh/authorized_keys
chmod 0600 /var/lib/ahanagrin-deploy/.ssh/authorized_keys

install -o root -g root -m 0755 "$HELPER_SOURCE" /usr/local/sbin/ahanagrin-deploy-ops
install -o root -g root -m 0440 "$SUDOERS_SOURCE" /etc/sudoers.d/ahanagrin-deploy
visudo -cf /etc/sudoers.d/ahanagrin-deploy

chown root:root "$DEPLOY_ROOT"
chmod 0755 "$DEPLOY_ROOT"
install -d -o root -g root -m 0755 "$DEPLOY_ROOT/releases" "$DEPLOY_ROOT/shared"
install -d -o root -g ahanagrin-deploy -m 2770 "$DEPLOY_ROOT/incoming"
chown root:root "$BACKUP_ROOT"
chmod 0700 "$BACKUP_ROOT"

backup_id="migration-$(date -u +%Y%m%d%H%M%S)"
/usr/local/sbin/ahanagrin-deploy-ops backup "$backup_id"
/usr/local/sbin/ahanagrin-deploy-ops verify "$backup_id"
printf 'Verified migration backup: %s\n' "$backup_id"

initial_id="initial-$(date -u +%Y%m%d%H%M%S)"
initial_release="$DEPLOY_ROOT/releases/$initial_id"
install -d -o root -g root -m 0755 "$initial_release"
cp -a "$APP_ROOT/.next/standalone/." "$initial_release/"
if [[ -d "$APP_ROOT/.next/static" ]]; then
  install -d "$initial_release/.next/static"
  cp -a "$APP_ROOT/.next/static/." "$initial_release/.next/static/"
fi
if [[ -d "$APP_ROOT/public" ]]; then
  install -d "$initial_release/public"
  cp -a "$APP_ROOT/public/." "$initial_release/public/"
fi
chown -R root:ahanagrin "$initial_release"
chmod -R u=rwX,g=rX,o= "$initial_release"
install -d -o ahanagrin -g ahanagrin -m 0750 "$initial_release/.next/cache"
chown -R ahanagrin:ahanagrin "$initial_release/.next/cache"
ln -s "$initial_release" "$DEPLOY_ROOT/current"

cp -a "$UNIT" "$UNIT_BACKUP"
install -o root -g root -m 0644 "$SERVICE_SOURCE" "$UNIT"
UNIT_CHANGED=1
systemctl daemon-reload
systemctl restart ahanagrin.service
systemctl is-active --quiet ahanagrin.service
curl --fail --silent --show-error --max-time 10 http://127.0.0.1:3000/ >/dev/null
UNIT_CHANGED=0
trap - ERR

printf 'Migration complete. Current release: %s\n' "$initial_id"
printf 'Backup verified: %s\n' "$backup_id"
printf 'Old unit backup: %s\n' "$UNIT_BACKUP"
printf 'Deployment account: ahanagrin-deploy\n'
sudo -l -U ahanagrin-deploy
