#!/usr/bin/env bash
# ==============================================================================
# Skrip Backup Otomatis Basis Data MySQL - Sosmas Emergency Fundraising System
# Menyimpan dump terkompresi (.sql.gz) dan membersihkan cadangan > 30 hari
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
BACKUP_DIR="$BACKEND_DIR/backups"
TIMESTAMP="$(date +"%Y%m%d_%H%M%S")"

# Baca konfigurasi dari .env jika ada
if [ -f "$BACKEND_DIR/.env" ]; then
  # Ekstrak nilai DATABASE_URL jika ada
  DB_URL=$(grep -E "^DATABASE_URL=" "$BACKEND_DIR/.env" | cut -d '=' -f2- | tr -d '"' || true)
fi

# Parsing kredensial (default: localhost:3306, user root, db sosmas_charity_db)
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-3306}"
DB_USER="${DB_USER:-root}"
DB_PASS="${DB_PASS:-}"
DB_NAME="${DB_NAME:-sosmas_charity_db}"

# Jika ada DB_URL format mysql://user:pass@host:port/dbname
if [[ -n "${DB_URL:-}" && "$DB_URL" =~ mysql://([^:]+):?([^@]*)@([^:]+):([0-9]+)/([^?]+) ]]; then
  DB_USER="${BASH_REMATCH[1]}"
  DB_PASS="${BASH_REMATCH[2]}"
  DB_HOST="${BASH_REMATCH[3]}"
  DB_PORT="${BASH_REMATCH[4]}"
  DB_NAME="${BASH_REMATCH[5]}"
fi

mkdir -p "$BACKUP_DIR"
BACKUP_FILE="$BACKUP_DIR/${DB_NAME}_backup_${TIMESTAMP}.sql.gz"

echo "================================================================="
echo "🗄️  Memulai Pencadangan Database MySQL: $DB_NAME"
echo "⏰ Waktu: $(date)"
echo "📂 Lokasi Simpan: $BACKUP_FILE"
echo "================================================================="

# Tentukan perintah dump yang tersedia
DUMP_CMD="mariadb-dump"
if ! command -v mariadb-dump &> /dev/null; then
  DUMP_CMD="mysqldump"
fi

# Bangun argumen password jika ada
PASS_ARG=""
if [ -n "$DB_PASS" ]; then
  PASS_ARG="-p$DB_PASS"
fi

# Jalankan dump dan kompresi gzip langsung (hemat ruang penyimpanan hingga 85%)
$DUMP_CMD -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" $PASS_ARG \
  --single-transaction \
  --quick \
  --routines \
  --triggers \
  --hex-blob \
  "$DB_NAME" | gzip -9 > "$BACKUP_FILE"

FILE_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
echo "✅ Backup berhasil diselesaikan! Ukuran file: $FILE_SIZE"

# Otomasi Retensi: Hapus file cadangan yang lebih tua dari 30 hari
echo -e "\n🧹 Membersihkan file cadangan yang lebih lama dari 30 hari..."
DELETED_COUNT=$(find "$BACKUP_DIR" -type f -name "${DB_NAME}_backup_*.sql.gz" -mtime +30 -delete -print | wc -l)
echo "   Selesai: $DELETED_COUNT file lama dibersihkan."
echo "================================================================="
