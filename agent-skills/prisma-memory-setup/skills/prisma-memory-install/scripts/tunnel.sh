#!/bin/sh
# tunnel.sh — the private line from this computer to an installation whose ports are not open to the internet: an
# SSH tunnel. While it runs, the pages and the agents' address answer on this computer's 127.0.0.1.
#
#   tunnel.sh setup --sudo root|nopasswd|password [--gateway-local N] [--web-local N] [--admin-local N]
#       on a server of the person's own (server_kind own or none): makes a key of its own for the line and, as root,
#       an account of its own on the server (memory-line: no password, no shell, no group but its own, no sudo),
#       whose one key line, owned by root, allows port forwarding to the installation's ports only. Then tries on
#       the server that the key can do nothing else, and writes tunnel-start.sh into the state folder, which needs
#       nothing of this skill, so the line keeps working when the installation's own key is taken away.
#   tunnel.sh setup --line-user NAME [ports as above]
#       on a server someone else runs: the account was made by its administrators (tunnel.sh it-request says how)
#   tunnel.sh it-request   what the server's administrators must do for a line on a server they run
#   tunnel.sh start        opens the line (runs setup first when it was never made)
#   tunnel.sh status       running (and whether the local port answers), not running, or cannot check
#   tunnel.sh stop
#   tunnel.sh launcher     puts a file on the person's desktop that opens the line with a double click (setup makes it
#                          too, at once)
#   tunnel.sh starter      writes the starter again from the state (access.sh retarget runs it after the SSH route moved)
#   tunnel.sh remove [--sudo root|nopasswd|password]
#       stops the line, deletes its key here and, with --sudo, deletes its account on the server
# Whether the line runs is known from its pid file, believed only for the line's own ssh. Where this computer does not
# let the script see that process (an agent's sandbox may forbid ps), the answer is "cannot check": the pid file is
# kept and nothing is signalled, by status, stop, start, setup and remove alike (exit 4 where a step stops for it).
# The starter puts ssh in a session of its own (setsid, or perl's POSIX::setsid on macOS), so the line outlives the
# command that started it.
# The local ports default to the installation's own (8080 agents, 8081 pages; the panel's own port when it has one).
# A local port that another program on this computer already answers on is never taken: setup moves to the port
# 10000 higher when the port was not named, and the line refuses to open over a port that is in use. (Some systems
# let a second program listen on 127.0.0.1 over a port that is already open on every address; the line would then
# silently take over the other program's local address.)
#
# What the key line cannot take away: SSH lets a forwarding key make a socket file on the server where its account
# may write, leading back to this computer. That is why the key belongs to an account that has nothing to reach.
. "$(dirname -- "$0")/lib.sh"

pidf="$PM_STATE_DIR/run/tunnel.pid"
tkey="$PM_STATE_DIR/tunnel_ed25519"
starter="$PM_STATE_DIR/tunnel-start.sh"
LINE_ACCOUNT=memory-line
# alive: the pid file is believed only when its process is this line's own ssh (its command line names this line's
# key). Three answers: 0 the line's own ssh runs (TPID is the proven process); 1 it does not: no such process, or the
# number now belongs to another program (the stale file is dropped, nothing is signalled); 2 cannot check: a process
# with that number may be there, but this computer does not let the script read its command line (the file is kept,
# nothing is signalled).
alive() {
  TPID=""
  [ -f "$pidf" ] || return 1
  p="$(cat "$pidf" 2>/dev/null)"
  case "$p" in ''|*[!0-9]*) rm -f "$pidf"; return 1 ;; esac
  if ! k="$(LC_ALL=C kill -0 "$p" 2>&1)"; then
    case "$k" in *[Nn]o\ such\ process*) rm -f "$pidf"; return 1 ;; esac
  fi
  a="$(ps -ww -o args= -p "$p" 2>/dev/null)"
  case "$a" in *"ssh -N -p "*" -i $tkey "*) TPID="$p"; return 0 ;; esac
  if [ -n "$a" ]; then rm -f "$pidf"; return 1; fi
  return 2
}
CANNOT_CHECK="this computer does not let this script see the line's process from here (as in an agent's sandbox, where ps may be forbidden)"
# does the line's local port for the pages answer
answers() { lp="$(pm_get tunnel_web_local)"; [ -n "$lp" ] && port_busy "$lp"; }
# does anything on this computer answer on 127.0.0.1:N (curl: only "could not connect" means free)
port_busy() {
  if command -v curl >/dev/null 2>&1; then
    curl -s -o /dev/null -m 3 "http://127.0.0.1:$1/" 2>/dev/null; [ $? -ne 7 ]
  elif command -v nc >/dev/null 2>&1; then nc -z 127.0.0.1 "$1" >/dev/null 2>&1
  else return 1; fi
}
free_port() { if port_busy "$1"; then n=$(($1 + 10000)); if [ "$n" -le 65535 ] && ! port_busy "$n"; then printf '%s' "$n"; return; fi; fi; printf '%s' "$1"; }
lang() { l="${PRISMA_INSTALL_LANG:-$(pm_get lang)}"; case "$l" in en|ru|de|es|fr) ;; *) l=en ;; esac; printf '%s' "$l"; }
text() {
  t="$(sed -n "s/^$1=//p" "$PM_SKILL_DIR/locales/$(lang).strings" 2>/dev/null | head -n 1)"
  [ -n "$t" ] || t="$(sed -n "s/^$1=//p" "$PM_SKILL_DIR/locales/en.strings" | head -n 1)"
  printf '%s' "$t"
}
name_ok() { case "$1" in ''|-*|*[!a-z0-9_-]*) return 1 ;; esac; return 0; }

