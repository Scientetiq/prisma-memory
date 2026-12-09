#!/bin/sh
# state.sh — where the installation stands, kept on the person's computer so that a closed laptop, a lost connection
# or a new conversation loses nothing. Plain key=value lines; never a secret (a value that looks like one is refused).
#
#   state.sh show                 everything, for a new conversation to pick up from
#   state.sh get KEY
#   state.sh set KEY VALUE [KEY VALUE...]   (not host, port or an account: the steps that prove them write those)
#   state.sh done STAGE [NOTE]    marks a stage finished and writes a journal line
#   state.sh next                 the first stage of the journey that is not marked done
#   state.sh journal [TEXT]       adds a journal line; without TEXT prints the journal
#   state.sh path                 the state folder
#   state.sh net-offer            before the network branch's question: "ask", "ask again" or "do not ask" (twice unanswered: declined)
#
# The stages, in order: start server access preflight prepare fetch install admin models settings proof external open
# people handover. A state of an earlier version of this skill may hold the stage `connect` (a personal key registered
# through the private line): that stage is gone, and such a state continues at `external`.
. "$(dirname -- "$0")/lib.sh"

STAGES="start server access preflight prepare fetch install admin models settings proof external open people handover"

# the first stage that is not done (empty when every stage is done)
next_stage() {
  for s in $STAGES; do
    case "$(pm_get "stage_$s")" in done*) ;; *) printf '%s' "$s"; return 0 ;; esac
  done
}
old_connect_note() {
  [ -z "$(pm_get stage_connect)" ] || echo "note: this state comes from an earlier version of the skill: its stage connect (a personal key through the private line) is gone, and the journey continues at external"
}

sub="${1:-show}"; [ $# -gt 0 ] && shift
case "$sub" in
  show)
    pm_state_init
    printf 'state-folder: %s\n' "$PM_STATE_DIR"
    if [ -s "$PM_STATE_FILE" ]; then
      sort "$PM_STATE_FILE"
      old_connect_note
      n="$(next_stage)"; printf 'next-stage: %s\n' "${n:-none (every stage is done)}"
    else echo "(empty: nothing has been done yet)"; fi ;;
  next)
    pm_state_init
    old_connect_note
    n="$(next_stage)"; printf 'next-stage: %s\n' "${n:-none (every stage is done)}" ;;
  get) [ $# -eq 1 ] || pm_die "get KEY"; pm_get "$1"; echo ;;
  set)
    [ $# -ge 2 ] && [ $(($# % 2)) -eq 0 ] || pm_die "set KEY VALUE [KEY VALUE...]"
    # where and as whom the scripts sign in is set by the step that proves it, never by hand
    while [ $# -ge 2 ]; do
      case "$1" in host|port|host_previous|port_previous|login_user|install_user|line_user|line_made|edge_host|edge_port|edge_host_previous|edge_port_previous|edge_login_user|edge_install_user) pm_die "$1 is set by access.sh target or retarget, server.sh or tunnel.sh, not here" ;; esac
      # what the front was observed to do, and the values of before, come from server.sh tunnel-* alone
      case "$1" in net_tunnel_origin|net_tunnel_peer|net_tunnel_outside|net_tunnel_upstream_before|net_tunnel_publish_before|net_tunnel_external_before) pm_die "$1 is set by server.sh tunnel-origin, not here" ;; esac
      case "$1:$2" in net_tunnel_state:origin-proven|net_tunnel_state:proxy-believed|net_tunnel_state:front-moved) pm_die "net_tunnel_state $2 is set by server.sh tunnel-origin, tunnel-believe or tunnel-front, not here" ;; esac
      pm_set "$1" "$2"; shift 2
    done ;;
  done)
    [ $# -ge 1 ] || pm_die "done STAGE [NOTE]"
    case " $STAGES " in *" $1 "*) ;; *) pm_die "unknown stage: $1 (the stages: $STAGES)" ;; esac
    stage="$1"; shift
    if [ $# -gt 0 ] && why="$(pm_value_refusal journal "$*")"; then pm_die "not marked: $why (give the note without it)"; fi
    pm_set "stage_$stage" "done $(date -u '+%Y-%m-%dT%H:%M:%SZ')"
    pm_journal "stage $stage done${1:+: $*}" ;;
  journal)
    if [ $# -gt 0 ]; then
      if why="$(pm_value_refusal journal "$*")"; then pm_die "not written to the journal: $why"; fi
      pm_journal "$*"
    else
      pm_state_init; cat "$PM_STATE_DIR/journal" 2>/dev/null || :
    fi ;;
  path) pm_state_init; printf '%s\n' "$PM_STATE_DIR" ;;
  net-offer)
    # the network branch's one question (references/network-access.md): asked at most twice, then the usual road
    [ $# -eq 0 ] || pm_die "net-offer takes no argument"
    case "$(pm_get net_offer)" in
      '') pm_set net_offer asked; echo "net-offer: ask" ;;
      asked) pm_set net_offer asked-again; echo "net-offer: ask again, the last time (no answer came the first time)" ;;
      asked-again) pm_set net_offer declined; pm_journal "the network branch was asked twice without an answer: the usual road"; echo "net-offer: do not ask (no answer twice: the usual road, net_offer declined)" ;;
      declined|accepted) echo "net-offer: do not ask (answered: $(pm_get net_offer))" ;;
      *) pm_die "net_offer holds $(pm_get net_offer), which is none of asked, asked-again, declined, accepted" ;;
    esac ;;
  *) sed -n '2,17p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
