#!/bin/sh
# secret.sh — the secret window: the person types a secret into a window on their own computer, and the value goes
# to the one place fixed for its purpose in these scripts. The caller never names where it goes. It is never
# printed, never exported, never written to the state file or a log, and a password or a key is never an argument
# of any command. One value is an argument, on the person's own computer only: the company address, which
# `connect-agent.sh add-link` passes to `claude mcp add` or `codex mcp add` as the one command that adds the connection
# to the program (as the page "Connect an agent" shows it); it is on that command's line while it runs, and the window
# says so. The caller learns only "provided" (with a length) or "cancelled".
#
#   secret.sh announce --purpose P --target T      print a fresh check code; the next window shows the same code
#   secret.sh give --purpose P --target T [--login LOGIN] [--step STEP]
#                                                  ask, then hand the value to the fixed consumer of P (below)
#   secret.sh --server edge give|announce ...      the same, with the consumer working on the second server
#   secret.sh askpass [PROMPT]                    only as SSH_ASKPASS (through askpass.sh) of the one ssh command of
#                                                  `access.sh install-key`; refuses every other caller
#   secret.sh backend                              which window this computer gets: macos, windows, zenity, kdialog
#                                                  or terminal
#
# Purposes and their one consumer each (each has its text in locales/*.strings):
#   ssh-password          ssh itself, through askpass, for `access.sh install-key` only (never `give`)
#   sudo-password         sudo on the server, on its standard input, before one of the steps
#                         `server.sh sudo-step prepare|reboot|line-account-create|line-account-remove|admit|
#                         rules-egress|rules-edge-db|rules-link-egress` (`give --step STEP`)
#   admin-password        `server.sh admin first-run LOGIN` (`give --login LOGIN`; typed twice, 12 characters or more)
#   model-key-chat        `server.sh admin secret-setting models chat_api_key`
#   model-key-embeddings  `server.sh admin secret-setting models embeddings_api_key`
#   company-address       `connect-agent.sh add-link --program claude-code|codex`: the one command that adds the
#                         memory to Claude Code or Codex on this computer (--target "Claude Code" or "Codex"; the
#                         page's sentence, its first command for that program, or the address alone)
#   test                  thrown away
# What a consumer prints comes back to the caller; a line of it that holds the value is withheld.
# A window opens only after `announce` for the same purpose and target, at most 15 minutes earlier, and it uses the
# announcement up: a window nobody announced cannot come from this skill.
#
# Exit codes: 0 done; 10 cancelled by the person (nothing was written or sent); 11 no window could be shown or nobody
# answered in time; 12 not announced; 2 wrong call. With `give`, the consumer's exit code is printed, not returned.
# Language: PRISMA_INSTALL_LANG or the state key `lang` (en, ru, de, es, fr); English when unset.
. "$(dirname -- "$0")/lib.sh"
if [ "${1:-}" = --server ]; then pm_use_target "${2:-}"; shift 2; fi

PURPOSES="ssh-password sudo-password admin-password model-key-chat model-key-embeddings company-address test"
ANNOUNCE_MAX_AGE=900
WAIT_SECONDS="${PRISMA_INSTALL_WAIT:-600}"

lang() {
  l="${PRISMA_INSTALL_LANG:-$(pm_get lang)}"
  case "$l" in en|ru|de|es|fr) ;; *) l=en ;; esac
  printf '%s' "$l"
}

# text KEY: the text in the person's language, English when the language file lacks it
text() {
  f="$PM_SKILL_DIR/locales/$(lang).strings"
  t="$(sed -n "s/^$1=//p" "$f" 2>/dev/null | head -n 1)"
  [ -n "$t" ] || t="$(sed -n "s/^$1=//p" "$PM_SKILL_DIR/locales/en.strings" | head -n 1)"
  printf '%s' "$t"
}

# fill TEMPLATE NAME VALUE [NAME VALUE...]: replaces {NAME}; the values are plain text, never part of a pattern
fill() {
  out="$1"; shift
  while [ $# -ge 2 ]; do
    esc="$(printf '%s' "$2" | sed -e 's/[\\&|]/\\&/g')"
    out="$(printf '%s' "$out" | sed -e "s|{$1}|$esc|g")"
    shift 2
  done
  printf '%s' "$out"
}

purpose_ok() { case " $PURPOSES " in *" $1 "*) return 0 ;; esac; return 1; }
# a target is shown to the person: a short label such as root@203.0.113.5 or api.example.com
target_ok() { case "$1" in ''|*[!A-Za-z0-9@._:/\ -]*) return 1 ;; esac; [ "${#1}" -le 120 ]; }

