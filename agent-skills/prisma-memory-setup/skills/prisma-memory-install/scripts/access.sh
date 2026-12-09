#!/bin/sh
# access.sh — a working SSH connection with the least from the person.
#
#   access.sh target --host HOST [--port N] --user NAME   remember where the server is and which account signs in
#   access.sh keygen           make the key pair of this installation (once); prints the PUBLIC key, safe to show
#   access.sh scan             read the server's host key and print its fingerprints; changes nothing (exit 4: CHANGED)
#   access.sh trust            accept the host key that `scan` just read (after the person agreed)
#   access.sh install-key      one password sign-in through the secret window, to add the public key to the
#                              account's authorized_keys (announce --purpose ssh-password --target USER@HOST first)
#   access.sh check [--as login|install]   sign in with the key and print `access: ok` or the reason
#   access.sh retarget --host NEW [--port N]   another route to the same server (references/network-migration.md):
#                              only when NEW shows exactly the pinned host keys (exit 4 otherwise, nothing changes);
#                              pins them under NEW, proves a sign-in, keeps the earlier route, writes the line's
#                              starter again. `retarget --back` goes back to the earlier route the same way
#   access.sh forget          what this installation can still reach, and how each item is taken away (prints only)
#   access.sh revoke --yes     take the installation's key off the server (both accounts) and delete its private half
#                              here: after it, this skill can no longer sign in. The tunnel's own key is not touched
#
#   access.sh --server edge SUBCOMMAND ...   the same for the second server (the external part on a server of its own):
#                              its own key pair (edge_id_ed25519), its own host-key pin (edge_known_hosts) and its own
#                              state keys; `target` refuses the memory's server as the second server
#
# The private key stays in the state folder of this computer and is used for this server only. The host key is
# pinned: a server that later shows another key is refused, never accepted silently.
. "$(dirname -- "$0")/lib.sh"
if [ "${1:-}" = --server ]; then pm_use_target "${2:-}"; shift 2; fi

