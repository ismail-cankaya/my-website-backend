#!/usr/bin/env bash
# Puts the newest version of RELEASE_BRANCH (main) on the live site.
#   ./release.sh            update both repositories, then release
#   ./release.sh --no-pull  release the code as it is on this server
# When a step fails, the version that was running is started again.
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

BACKEND_REPO="$DEPLOY_DIR/.."
FRONTEND_REPO="${FRONTEND_DIR:-$DEPLOY_DIR/../../my-website-frontend}"
KEPT_RELEASES=3

update_repository() {
  local branch
  branch="$(setting RELEASE_BRANCH)"
  git -C "$1" fetch --quiet origin "${branch:-main}"
  git -C "$1" checkout --quiet "${branch:-main}"
  git -C "$1" merge --quiet --ff-only "origin/${branch:-main}"
}

# 20261225-1130-<backend commit>-<frontend commit>
new_release_tag() {
  printf '%s-%s-%s' "$(date '+%Y%m%d-%H%M%S')" \
    "$(git -C "$BACKEND_REPO" rev-parse --short HEAD)" \
    "$(git -C "$FRONTEND_REPO" rev-parse --short HEAD)"
}

go_back() {
  trap - ERR
  local current
  current="$(current_release)"
  if [[ -z "$current" ]]; then
    fail "The first release failed; see the messages above"
  fi
  log "Failed. Starting $current again"
  compose "$current" up --detach --wait backend frontend caddy
  fail "The release failed; $current is running. Migrations are not undone (see operations.md)"
}

remember_release() {
  local current
  current="$(current_release)"
  if [[ -n "$current" ]]; then echo "$current" >"$STATE_DIR/previous"; fi
  echo "$1" >"$STATE_DIR/current"
}

remove_old_images() {
  local name
  for name in backend tools frontend; do
    docker image ls "my-website-$name" --format '{{.Tag}}' | sort --reverse |
      tail -n "+$((KEPT_RELEASES + 1))" |
      grep --invert-match --line-regexp --fixed-strings \
        -e "$(current_release)" -e "$(previous_release)" |
      xargs --no-run-if-empty -I{} docker image rm "my-website-$name:{}" >/dev/null || true
  done
  docker image prune --force >/dev/null
  # What builds left behind and no build used for a week.
  docker builder prune --force --filter until=168h >/dev/null
}

release() {
  local tag
  tag="$(new_release_tag)"
  log "Release $tag"
  trap go_back ERR

  log "1/5 Building the API"
  compose "$tag" build backend tools

  log "2/5 Updating the database"
  compose "$tag" run --rm tools npx prisma migrate deploy

  log "3/5 Starting the API"
  compose "$tag" up --detach --wait backend

  log "4/5 Building and starting the site"
  start_frontend "$tag"

  log "5/5 Checking the site"
  check_site

  trap - ERR
  remember_release "$tag"
  remove_old_images
  log "Done: https://$(setting SITE_DOMAIN) runs $tag"
}

# In a function: Bash reads it whole before the update replaces this file.
main() {
  require_settings SITE_DOMAIN POSTGRES_PASSWORD JWT_SECRET BACKUP_PUBLIC_KEY
  if [[ "${1:-}" != "--no-pull" ]]; then
    update_repository "$BACKEND_REPO"
    update_repository "$FRONTEND_REPO"
    # Continue with the updated scripts.
    exec "$DEPLOY_DIR/release.sh" --no-pull
  fi
  if [[ -n "$(current_release)" ]]; then "$DEPLOY_DIR/backup.sh" release; fi
  take_lock
  release
}

main "$@"
