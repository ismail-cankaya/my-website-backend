#!/usr/bin/env bash
# Starts the release before the current one again. Nothing is built, so it takes
# seconds. The database stays as it is; running it twice returns to the newer one.
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

take_lock
current="$(current_release)"
previous="$(previous_release)"
[[ -n "$previous" ]] || fail "There is no earlier release"

log "Going back from $current to $previous"
compose "$previous" up --detach --wait backend frontend caddy
echo "$previous" >"$STATE_DIR/current"
echo "$current" >"$STATE_DIR/previous"
check_site || fail "$previous is running but the site does not answer"
log "Done: $previous is running"
