# lib.sh — shared by the local scripts of the installation skill. Sourced, never run.
# POSIX sh: it must work in macOS /bin/sh, dash and the sh of Git for Windows.
#
# The state folder lives on the person's computer and never holds a secret typed by the person:
#   state        key=value lines: where the installation stands and what was answered
#   journal      one line per step that changed something
#   id_ed25519   the dedicated SSH key pair of this installation (the private half never leaves this folder)
#   known_hosts  the server's host key, as the person accepted it
#   edge_id_ed25519, edge_known_hosts
#                the same two for the second server, where the external part runs on a server of its own
#   run/         short-lived files of a running step (announcements, rendezvous pipes)
#
# Two targets: `memory` (the memory's server, the default) and `edge` (the second server). The scripts that reach a
# server take `--server memory|edge` as their first option. The second server has its own key, its own host-key pin
# and its own state keys (edge_host, edge_port, edge_host_previous, edge_port_previous, edge_login_user,
# edge_install_user, edge_prepare_mode, edge_access_revoked, edge_line_*, edge_rule_*, edge_*_exit):
# nothing of one server is ever used for the other.

set -u
# Everything these scripts write is the person's alone: the state folder (keys, host-key pins, state, journal, run/)
# is 0700 and its files 0600, whichever step writes them
umask 077

PM_SKILL_DIR="$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)"
PM_STATE_DIR="${PRISMA_INSTALL_HOME:-${HOME:?HOME is not set}/.prisma-memory-install}"
PM_STATE_FILE="$PM_STATE_DIR/state"
PM_REMOTE_DIR=".prisma-memory-install"

pm_die() { printf 'error: %s\n' "$*" >&2; exit 2; }

# pm_use_target memory|edge: every later step of this process reaches that server. The target comes only from a
# script's own --server option (or its default, the memory's server), never from the environment: a script this one
# starts gets --server passed on, and a variable inherited from the shell changes nothing.
pm_use_target() {
  case "${1:-}" in
    memory) PM_TARGET=memory; PM_KEY="$PM_STATE_DIR/id_ed25519"; PM_KNOWN="$PM_STATE_DIR/known_hosts"; PM_HOSTKEY_NEW="$PM_STATE_DIR/run/hostkey.new" ;;
    edge) PM_TARGET=edge; PM_KEY="$PM_STATE_DIR/edge_id_ed25519"; PM_KNOWN="$PM_STATE_DIR/edge_known_hosts"; PM_HOSTKEY_NEW="$PM_STATE_DIR/run/edge_hostkey.new" ;;
    *) pm_die "--server is memory (the memory's server) or edge (the second server, for the external part)" ;;
  esac
}
unset PRISMA_INSTALL_TARGET
pm_use_target memory

# The state keys that belong to one server: for the second server they carry the prefix edge_.
pm_kname() {
  if [ "$PM_TARGET" = edge ]; then
    case "$1" in host|port|host_previous|port_previous|login_user|install_user|prepare_mode|access_revoked|line_*|rule_*|*_exit) printf 'edge_%s' "$1"; return 0 ;; esac
  fi
  printf '%s' "$1"
}
# the server's label for the person: "the memory's server" or "the second server"
pm_server_words() { if [ "$PM_TARGET" = edge ]; then printf 'the second server'; else printf "the memory's server"; fi; }

pm_state_init() {
  umask 077
  [ -d "$PM_STATE_DIR" ] || mkdir -p "$PM_STATE_DIR" || pm_die "cannot create $PM_STATE_DIR"
  [ -d "$PM_STATE_DIR/run" ] || mkdir -p "$PM_STATE_DIR/run" || pm_die "cannot create $PM_STATE_DIR/run"
  chmod 700 "$PM_STATE_DIR" "$PM_STATE_DIR/run" 2>/dev/null || :
  [ -f "$PM_STATE_FILE" ] || : > "$PM_STATE_FILE"
}

# A state key is a short lowercase name; a value is one line of plain text.
pm_key_ok() { case "$1" in ''|*[!a-z0-9_.]*) return 1 ;; esac; return 0; }