backend() {
  if [ "${PRISMA_INSTALL_UI:-auto}" = terminal ]; then echo terminal; return; fi
  case "$(pm_platform)" in
    macos) if command -v osascript >/dev/null 2>&1; then echo macos; else echo terminal; fi ;;
    windows|wsl) if command -v powershell.exe >/dev/null 2>&1; then echo windows; else echo terminal; fi ;;
    linux)
      if [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
        if command -v zenity >/dev/null 2>&1; then echo zenity
        elif command -v kdialog >/dev/null 2>&1; then echo kdialog
        else echo terminal; fi
      else echo terminal; fi ;;
    *) echo terminal ;;
  esac
}

new_code() {
  n="$(od -An -N4 -tu4 /dev/urandom 2>/dev/null | tr -d ' \n')"
  [ -n "$n" ] || pm_die "cannot read random numbers for the check code"
  printf '%02d-%02d' $((n % 100)) $((n / 100 % 100))
}

announce_file() { printf '%s' "$PM_STATE_DIR/run/announce"; }

cmd_announce() {
  pm_state_init
  code="$(new_code)"
  printf '%s\n%s\n%s\n%s\n' "$PURPOSE" "$TARGET" "$code" "$(date +%s)" > "$(announce_file)"
  b="$(backend)"
  printf 'check-code: %s\n' "$code"
  printf 'window: %s\n' "$b"
  if [ "$b" = terminal ]; then
    # the person's terminal has none of this shell's variables: a state folder or a language chosen by one is
    # carried on the line, or the window looks in the default folder and finds nothing asked
    pr_env=""
    [ -z "${PRISMA_INSTALL_HOME:-}" ] || pr_env="PRISMA_INSTALL_HOME=$(pm_quote "$PRISMA_INSTALL_HOME") "
    case "${PRISMA_INSTALL_LANG:-}" in en|ru|de|es|fr) pr_env="${pr_env}PRISMA_INSTALL_LANG=$PRISMA_INSTALL_LANG " ;; esac
    printf 'person-runs: %ssh %s\n' "$pr_env" "$(pm_quote "$PM_SKILL_DIR/scripts/secret-terminal.sh")"
    printf 'note: this computer has no dialog program this skill can use; the person types in a terminal window of their own, where nothing is shown while they type. Start the step that needs the value first, then ask the person to run the command above in another terminal window.\n'
  fi
}

# Reads the announcement into CODE; exit 12 unless it is for this purpose and target and fresh.
take_announcement() {
  f="$(announce_file)"
  [ -f "$f" ] || { echo "secret: not announced (run: secret.sh announce --purpose $PURPOSE --target '$TARGET', tell the person the check code, then run this step)"; exit 12; }
  a_purpose="$(sed -n 1p "$f")"; a_target="$(sed -n 2p "$f")"; CODE="$(sed -n 3p "$f")"; a_time="$(sed -n 4p "$f")"
  now="$(date +%s)"
  case "$a_time" in ''|*[!0-9]*) a_time=0 ;; esac
  if [ "$a_purpose" != "$PURPOSE" ] || [ "$a_target" != "$TARGET" ] || [ $((now - a_time)) -gt "$ANNOUNCE_MAX_AGE" ]; then
    echo "secret: not announced for this purpose and target, or the announcement is older than 15 minutes (announce again and tell the person the new check code)"
    exit 12
  fi
}

use_up_announcement() { rm -f "$(announce_file)"; }

window_title() { fill "$(text title)" code "$CODE"; }

