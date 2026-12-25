#!/usr/bin/env bash
# Replaces ALL content of the site with a backup.
#   ./restore.sh backups/daily/my-website-….tar.age my-website-backup.key
# The key is the file made with age-keygen; delete it from the server afterwards.
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

[[ $# -eq 2 ]] || fail "Usage: restore.sh <backup file> <key file>"
require_settings SITE_DOMAIN
release="$(current_release)"
[[ -n "$release" ]] || fail "Run release.sh first: the restore needs the services"

read -r -p "All projects, posts, messages and files will be replaced. Type $(setting SITE_DOMAIN) to go on: " answer
[[ "$answer" == "$(setting SITE_DOMAIN)" ]] || fail "Cancelled, nothing changed"
take_lock

umask 077
work="$(mktemp --directory)"
trap 'rm -rf "$work"' EXIT

in_postgres() { compose "$release" exec -T postgres "$@"; }

log "1/4 Opening the backup"
age --decrypt --identity "$2" "$1" | tar -C "$work" -xf -
# A damaged file must be found before anything is deleted.
in_postgres pg_restore --list <"$work/database.dump" >/dev/null
tar -tf "$work/media.tar" >/dev/null

log "2/4 Replacing the database"
compose "$release" stop frontend backend
in_postgres dropdb -U my_website --if-exists --force my_website
in_postgres createdb -U my_website my_website
in_postgres pg_restore -U my_website -d my_website --no-owner --exit-on-error <"$work/database.dump"
# An older backup may lack the newest tables.
compose "$release" run --rm -T tools npx prisma migrate deploy

log "3/4 Replacing the uploaded files"
compose "$release" run --rm --no-deps -T backend \
  sh -c 'find /data/media -mindepth 1 -delete && tar -C /data/media -xf -' <"$work/media.tar"

log "4/4 Starting the site with the restored content"
compose "$release" up --detach --wait backend
start_frontend "$release"
check_site || fail "The content is restored but the site does not answer"
log "Done"