# Refuse to store anything that looks like a secret: the state file is read by the agent.
pm_value_refusal() {
  case "$1" in
    *password*|*passwd*|*secret*|*token*|*api_key*|*apikey*|*private*) [ "$1" = "secrets_dir" ] || { echo "the key name suggests a secret"; return 0; } ;;
  esac
  # "sk-" and "tskey-" (a private network's key) count at the start of the value or after a character that is not a
  # letter or a digit, so a host name such as desk-01.example.net can be recorded
  case "$2" in
    *mem_p_*|*mem_s_*|*mem_sys_*|*mem_x_*|sk-[A-Za-z0-9]*|*[!A-Za-z0-9]sk-[A-Za-z0-9]*|tskey-[A-Za-z0-9]*|*[!A-Za-z0-9]tskey-[A-Za-z0-9]*|*"BEGIN "*"PRIVATE KEY"*|*"Bearer "*) echo "the value looks like a key"; return 0 ;;
  esac
  # a tunnel's credential: "eyJ" and at least 40 more characters of base64url, at the start or after a character that
  # is not a letter or a digit
  if printf '%s' "$2" | LC_ALL=C grep -qE '(^|[^A-Za-z0-9])eyJ[A-Za-z0-9_=-]{40}'; then echo "the value looks like a key"; return 0; fi
  # a company address (https://<host>/t/<43 characters>/mcp) is not public: the state and the journal never hold it
  if printf '%s' "$2" | LC_ALL=C grep -qE '/[kt]/[A-Za-z0-9_-]{43}(/|$)'; then echo "the value looks like a company address"; return 0; fi
  return 1
}

# pm_get KEY reads the key of the current target (pm_kname); pm_get_raw KEY reads exactly KEY
pm_get_raw() {
  [ -f "$PM_STATE_FILE" ] || return 0
  sed -n "s/^$1=//p" "$PM_STATE_FILE" | tail -n 1
}
pm_get() { pm_get_raw "$(pm_kname "$1")"; }

pm_set() {
  pm_key_ok "$1" || pm_die "bad state key: $1"
  case "$1" in
    host|edge_host) pm_host_ok "$2" || pm_die "host is a plain address or name" ;;
    port|edge_port) pm_port_ok "$2" || pm_die "port is a port number" ;;
    login_user|install_user|line_user|edge_login_user|edge_install_user) [ -z "$2" ] || pm_user_ok "$2" || pm_die "$1 is a plain account name" ;;
  esac
  case "$2" in *"
"*) pm_die "a state value is one line" ;; esac
  if why="$(pm_value_refusal "$1" "$2")"; then pm_die "not written to the state file: $why"; fi
  pm_set_k="$(pm_kname "$1")"
  pm_state_init
  pm_set_tmp="$PM_STATE_FILE.new.$$"
  { grep -v "^$pm_set_k=" "$PM_STATE_FILE" 2>/dev/null || :; printf '%s=%s\n' "$pm_set_k" "$2"; } > "$pm_set_tmp" && mv "$pm_set_tmp" "$PM_STATE_FILE"
}

pm_journal() {
  pm_state_init
  if [ -n "$(pm_value_refusal journal "$*")" ]; then
    set -- "(a journal line that looked like a key or a company address was not written)"
  fi
  if [ "$PM_TARGET" = edge ]; then
    printf '%s second server: %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >> "$PM_STATE_DIR/journal"
  else
    printf '%s %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >> "$PM_STATE_DIR/journal"
  fi
}

# The scripts that reach a server begin with:
#   if [ "${1:-}" = --server ]; then pm_use_target "${2:-}"; shift 2; fi

pm_need() {
  v="$(pm_get "$1")"
  [ -n "$v" ] || pm_die "the state has no $1 yet: $2"
  printf '%s' "$v"
}

# One shell word, quoted for the remote shell.
pm_quote() { printf "'%s'" "$(printf '%s' "$1" | sed "s/'/'\\\\''/g")"; }

pm_platform() {
  case "$(uname -s 2>/dev/null || echo unknown)" in
    Darwin) echo macos ;;
    MINGW*|MSYS*|CYGWIN*) echo windows ;;
    Linux)
      if grep -qi microsoft /proc/version 2>/dev/null && command -v powershell.exe >/dev/null 2>&1; then echo wsl; else echo linux; fi ;;
    *) echo other ;;
  esac
}