sub="${1:-}"; [ $# -gt 0 ] && shift
case "$sub" in
  target)
    host=""; port=22; user=""
    while [ $# -gt 0 ]; do
      # an option without its value is a usage error (a bare `shift 2` with one word left loops under some sh)
      case "$1" in --host|--port|--user) [ $# -ge 2 ] || pm_die "$1 needs a value" ;; esac
      case "$1" in --host) host="$2"; shift 2 ;; --port) port="$2"; shift 2 ;; --user) user="$2"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac
    done
    pm_host_ok "$host" || pm_die "--host is an address or a name"
    pm_user_ok "$user" || pm_die "--user is an account name"
    pm_port_ok "$port" || pm_die "--port is a port number"
    old="$(pm_get host)"
    [ -z "$old" ] || [ "$old" = "$host" ] || pm_die "this state folder already belongs to the server $old; use another folder (PRISMA_INSTALL_HOME) for another server"
    if [ "$PM_TARGET" = edge ]; then other="$(pm_get_raw host)"; else other="$(pm_get_raw edge_host)"; fi
    [ -z "$other" ] || [ "$other" != "$host" ] || pm_die "$host is already the other server of this installation: with one server the external part runs on the memory's server and needs no second target"
    pm_set host "$host"; pm_set port "$port"; pm_set login_user "$user"
    if [ "$PM_TARGET" = edge ]; then echo "target (the second server): $user@$host port $port"; else echo "target: $user@$host port $port"; fi ;;
  keygen)
    pm_state_init
    key="$PM_KEY"
    if [ ! -f "$key" ]; then
      if [ "$PM_TARGET" = edge ]; then comment=prisma-memory-install-edge; else comment=prisma-memory-install; fi
      ssh-keygen -q -t ed25519 -N '' -C "$comment" -f "$key" || pm_die "ssh-keygen failed"
      pm_journal "key pair made: $key"
    fi
    chmod 600 "$key"
    echo "public-key-file: $key.pub"
    echo "public-key: $(cat "$key.pub")"
    echo "fingerprint: $(ssh-keygen -lf "$key.pub" | awk '{print $2}')" ;;
  scan)
    pm_state_init; pm_ssh_base
    new="$PM_HOSTKEY_NEW"
    # only the key lines: ssh-keyscan's `# host:port SSH-2.0-…` comments carry the server's version banner, which
    # changes with every OpenSSH update while the keys stay the same
    { ssh-keyscan -T 15 -p "$PM_SSH_PORT" -t ed25519,ecdsa,rsa "$PM_SSH_HOST" 2>/dev/null || :; } | { grep -v '^#' || :; } > "$new"
    [ -s "$new" ] || { rm -f "$new"; echo "scan: no answer from $PM_SSH_HOST port $PM_SSH_PORT (wrong address, the server is off, or a firewall closes the port)"; exit 1; }
    echo "host: $PM_SSH_HOST port $PM_SSH_PORT"
    ssh-keygen -lf "$new" | awk '{print "host-key: " $2 " " $NF}'
    if [ -s "$PM_KNOWN" ]; then
      # a pin made before the comments were dropped still holds them: compare the key lines only
      if [ "$(sort "$new")" = "$(grep -v '^#' "$PM_KNOWN" | sort)" ]; then echo "status: the same key as accepted before"
      else echo "status: CHANGED — this is not the key accepted before. Stop and tell the person; do not trust it unless they know why it changed (a reinstalled server)."; exit 4; fi
    else
      echo "status: new — nothing accepted yet. The person compares a fingerprint with the provider's panel or console where one is shown; otherwise say plainly that the first contact is taken on trust."
    fi ;;
  trust)
    new="$PM_HOSTKEY_NEW"
    [ -s "$new" ] || pm_die "run access.sh scan first"
    replaced=no
    if [ -s "$PM_KNOWN" ] && [ "$(grep -v '^#' "$new" | sort)" != "$(grep -v '^#' "$PM_KNOWN" | sort)" ]; then replaced=yes; fi
    grep -v '^#' "$new" | sort > "$PM_KNOWN" && rm -f "$new"
    # a later conversation must be able to see that the server's identity changed and who accepted it
    if [ "$replaced" = yes ]; then pm_journal "host key CHANGED and accepted again on the person's word (old pin replaced)"
    else pm_journal "host key accepted"; fi
    echo "trusted: the host key is pinned in $PM_KNOWN" ;;
  install-key)
    pm_ssh_base; user="$(pm_account login)"
    [ -f "$PM_KEY.pub" ] || pm_die "run access.sh keygen first"
    [ -s "$PM_KNOWN" ] || pm_die "run access.sh scan and access.sh trust first"
    case "$(pm_platform)" in macos|linux|wsl) ;; *) echo "install-key: not available on this computer (the password window cannot identify the program that asks here): put the key in through the provider's panel"; exit 3 ;; esac
    [ -x "$PM_SYSTEM_SSH" ] || { echo "install-key: not done ($PM_SYSTEM_SSH is missing on this computer, and the password window answers only that program): put the key in through the provider's panel"; exit 3; }
    # ssh has no terminal here, so it asks through SSH_ASKPASS: the secret window, which answers only this exact
    # command (lib.sh). DISPLAY is only the switch older ssh versions need to use it. One prompt, no retry: a wrong
    # password is announced and asked again by the assistant.
    (
      DISPLAY="${DISPLAY:-prisma-memory-install:0}"; SSH_ASKPASS="$PM_SKILL_DIR/scripts/askpass.sh"; SSH_ASKPASS_REQUIRE=force
      export DISPLAY SSH_ASKPASS SSH_ASKPASS_REQUIRE
      pm_install_key_argv pm_run < "$PM_KEY.pub"
    )
    rc=$?
    if [ "$rc" = 0 ]; then pm_journal "public key added to authorized_keys of $user"; echo "install-key: done"
    else echo "install-key: not done (ssh exit $rc: a wrong password, the window was cancelled, or the server does not allow password sign-in for this account)"; fi
    exit "$rc" ;;
  check)
    as=login
    while [ $# -gt 0 ]; do case "$1" in --as) [ $# -ge 2 ] || pm_die "--as needs a value"; as="$2"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac; done
    # pm_account has said what is wrong (one line on stderr); a wrong call exits 2, never "access: failed"
    account="$(pm_account "$as")" || exit 2
    if out="$(pm_ssh_key "$account" 'echo ok; id -un' 2>&1)"; then
      echo "access: ok ($(printf '%s' "$out" | tail -n 1)@$(pm_get host))"
    else
      echo "access: failed"; printf '%s\n' "$out" | tail -n 3; exit 1
    fi ;;
  retarget)
    # Another route to the same server (its address in a private network of the person's devices, say): only when
    # the server there shows exactly the host keys pinned here. Nothing else changes the server's address.
    [ -s "$PM_KNOWN" ] || pm_die "nothing is pinned yet: retarget moves a route that works (access.sh scan and trust first)"
    old="$(pm_get host)"; oldport="$(pm_get port)"; [ -n "$oldport" ] || oldport=22
    [ -n "$old" ] || pm_die "run access.sh target first"
    if [ "${1:-}" = --back ]; then
      [ $# -eq 1 ] || pm_die "--back takes no other option"
      host="$(pm_get host_previous)"; port="$(pm_get port_previous)"; [ -n "$port" ] || port=22
      [ -n "$host" ] || pm_die "no earlier route is recorded: nothing to go back to"
      how=back
    else
      host=""; port=22; how=new
      while [ $# -gt 0 ]; do
        case "$1" in --host|--port) [ $# -ge 2 ] || pm_die "$1 needs a value" ;; esac
        case "$1" in --host) host="$2"; shift 2 ;; --port) port="$2"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac
      done
    fi
    # everything is checked before anything changes: what pm_set would refuse later is refused here
    pm_host_ok "$host" || pm_die "--host is an address or a name"
    pm_port_ok "$port" || pm_die "--port is a port number"
    if why="$(pm_value_refusal host "$host")"; then pm_die "--host cannot be recorded: $why"; fi
    if [ "$host" = "$old" ] && [ "$port" = "$oldport" ]; then echo "retarget: the route is already $host port $port; nothing changed"; exit 0; fi
    if [ "$PM_TARGET" = edge ]; then other="$(pm_get_raw host)"; else other="$(pm_get_raw edge_host)"; fi
    [ -z "$other" ] || [ "$other" != "$host" ] || pm_die "$host is the other server of this installation, not another route to this one"
    account="$(pm_account login)" || exit 2
    pm_state_init
    seen="$PM_STATE_DIR/run/retarget-scan.$$"; keep="$PM_STATE_DIR/run/retarget-pin.$$"; stage=none
    # until the success line, any end (an error, Ctrl-C, a closed terminal) puts the pin and the route back and
    # leaves no file in run/
    retarget_undo() {
      if [ "$stage" = pinned ] && [ -f "$keep" ]; then
        cat "$keep" > "$PM_KNOWN"
        pm_set host "$old"; pm_set port "$oldport"
        stage=restored
      fi
      # and what an ssh cut short by the same end held back (lib.sh pm_ssh_key)
      rm -f "$seen" "$keep" "$PM_STATE_DIR"/run/ssh-refusal.$$.*
    }
    trap 'retarget_undo' 0
    trap 'exit 1' 1 2 15
    { ssh-keyscan -T 15 -p "$port" -t ed25519,ecdsa,rsa "$host" 2>/dev/null || :; } | { grep -v '^#' || :; } > "$seen"
    [ -s "$seen" ] || { echo "retarget: no answer from $host port $port (the route does not reach the server's SSH yet); nothing changed"; exit 1; }
    # the keys alone (type and key), without the name they were pinned under: the same set, or a refusal
    if [ "$(awk '{print $2 " " $3}' "$seen" | sort -u)" != "$(grep -v '^#' "$PM_KNOWN" | awk '{print $2 " " $3}' | sort -u)" ]; then
      pm_journal "retarget to $host port $port refused: its host keys are not the ones pinned for $old"
      echo "retarget: REFUSED — the server at $host port $port shows other host keys than the ones pinned for $old, so it may be another machine. Nothing changed: the route stays $old port $oldport. Stop and tell the person."
      exit 4
    fi
    cp "$PM_KNOWN" "$keep" || pm_die "cannot keep the current pin"
    stage=pinned
    sort "$seen" > "$PM_KNOWN"
    pm_set host "$host"; pm_set port "$port"
    if out="$(pm_ssh_key "$account" 'echo ok; id -un' 2>&1)"; then :; else
      retarget_undo
      pm_journal "retarget to $host port $port not done: the sign-in there failed; the route stays $old port $oldport"
      echo "retarget: not done — the host keys match, but signing in at $host port $port failed; the route stays $old port $oldport"
      printf '%s\n' "$out" | tail -n 3
      exit 1
    fi
    pm_set host_previous "$old"; pm_set port_previous "$oldport"
    stage=done
    rm -f "$seen" "$keep"
    trap - 0 1 2 15
    pm_journal "SSH route moved from $old port $oldport to $host port $port ($how; the same host keys, a sign-in proven)"
    echo "retarget: done — $(printf '%s' "$out" | tail -n 1)@$host port $port signs in with the same host keys; the earlier route ($old port $oldport) is kept for access.sh$([ "$PM_TARGET" = memory ] || printf ' --server edge') retarget --back"
    if [ "$PM_TARGET" = memory ] && [ -x "$PM_STATE_DIR/tunnel-start.sh" ]; then
      sh "$PM_SKILL_DIR/scripts/tunnel.sh" starter || echo "retarget: the line's starter was not written again (see above); tunnel.sh starter tries again"
    fi ;;
  forget)
    key="$PM_KEY.pub"
    login="$(pm_get login_user)"; inst="$(pm_get install_user)"; [ -n "$inst" ] || inst="$login"
    revoked="$(pm_get access_revoked)"; [ ! -f "$key" ] || revoked=""
    if [ "$PM_TARGET" = edge ]; then
      echo "What this installation can still reach on the second server ($(pm_get host)), and how to take each away:"
      if [ -n "$revoked" ]; then echo "1. The second server's key: taken away on $revoked (it no longer signs in there; its private half is deleted here)."
      else echo "1. The second server's key signs in there as: $login$([ "$inst" = "$login" ] || printf ' and %s' "$inst") (a full sign-in). Remove: access.sh --server edge revoke --yes"; fi
      [ ! -f "$key" ] || echo "   its line in ~/.ssh/authorized_keys ends with: prisma-memory-install-edge"
      echo "2. The helper programs in ~/$PM_REMOTE_DIR there (for each account above). Remove: remote.sh --server edge remove --yes [--as install]"
      exit 0
    fi
    echo "What this installation can still reach, and how to take each away:"
    if [ -n "$revoked" ]; then echo "1. The installation's key: taken away on $revoked (it no longer signs in; its private half is deleted here)."
    else echo "1. The installation's key signs in to the server as: $login$([ "$inst" = "$login" ] || printf ' and %s' "$inst") (a full sign-in). Remove: access.sh revoke --yes"; fi
    [ ! -f "$key" ] || echo "   its line in ~/.ssh/authorized_keys ends with: prisma-memory-install"
    if [ -f "$PM_STATE_DIR/tunnel_ed25519" ]; then
      echo "2. The tunnel's key may forward the memory's ports as $(pm_get line_user), an account with nothing else, and nothing more (no shell, no commands). The person's own access to the memory depends on it. Remove: tunnel.sh remove --sudo root|nopasswd|password (without --sudo the account stays on the server)"
    fi
    echo "3. The helper programs in ~/$PM_REMOTE_DIR on the server (for each account above). Remove: remote.sh remove --yes [--as install]"
    echo "4. On this computer: the folder $PM_STATE_DIR (the keys above, the notes of the installation)."
    [ -z "$(pm_get_raw edge_host)" ] || echo "5. The second server: access.sh --server edge forget" ;;
  revoke)
    [ "${1:-}" = --yes ] || pm_die "revoke removes this skill's sign-in to the server for good; run it as: access.sh revoke --yes (after the person said yes)"
    key="$PM_KEY.pub"
    [ -f "$key" ] || pm_die "there is no installation key in $PM_STATE_DIR"
    body="$(awk '{print $2}' "$key")"
    case "$body" in ''|*[!A-Za-z0-9+/=]*) pm_die "the public key file is not in its form" ;; esac
    login="$(pm_account login)" || exit 2; inst="$(pm_account install)" || exit 2
    accounts="$login"; [ "$inst" = "$login" ] || accounts="$inst $login"
    # the installing account first, the sign-in account last: each connection removes the line it came in with, and
    # says so; only the server's own answer counts
    cut_line='f="$HOME/.ssh/authorized_keys"; [ -f "$f" ] || { echo key-line-absent; exit 0; }; umask 077; b="$(cat)"; { grep -vF "$b" "$f" || :; } > "$f.pm-new" && cat "$f.pm-new" > "$f" && rm -f "$f.pm-new" && ! grep -qF "$b" "$f" && echo key-line-removed'
    confirmed=0; total=0
    for a in $accounts; do
      total=$((total + 1))
      out="$(printf '%s\n' "$body" | pm_ssh_key "$a" "$cut_line" 2>&1)"
      case "$out" in
        *key-line-removed*) confirmed=$((confirmed + 1)); echo "revoke: the server removed the line of $a" ;;
        *key-line-absent*) confirmed=$((confirmed + 1)); echo "revoke: the server says $a has no list of allowed keys (nothing to remove)" ;;
        *"Permission denied"*) confirmed=$((confirmed + 1)); echo "revoke: the key no longer signs in as $a (its line was removed before)" ;;
        *) echo "revoke: could not reach the server as $a: $(printf '%s' "$out" | tail -n 1)" ;;
      esac
    done
    # the proof: each account now refuses the key; a connection that fails for any other reason proves nothing
    refused=0
    for a in $accounts; do
      if out="$(pm_ssh_key "$a" true 2>&1)"; then echo "revoke: the key still signs in as $a"
      else case "$out" in *"Permission denied"*) refused=$((refused + 1)) ;; *) echo "revoke: not proven for $a: $(printf '%s' "$out" | tail -n 1)" ;; esac; fi
    done
    if [ "$confirmed" != "$total" ] || [ "$refused" != "$total" ]; then
      echo "revoke: NOT complete — the server confirmed $confirmed of $total removals and refused the key for $refused of $total accounts; the key is kept on this computer so that this can be run again once the server answers"
      exit 1
    fi
    rm -f "$PM_KEY" "$PM_KEY.pub"
    pm_set access_revoked "$(date -u '+%Y-%m-%dT%H:%M:%SZ')"
    pm_journal "the installation's key was removed from the server (confirmed for $accounts) and deleted here"
    echo "revoke: done — the installation's key no longer signs in, and its private half is deleted from this computer" ;;
  *) sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
