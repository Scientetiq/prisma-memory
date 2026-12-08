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
#   tunnel.sh status
#   tunnel.sh stop
#   tunnel.sh launcher     puts a file on the person's desktop that opens the line with a double click
#   tunnel.sh remove [--sudo root|nopasswd|password]
#       stops the line, deletes its key here and, with --sudo, deletes its account on the server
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
# key); a stale file, whose number may now belong to any other program, is dropped and nothing is signalled. TPID is
# the proven process.
alive() {
  TPID=""
  [ -f "$pidf" ] || return 1
  p="$(cat "$pidf" 2>/dev/null)"
  case "$p" in ''|*[!0-9]*) rm -f "$pidf"; return 1 ;; esac
  case "$(ps -ww -o args= -p "$p" 2>/dev/null)" in *"ssh -N -p "*" -i $tkey "*) TPID="$p"; return 0 ;; esac
  rm -f "$pidf"; return 1
}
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

# probe SECONDS COMMAND...: runs it for at most SECONDS with standard input from $PROBE_IN (default nothing);
# PROBE_RC is its exit status, 124 when it was still running and was stopped; PROBE_OUT its output
probe() {
  pr_n="$1"; shift
  pr_out="$PM_STATE_DIR/run/probe.out"
  "$@" > "$pr_out" 2>&1 < "${PROBE_IN:-/dev/null}" &
  pr_p=$!
  pr_i=0
  while kill -0 "$pr_p" 2>/dev/null && [ "$pr_i" -lt $((pr_n * 5)) ]; do sleep 0.2 2>/dev/null || sleep 1; pr_i=$((pr_i + 1)); done
  if kill -0 "$pr_p" 2>/dev/null; then kill "$pr_p" 2>/dev/null; wait "$pr_p" 2>/dev/null; PROBE_RC=124
  else wait "$pr_p"; PROBE_RC=$?; fi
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
  pi="$PM_STATE_DIR/run/probe.in"
  printf 'GET / HTTP/1.0\r\n\r\n' > "$pi"

  # the permitted forward: the key signs in and reaches the pages' port (the proof that the server answers at all)
  CONNECTED=0
  PROBE_IN="$pi"; probe 20 line_ssh -W "$dest:$w" -- "$PM_SSH_HOST"; PROBE_IN=""
  case "$PROBE_RC:$PROBE_OUT" in
    0:?*) case "$PROBE_OUT" in *"administratively prohibited"*|*"Permission denied"*) st_unproven "the permitted forward" "$(printf '%s' "$PROBE_OUT" | head -n 1)" ;; *) st_say "the permitted forward to $dest:$w" "works"; CONNECTED=1 ;; esac ;;
    *) st_unproven "the permitted forward to $dest:$w" "exit $PROBE_RC: $(printf '%s' "$PROBE_OUT" | head -n 1)" ;;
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

  # a TCP port that is not listed: the server's own ssh port on its loopback
  LS_LOG=INFO; probe 20 line_ssh -W "127.0.0.1:22" -- "$PM_SSH_HOST"; LS_LOG=""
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
  rm -f "$pi"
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
  # a line that is open keeps its old ports: close it first, so that what is written below is what runs
  if alive; then kill "$TPID" 2>/dev/null || :; rm -f "$pidf"; echo "tunnel: the open line was closed (start it again)"; sleep 1; fi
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
    printf '# the pid file counts only when its process is this line (its command line names this key)\n'
    printf 'mine() { p="$(cat "$pidf" 2>/dev/null)"; case "$p" in ""|*[!0-9]*) return 1 ;; esac; case "$(ps -ww -o args= -p "$p" 2>/dev/null)" in *"ssh -N -p "*" -i $D/tunnel_ed25519 "*) return 0 ;; esac; return 1; }\n'
    printf 'if mine; then echo "%s"; exit 0; fi\n' "$(text tunnel.already) http://127.0.0.1:$wl"
    printf 'rm -f "$pidf"\n'
    printf 'for p in %s; do\n' "$gl $wl${a:+ $al}"
    printf '  if command -v curl >/dev/null 2>&1; then curl -s -o /dev/null -m 3 "http://127.0.0.1:$p/" 2>/dev/null; [ $? -eq 7 ] && continue\n'
    printf '  elif command -v nc >/dev/null 2>&1; then nc -z 127.0.0.1 "$p" >/dev/null 2>&1 || continue\n'
    printf '  else continue; fi\n'
    printf '  echo "%s (127.0.0.1:$p)"; echo "port in use: $p" > "$D/run/tunnel.log"; exit 1\n' "$(text tunnel.busy)"
    printf 'done\n'
    printf 'nohup ssh -N -p %s -i "$D/tunnel_ed25519" -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes \\\n' "$PM_SSH_PORT"
    printf '  -o "UserKnownHostsFile=$D/known_hosts" -o GlobalKnownHostsFile=/dev/null -o StrictHostKeyChecking=yes \\\n'
    printf '  -o ControlPath=none -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -o ConnectTimeout=20 \\\n'
    printf '  %s -l %s -- %s > "$D/run/tunnel.log" 2>&1 < /dev/null &\n' "$fw" "$LINE_USER" "$PM_SSH_HOST"
    printf 'echo $! > "$pidf"\n'
    printf 'sleep 3\n'
    printf 'if mine; then echo "%s"; exit 0; fi\n' "$(text tunnel.open) http://127.0.0.1:$wl"
    printf 'echo "%s"; tail -n 2 "$D/run/tunnel.log"; rm -f "$pidf"; exit 1\n' "$(text tunnel.failed)"
  } > "$starter"
  chmod 700 "$starter"
  pm_set tunnel_gateway_local "$gl"; pm_set tunnel_web_local "$wl"; pm_set tunnel_panel_local "$panel"
  pm_journal "the line's key allowed for $LINE_USER (port forwarding to the installation's ports only); starter written"
  echo "tunnel: set up (its key signs in as $LINE_USER, an account with no shell, no group but its own and no sudo, and may forward to $dest:$g and $dest:$w${a:+ and $dest:$a} on the server; each other use above was tried and refused)"
  [ "$gl" = "$g" ] && [ "$wl" = "$w" ] || echo "tunnel: this computer already uses the usual port, so the line answers on other local ports: agents $gl, pages $wl"
}

