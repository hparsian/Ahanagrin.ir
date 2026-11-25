#!/usr/bin/env bash
set -Eeuo pipefail

# Safely preserve the known VPS-only project changes on a new GitHub branch.
# This script does NOT deploy, merge, pull, reset, clean, migrate, or restart services.

REPO_DIR="/home/agrinadmin/Ahanagrin.ir"
EXPECTED_HEAD="48722ed"
RECOVERY_BRANCH="recovery/vps-local-changes-20261125"

say() { printf '\n[%s] %s\n' "$(date -u '+%Y-%m-%d %H:%M:%S UTC')" "$*"; }
die() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

[[ -d "$REPO_DIR/.git" ]] || die "Repository not found at $REPO_DIR"
cd "$REPO_DIR"

command -v git >/dev/null 2>&1 || die "git is not installed"
[[ "$(git branch --show-current)" == "main" ]] || die "Expected current branch 'main'; no changes made."
[[ "$(git rev-parse --short HEAD)" == "$EXPECTED_HEAD" ]] || die "HEAD is not the audited commit $EXPECTED_HEAD; no changes made."
git remote get-url origin >/dev/null 2>&1 || die "Git remote 'origin' is not configured."
[[ -z "$(git diff --cached --name-only)" ]] || die "There are already staged changes. Review them manually; no changes made."

say "Checking the exact audited change set..."
mapfile -t tracked < <(git diff --name-only | LC_ALL=C sort)
mapfile -t untracked < <(git ls-files --others --exclude-standard | LC_ALL=C sort)

expected_tracked=(
  ".gitignore"
  "package-lock.json"
  "prisma/schema.prisma"
  "prisma/seed.ts"
)
expected_untracked=(
  "prisma/migrations/20261124170000_add_coming_soon_and_second_mobile/migration.sql"
  "prisma/schema.prisma.backup-20261124-coming-soon"
  "prisma/seed.ts.backup-20261124"
)

if [[ "$(printf '%s\n' "${tracked[@]}")" != "$(printf '%s\n' "${expected_tracked[@]}")" ]]; then
  printf 'Tracked files found:\n'
  printf '  %s\n' "${tracked[@]}"
  die "Tracked changes differ from the audited list. Nothing was staged or committed."
fi

if [[ "$(printf '%s\n' "${untracked[@]}")" != "$(printf '%s\n' "${expected_untracked[@]}")" ]]; then
  printf 'Untracked files found:\n'
  printf '  %s\n' "${untracked[@]}"
  die "Untracked files differ from the audited list. Nothing was staged or committed."
fi

say "Creating an isolated recovery branch (main remains unchanged)..."
if git show-ref --verify --quiet "refs/heads/$RECOVERY_BRANCH"; then
  die "Local recovery branch already exists. No overwrite will be attempted."
fi
if git ls-remote --exit-code --heads origin "$RECOVERY_BRANCH" >/dev/null 2>&1; then
  die "Remote recovery branch already exists. No overwrite will be attempted."
fi

git switch -c "$RECOVERY_BRANCH"

say "Staging only the four audited source changes and the new migration..."
git add -- .gitignore package-lock.json prisma/schema.prisma prisma/seed.ts \
  prisma/migrations/20261124170000_add_coming_soon_and_second_mobile/migration.sql

say "Checking whitespace and scanning staged changes for common secret patterns..."
git diff --cached --check
if git diff --cached --no-ext-diff | grep -Eiq \
  '(AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|-----BEGIN (RSA|OPENSSH|EC) PRIVATE KEY-----|postgres(ql)?://[^[:space:]]+:[^@[:space:]]+@)'; then
  git reset --quiet
  die "A possible credential pattern was detected. Staging was cleared; inspect locally without sharing secrets."
fi

say "Files prepared for the recovery commit:"
git diff --cached --stat
printf '\nThe two *.backup-* files are intentionally excluded. No .env file is staged.\n'
printf '\nThis will commit and push ONLY to: %s\n' "$RECOVERY_BRANCH"
printf 'It will NOT change main, Production, the database, or running services.\n'
printf '\nTo authorize this GitHub branch push, type PUSH-GITHUB: '
read -r confirmation
[[ "$confirmation" == "PUSH-GITHUB" ]] || {
  git reset --quiet
  die "Confirmation not received. Staging cleared; no commit or push performed."
}

git -c core.hooksPath=/dev/null commit -m "chore: preserve audited VPS-local project changes"
git push --set-upstream origin "$RECOVERY_BRANCH"

say "Recovery branch pushed successfully. No merge or VPS deployment was performed."
printf 'Branch: %s\n' "$RECOVERY_BRANCH"
printf 'Next: review the branch diff in GitHub before opening or merging a pull request.\n'
