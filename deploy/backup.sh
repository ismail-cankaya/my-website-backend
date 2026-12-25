#!/usr/bin/env bash
# Saves the database and the uploaded files into one encrypted file.
#   ./backup.sh          the nightly backup (cron); on this server the last 7 are
#                        kept, and one a week for 4 weeks
#   ./backup.sh release  before a release (release.sh); the last 3 are kept
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

BACKUP_DIR="$DEPLOY_DIR/backups"
KEPT_OFFSITE=35d

keep_newest() {
  local folder="$1" count="$2"
  find "$folder" -name '*.tar.age' | sort --reverse | tail -n "+$((count + 1))" |
    xargs --no-run-if-empty rm --
}

# The database first: a file uploaded meanwhile is then only an extra file in the
# backup, never a picture the saved content is missing.
write_backup() {
  local target="$1" release
  release="$(current_release)"
  compose "$release" exec -T postgres pg_dump -U my_website --format=custom my_website \
    >"$work/database.dump"
  compose "$release" run --rm --no-deps -T backend tar -C /data/media -cf - . >"$work/media.tar"
  tar -C "$work" -cf - database.dump media.tar |
    age --recipient "$(setting BACKUP_PUBLIC_KEY)" --output "$target.partial"
  mv "$target.partial" "$target"
}

keep_weekly_copy() {
  mkdir -p "$BACKUP_DIR/weekly"
  if [[ -z "$(find "$BACKUP_DIR/weekly" -name '*.tar.age' -mmin "-$((60 * 24 * 7 - 60))")" ]]; then
    cp "$1" "$BACKUP_DIR/weekly/"
  fi
}

copy_offsite() {
  local remote release
  remote="$(setting BACKUP_REMOTE)"
  release="$(current_release)"
  if [[ -z "$remote" ]]; then
    log "WARNING: BACKUP_REMOTE is empty, the backup is on this server only"
    return
  fi
  compose "$release" run --rm -T rclone copyto "/backups/$1" "$remote/$(basename "$1")"
  # Only after a new copy arrived, so a broken backup never deletes the old ones.
  compose "$release" run --rm -T rclone delete --min-age "$KEPT_OFFSITE" "$remote"
}

kind="${1:-daily}"
[[ "$kind" == daily || "$kind" == release ]] || fail "Usage: backup.sh [release]"
require_settings BACKUP_PUBLIC_KEY
command -v age >/dev/null || fail "age is not installed (apt install age)"
[[ -n "$(current_release)" ]] || fail "Nothing is released yet"
take_lock

umask 077
work="$(mktemp --directory)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$BACKUP_DIR/$kind"
file="$kind/my-website-$(date '+%Y%m%d-%H%M%S').tar.age"

write_backup "$BACKUP_DIR/$file"
if [[ "$kind" == daily ]]; then
  keep_weekly_copy "$BACKUP_DIR/$file"
  keep_newest "$BACKUP_DIR/daily" 7
  keep_newest "$BACKUP_DIR/weekly" 4
else
  keep_newest "$BACKUP_DIR/release" 3
fi
copy_offsite "$file"
log "Backup saved: deploy/backups/$file"