# The shapes a server's address, its SSH port and an account name may have. They are checked where the values are
# written and again wherever they are read back, since the state file is a plain file anyone here can edit: none may
# start with "-", so ssh can never take one for an option.
pm_host_ok() { case "$1" in ''|-*|*[!A-Za-z0-9.:_-]*) return 1 ;; esac; return 0; }
pm_user_ok() { case "$1" in ''|-*|*[!A-Za-z0-9._@-]*) return 1 ;; esac; return 0; }
pm_port_ok() { case "$1" in ''|0*|*[!0-9]*) return 1 ;; esac; [ "${#1}" -le 5 ] && [ "$1" -le 65535 ]; }

pm_ssh_base() {
  PM_SSH_HOST="$(pm_need host 'run access.sh target first')"
  pm_host_ok "$PM_SSH_HOST" || pm_die "the server's address in the state is not a plain address or name; set it again with access.sh target"
  PM_SSH_PORT="$(pm_get port)"; [ -n "$PM_SSH_PORT" ] || PM_SSH_PORT=22
  pm_port_ok "$PM_SSH_PORT" || pm_die "the SSH port in the state is not a port number; set it again with access.sh target"
}

# Runs ssh with the key of this installation. $1 is the account; the rest goes to ssh after the host.
# Every connection uses the dedicated key only and the accepted host key only, never asks on a terminal and never
# shares a connection (a proof login must be a login of its own).
# A connection refused for its host key: OpenSSH prints a long warning meant for a person at a terminal, which an
# agent would pass on as it is. Its lines are held back (pm_ssh_errors) and kept in the journal, and the skill prints
# one line of its own: what happened and what to tell the person. Every other line of ssh's standard error goes
# through as it comes; standard output and the exit code are ssh's own.
pm_ssh_key() {
  account="$1"; shift
  pm_user_ok "$account" || pm_die "the account to sign in as is not a plain account name"
  pm_ssh_base
  pm_state_init
  # named after the script's own process ($$ is the same in its subshells), so that the script's own end can remove it
  sk_held="$(mktemp "$PM_STATE_DIR/run/ssh-refusal.$$.XXXXXX" 2>/dev/null)" || sk_held=""
  if [ -z "$sk_held" ]; then pm_ssh_run "$account" "$@"; return; fi
  { sk_rc="$( { { pm_ssh_run "$account" "$@" 2>&1 1>&4 4>&- 3>&-; echo "$?" >&3; } | pm_ssh_errors "$sk_held" >&2 3>&- 4>&-; } 3>&1 )"; } 4>&1
  if [ -s "$sk_held" ]; then
    if grep -q 'Host key verification failed' "$sk_held"; then
      sk_scan="access.sh scan"; [ "$PM_TARGET" != edge ] || sk_scan="access.sh --server edge scan"
      pm_journal "a connection to $PM_SSH_HOST was refused: its host key is not the one accepted here. OpenSSH said: $(grep -v '^@' "$sk_held" | tr '\n' ' ' | sed 's/  */ /g; s/ $//')"
      printf '%s\n' "ssh: Host key verification failed: $(pm_server_words) ($PM_SSH_HOST) shows another identity key than the one accepted here, so nothing was sent or run. Stop and tell the person that the server's identity changed, and ask whether it was reinstalled; trust again only on their word ($sk_scan shows the new key; references/resume.md). OpenSSH's own message is in the journal." >&2
    else
      cat "$sk_held" >&2
    fi
  fi
  rm -f "$sk_held"
  return "${sk_rc:-255}"
}
# pm_ssh_errors FILE: passes ssh's standard error through line by line, except OpenSSH's lines about a host key it
# refused, which go to FILE
pm_ssh_errors() {
  awk -v held="$1" '
    /^@.*@$/ || /^IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY/ || /^Someone could be eavesdropping/ ||
    /^It is also possible that a host key has just been changed/ || /^The fingerprint for the .* key sent by the remote host is/ ||
    /^Please contact your system administrator/ || /^Add correct host key in / || /^Offending .*key.* in / ||
    /^Matching host key in / || /^Warning: the .* host key for .* differs from the key for the IP address/ ||
    /^Host key for .* has changed and you have requested strict checking/ ||
    /^No .* host key is known for .* and you have requested strict checking/ || /^Host key verification failed/ ||
    (inwarning && /^SHA256:/) { print > held; inwarning = 1; next }
    { print; fflush() }'
}
pm_ssh_run() {
  account="$1"; shift
  ssh -p "$PM_SSH_PORT" -i "$PM_KEY" \
    -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes -o PreferredAuthentications=publickey \
    -o "UserKnownHostsFile=$PM_KNOWN" -o GlobalKnownHostsFile=/dev/null \
    -o StrictHostKeyChecking=yes -o ControlPath=none -o ControlMaster=no \
    -o ConnectTimeout=20 -o ServerAliveInterval=15 -o ServerAliveCountMax=4 \
    -o ForwardAgent=no -o ForwardX11=no -o LogLevel=ERROR \
    -l "$account" -- "$PM_SSH_HOST" "$@"
}

