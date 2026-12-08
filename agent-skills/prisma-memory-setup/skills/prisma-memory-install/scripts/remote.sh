#!/bin/sh
# remote.sh — put the skill's server-side helpers on the server.
#
#   remote.sh push [--as login|install]     copies remote/* to ~/.prisma-memory-install/bin (mode 0700) of that account
#   remote.sh remove --yes [--as login|install]
#                                           deletes ~/.prisma-memory-install of that account; only after the
#                                           person's yes, which --yes states (the assistant asks first)
#   remote.sh --server edge push|remove ... the same on the second server
# The helpers are small shell programs that only read facts or drive the product's own installer and command line.
. "$(dirname -- "$0")/lib.sh"
if [ "${1:-}" = --server ]; then pm_use_target "${2:-}"; shift 2; fi

sub="${1:-}"; [ $# -gt 0 ] && shift
as=login; yes=no
while [ $# -gt 0 ]; do
  case "$1" in --as) as="${2:-}"; shift 2 ;; --yes) yes=yes; shift ;; *) pm_die "unknown option: $1" ;; esac
done
account="$(pm_account "$as")" || exit 2
case "$sub" in
  push)
    # the plain tar format: no extended headers of this computer's file system travel to the server
    ( cd "$PM_SKILL_DIR/remote" && COPYFILE_DISABLE=1 tar --format ustar -cf - . 2>/dev/null || tar -cf - . ) | pm_ssh_key "$account" \
      "umask 077; mkdir -p \"\$HOME/$PM_REMOTE_DIR/bin\" \"\$HOME/$PM_REMOTE_DIR/run\" && tar -xf - -C \"\$HOME/$PM_REMOTE_DIR/bin\" && chmod -R go-rwx \"\$HOME/$PM_REMOTE_DIR\" && ls \"\$HOME/$PM_REMOTE_DIR/bin\" | tr '\n' ' '" \
      || pm_die "could not copy the helpers to the server"
    echo
    pm_journal "helpers copied to ~/$PM_REMOTE_DIR/bin of $account" ;;
  remove)
    [ "$yes" = yes ] || pm_die "remove deletes this skill's helpers on $(pm_server_words); ask the person first, then run: remote.sh$([ "$PM_TARGET" = memory ] || printf ' --server edge') remove --yes$([ "$as" = login ] || printf ' --as %s' "$as")"
    pm_ssh_key "$account" "rm -r \"\$HOME/$PM_REMOTE_DIR\"" || pm_die "could not remove ~/$PM_REMOTE_DIR on the server"
    pm_journal "~/$PM_REMOTE_DIR of $account removed from the server" ;;
  *) sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
