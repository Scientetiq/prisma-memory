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
      case "$1" in host|port|login_user|install_user|line_user|line_made|edge_host|edge_port|edge_login_user|edge_install_user) pm_die "$1 is set by access.sh target, server.sh or tunnel.sh, not here" ;; esac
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
  *) sed -n '2,16p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