# server_words TEXT: one line of letters, digits and plain punctuation, at most 160 characters, so that no window
# program can read it as markup
server_words() { printf '%s' "$1" | tr -d '\r\n\t' | LC_ALL=C tr -c 'A-Za-z0-9 .,:;?!()/@_-' ' ' | cut -c1-160; }
# The skill's own words and the check code come first. A question of the server's own (SERVER_WORDS, already reduced
# to plain characters) comes last, under a rule, after a sentence that says whose words they are; every window
# program is told to show text as it is (no markup).
window_body() {
  ask="$(fill "$(text "ask.$PURPOSE")" target "$TARGET" min "${MIN:-12}")"
  to="$(fill "$(text "to.$PURPOSE")" target "$TARGET")"
  # a purpose whose consumer puts the value on one command line has a sentence of its own that says so
  where="$(text "line.where.$PURPOSE")"; [ -n "$where" ] || where="$(text line.where)"
  # the terminal window has no Cancel button: its texts say how it cancels there (an empty line)
  sfx=""; [ "${BACKEND:-}" != terminal ] || sfx=.terminal
  printf '%s\n\n%s\n%s\n%s' "$ask" "$(fill "$(text "line.code$sfx")" code "$CODE")" "$(text line.who)" "$(fill "$where" to "$to" target "$TARGET")"
  [ -z "${SERVER_WORDS:-}" ] || printf '\n\n%s\n%s\n%s' "$(text "line.server$sfx")" "------------------------------" "$SERVER_WORDS"
}

# ui_ask TITLE BODY: prints what the person typed; a non-zero status means cancelled or no window. The status is
# the window program's own: nothing after it in a pipe may stand in for it.
ui_ask() {
  case "$BACKEND" in
    macos) osascript "$PM_SKILL_DIR/scripts/secret-window.applescript" ask "$1" "$2" "$(text btn.ok)" "$(text btn.cancel)" "$WAIT_SECONDS" 2>/dev/null ;;
    windows)
      ua_out="$(PM_W_MODE=ask PM_W_TITLE="$1" PM_W_BODY="$2" PM_W_OK="$(text btn.ok)" PM_W_CANCEL="$(text btn.cancel)" \
        powershell.exe -NoProfile -STA -Command - < "$PM_SKILL_DIR/scripts/secret-window.ps1" 2>/dev/null)" || { ua_out=""; return 10; }
      printf '%s' "$ua_out" | tr -d '\r'; ua_out="" ;;
    zenity) zenity --entry --hide-text --no-markup --title "$1" --text "$2" --ok-label "$(text btn.ok)" --cancel-label "$(text btn.cancel)" --width 520 2>/dev/null ;;
    kdialog) kdialog --title "$1" --password "$2" 2>/dev/null ;;
    *) return 11 ;;
  esac
}

ui_note() {
  case "$BACKEND" in
    macos) osascript "$PM_SKILL_DIR/scripts/secret-window.applescript" note "$1" "$2" "$(text btn.ok)" "" "$WAIT_SECONDS" >/dev/null 2>&1 || : ;;
    windows) PM_W_MODE=note PM_W_TITLE="$1" PM_W_BODY="$2" PM_W_OK="$(text btn.ok)" PM_W_CANCEL="" powershell.exe -NoProfile -STA -Command - < "$PM_SKILL_DIR/scripts/secret-window.ps1" >/dev/null 2>&1 || : ;;
    zenity) zenity --info --no-markup --title "$1" --text "$2" --width 420 2>/dev/null || : ;;
    kdialog) kdialog --title "$1" --msgbox "$2" 2>/dev/null || : ;;
  esac
}

