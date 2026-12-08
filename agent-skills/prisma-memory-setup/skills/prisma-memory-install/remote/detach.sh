#!/bin/sh
# detach.sh — run a long step on the server so that it survives a lost connection or a closed laptop.
#
#   detach.sh start NAME [--stdin-line] -- COMMAND [ARG...]
#       starts COMMAND in a session of its own, with its output in ~/.prisma-memory-install/run/NAME.log and its exit
#       code in NAME.rc. With --stdin-line the first line of this script's standard input (a sudo password from the
#       secret window) is handed to COMMAND's standard input through a pipe and kept nowhere.
#       Refuses when a step of that name is still running.
#   detach.sh status NAME [FROM_LINE]
#       prints `state: running|exited RC|never-started`, then the log from line FROM_LINE (default 1) and
#       `next-line: N` to continue from.
#   detach.sh follow NAME FROM_LINE SECONDS [STOP_TEXT]
#       prints new log lines as they come, for at most SECONDS, and returns earlier when the step has ended or a new
#       line contains STOP_TEXT; ends with the same `state:` and `next-line:` lines.
# The log holds what the product's own installer and preparation script print; they never print a secret.
set -u
umask 077
RUN="$HOME/.prisma-memory-install/run"
mkdir -p "$RUN"
sub="${1:-}"; name="${2:-}"
case "$name" in ''|*[!a-z0-9-]*) echo "detach: NAME is lowercase letters, digits and -" >&2; exit 2 ;; esac
log="$RUN/$name.log"; rcf="$RUN/$name.rc"; pidf="$RUN/$name.pid"
running() { [ -f "$pidf" ] && kill -0 "$(cat "$pidf")" 2>/dev/null; }
case "$sub" in
  start)
    shift 2
    line=0
    if [ "${1:-}" = --stdin-line ]; then line=1; shift; fi
    [ "${1:-}" = -- ] || { echo "detach: start NAME [--stdin-line] -- COMMAND" >&2; exit 2; }
    shift
    if running; then echo "state: running (already started; not started twice)"; exit 0; fi
    rm -f "$rcf"
    printf '== %s started %s\n' "$name" "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" > "$log"
    body='f="$1"; shift; "$@" >> "$0" 2>&1; echo $? > "$f.tmp" && mv "$f.tmp" "$f"'
    if [ "$line" = 1 ]; then
      IFS= read -r first || first=""
      # the pipe is the only place the line exists outside this shell; its reader is the command itself. A shell
      # gives a background command an empty standard input before the command's own redirections apply (dash, the
      # sh of Debian and Ubuntu, does), so the pipe is handed over on descriptor 3.
      printf '%s\n' "$first" | { setsid sh -c "$body" "$log" "$rcf" "$@" <&3 3<&- >/dev/null 2>&1 & echo $! > "$pidf"; } 3<&0
      first=""
    else
      setsid sh -c "$body" "$log" "$rcf" "$@" </dev/null >/dev/null 2>&1 &
      echo $! > "$pidf"
    fi
    sleep 1
    echo "state: running" ;;
  status)
    from="${3:-1}"
    case "$from" in ''|*[!0-9]*) from=1 ;; esac
    if [ -f "$rcf" ]; then echo "state: exited $(cat "$rcf")"
    elif running; then echo "state: running"
    elif [ -f "$log" ]; then echo "state: exited unknown (the step ended without leaving its exit code: the server restarted, or it was stopped from outside)"
    else echo "state: never-started"; exit 0; fi
    total="$(wc -l < "$log" | tr -d ' ')"
    sed -n "${from},\$p" "$log" | cut -c1-600
    echo "next-line: $((total + 1))" ;;
  follow)
    from="${3:-1}"; max="${4:-300}"; stop="${5:-}"
    case "$from" in ''|*[!0-9]*) from=1 ;; esac
    case "$max" in ''|*[!0-9]*) max=300 ;; esac
    [ -f "$log" ] || { echo "state: never-started"; exit 0; }
    waited=0; hit=0
    while :; do
      total="$(wc -l < "$log" | tr -d ' ')"
      if [ "$total" -ge "$from" ]; then
        chunk="$(sed -n "${from},${total}p" "$log" | cut -c1-600)"
        printf '%s\n' "$chunk"
        from=$((total + 1))
        if [ -n "$stop" ]; then case "$chunk" in *"$stop"*) hit=1 ;; esac; fi
      fi
      [ "$hit" = 0 ] || break
      [ ! -f "$rcf" ] || break
      running || break
      [ "$waited" -lt "$max" ] || break
      sleep 3; waited=$((waited + 3))
    done
    if [ -f "$rcf" ]; then echo "state: exited $(cat "$rcf")"
    elif running; then echo "state: running"
    else sleep 1; if [ -f "$rcf" ]; then echo "state: exited $(cat "$rcf")"; else echo "state: exited unknown (the step ended without leaving its exit code)"; fi; fi
    echo "next-line: $from" ;;
  *) sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
