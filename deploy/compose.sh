#!/usr/bin/env bash
# docker compose for the running release:  ./compose.sh ps | logs -f backend | …
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

release="$(current_release)"
[[ -n "$release" ]] || fail "Nothing is released yet: run release.sh"
compose "$release" "$@"