# The terminal window of the person: a request file says what is asked (no secret in it), a named pipe carries the
# answer from secret-terminal.sh to this process. The pipe lives in the kernel: the value never reaches the disk.
# The pipe sits alone in a folder named for this one question. When the wait ends, that folder is renamed before
# anything else, so the path the person's helper writes to stops existing at once: an answer that comes too late
# finds no path and creates no file. A helper that had already opened the pipe is drained into nothing.
terminal_ask() {
  umask 077
  run="$PM_STATE_DIR/run"
  id="$(od -An -N8 -tx1 /dev/urandom 2>/dev/null | tr -d ' \n')"
  case "$id" in ''|*[!0-9a-f]*) return 11 ;; esac
  qdir="$run/ask-$id"; pipe="$qdir/answer.pipe"
  rm -f "$run/request" "$run"/ask-*.result
  mkdir -m 700 "$qdir" && mkfifo -m 600 "$pipe" || return 11
  {
    printf 'id=%s\n' "$id"
    printf 'title=%s\n' "$1"
    printf 'confirm=%s\nmin=%s\n' "${CONFIRM:-0}" "${MIN:-0}"
    printf 'again=%s\nmismatch=%s\nshort=%s\nprompt=%s\ndone=%s\nlate=%s\n' "$(text again)" "$(text err.mismatch)" \
      "$(fill "$(text err.short)" min "${MIN:-0}")" "$(text term.prompt)" "$(text term.done)" "$(text term.late)"
    printf 'body<<\n%s\n' "$2"
  } > "$run/request.new" && mv "$run/request.new" "$run/request"
  # The watchdog ends the wait when nobody answers, or as soon as the step itself is gone (stopped by its caller), so
  # that no reader is left to take an answer for a step that no longer exists. It must not outlive this step: ssh
  # hands its askpass program an extra descriptor of the pipe it reads the answer from, and a leftover child holding
  # it would keep ssh waiting. So it closes what it inherited and takes its sleep down with it.
  main=$$
  (
    trap 'kill "$nap" 2>/dev/null; exit 0' TERM INT HUP
    w=0
    while [ "$w" -lt "$WAIT_SECONDS" ] && kill -0 "$main" 2>/dev/null; do sleep 1 & nap=$!; wait "$nap"; w=$((w + 1)); done
    [ -p "$pipe" ] && printf 'T\n' > "$pipe"
  ) </dev/null >/dev/null 2>&1 3>&- 4>&- 5>&- 6>&- 7>&- 8>&- 9>&- &
  watchdog=$!
  IFS= read -r line < "$pipe" || line=T
  kill "$watchdog" 2>/dev/null; wait "$watchdog" 2>/dev/null
  mv "$qdir" "$qdir.done" 2>/dev/null || :
  rm -f "$run/request"
  ( cat "$qdir.done/answer.pipe" > /dev/null 2>&1 ) </dev/null >/dev/null 2>&1 3>&- 4>&- 5>&- 6>&- 7>&- 8>&- 9>&- &
  drain=$!
  case "$line" in V*) r=received ;; C*) r=cancelled ;; *) r=late ;; esac
  # a step that was stopped meanwhile takes nothing (the person is told it came too late), and its announcement is
  # used up, so that the next window needs a new check code
  kill -0 "$main" 2>/dev/null || { r=late; line=T; use_up_announcement; }
  printf '%s\n' "$r" > "$run/ask-$id.result"
  sleep 1; kill "$drain" 2>/dev/null; wait "$drain" 2>/dev/null
  rm -f "$qdir.done/answer.pipe"; rmdir "$qdir.done" 2>/dev/null || :
  case "$line" in
    V*) printf '%s' "${line#V}"; return 0 ;;
    C*) return 10 ;;
    *) return 11 ;;
  esac
}

# Prints the secret on standard output for the caller's $(...) alone; status 10 cancelled, 11 no answer, 13 three
# entries in a row were too short or did not match (the window is never asked for a fourth time).
get_secret() {
  title="$(window_title)"; body="$(window_body)"
  if [ "$BACKEND" = terminal ]; then
    # the terminal helper asks twice and checks the length itself
    terminal_ask "$title" "$body"; return $?
  fi
  tries=0
  while :; do
    tries=$((tries + 1)); [ "$tries" -le 3 ] || return 13
    v="$(ui_ask "$title" "$body")" || return 10
    if [ "${MIN:-0}" -gt 0 ] && [ "${#v}" -lt "$MIN" ]; then ui_note "$title" "$(fill "$(text err.short)" min "$MIN")"; continue; fi
    if [ "${CONFIRM:-0}" = 1 ]; then
      w="$(ui_ask "$title" "$(text again)

$(fill "$(text line.code)" code "$CODE")")" || return 10
      if [ "$v" != "$w" ]; then ui_note "$title" "$(text err.mismatch)"; continue; fi
    fi
    [ -n "$v" ] || return 10
    printf '%s' "$v"
    return 0
  done
}

