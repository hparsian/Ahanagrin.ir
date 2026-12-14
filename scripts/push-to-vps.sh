#!/usr/bin/env bash
set -euo pipefail

# اسکریپت پوش یک‌دستوری از محیط توسعه / هوش مصنوعی به VPS و سایت زنده
#
# متغیرهای لازم:
#   VPS_HOST      آی‌پی یا دامنهٔ سرور VPS (الزامی)
#   VPS_USER      نام کاربری SSH (پیش‌فرض: root)
#   VPS_PORT      پورت SSH (پیش‌فرض: 22)
#   VPS_APP_DIR   مسیر پروژه روی سرور (پیش‌فرض: /var/www/ahanagrin/app)
#   VPS_SSH_KEY   مسیر کلید خصوصی SSH (اختیاری)
#   DEPLOY_MODE   rsync | git (پیش‌فرض: rsync)
#   DEPLOY_BRANCH شاخهٔ گیت برای حالت git (پیش‌فرض: main)
#   SITE_URL      نشانی سایت زنده (پیش‌فرض: https://ahanagrin.ir)
#   RUN_SEED      0 یا 1 (پیش‌فرض: 0)
#   SKIP_BACKUP   0 یا 1 (پیش‌فرض: 0)
#   SKIP_CHECKS   0 یا 1 (پیش‌فرض: 0)

VPS_HOST="${VPS_HOST:-}"
VPS_USER="${VPS_USER:-root}"
VPS_PORT="${VPS_PORT:-22}"
VPS_APP_DIR="${VPS_APP_DIR:-/var/www/ahanagrin/app}"
VPS_SSH_KEY="${VPS_SSH_KEY:-}"
DEPLOY_MODE="${DEPLOY_MODE:-rsync}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
SITE_URL="${SITE_URL:-https://ahanagrin.ir}"
RUN_SEED="${RUN_SEED:-0}"
SKIP_BACKUP="${SKIP_BACKUP:-0}"
SKIP_CHECKS="${SKIP_CHECKS:-0}"
DRY_RUN=0

for arg in "$@"; do
  case "$arg" in
    --dry-run)
      DRY_RUN=1
      ;;
    --git)
      DEPLOY_MODE="git"
      ;;
    --rsync)
      DEPLOY_MODE="rsync"
      ;;
    --seed)
      RUN_SEED=1
      ;;
    --skip-backup)
      SKIP_BACKUP=1
      ;;
    --skip-checks)
      SKIP_CHECKS=1
      ;;
    *)
      echo "Unknown flag: $arg" >&2
      exit 1
      ;;
  esac
done

ENABLE_DIRECT_VPS_DEPLOY="${ENABLE_DIRECT_VPS_DEPLOY:-0}"

if [[ "$DRY_RUN" != "1" && "$ENABLE_DIRECT_VPS_DEPLOY" != "1" ]]; then
  cat >&2 <<'EOF'
خطا: استقرار مستقیم از محیط محلی به سرور زنده (Production) به‌صورت پیش‌فرض غیرفعال شده است.
مسیر استاندارد و ایمن:
  ۱) کار روی شاخهٔ مجزا / PR و بررسی کامل خطاها و تست‌های E2E در GitHub Actions (`e2e.yml`)
  ۲) ادغام در شاخهٔ main تا گردش‌کار `deploy-vps.yml` پس از عبور build و e2e استقرار اتمیک را انجام دهد.

فقط در شرایط اضطراری و با تأیید صریح، متغیر زیر را تنظیم کنید:
  ENABLE_DIRECT_VPS_DEPLOY=1 VPS_HOST=... bash scripts/push-to-vps.sh
EOF
  exit 1
fi

if [[ -z "$VPS_HOST" ]]; then
  cat >&2 <<'EOF'
خطا: متغیر محیطی VPS_HOST تنظیم نشده است.
نمونه اجرای آزمایشی (dry-run):
  VPS_HOST="203.0.113.10" VPS_USER="root" bash scripts/push-to-vps.sh --dry-run
EOF
  exit 1
fi

SSH_OPTS=(-4 -p "$VPS_PORT" -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o GSSAPIAuthentication=no -o IPQoS=none -o Compression=no -o ConnectTimeout=20 -o ServerAliveInterval=10 -o ServerAliveCountMax=6 -o TCPKeepAlive=yes)
if [[ -n "$VPS_SSH_KEY" ]]; then
  SSH_OPTS+=(-i "$VPS_SSH_KEY")
fi

REMOTE="$VPS_USER@$VPS_HOST"

if [[ "$SKIP_CHECKS" != "1" ]]; then
  echo "▸ اجرای بررسی‌های پیش از پوش (typecheck + lint + test)..."
  if [[ "$DRY_RUN" == "1" ]]; then
    echo "[dry-run] npm run typecheck && npm run lint && npm test"
  else
    npm run typecheck
    npm run lint
    npm test
  fi
