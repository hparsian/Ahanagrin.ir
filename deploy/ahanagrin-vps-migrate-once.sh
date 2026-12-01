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
    if ! cp -a "$UNIT_BACKUP" "$UNIT"; then
      printf 'Could not restore the previous systemd unit.\n' >&2
      return 1
    fi
    if ! systemctl daemon-reload; then
      printf 'Could not reload systemd after restoring the previous unit.\n' >&2
      return 1
    fi
    if ! systemctl restart ahanagrin.service; then
      printf 'Could not restart the service with the previous unit.\n' >&2
      return 1
    fi
    UNIT_CHANGED=0
    if ! systemctl is-active --quiet ahanagrin.service; then
      printf 'The service is not active after restoring the previous unit.\n' >&2
      return 1
    fi
    if ! node "$HELPER_SOURCE" check-health "$initial_id"; then
      printf 'Health Check failed after restoring the previous unit.\n' >&2
      return 1
    fi
  fi
}

ensure_directory() {
  local path=$1 owner=$2 group=$3 mode=$4
  if [[ -e "$path" || -L "$path" ]]; then
    [[ -d "$path" && ! -L "$path" ]] || fail "Expected a real directory: $path"
    [[ "$(stat -c '%U:%G' "$path")" == "$owner:$group" ]] ||
      fail "Unexpected ownership on $path."
    [[ "$(stat -c '%a' "$path")" == "$mode" ]] || chmod "$mode" "$path"
  else
    install -d -o "$owner" -g "$group" -m "$mode" "$path"
  fi
}

on_error() {
  local status=$?
  trap - ERR
  if [[ "$UNIT_CHANGED" == 1 ]]; then
    if restore_unit; then
      printf 'Migration failed (exit %s); previous unit restored and health-checked.\n' "$status" >&2
    else
      printf 'Migration failed (exit %s); automatic rollback FAILED. Inspect systemd and Health Check immediately.\n' "$status" >&2
    fi
  else
    printf 'Migration failed (exit %s). Existing standalone app was preserved.\n' "$status" >&2
  fi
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

for path in "$DEPLOY_ROOT/current" "$UNIT_BACKUP"; do
  [[ ! -e "$path" && ! -L "$path" ]] || fail "Refusing to overwrite existing path: $path"
done

if [[ -L "$BACKUP_ROOT" || ! -d "$BACKUP_ROOT" ]]; then
  fail "Backup root must be an existing real directory."
fi
if find "$BACKUP_ROOT" -type l -print -quit | grep -q .; then
  fail "Backup root contains a symlink; inspect it before changing ownership."
fi
if [[ -d "$DEPLOY_ROOT/releases" ]] &&
  [[ -n "$(find "$DEPLOY_ROOT/releases" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  fail "The releases directory is not empty; inspect the partial setup before retrying."
fi
if [[ -d "$DEPLOY_ROOT/incoming" ]] &&
  [[ -n "$(find "$DEPLOY_ROOT/incoming" -mindepth 1 -maxdepth 1 -print -quit)" ]]; then
  fail "The incoming directory is not empty; inspect the partial setup before retrying."
fi

if find "$APP_ROOT/.next/standalone" \( -type l -o -name '.env' -o -name '.env.*' -o -name uploads \) -print -quit | grep -q .; then
  fail "Existing standalone contains a symlink or excluded sensitive data."
fi

visudo -c >/dev/null

if id ahanagrin-deploy >/dev/null 2>&1; then
  IFS=: read -r _ _ deploy_uid deploy_gid _ deploy_home deploy_shell < <(getent passwd ahanagrin-deploy)
  [[ "$deploy_home" == /var/lib/ahanagrin-deploy && "$deploy_shell" == /bin/bash ]] ||
    fail "Existing deployment account has an unexpected home or shell."
  [[ "$(getent group ahanagrin-deploy | cut -d: -f3)" == "$deploy_gid" ]] ||
    fail "Existing deployment account does not use its dedicated primary group."
  [[ "$(id -nG ahanagrin-deploy)" == ahanagrin-deploy ]] ||
    fail "Existing deployment account belongs to unexpected supplementary groups."
else
  getent group ahanagrin-deploy >/dev/null 2>&1 &&
    fail "Deployment group exists without its expected account."
  groupadd --system ahanagrin-deploy
  useradd --create-home --home-dir /var/lib/ahanagrin-deploy \
    --shell /bin/bash --gid ahanagrin-deploy ahanagrin-deploy
  deploy_password="$(openssl rand -hex 32)"
  printf 'ahanagrin-deploy:%s\n' "$deploy_password" | chpasswd
  unset deploy_password
fi

ensure_directory /var/lib/ahanagrin-deploy ahanagrin-deploy ahanagrin-deploy 750
ensure_directory /var/lib/ahanagrin-deploy/.ssh ahanagrin-deploy ahanagrin-deploy 700
expected_authorized_key="restrict $(cat "$PUBLIC_KEY")"
authorized_keys=/var/lib/ahanagrin-deploy/.ssh/authorized_keys
if [[ -e "$authorized_keys" || -L "$authorized_keys" ]]; then
  [[ -f "$authorized_keys" && ! -L "$authorized_keys" ]] ||
    fail "Deployment authorized_keys is not a regular file."
  [[ "$(stat -c '%U:%G:%a' "$authorized_keys")" == ahanagrin-deploy:ahanagrin-deploy:600 ]] ||
    fail "Deployment authorized_keys has unexpected ownership or permissions."
  grep -Fxq "$expected_authorized_key" "$authorized_keys" ||
    fail "Deployment authorized_keys does not contain the expected restricted key."
else
  printf '%s\n' "$expected_authorized_key" > "$authorized_keys"
  chown ahanagrin-deploy:ahanagrin-deploy "$authorized_keys"
  chmod 0600 "$authorized_keys"
fi

for path in /usr/local/sbin/ahanagrin-deploy-ops /etc/sudoers.d/ahanagrin-deploy; do
  if [[ -e "$path" || -L "$path" ]]; then
    [[ -f "$path" && ! -L "$path" ]] || fail "Refusing to replace non-regular path: $path"
    [[ "$(stat -c '%U:%G' "$path")" == root:root ]] || fail "Unexpected owner for $path"
  fi
done

install -o root -g root -m 0755 "$HELPER_SOURCE" /usr/local/sbin/ahanagrin-deploy-ops
install -o root -g root -m 0440 "$SUDOERS_SOURCE" /etc/sudoers.d/ahanagrin-deploy
visudo -cf /etc/sudoers.d/ahanagrin-deploy

chown root:root "$DEPLOY_ROOT"
chmod 0755 "$DEPLOY_ROOT"
ensure_directory "$DEPLOY_ROOT/releases" root root 755
ensure_directory "$DEPLOY_ROOT/shared" root root 755
ensure_directory "$DEPLOY_ROOT/incoming" root ahanagrin-deploy 2770
chown root:root "$BACKUP_ROOT"
chmod 0700 "$BACKUP_ROOT"

backup_id="migration-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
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
node "$HELPER_SOURCE" check-health "$initial_id"
UNIT_CHANGED=0
trap - ERR

printf 'Migration complete. Current release: %s\n' "$initial_id"
printf 'Backup verified: %s\n' "$backup_id"
printf 'Old unit backup: %s\n' "$UNIT_BACKUP"
printf 'Deployment account: ahanagrin-deploy\n'
sudo -l -U ahanagrin-deploy