# caller_refusal: empty when the parent of this process is the system ssh running exactly the command of
# `access.sh install-key` for the server in the state file; otherwise the reason. The program is identified by the
# file the kernel ran (not by a name a link or a copy can carry), and its arguments must be that command's, so the
# answer can only reach the pinned server through that command. Where the program cannot be identified this way,
# the answer is refused; where the tools that identify it cannot be run here at all (a restricted environment, such as
# an agent's sandbox), the refusal says so in its own words, since nothing is wrong with the caller then.
cannot_check() { echo "cannot check which program asked ($1 could not be run here, as in an agent's sandbox); nothing was sent. Run access.sh install-key again where the agent may run lsof and ps (outside its sandbox)"; }
caller_refusal() {
  case "$(pm_platform)" in
    linux|wsl)
      exe="$(readlink "/proc/$PPID/exe" 2>/dev/null)"
      args="$(tr '\0' ' ' < "/proc/$PPID/cmdline" 2>/dev/null)"; args="${args% }"
      [ -n "$exe" ] && [ -n "$args" ] || { cannot_check "reading /proc/$PPID"; return; }
      if tr '\0' '\n' < "/proc/$PPID/environ" 2>/dev/null | grep -qE '^(LD_PRELOAD|LD_AUDIT|LD_LIBRARY_PATH)='; then
        echo "the caller runs with a library preload"; return
      fi ;;
    macos)
      # the system's own lsof and ps, by their paths: a program of the same name earlier on the PATH is never asked
      exe="$(/usr/sbin/lsof -a -p "$PPID" -d txt -Fn 2>/dev/null | sed -n 's/^n//p' | head -n 1)"
      [ -n "$exe" ] || { cannot_check lsof; return; }
      args="$(/bin/ps -ww -o args= -p "$PPID" 2>/dev/null)"
      [ -n "$args" ] || { cannot_check ps; return; }
      if /bin/ps -E -ww -o command= -p "$PPID" 2>/dev/null | grep -q 'DYLD_'; then echo "the caller runs with a library preload"; return; fi ;;
    *) echo "this computer gives no way to identify the calling program; put the key in through the provider's panel instead"; return ;;
  esac
  [ "$exe" = "$PM_SYSTEM_SSH" ] || { echo "the caller is not $PM_SYSTEM_SSH (it is: ${exe:-unknown})"; return; }
  [ "$(ls -ln "$exe" 2>/dev/null | awk '{print $3}')" = 0 ] && [ ! -w "$exe" ] || { echo "$exe is not a system program"; return; }
  want="$(pm_install_key_argv pm_joined)" || { echo "the state has no server yet"; return; }
  [ "$args" = "$want" ] || echo "the caller is not the command of access.sh install-key"
}

cmd_askpass() {
  # Called through askpass.sh by ssh, which reads the answer from our standard output (askpass.sh replaces itself
  # with this script, so the parent is still the program that asked).
  # ssh passes no option on: the server is the one whose install-key command the caller is running
  why="$(caller_refusal)"
  if [ -n "$why" ] && [ -n "$(pm_get_raw edge_host)" ]; then
    pm_use_target edge; why_edge="$(caller_refusal)"
    if [ -n "$why_edge" ]; then pm_use_target memory; else why=""; fi
  fi
  [ -z "$why" ] || { echo "secret: askpass refused: $why" >&2; exit 2; }
  PURPOSE=ssh-password
  TARGET="$(pm_account login)@$(pm_get host)"
  target_ok "$TARGET" || { echo "secret: the state's account and host are not a plain label" >&2; exit 2; }
  prompt="${1:-}"
  case "$prompt" in
    *yes/no*|*fingerprint*|*authenticity*) echo "secret: the host key is checked by access.sh, never through this window" >&2; exit 1 ;;
    *assphrase*) echo "secret: the key of this installation has no passphrase; another key is not used" >&2; exit 1 ;;
  esac
  pm_state_init
  take_announcement >&2
  BACKEND="$(backend)"; CONFIRM=0; MIN=0; SERVER_WORDS=""
  case "$prompt" in
    *[Pp]assword*|'') ;;
    # a question of the server's own (a one-time code, for example)
    *) SERVER_WORDS="$(server_words "$prompt")" ;;
  esac
  v="$(get_secret)" || { use_up_announcement; exit 1; }
  use_up_announcement
  printf '%s\n' "$v"
}

# the program the company address goes to, from the target the person sees
address_program() { case "$TARGET" in "Claude Code") echo claude-code ;; Codex) echo codex ;; esac; }

