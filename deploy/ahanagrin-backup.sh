#!/usr/bin/env bash
# پشتیبان‌گیری و اعتبارسنجی غیرمخرب PostgreSQL و فایل‌های آپلودی آهن آگرین
# مسیر پیشنهادی نصب: /usr/local/bin/ahanagrin-backup.sh (chmod 750، مالک root)
set -Eeuo pipefail
cd /

DB_NAME="${DB_NAME:-ahanagrin_db}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/ahanagrin}"
UPLOADS_PARENT="${UPLOADS_PARENT:-/var/lib/ahanagrin}"
UPLOADS_DIR_NAME="${UPLOADS_DIR_NAME:-uploads}"
RETENTION_COUNT="${RETENTION_COUNT:-14}"

STAMP="$(date +%F-%H%M%S)"
DB_FILE="${BACKUP_DIR}/db-${STAMP}.dump"
DB_SHA="${DB_FILE}.sha256"
UPLOADS_FILE="${BACKUP_DIR}/uploads-${STAMP}.tar.gz"
UPLOADS_SHA="${UPLOADS_FILE}.sha256"

mkdir -p "${BACKUP_DIR}"
chmod 0700 "${BACKUP_DIR}"

echo "[1/4] Taking PostgreSQL custom-format backup of '${DB_NAME}'..."
sudo -u postgres pg_dump -Fc --no-owner --no-acl "${DB_NAME}" > "${DB_FILE}"
test -s "${DB_FILE}"

echo "[2/4] Verifying PostgreSQL backup archive readability..."
pg_restore --list "${DB_FILE}" > /dev/null
sha256sum "${DB_FILE}" > "${DB_SHA}"

echo "[3/4] Archiving uploads directory '${UPLOADS_PARENT}/${UPLOADS_DIR_NAME}'..."
tar -czf "${UPLOADS_FILE}" -C "${UPLOADS_PARENT}" "${UPLOADS_DIR_NAME}"
tar -tzf "${UPLOADS_FILE}" > /dev/null
sha256sum "${UPLOADS_FILE}" > "${UPLOADS_SHA}"

chmod 0600 "${DB_FILE}" "${DB_SHA}" "${UPLOADS_FILE}" "${UPLOADS_SHA}"

echo "[4/4] Applying retention (keeping latest ${RETENTION_COUNT} backups)..."
ls -1t "${BACKUP_DIR}"/db-*.dump 2>/dev/null | tail -n +"$((RETENTION_COUNT + 1))" | xargs -r rm -f
ls -1t "${BACKUP_DIR}"/db-*.dump.sha256 2>/dev/null | tail -n +"$((RETENTION_COUNT + 1))" | xargs -r rm -f
ls -1t "${BACKUP_DIR}"/uploads-*.tar.gz 2>/dev/null | tail -n +"$((RETENTION_COUNT + 1))" | xargs -r rm -f
ls -1t "${BACKUP_DIR}"/uploads-*.tar.gz.sha256 2>/dev/null | tail -n +"$((RETENTION_COUNT + 1))" | xargs -r rm -f

echo "Backup & verification completed successfully:"
ls -lh "${DB_FILE}" "${UPLOADS_FILE}"