pm_account() {
  case "${1:-}" in
    login) v="$(pm_need login_user 'run access.sh target first')" || exit 2 ;;
    install) v="$(pm_get install_user)"; [ -n "$v" ] || v="$(pm_need login_user 'run access.sh target first')" || exit 2 ;;
    *) pm_die "account is login or install" ;;
  esac
  pm_user_ok "$v" || pm_die "the $1 account in the state is not a plain account name; set it again with access.sh target"
  printf '%s' "$v"
}

# The one ssh command that may ask for the server account's password: it adds this installation's public key to
# that account. The password helper (askpass.sh) answers only a process whose program is the system ssh and whose
# arguments are exactly these, so the password can reach nothing but this command on the pinned server.
PM_SYSTEM_SSH=/usr/bin/ssh
PM_IK_REMOTE='umask 077; mkdir -p "$HOME/.ssh" && k="$(cat)" && { grep -qxF "$k" "$HOME/.ssh/authorized_keys" 2>/dev/null || printf "%s\n" "$k" >> "$HOME/.ssh/authorized_keys"; } && echo key-installed'
# pm_install_key_argv ACTION: calls ACTION with the program and the arguments of that ssh command
pm_install_key_argv() {
  pm_ssh_base
  ik_user="$(pm_account login)" || exit 2
  "$1" "$PM_SYSTEM_SSH" -F /dev/null -p "$PM_SSH_PORT" -o PubkeyAuthentication=no \
    -o PreferredAuthentications=keyboard-interactive,password -o NumberOfPasswordPrompts=1 -o BatchMode=no \
    -o IdentityAgent=none -o "UserKnownHostsFile=$PM_KNOWN" -o GlobalKnownHostsFile=/dev/null \
    -o StrictHostKeyChecking=yes -o ControlPath=none -o ControlMaster=no -o ConnectTimeout=20 -o ForwardAgent=no \
    -o ForwardX11=no -o LogLevel=ERROR -l "$ik_user" -- "$PM_SSH_HOST" "$PM_IK_REMOTE"
}
pm_run() { "$@"; }

# The private line's key line for authorized_keys: `restrict` takes away the terminal, every kind of forwarding,
# agent and X11; the forced command replaces whatever the key asks to run (sftp included); forwarding is given back
# for the installation's ports on the server only (permitopen also governs Unix-socket opens), and the one listen
# address left to a remote forward is the server's own ssh port, which is busy and privileged.
pm_line_key_line() {
  lk_g="$(pm_get gateway_port)"; [ -n "$lk_g" ] || lk_g=8080
  lk_w="$(pm_get web_port)"; [ -n "$lk_w" ] || lk_w=8081
  lk_a="$(pm_get admin_port)"
  lk_d="$(pm_get publish_addr)"; [ -n "$lk_d" ] || lk_d=127.0.0.1
  for n in "$lk_g" "$lk_w" ${lk_a:+"$lk_a"}; do case "$n" in ''|*[!0-9]*) pm_die "a port in the state is not a number" ;; esac; done
  case "$lk_d" in *[!0-9.]*|.*|*.) pm_die "the published address in the state is not an IPv4 address" ;; esac
  lk_o="restrict,command=\"false\",port-forwarding,permitopen=\"$lk_d:$lk_g\",permitopen=\"$lk_d:$lk_w\""
  [ -z "$lk_a" ] || lk_o="$lk_o,permitopen=\"$lk_d:$lk_a\""
  lk_o="$lk_o,permitlisten=\"127.0.0.1:22\""
  [ -s "$PM_STATE_DIR/tunnel_ed25519.pub" ] || pm_die "the line has no key yet"
  printf '%s %s\n' "$lk_o" "$(cat "$PM_STATE_DIR/tunnel_ed25519.pub")"
}
pm_joined() { printf '%s' "$*"; }