# The consumer of each purpose: the value arrives as the first line of standard input.
consume() {
  case "$PURPOSE" in
    test) cat > /dev/null ;;
    admin-password) sh "$PM_SKILL_DIR/scripts/server.sh" admin first-run "$LOGIN" ;;
    model-key-chat) sh "$PM_SKILL_DIR/scripts/server.sh" admin secret-setting models chat_api_key ;;
    model-key-embeddings) sh "$PM_SKILL_DIR/scripts/server.sh" admin secret-setting models embeddings_api_key ;;
    sudo-password) sh "$PM_SKILL_DIR/scripts/server.sh" --server "$PM_TARGET" sudo-step "$STEP" ;;
    company-address) sh "$PM_SKILL_DIR/scripts/connect-agent.sh" add-link --program "$(address_program)" ;;
    *) return 2 ;;
  esac
}

cmd_give() {
  case "$PURPOSE" in
    test|model-key-chat|model-key-embeddings|company-address) ;;
    admin-password)
      case "$LOGIN" in ''|-*|*[!A-Za-z0-9._@+-]*) pm_die "--login is the administrator's login: the person's e-mail address, or admin@local" ;; esac
      CONFIRM=1; MIN=12 ;;
    sudo-password)
      case "$STEP" in prepare|reboot|line-account-create|line-account-remove|admit|rules-egress|rules-edge-db|rules-link-egress) ;; *) pm_die "--step is prepare, reboot, line-account-create, line-account-remove, admit, rules-egress, rules-edge-db or rules-link-egress" ;; esac ;;
    ssh-password) pm_die "the server password goes only to ssh: access.sh install-key asks for it" ;;
  esac
  if [ "$PURPOSE" = company-address ]; then
    [ "$PM_TARGET" = memory ] || pm_die "the company address goes to the agent program on this computer, not to a server: give it without --server"
    [ -n "$(address_program)" ] || pm_die "--target is \"Claude Code\" or \"Codex\" for the company address (the program on this computer it goes to)"
  fi
  pm_state_init
  take_announcement
  BACKEND="$(backend)"
  v="$(get_secret)"; rc=$?
  use_up_announcement
  if [ "$rc" != 0 ]; then
    v=""
    if [ "$rc" = 10 ]; then echo "secret: cancelled (nothing was sent)"; exit 10; fi
    if [ "$rc" = 13 ]; then echo "secret: three entries were too short or did not match; nothing was sent (ask the person, then run the step again)"; exit 13; fi
    echo "secret: no answer (no window could be shown, or nobody answered in time; nothing was sent)"; exit 11
  fi
  n=${#v}
  out="$(printf '%s\n' "$v" | consume 2>&1)"; crc=$?
  [ -z "$out" ] || printf '%s\n' "$out" | while IFS= read -r l; do
    case "$l" in *"$v"*) echo "(a line of the step's output held the value and was withheld)" ;; *) printf '%s\n' "$l" ;; esac
  done
  v=""; out=""
  printf 'secret: provided (%s characters)\n' "$n"
  printf 'command-exit: %s\n' "$crc"
}

sub="${1:-}"; [ $# -gt 0 ] && shift
PURPOSE=""; TARGET=""; CONFIRM=0; MIN=0; LOGIN=""; STEP=""; SERVER_WORDS=""; CODE=""
case "$sub" in
  askpass) cmd_askpass "$@"; exit 0 ;;
  backend) backend; exit 0 ;;
  announce|give) ;;
  pipe) pm_die "secret.sh pipe is gone: the value goes only to the consumer fixed for its purpose (secret.sh give)" ;;
  store) pm_die "secret.sh has no store: this skill keeps no key of the person's agent (the company address goes to the agent program: secret.sh give --purpose company-address)" ;;
  *) sed -n '2,37p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
while [ $# -gt 0 ]; do
  case "$1" in
    --purpose) PURPOSE="${2:-}"; shift 2 ;;
    --target) TARGET="${2:-}"; shift 2 ;;
    --login) LOGIN="${2:-}"; shift 2 ;;
    --step) STEP="${2:-}"; shift 2 ;;
    *) pm_die "unknown option: $1" ;;
  esac
done
purpose_ok "$PURPOSE" || pm_die "--purpose is one of: $PURPOSES"
target_ok "$TARGET" || pm_die "--target is a short label of letters, digits and @ . _ : / - (what the person will see)"
case "$sub" in
  announce) cmd_announce ;;
  give) cmd_give ;;
esac
