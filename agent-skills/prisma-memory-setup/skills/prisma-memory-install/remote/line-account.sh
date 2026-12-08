#!/bin/sh
# line-account.sh — the account the private line's key signs in as: a system account with no password, no shell, no
# group but its own and no sudo rights, whose one key line is owned by root. SSH lets a forwarding key make a socket
# file where its account may write; this account has nothing to reach, so that leads nowhere on the server.
#
#   line-account.sh create NAME    as root; the key line arrives on standard input (other lines are ignored)
#   line-account.sh remove NAME    as root; deletes the account and its key line, only if this helper made it
#   line-account.sh check NAME     as anyone: prints the account's groups and shell and whether they hold nothing
#
# Prints `line-account: ready|removed|fit|unfit ...` lines; never prints the key line it was given.
set -u
LC_ALL=C; export LC_ALL
MARK="Prisma Memory private line"
sub="${1:-}"; name="${2:-}"
case "$name" in ''|-*|*[!a-z0-9_-]*) echo "line-account: NAME is a lowercase account name" >&2; exit 2 ;; esac
nologin=""
for s in /usr/sbin/nologin /sbin/nologin /usr/bin/false /bin/false; do [ -x "$s" ] && { nologin="$s"; break; }; done

# fit NAME: the account exists, has no group but its own, no shell, and (as root) no sudo rights
fit() {
  id "$1" >/dev/null 2>&1 || { echo "no such account"; return 1; }
  g="$(id -Gn "$1" 2>/dev/null)"; own="$(id -gn "$1" 2>/dev/null)"
  [ "$g" = "$own" ] || { echo "it is in more groups than its own: $g"; return 1; }
  sh_="$(getent passwd "$1" 2>/dev/null | cut -d: -f7)"
  case "$sh_" in */nologin|*/false) ;; *) echo "it has a shell: ${sh_:-unknown}"; return 1 ;; esac
  if [ "$(id -u)" != 0 ]; then note="sudo rights not checked (that needs root)"
  elif ! command -v sudo >/dev/null 2>&1; then note="sudo: not installed"
  else
    case "$(sudo -l -U "$1" 2>/dev/null)" in *"not allowed to run sudo"*|'') note="sudo: none" ;; *) echo "it may run sudo"; return 1 ;; esac
  fi
  echo "groups: $g; shell: $sh_; $note"
}

case "$sub" in
  create)
    [ "$(id -u)" = 0 ] || { echo "line-account: create needs root" >&2; exit 77; }
    [ -n "$nologin" ] || { echo "line-account: no nologin or false program on this server" >&2; exit 3; }
    key=""
    while IFS= read -r l; do
      case "$l" in 'restrict,command="false",port-forwarding,permitopen='*' ssh-ed25519 '*' prisma-memory-tunnel') key="$l" ;; esac
    done
    l=""
    [ -n "$key" ] || { echo "line-account: no key line of the private line on standard input" >&2; exit 2; }
    case "$key" in *[!A-Za-z0-9\ \"=,.:/+_-]*) echo "line-account: the key line holds unexpected characters" >&2; exit 2 ;; esac
    if id "$name" >/dev/null 2>&1; then
      [ "$(getent passwd "$name" | cut -d: -f5)" = "$MARK" ] || { echo "line-account: an account $name exists and was not made by this helper; nothing was changed" >&2; exit 3; }
    else
      useradd --system --user-group --create-home --shell "$nologin" --comment "$MARK" "$name" || { echo "line-account: useradd failed" >&2; exit 1; }
    fi
    usermod -p '*' "$name" >/dev/null 2>&1 || :
    why="$(fit "$name")" || { echo "line-account: $name is not fit for the line: $why" >&2; exit 3; }
    home="$(getent passwd "$name" | cut -d: -f6)"
    case "$home" in /*) ;; *) echo "line-account: no home folder for $name" >&2; exit 1 ;; esac
    mkdir -p "$home/.ssh" && chown root:root "$home/.ssh" && chmod 755 "$home/.ssh" || exit 1
    umask 022
    printf '%s\n' "$key" > "$home/.ssh/authorized_keys.pm-new" && chown root:root "$home/.ssh/authorized_keys.pm-new" \
      && chmod 644 "$home/.ssh/authorized_keys.pm-new" && mv "$home/.ssh/authorized_keys.pm-new" "$home/.ssh/authorized_keys" || exit 1
    key=""
    echo "line-account: ready $name ($why; its key line is owned by root)" ;;
  remove)
    [ "$(id -u)" = 0 ] || { echo "line-account: remove needs root" >&2; exit 77; }
    id "$name" >/dev/null 2>&1 || { echo "line-account: removed $name (there was no such account)"; exit 0; }
    [ "$(getent passwd "$name" | cut -d: -f5)" = "$MARK" ] || { echo "line-account: $name was not made by this helper; nothing was changed" >&2; exit 3; }
    home="$(getent passwd "$name" | cut -d: -f6)"
    rm -f "$home/.ssh/authorized_keys"
    userdel -r "$name" >/dev/null 2>&1 || :
    ! id "$name" >/dev/null 2>&1 || userdel "$name" || { echo "line-account: userdel failed; the key line is gone already" >&2; exit 1; }
    echo "line-account: removed $name (the account and its key line)" ;;
  check)
    if why="$(fit "$name")"; then echo "line-account: fit $name ($why)"; else echo "line-account: unfit $name ($why)"; exit 3; fi ;;
  *) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