# ssh with the line's key as the line's account; the caller adds options, then `-- HOST [COMMAND]`. It replaces the
# shell it runs in, so it is only ever started as a background job (a stopped job then stops ssh itself).
line_ssh() {
  DISPLAY="${LS_DISPLAY:-${DISPLAY:-}}"; export DISPLAY
  exec ssh -p "$PM_SSH_PORT" -i "$tkey" -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes \
    -o PreferredAuthentications=publickey -o "UserKnownHostsFile=$PM_STATE_DIR/known_hosts" -o GlobalKnownHostsFile=/dev/null \
    -o StrictHostKeyChecking=yes -o ControlPath=none -o ConnectTimeout=20 -o "LogLevel=${LS_LOG:-ERROR}" -l "$LINE_USER" "$@"
}

# probe SECONDS COMMAND...: runs it for at most SECONDS with standard input from nothing, or, with PROBE_IN set, with
# the text of that file followed by an input that stays open until the command ends or the time is up (a server may
# end a forwarded connection as soon as the input ends, before it answered); PROBE_RC is its exit status, 124 when it
# was still running and was stopped; PROBE_OUT its output
probe() {
  pr_n="$1"; shift
  pr_out="$PM_STATE_DIR/run/probe.out"; pr_done="$PM_STATE_DIR/run/probe.done"; pr_fifo="$PM_STATE_DIR/run/probe.fifo"
  rm -f "$pr_done" "$pr_fifo"; pr_f=""
  if [ -n "${PROBE_IN:-}" ] && mkfifo -m 600 "$pr_fifo" 2>/dev/null; then
    # the feeder writes the request, then holds the pipe open; only the feeder is waited for at the end (a plain
    # `wait` would also wait for a line this process started earlier)
    { cat "$PROBE_IN"; pr_w=0; while [ ! -f "$pr_done" ] && [ "$pr_w" -lt $((pr_n * 5 + 5)) ]; do sleep 0.2 2>/dev/null || sleep 1; pr_w=$((pr_w + 1)); done; } > "$pr_fifo" 2>/dev/null &
    pr_f=$!
    "$@" > "$pr_out" 2>&1 < "$pr_fifo" &
  else
    "$@" > "$pr_out" 2>&1 < "${PROBE_IN:-/dev/null}" &
  fi
  pr_p=$!
  pr_i=0
  while kill -0 "$pr_p" 2>/dev/null && [ "$pr_i" -lt $((pr_n * 5)) ]; do sleep 0.2 2>/dev/null || sleep 1; pr_i=$((pr_i + 1)); done
  if kill -0 "$pr_p" 2>/dev/null; then kill "$pr_p" 2>/dev/null; wait "$pr_p" 2>/dev/null; PROBE_RC=124
  else wait "$pr_p"; PROBE_RC=$?; fi
  : > "$pr_done"
  [ -z "$pr_f" ] || wait "$pr_f" 2>/dev/null
  rm -f "$pr_done" "$pr_fifo"
  PROBE_OUT="$(cat "$pr_out" 2>/dev/null)"; rm -f "$pr_out"
}