fi

if [[ "$DEPLOY_MODE" == "git" ]]; then
  echo "▸ پوش شاخهٔ $DEPLOY_BRANCH به مخزن گیت و استقرار روی $REMOTE..."
  if [[ "$DRY_RUN" == "1" ]]; then
    echo "[dry-run] git push origin $DEPLOY_BRANCH"
    echo "[dry-run] ssh ${SSH_OPTS[*]} $REMOTE 'cd $VPS_APP_DIR && RUN_SEED=$RUN_SEED SKIP_BACKUP=$SKIP_BACKUP SITE_URL=$SITE_URL bash deploy/deploy-vps.sh'"
  else
    git push origin "$DEPLOY_BRANCH"
    ssh "${SSH_OPTS[@]}" "$REMOTE" \
      "cd '$VPS_APP_DIR' && EXTRA_ARGS=(); [[ '$RUN_SEED' == '1' ]] && EXTRA_ARGS+=(--seed); [[ '$SKIP_BACKUP' == '1' ]] && EXTRA_ARGS+=(--skip-backup); if [[ \$(id -u) -eq 0 ]]; then /usr/bin/bash deploy/deploy-vps.sh --site-url '$SITE_URL' \"\${EXTRA_ARGS[@]}\"; else sudo -n /usr/bin/bash deploy/deploy-vps.sh --site-url '$SITE_URL' \"\${EXTRA_ARGS[@]}\"; fi"
  fi
else
  echo "▸ همگام‌سازی کامل مخزن با $REMOTE:$VPS_APP_DIR (حالت rsync)..."
  RSYNC_SSH="ssh -4 -p $VPS_PORT -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o GSSAPIAuthentication=no -o IPQoS=none -o Compression=no -o ConnectTimeout=20 -o ServerAliveInterval=10 -o ServerAliveCountMax=6 -o TCPKeepAlive=yes"
  if [[ -n "$VPS_SSH_KEY" ]]; then
    RSYNC_SSH="$RSYNC_SSH -i $VPS_SSH_KEY"
  fi
  RSYNC_EXCLUDES=(
    --exclude ".git"
    --exclude "node_modules"
    --exclude ".next"
    --exclude ".next-dev"
    --exclude ".env"
    --exclude ".env.*"
    --exclude "!.env.example"
    --exclude ".uploads"
    --exclude "storage"
    --exclude "public/media"
    --exclude "test-results"
    --exclude "playwright-report"
  )

  if [[ "$DRY_RUN" == "1" ]]; then
    echo "[dry-run] ssh ${SSH_OPTS[*]} $REMOTE 'mkdir -p $VPS_APP_DIR'"
    echo "[dry-run] rsync -az --partial --timeout=45 --delete -e \"$RSYNC_SSH\" ${RSYNC_EXCLUDES[*]} ./ $REMOTE:$VPS_APP_DIR/"
    echo "[dry-run] ssh ${SSH_OPTS[*]} $REMOTE 'cd $VPS_APP_DIR && bash deploy/deploy-vps.sh --skip-git --site-url $SITE_URL'"
  else
    ssh "${SSH_OPTS[@]}" "$REMOTE" "sudo -n mkdir -p '$VPS_APP_DIR' 2>/dev/null || mkdir -p '$VPS_APP_DIR'; sudo -n chown -R \$(id -un):\$(id -gn) '$VPS_APP_DIR' 2>/dev/null || true"
    rsync -az --partial --timeout=45 --delete -e "$RSYNC_SSH" "${RSYNC_EXCLUDES[@]}" ./ "$REMOTE:$VPS_APP_DIR/"
    ssh "${SSH_OPTS[@]}" "$REMOTE" \
      "cd '$VPS_APP_DIR' && chmod +x deploy/deploy-vps.sh && EXTRA_ARGS=(); [[ '$RUN_SEED' == '1' ]] && EXTRA_ARGS+=(--seed); [[ '$SKIP_BACKUP' == '1' ]] && EXTRA_ARGS+=(--skip-backup); if [[ \$(id -u) -eq 0 ]]; then /usr/bin/bash deploy/deploy-vps.sh --skip-git --site-url '$SITE_URL' \"\${EXTRA_ARGS[@]}\"; else sudo -n /usr/bin/bash deploy/deploy-vps.sh --skip-git --site-url '$SITE_URL' \"\${EXTRA_ARGS[@]}\"; fi"
  fi
fi

if [[ "$DRY_RUN" != "1" ]]; then
  echo "▸ بررسی نهایی سایت زنده ($SITE_URL/api/health)..."
  curl -fsS --max-time 15 "$SITE_URL/api/health" && echo ""
fi
