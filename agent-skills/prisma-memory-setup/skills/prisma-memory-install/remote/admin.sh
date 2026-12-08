#!/bin/sh
# admin.sh — the installation's administrator calls, run on the server as the account that owns the installation.
#
#   admin.sh [--repo DIR] first-run LOGIN            password on standard input (from the secret window)
#   admin.sh [--repo DIR] secret-setting CATEGORY KEY   the value on standard input (from the secret window)
#   admin.sh [--repo DIR] settings                   {"items":[...]} on standard input; no secrets
#   admin.sh [--repo DIR] provision [--dry-run]      a provisioning file on standard input (memory-admin provision apply -)
#   admin.sh [--repo DIR] local-account LOGIN NAME...  prints the one-time invite value on standard output only
#   admin.sh [--repo DIR] test-key LOGIN             a test person and a personal key, kept in a file on this server
#   admin.sh [--repo DIR] mcp-proof                  saves a note through MCP and finds it again, with the test key
#   admin.sh [--repo DIR] health | readiness | setup-mode | summary
#   admin.sh [--repo DIR] models-test                the product's probe of the saved model connections, per role
#   admin.sh [--repo DIR] skill-file manifest|archive  the memory skill of this installation, on standard output only
#   admin.sh [--repo DIR] close-setup                closes setup mode and replaces the system key in one step
#   admin.sh [--repo DIR] forget-test-key            deletes the test key file
#   admin.sh [--repo DIR] personal-admin-list        memory-admin personal-admin list
#   admin.sh [--repo DIR] personal-admin-confirm LOGIN   memory-admin personal-admin confirm --login LOGIN (the PANEL
#                                                    login the person named)
#
# DIR is the copy of the repository the installation was made from (default ~/prisma-memory). Secrets live in
# ~/prisma-memory-admin (mode 0700): system-key.json and, for the check, test-agent-key. Nothing here prints a secret
# for reading; the one command that puts one on standard output says so above.
set -u
umask 077
repo="$HOME/prisma-memory"
if [ "${1:-}" = --repo ]; then repo="${2:-}"; shift 2; fi
action="${1:-}"; [ $# -gt 0 ] && shift
here="$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)"
keys="$HOME/prisma-memory-admin"
compose="$repo/deploy/compose"
[ -f "$compose/.env" ] || { echo "admin: no installation in $repo (deploy/compose/.env is missing: run the installer first)" >&2; exit 3; }
mkdir -p "$keys" && chmod 700 "$keys"

# the product's own command line, exactly as its wrapper runs it
memory_admin() { "$repo/deploy/bin/memory-admin" "$@"; }
# our calls: node inside the gateway container; the program text is an argument (no secret in it), secrets are stdin
call() { ( cd "$compose" && docker compose exec -T gateway node --input-type=module -e "$(cat "$here/admin-call.mjs")" "$@" ); }
with_key() {
  [ -s "$keys/system-key.json" ] || { echo "admin: $keys/system-key.json is missing: the first administrator is not created yet, or the key was deleted" >&2; exit 3; }
  { cat "$keys/system-key.json"; printf '\0'; cat; } | call "$@"
}

case "$action" in
  first-run)
    [ $# -eq 1 ] || { echo "admin: first-run LOGIN" >&2; exit 2; }
    { printf '\0'; cat; } | call first-run "$1" > "$keys/system-key.json.new"
    rc=$?
    if [ "$rc" = 0 ] && [ -s "$keys/system-key.json.new" ]; then mv "$keys/system-key.json.new" "$keys/system-key.json"; echo "system-key-file: $keys/system-key.json (mode 0600)"
    else rm -f "$keys/system-key.json.new"; fi
    exit "$rc" ;;
  secret-setting) [ $# -eq 2 ] || { echo "admin: secret-setting CATEGORY KEY" >&2; exit 2; }; with_key secret-setting "$1" "$2" ;;
  settings) with_key settings ;;
  provision)
    if [ "${1:-}" = --dry-run ]; then memory_admin provision apply - --dry-run; else memory_admin provision apply -; fi ;;
  local-account) [ $# -ge 2 ] || { echo "admin: local-account LOGIN NAME" >&2; exit 2; }; with_key local-account "$@" < /dev/null ;;
  test-key)
    [ $# -eq 1 ] || { echo "admin: test-key LOGIN" >&2; exit 2; }
    with_key test-key "$1" < /dev/null > "$keys/test-agent-key.new"
    rc=$?
    if [ "$rc" = 0 ] && [ -s "$keys/test-agent-key.new" ]; then mv "$keys/test-agent-key.new" "$keys/test-agent-key"; echo "test-key-file: $keys/test-agent-key (mode 0600)"
    else rm -f "$keys/test-agent-key.new"; fi
    exit "$rc" ;;
  forget-test-key) rm -f "$keys/test-agent-key" && echo "test key file deleted" ;;
  mcp-proof)
    [ -s "$keys/test-agent-key" ] || { echo "admin: no test key yet (run test-key first)" >&2; exit 3; }
    { printf '\0'; cat "$keys/test-agent-key"; } | call mcp-proof ;;
  health) with_key health < /dev/null ;;
  models-test) with_key models-test < /dev/null ;;
  skill-file)
    case "${1:-}" in manifest|archive) ;; *) echo "admin: skill-file manifest|archive" >&2; exit 2 ;; esac
    printf '\0' | call skill-file "$1" ;;
  readiness) with_key readiness < /dev/null ;;
  setup-mode) memory_admin setup-mode status ;;
  personal-admin-list) memory_admin personal-admin list < /dev/null ;;
  personal-admin-confirm)
    [ $# -eq 1 ] || { echo "admin: personal-admin-confirm LOGIN" >&2; exit 2; }
    case "$1" in ''|-*|*[!A-Za-z0-9._@+-]*) echo "admin: LOGIN is the panel login the person named: letters, digits and . _ @ + -" >&2; exit 2 ;; esac
    [ "${#1}" -le 200 ] || { echo "admin: LOGIN is at most 200 characters" >&2; exit 2; }
    memory_admin personal-admin confirm --login "$1" < /dev/null ;;
  close-setup)
    memory_admin setup-mode close --rotate-system-key > "$keys/system-key.json.new"
    rc=$?
    if [ "$rc" = 0 ] && [ -s "$keys/system-key.json.new" ]; then mv "$keys/system-key.json.new" "$keys/system-key.json"; echo "setup mode closed; the new system key is in $keys/system-key.json (mode 0600); the old one no longer works"
    else rm -f "$keys/system-key.json.new"; echo "setup mode was not closed by this call (exit $rc)"; fi
    exit "$rc" ;;
  summary)
    # the facts of the installation that are safe to read: .env never holds a secret
    grep -E '^(MEMORY_INSTANCE_ID|MEMORY_HOME|MEMORY_VERSION|MEMORY_COMMIT|MEMORY_DEPLOY_PROFILE|MEMORY_PUBLISH_ADDR|GATEWAY_PORT|WEB_PORT|ADMIN_PORT)=' "$compose/.env"
    ( cd "$compose" && docker compose ps --format '{{.Service}} {{.State}} {{.Ports}}' ) ;;
  *) sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
