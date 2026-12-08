#!/bin/sh
# secret-terminal.sh — the secret window for a computer without a dialog program. The PERSON runs it in a terminal
# window of their own (never the assistant): it shows what is asked, reads the answer without showing it, and hands
# it to the waiting step through a named pipe. Nothing is written to a file and nothing is printed.
# The answer is written only into the pipe of this one question while it exists: when the step has stopped waiting,
# the pipe's folder is gone, the write finds no path and creates nothing, and this window says so.
. "$(dirname -- "$0")/lib.sh"
umask 077

run="$PM_STATE_DIR/run"
none_text() {
  t="$(sed -n "s/^$1=//p" "$PM_SKILL_DIR/locales/en.strings")"
  l="$(pm_get lang)"; [ -n "$l" ] || l="${PRISMA_INSTALL_LANG:-}"
  case "$l" in en|ru|de|es|fr) x="$(sed -n "s/^$1=//p" "$PM_SKILL_DIR/locales/$l.strings" 2>/dev/null)"; [ -z "$x" ] || t="$x" ;; esac
  printf '%s\n' "$t"
}
tries=0
while [ ! -f "$run/request" ]; do
  tries=$((tries + 1))
  if [ "$tries" -gt 30 ]; then none_text term.none; exit 1; fi
  sleep 1
done

# everything is read from the request at once: the step removes it when it stops waiting
req="$(cat "$run/request" 2>/dev/null)"
field() { printf '%s\n' "$req" | sed -n "s/^$1=//p" | head -n 1; }
id="$(field id)"; title="$(field title)"; confirm="$(field confirm)"; min="$(field min)"
prompt="$(field prompt)"; again="$(field again)"; mismatch="$(field mismatch)"; short="$(field short)"
done_text="$(field done)"; late="$(field late)"
body="$(printf '%s\n' "$req" | sed '1,/^body<<$/d')"
case "$id" in ''|*[!0-9a-f]*) none_text term.none; exit 1 ;; esac
case "$min" in ''|*[!0-9]*) min=0 ;; esac
pipe="$run/ask-$id/answer.pipe"
[ -p "$pipe" ] || { none_text term.none; exit 1; }

# answer LINE: into the pipe of this question only; never creates a file (see the head of this file). A pipe that
# nobody reads any more (the step was stopped) is given up after five seconds instead of waiting for ever.
answer() {
  [ -p "$pipe" ] || return 1
  ( printf '%s\n' "$1" > "$pipe" ) 2>/dev/null &
  aw=$!; k=0
  while kill -0 "$aw" 2>/dev/null && [ "$k" -lt 10 ]; do sleep 0.5 2>/dev/null || sleep 1; k=$((k + 1)); done
  if kill -0 "$aw" 2>/dev/null; then kill "$aw" 2>/dev/null; wait "$aw" 2>/dev/null; return 1; fi
  wait "$aw"
}

printf '\n== %s ==\n\n%s\n\n' "$title" "$body"

quiet=0
if [ -t 0 ]; then
  saved="$(stty -g)"
  trap 'stty "$saved" 2>/dev/null; answer C; exit 1' INT TERM HUP
  stty -echo
  quiet=1
fi
ask() {
  printf '%s ' "$1"
  IFS= read -r REPLY || REPLY=""
  [ "$quiet" = 0 ] || printf '\n'
}
while :; do
  ask "$prompt"; v="$REPLY"
  if [ -z "$v" ]; then
    [ "$quiet" = 0 ] || stty "$saved"
    answer C
    exit 1
  fi
  if [ "${#v}" -lt "$min" ]; then printf '%s\n' "$short"; continue; fi
  if [ "$confirm" = 1 ]; then
    ask "$again"
    if [ "$REPLY" != "$v" ]; then printf '%s\n' "$mismatch"; continue; fi
  fi
  break
done
[ "$quiet" = 0 ] || stty "$saved"
answer "V$v"; v=""; REPLY=""
# the step says whether it took the answer; anything else means it had stopped waiting
n=0; r=""
while [ "$n" -lt 4 ]; do
  r="$(cat "$run/ask-$id.result" 2>/dev/null)"; [ -z "$r" ] || break
  sleep 1; n=$((n + 1))
done
rm -f "$run/ask-$id.result"
if [ "$r" = received ]; then printf '%s\n' "$done_text"; else printf '%s\n' "$late"; exit 1; fi