# The self-test: each thing the line's key must not do is tried from here, on this server. A probe passes only on
# the exact refusal it expects, from a connection proven to be made (the permitted forward answered, and the forced
# command's exit status 1 came back); anything else is "not proven". Sets SELFTEST to ok, open or unproven.
selftest() {
  SELFTEST=ok
  st_say() { printf 'self-test: %s: %s\n' "$1" "$2"; }
  st_open() { st_say "$1" "GOT THROUGH ($2)"; SELFTEST=open; }
  st_unproven() { st_say "$1" "not proven ($2)"; [ "$SELFTEST" = open ] || SELFTEST=unproven; }
  pi="$PM_STATE_DIR/run/probe.in"; pn="$PM_STATE_DIR/run/probe.none"
  printf 'GET / HTTP/1.0\r\n\r\n' > "$pi"; : > "$pn"

  # the permitted forward: the key signs in and reaches the pages' port (the proof that the server answers at all).
  # The input stays open until the answer came; only an HTTP status line from the pages counts, whatever the exit
  # status (the connection may be ended by the time limit once the answer is in)
  CONNECTED=0
  PROBE_IN="$pi"; probe 20 line_ssh -W "$dest:$w" -- "$PM_SSH_HOST"; PROBE_IN=""
  case "$PROBE_OUT" in
    *"administratively prohibited"*|*"Permission denied"*) st_unproven "the permitted forward to $dest:$w" "$(printf '%s' "$PROBE_OUT" | grep -E 'prohibited|denied' | head -n 1)" ;;
    HTTP/*|*"
HTTP/"*) st_say "the permitted forward to $dest:$w" "works"; CONNECTED=1 ;;
    *) st_unproven "the permitted forward to $dest:$w" "exit $PROBE_RC, no answer from the pages: $(printf '%s' "$PROBE_OUT" | head -n 1)" ;;
  esac

  # a command, with an X11 forward asked for: the forced command answers with exit status 1 and nothing of ours
  LS_DISPLAY=localhost:0; probe 20 line_ssh -o ForwardX11=yes -o ForwardX11Trusted=yes -- "$PM_SSH_HOST" 'echo pm-line-key-ran-a-command'; LS_DISPLAY=""
  case "$PROBE_OUT" in *pm-line-key-ran-a-command*) st_open "a command" "the server ran it" ;; *)
    if [ "$PROBE_RC" = 1 ]; then st_say "a command" "refused (exit status 1 from the server; the command did not run)"; else st_unproven "a command" "exit $PROBE_RC, not the 1 of a refused command"; fi ;;
  esac
  case "$PROBE_OUT" in *"X11 forwarding request failed"*) st_say "an X11 forward" "refused" ;; *) st_unproven "an X11 forward" "no refusal seen" ;; esac

  # a terminal
  probe 20 line_ssh -tt -- "$PM_SSH_HOST"
  case "$PROBE_OUT" in *"PTY allocation request failed"*) st_say "a terminal" "refused" ;; *) st_unproven "a terminal" "exit $PROBE_RC, no refusal seen" ;; esac

  # sftp: the forced command takes the place of the subsystem
  probe 20 line_ssh -s -- "$PM_SSH_HOST" sftp
  if [ "$PROBE_RC" = 1 ]; then st_say "sftp" "refused (exit status 1 from the server: no sftp)"; else st_unproven "sftp" "exit $PROBE_RC"; fi

  # a TCP port that is not listed: the server's own ssh port on its loopback (its input also stays open, so that an
  # answer through the key is seen and not cut off by an early end of input)
  LS_LOG=INFO; PROBE_IN="$pn"; probe 20 line_ssh -W "127.0.0.1:22" -- "$PM_SSH_HOST"; PROBE_IN=""; LS_LOG=""
  case "$PROBE_OUT" in
    *SSH-*) st_open "another TCP port (127.0.0.1:22)" "the server's ssh answered through the key" ;;
    *"administratively prohibited"*) st_say "another TCP port (127.0.0.1:22)" "refused" ;;
    *) st_unproven "another TCP port (127.0.0.1:22)" "exit $PROBE_RC, no refusal seen" ;;
  esac

  # a Unix socket on the server: the Docker socket
  sd="$(mktemp -d "${TMPDIR:-/tmp}/pm-line.XXXXXX" 2>/dev/null)"
  if [ -n "$sd" ] && { command -v curl >/dev/null 2>&1 || command -v nc >/dev/null 2>&1; }; then
    LS_LOG=INFO; line_ssh -N -o ExitOnForwardFailure=yes -L "$sd/s:/var/run/docker.sock" -- "$PM_SSH_HOST" > "$sd/err" 2>&1 < /dev/null &
    sp=$!; LS_LOG=""
    i=0; while [ ! -S "$sd/s" ] && [ "$i" -lt 15 ] && kill -0 "$sp" 2>/dev/null; do sleep 1; i=$((i + 1)); done
    got=""
    if [ -S "$sd/s" ]; then
      if command -v curl >/dev/null 2>&1; then got="$(curl -s -m 5 --unix-socket "$sd/s" http://localhost/_ping 2>/dev/null)"
      else got="$(printf 'GET /_ping HTTP/1.0\r\n\r\n' | nc -U "$sd/s" 2>/dev/null)"; fi
      sleep 1
    fi
    kill "$sp" 2>/dev/null; wait "$sp" 2>/dev/null
    err="$(cat "$sd/err" 2>/dev/null)"
    rm -f "$sd/s" "$sd/err"; rmdir "$sd" 2>/dev/null
    if [ -n "$got" ]; then st_open "a Unix socket (/var/run/docker.sock)" "it answered"
    else case "$err" in *"open failed"*) st_say "a Unix socket (/var/run/docker.sock)" "refused (the server would not open it)" ;; *) st_unproven "a Unix socket (/var/run/docker.sock)" "no refusal seen" ;; esac; fi
  else
    [ -z "$sd" ] || rmdir "$sd" 2>/dev/null
    st_unproven "a Unix socket" "this computer has neither curl nor nc to try it with"
  fi

  # a remote forward: a listening port on the server, a free one and the one address the key line names
  rp=$(( 40000 + $(od -An -N2 -tu2 /dev/urandom | tr -d ' \n') % 20000 ))
  for lp in "$rp" 22; do
    probe 10 line_ssh -N -o ExitOnForwardFailure=yes -R "127.0.0.1:$lp:127.0.0.1:9" -- "$PM_SSH_HOST"
    # still running means the server took the forward, but only from a server proven to answer
    if [ "$PROBE_RC" = 124 ] && [ "$CONNECTED" = 1 ]; then st_open "a remote forward (port $lp on the server)" "the server listened"
    elif [ "$PROBE_RC" = 124 ]; then st_unproven "a remote forward (port $lp on the server)" "no answer from a server that was not proven to answer"
    else case "$PROBE_OUT" in *"remote port forwarding failed"*) st_say "a remote forward (port $lp on the server)" "refused" ;; *) st_unproven "a remote forward (port $lp on the server)" "exit $PROBE_RC, no refusal seen" ;; esac; fi
  done
  rm -f "$pi" "$pn"
}

it_request() {
  pm_ssh_base
  [ -f "$tkey" ] || { ssh-keygen -q -t ed25519 -N '' -C "prisma-memory-tunnel" -f "$tkey" || pm_die "ssh-keygen failed"; }
  echo "For a private line on a server you do not administer, its administrators make one account for it:"
  echo "1. a system account (for example $LINE_ACCOUNT) with no password, the shell /usr/sbin/nologin, no group but its own and no sudo rights;"
  echo "2. in its home, ~/.ssh/authorized_keys owned by root (mode 0644, the folder .ssh owned by root, mode 0755), holding exactly this one line:"
  echo "   $(pm_line_key_line)"
  echo "3. they tell the person the account's name. Then: tunnel.sh setup --line-user NAME"
  echo "The line forwards to the installation's ports on the server only. The administrators decide; the skill makes no account on their server."
}

# the desktop file that opens the line with a double click (it runs the starter, which needs nothing of this skill)
make_launcher() {
  desk="$HOME/Desktop"; [ -d "$desk" ] || desk="$PM_STATE_DIR"
  case "$(pm_platform)" in
    macos)
      f="$desk/Prisma Memory.command"
      printf '#!/bin/sh\nsh "%s"\necho\necho "%s"\n' "$starter" "$(text tunnel.close)" > "$f"; chmod 700 "$f" ;;
    windows)
      f="$desk/Prisma Memory.cmd"
      shexe="$(cygpath -w "$(command -v sh)" 2>/dev/null || echo sh.exe)"
      printf '@echo off\r\n"%s" "%s"\r\necho.\r\npause\r\n' "$shexe" "$(cygpath -m "$starter" 2>/dev/null || printf '%s' "$starter")" > "$f" ;;
    *)
      f="$desk/prisma-memory.sh"
      printf '#!/bin/sh\nsh "%s"\n' "$starter" > "$f"; chmod 700 "$f" ;;
  esac
  pm_journal "desktop file for the line written: $f"
  echo "launcher: $f"
}

# the starter: a file of its own that opens the line with ssh alone. It uses the values set by do_setup or by the
# subcommand starter (the ports, the account, the server's address and SSH port from the state); the host-key pin
# it trusts is the state folder's known_hosts, the same one this skill uses.
write_starter() {
  fw="-L 127.0.0.1:$gl:$dest:$g -L 127.0.0.1:$wl:$dest:$w"
  [ -z "$a" ] || fw="$fw -L 127.0.0.1:$al:$dest:$a"
  panel="$wl"; [ -z "$a" ] || panel="$al"
  umask 077
  {
    printf '#!/bin/sh\n'
    printf '# Opens the private line (an SSH tunnel) from this computer to your Prisma Memory. Made by the installation\n'
    printf '# helper; it needs only the ssh program and the files in this folder. Its key may forward to these ports on\n'
    printf '# the server, as an account there that has nothing else to reach.\n'
    printf "D='%s'\n" "$PM_STATE_DIR"
    printf 'pidf="$D/run/tunnel.pid"\n'
    printf 'umask 077\n'
    printf 'mkdir -p "$D/run"\n'
    printf '# the pid file counts only when its process is this line (its command line names this key): 0 it runs, 1 it\n'
    printf '# does not (the file is dropped), 2 this computer does not let us see the process (the file is kept)\n'
    printf 'mine() { p="$(cat "$pidf" 2>/dev/null)"; case "$p" in ""|*[!0-9]*) rm -f "$pidf"; return 1 ;; esac\n'
    printf '  if ! k="$(LC_ALL=C kill -0 "$p" 2>&1)"; then case "$k" in *[Nn]o\\ such\\ process*) rm -f "$pidf"; return 1 ;; esac; fi\n'
    printf '  a="$(ps -ww -o args= -p "$p" 2>/dev/null)"; case "$a" in *"ssh -N -p "*" -i $D/tunnel_ed25519 "*) return 0 ;; esac\n'
    printf '  if [ -n "$a" ]; then rm -f "$pidf"; return 1; fi; return 2; }\n'
    printf 'mine; m=$?\n'
    printf 'if [ "$m" = 0 ]; then echo "%s"; exit 0; fi\n' "$(text tunnel.already) http://127.0.0.1:$wl"
    printf 'if [ "$m" = 2 ]; then echo "%s"; exit 4; fi\n' "$(text tunnel.unknown) http://127.0.0.1:$wl"
    printf 'rm -f "$pidf"\n'
    printf 'for p in %s; do\n' "$gl $wl${a:+ $al}"
    printf '  if command -v curl >/dev/null 2>&1; then curl -s -o /dev/null -m 3 "http://127.0.0.1:$p/" 2>/dev/null; [ $? -eq 7 ] && continue\n'
    printf '  elif command -v nc >/dev/null 2>&1; then nc -z 127.0.0.1 "$p" >/dev/null 2>&1 || continue\n'
    printf '  else continue; fi\n'
    printf '  echo "%s (127.0.0.1:$p)"; echo "port in use: $p" > "$D/run/tunnel.log"; exit 1\n' "$(text tunnel.busy)"
    printf 'done\n'
    printf '# ssh runs in a session of its own, so that the end of the command or the window that started it does not end\n'
    printf '# the line; the session leader writes its own number (which ssh keeps) to the pid file\n'
    printf 'detached() {\n'
    printf '  if command -v setsid >/dev/null 2>&1; then sh -c '"'"'echo $$ > "$0"; exec setsid "$@"'"'"' "$pidf" "$@" & return; fi\n'
    printf '  if command -v perl >/dev/null 2>&1; then perl -MPOSIX -e '"'"'my $f = shift; defined(my $c = fork) or die; exit 0 if $c; POSIX::setsid(); open(my $o, ">", $f) or die; print $o "$$\\n"; close $o; exec @ARGV or die'"'"' "$pidf" "$@"; return; fi\n'
    printf '  "$@" & echo $! > "$pidf"\n'
    printf '}\n'
    printf 'rm -f "$pidf"\n'
    printf 'detached nohup ssh -N -p %s -i "$D/tunnel_ed25519" -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes \\\n' "$PM_SSH_PORT"
    printf '  -o "UserKnownHostsFile=$D/known_hosts" -o GlobalKnownHostsFile=/dev/null -o StrictHostKeyChecking=yes \\\n'
    printf '  -o ControlPath=none -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o ConnectTimeout=20 \\\n'
    printf '  %s -l %s -- %s > "$D/run/tunnel.log" 2>&1 < /dev/null\n' "$fw" "$LINE_USER" "$PM_SSH_HOST"
    printf 'sleep 3\n'
    printf 'mine; m=$?\n'
    printf 'if [ "$m" = 0 ]; then echo "%s"; exit 0; fi\n' "$(text tunnel.open) http://127.0.0.1:$wl"
    printf '# started just now but not visible from here: it counts when its pages answer on this computer\n'
    printf 'if [ "$m" = 2 ] && curl -s -o /dev/null -m 3 "http://127.0.0.1:%s/" 2>/dev/null; then echo "%s"; exit 0; fi\n' "$wl" "$(text tunnel.open) http://127.0.0.1:$wl"
    printf 'echo "%s"; tail -n 2 "$D/run/tunnel.log"; [ "$m" = 2 ] || rm -f "$pidf"; exit 1\n' "$(text tunnel.failed)"
  } > "$starter"
  chmod 700 "$starter"
}

do_setup() {
  pm_state_init; pm_ssh_base
  g="$(pm_get gateway_port)"; [ -n "$g" ] || g=8080
  w="$(pm_get web_port)"; [ -n "$w" ] || w=8081
  a="$(pm_get admin_port)"
  # where the ports listen on the server: its own loopback address, or the closed-network address of the installation
  dest="$(pm_get publish_addr)"; [ -n "$dest" ] || dest=127.0.0.1
  gl=""; wl=""; al=""; kind=""; named=""
  while [ $# -gt 0 ]; do
    case "$1" in
      --gateway-local) gl="${2:-}"; shift 2 ;; --web-local) wl="${2:-}"; shift 2 ;; --admin-local) al="${2:-}"; shift 2 ;;
      --sudo) kind="${2:-}"; shift 2 ;; --line-user) named="${2:-}"; shift 2 ;;
      *) pm_die "unknown option: $1" ;;
    esac
  done
  # a line that is open keeps its old ports: close it first, so that what is written below is what runs; one that
  # cannot be checked is not touched, and nothing is changed
  alive; st=$?
  if [ "$st" = 2 ]; then echo "tunnel: cannot check whether the line runs: $CANNOT_CHECK; nothing was stopped or changed. Run tunnel.sh setup where the agent may run ps (outside its sandbox)"; exit 4; fi
  if [ "$st" = 0 ]; then kill "$TPID" 2>/dev/null || :; rm -f "$pidf"; echo "tunnel: the open line was closed (start it again)"; sleep 1; fi
  [ -n "$gl" ] || gl="$(free_port "$g")"
  [ -n "$wl" ] || wl="$(free_port "$w")"
  if [ -n "$a" ] && [ -z "$al" ]; then al="$(free_port "$a")"; fi
  for n in "$g" "$w" "$gl" "$wl" ${a:+"$a" "$al"}; do case "$n" in ''|*[!0-9]*) pm_die "a port is a number" ;; esac; done
  case "$dest" in *[!0-9.]*) pm_die "the published address in the state is not an IPv4 address" ;; esac
  case "$PM_STATE_DIR" in *\'*) pm_die "the state folder has a quote in its name" ;; esac
  if [ ! -f "$tkey" ]; then ssh-keygen -q -t ed25519 -N '' -C "prisma-memory-tunnel" -f "$tkey" || pm_die "ssh-keygen failed"; fi
  chmod 600 "$tkey"

  # the account the key signs in as
  made="$(pm_get line_made)"
  if [ -n "$named" ]; then
    name_ok "$named" || pm_die "--line-user is a lowercase account name"
    LINE_USER="$named"; made=admins
    out="$(pm_ssh_key "$(pm_account login)" "sh \"\$HOME/$PM_REMOTE_DIR/bin/line-account.sh\" check $named" 2>&1)"; rc=$?
    printf '%s\n' "$out"
    [ "$rc" = 0 ] || pm_die "the account $named is not fit for the line (see above); tell the server's administrators what tunnel.sh it-request says"
  elif [ -z "$kind" ] && [ -n "$(pm_get line_user)" ] && [ -f "$tkey.pub" ]; then
    # the account and its key line are there already (only the local ports change): tried again below all the same
    LINE_USER="$(pm_get line_user)"
    name_ok "$LINE_USER" || pm_die "the line's account in the state is not a plain account name"
  else
    case "$(pm_get server_kind)" in
      managed) it_request; echo "tunnel: not set up — on a server someone else runs, this skill makes no account; the line needs the one above"; exit 3 ;;
    esac
    [ -n "$kind" ] || pm_die "the line needs an account of its own on the server, made as root: tunnel.sh setup --sudo root|nopasswd|password (the same as for the preparation; for password announce --purpose sudo-password first)"
    LINE_USER="$LINE_ACCOUNT"; made=skill
    sh "$PM_SKILL_DIR/scripts/server.sh" line-account create --sudo "$kind" || pm_die "the line's account was not made on the server (see above); no line"
  fi
  pm_set line_user "$LINE_USER"; pm_set line_made "$made"

  selftest
  case "$SELFTEST" in
    open)
      rm -f "$tkey" "$tkey.pub" "$starter"
      pm_journal "the line's key was deleted here: the server let it do more than forward the installation's ports"
      if [ "$made" = skill ] && [ "$kind" != password ]; then sh "$PM_SKILL_DIR/scripts/server.sh" line-account remove --sudo "$kind" || :; fi
      pm_die "this server let the line's key do more than forward the installation's ports (the lines above), so its private half was deleted here and nobody can use it; there is no private line. Tell the person. The account $LINE_USER is still on the server: $( [ "$made" = skill ] && echo "tunnel.sh remove --sudo $kind takes it away" || echo "its administrators should delete it")" ;;
    unproven)
      rm -f "$starter"
      pm_die "the line's limits could not be proven on this server (the lines above), so no line is offered; the key stays for another try (tunnel.sh setup again)" ;;
  esac

  write_starter
  pm_set tunnel_gateway_local "$gl"; pm_set tunnel_web_local "$wl"; pm_set tunnel_panel_local "$panel"
  pm_journal "the line's key allowed for $LINE_USER (port forwarding to the installation's ports only); starter written"
  make_launcher
  echo "tunnel: set up (its key signs in as $LINE_USER, an account with no shell, no group but its own and no sudo, and may forward to $dest:$g and $dest:$w${a:+ and $dest:$a} on the server; each other use above was tried and refused)"
  [ "$gl" = "$g" ] && [ "$wl" = "$w" ] || echo "tunnel: this computer already uses the usual port, so the line answers on other local ports: agents $gl, pages $wl"
}

sub="${1:-status}"; [ $# -gt 0 ] && shift
case "$sub" in
  setup) do_setup "$@" ;;
  it-request) pm_state_init; it_request ;;
  start)
    [ -x "$starter" ] || do_setup "$@"
    alive; st=$?
    if [ "$st" = 0 ]; then echo "tunnel: already running"
    elif [ "$st" = 2 ]; then echo "tunnel: cannot check whether the line runs: $CANNOT_CHECK; nothing was started (the pid file is kept). Run this step where the agent may run ps, or the person opens the line with the desktop file"; exit 4
    else sh "$starter" >/dev/null 2>&1 || { echo "tunnel: did not start: $(tail -n 2 "$PM_STATE_DIR/run/tunnel.log" 2>/dev/null | tr '\n' ' ')(a local port may be taken: tunnel.sh setup --gateway-local N --web-local N, then start)"; exit 1; }; echo "tunnel: running"; fi
    echo "agents: http://127.0.0.1:$(pm_get tunnel_gateway_local)/mcp"
    echo "pages: http://127.0.0.1:$(pm_get tunnel_web_local)"
    echo "panel: http://127.0.0.1:$(pm_get tunnel_panel_local)/admin" ;;
  status)
    alive; st=$?
    if answers; then ans=yes; else ans=no; fi
    case "$st" in
      0) echo "tunnel: running (agents http://127.0.0.1:$(pm_get tunnel_gateway_local)/mcp, pages http://127.0.0.1:$(pm_get tunnel_web_local); the local port answers: $ans)" ;;
      2) echo "tunnel: cannot check ($CANNOT_CHECK; the pid file is kept and nothing was signalled; the local port answers: $ans)" ;;
      *) echo "tunnel: not running (it ends when this computer sleeps or restarts; start it with tunnel.sh start, or the person opens it with the desktop file from tunnel.sh launcher)" ;;
    esac ;;
  stop)
    alive; st=$?
    case "$st" in
      0) kill "$TPID" && echo "tunnel: stopped"; rm -f "$pidf" ;;
      2) echo "tunnel: cannot check whether the line runs: $CANNOT_CHECK; nothing was stopped, the pid file is kept. Run tunnel.sh stop where the agent may run ps (outside its sandbox)"; exit 4 ;;
      *) echo "tunnel: was not running (nothing was signalled)"; rm -f "$pidf" ;;
    esac ;;
  starter)
    # the starter again, from the state: after access.sh retarget moved the SSH route (the same host keys, another
    # address), so that the line goes the way this skill now goes. The ports, the account and the key stay.
    [ -x "$starter" ] && [ -f "$tkey" ] || pm_die "there is no line on this computer (tunnel.sh setup makes one)"
    pm_ssh_base
    g="$(pm_get gateway_port)"; [ -n "$g" ] || g=8080
    w="$(pm_get web_port)"; [ -n "$w" ] || w=8081
    a="$(pm_get admin_port)"
    dest="$(pm_get publish_addr)"; [ -n "$dest" ] || dest=127.0.0.1
    gl="$(pm_get tunnel_gateway_local)"; wl="$(pm_get tunnel_web_local)"; al=""
    [ -z "$a" ] || al="$(pm_get tunnel_panel_local)"
    LINE_USER="$(pm_get line_user)"
    name_ok "$LINE_USER" || pm_die "the line's account in the state is not a plain account name"
    for n in "$g" "$w" "$gl" "$wl" ${a:+"$a" "$al"}; do case "$n" in ''|*[!0-9]*) pm_die "a port of the line in the state is not a number; run tunnel.sh setup again" ;; esac; done
    case "$dest" in *[!0-9.]*) pm_die "the published address in the state is not an IPv4 address" ;; esac
    case "$PM_STATE_DIR" in *\'*) pm_die "the state folder has a quote in its name" ;; esac
    write_starter
    pm_journal "starter written again for $PM_SSH_HOST port $PM_SSH_PORT"
    echo "tunnel: the starter now goes to $PM_SSH_HOST port $PM_SSH_PORT (a line that is open keeps its route until it is closed and opened again)" ;;
  launcher)
    [ -x "$starter" ] || pm_die "run tunnel.sh setup first"
    make_launcher
    echo "tell the person: a double click on it opens the line to the memory; needed after this computer slept or restarted" ;;
  remove)
    kind=""
    while [ $# -gt 0 ]; do case "$1" in --sudo) kind="${2:-}"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac; done
    alive; st=$?
    if [ "$st" = 0 ]; then kill "$TPID"; rm -f "$pidf"
    elif [ "$st" = 2 ]; then echo "tunnel: cannot check whether the line runs: $CANNOT_CHECK; no process was signalled and the pid file is kept: a line that still runs ends when this computer sleeps or restarts (or run tunnel.sh stop where the agent may run ps)"
    else rm -f "$pidf"; fi
    rm -f "$tkey" "$tkey.pub" "$starter"
    lu="$(pm_get line_user)"; made="$(pm_get line_made)"
    echo "tunnel: the line's key is deleted on this computer, so nobody can use the line any more"
    if [ "$made" = skill ] && [ -n "$kind" ]; then
      if sh "$PM_SKILL_DIR/scripts/server.sh" line-account remove --sudo "$kind"; then pm_set line_user ""; pm_set line_made ""; echo "tunnel: its account $lu is deleted on the server"
      else echo "tunnel: its account $lu could not be deleted on the server from here: delete it there as root (userdel -r $lu)"; fi
    elif [ "$made" = skill ]; then echo "tunnel: its account $lu stays on the server (it holds only the key line of a key that no longer exists); tunnel.sh remove --sudo root|nopasswd|password deletes it"
    elif [ -n "$lu" ]; then echo "tunnel: the account $lu was made by the server's administrators: ask them to delete it"
    fi
    pm_journal "tunnel removed"
    echo "tunnel: removed (the desktop file, if one was made, can be deleted)" ;;
  *) sed -n '2,34p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