sub="${1:-status}"; [ $# -gt 0 ] && shift
case "$sub" in
  setup) do_setup "$@" ;;
  it-request) pm_state_init; it_request ;;
  start)
    [ -x "$starter" ] || do_setup "$@"
    if alive; then echo "tunnel: already running"
    else sh "$starter" >/dev/null 2>&1 || { echo "tunnel: did not start: $(tail -n 2 "$PM_STATE_DIR/run/tunnel.log" 2>/dev/null | tr '\n' ' ')(a local port may be taken: tunnel.sh setup --gateway-local N --web-local N, then start)"; exit 1; }; echo "tunnel: running"; fi
    echo "agents: http://127.0.0.1:$(pm_get tunnel_gateway_local)/mcp"
    echo "pages: http://127.0.0.1:$(pm_get tunnel_web_local)"
    echo "panel: http://127.0.0.1:$(pm_get tunnel_panel_local)/admin" ;;
  status)
    if alive; then echo "tunnel: running (agents http://127.0.0.1:$(pm_get tunnel_gateway_local)/mcp, pages http://127.0.0.1:$(pm_get tunnel_web_local))"
    else echo "tunnel: not running (it ends when this computer sleeps or restarts; start it with tunnel.sh start, or the person opens it with the desktop file from tunnel.sh launcher)"; fi ;;
  stop)
    if alive; then kill "$TPID" && echo "tunnel: stopped"; else echo "tunnel: was not running (nothing was signalled)"; fi
    rm -f "$pidf" ;;
  launcher)
    [ -x "$starter" ] || pm_die "run tunnel.sh setup first"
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
    pm_journal "desktop file for the tunnel written: $f"
    echo "launcher: $f"
    echo "tell the person: a double click on it opens the line to the memory; needed after this computer slept or restarted" ;;
  remove)
    kind=""
    while [ $# -gt 0 ]; do case "$1" in --sudo) kind="${2:-}"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac; done
    if alive; then kill "$TPID"; fi
    rm -f "$pidf"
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
  *) sed -n '2,28p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
