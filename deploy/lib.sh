# shellcheck shell=bash
# Shared by the other scripts of this folder; not run on its own.
# -E: the ERR trap of release.sh also works inside functions.
set -Eeuo pipefail

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATE_DIR="$DEPLOY_DIR/.state"

log() { printf '%s  %s\n' "$(date '+%H:%M:%S')" "$*"; }

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

# One value from deploy/.env, without running the file as a script.
setting() {
  sed -n "s/^$1=//p" "$DEPLOY_DIR/.env" | tail -n 1
}

require_settings() {
  [[ -f "$DEPLOY_DIR/.env" ]] || fail "deploy/.env is missing: copy .env.production.example and fill it in"
  local name
  for name in "$@"; do
    [[ -n "$(setting "$name")" ]] || fail "$name is empty in deploy/.env"
  done
}

current_release() { cat "$STATE_DIR/current" 2>/dev/null || true; }
previous_release() { cat "$STATE_DIR/previous" 2>/dev/null || true; }

# docker compose for one release: compose <release tag> <arguments…>
compose() {
  RELEASE_TAG="$1" docker compose --project-directory "$DEPLOY_DIR" "${@:2}"
}

# Two releases, backups or restores at once would undo each other's work.
take_lock() {
  mkdir -p "$STATE_DIR"
  exec 9>"$STATE_DIR/lock"
  flock --nonblock 9 || fail "Another release, backup or restore is running"
}

# Builds the site from the content the API serves right now, then starts it.
start_frontend() {
  compose "$1" build frontend
  compose "$1" up --detach --wait frontend caddy
}

# Opens the site the way a visitor does: HTTPS, through Caddy.
check_site() {
  local domain path
  domain="$(setting SITE_DOMAIN)"
  for path in /api/v1/health /tr /en /admin/login; do
    # The first release waits here for its HTTPS certificate.
    curl --fail --silent --show-error --output /dev/null --max-time 20 \
      --retry 12 --retry-delay 5 --retry-all-errors \
      --resolve "$domain:443:127.0.0.1" "https://$domain$path" || return 1
  done
}
