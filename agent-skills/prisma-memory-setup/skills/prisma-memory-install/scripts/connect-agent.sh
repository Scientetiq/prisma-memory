#!/bin/sh
# connect-agent.sh — connect the person's own agent program on this computer to the memory through the company address
# of the page "Connect an agent". Two programs are connected by command: Claude Code and Codex. Cursor, VS Code and the
# others are connected by the person from the page ("Set it up by hand"); this script does nothing for them.
# The company address is not public: it arrives on standard input only (from the secret window, or the line the person
# pasted into the chat, passed on by the agent), goes into the one command that adds the server to the program, and is
# never printed, kept by this skill, or written to the state file or the journal.
#
#   connect-agent.sh programs                 which programs this script connects, and whether each one's command is
#                                       here: "claude-code: found|missing", "codex: found|missing"
#   connect-agent.sh add-link [--program claude-code|codex] [--name NAME]
#                                       standard input: one line: the page's sentence for the agent (in any language
#                                       of the interface: the address and "client ID: X"), the first command of "Set it
#                                       up by hand" for this program, or the address alone. Runs
#                                         claude mcp add --transport http --scope user --client-id ID NAME ADDRESS
#                                         codex mcp add NAME --url ADDRESS --oauth-client-id ID
#                                       A line meant for another program changes nothing. A registration of the same
#                                       NAME is kept until the new one is accepted: the new one is added as NAME-new
#                                       first, then the old one is removed, then NAME is added and NAME-new removed
#   connect-agent.sh login [--program P] [--name NAME]   `claude mcp login NAME` or `codex mcp login NAME`: the program
#                                       opens the browser where the person signs in with their login, their password
#                                       for agents and their second factor
#   connect-agent.sh status [--program P] [--name NAME]  whether the program has the server (the address is never shown)
#   connect-agent.sh remove --yes [--program P] [--name NAME]  removes the registration, and the files an earlier version
#                                       of this skill kept for its own connection (agent-key, mcp-headers.sh); only
#                                       after the person's yes, which --yes states (the assistant asks first)
#
# The program is claude-code unless given; NAME is prisma-memory unless given. status and login print fixed lines of
# their own (the name, registered or not, the exit code), never the program's text. What `mcp add` prints passes
# through a filter: a company address becomes "<the company address>", and a line that holds one in another form is
# withheld. Exit codes of add-link: 0 added; 1 the program refused (a registration it had is kept); 2 nothing usable
# arrived, or the line is for another program (nothing changed); 3 the program's command is not here.
. "$(dirname -- "$0")/lib.sh"

name="prisma-memory"; yes=no; program=claude-code
sub="${1:-status}"; [ $# -gt 0 ] && shift
while [ $# -gt 0 ]; do
  case "$1" in
    --name) name="${2:-}"; shift 2 ;;
    --program) program="${2:-}"; shift 2 ;;
    --yes) yes=yes; shift ;;
    *) pm_die "unknown option: $1" ;;
  esac
done
case "$name" in ''|-*|*[!a-z0-9-]*) pm_die "--name is lowercase letters, digits and -" ;; esac
case "$program" in
  claude-code) cmd=claude; title="Claude Code"; default_id=memory-claude-code ;;
  codex) cmd=codex; title="Codex"; default_id=memory-codex ;;
  *) pm_die "--program is claude-code or codex (Cursor, VS Code and others are connected by the person from the page \"Connect an agent\", \"Set it up by hand\")" ;;
esac

# the shape of a company address (the product's own): https, a host, an optional path, /t/ or /k/, 43 characters, /mcp
ADDR_RE='https://(\[[0-9A-Fa-f:.]+\]|[A-Za-z0-9.-]+)(:[0-9]+)?(/[A-Za-z0-9._~-]+)*/[kt]/[A-Za-z0-9_-]{43}/mcp'
# a client id as the product puts it into a command: a letter or a digit, then letters, digits and . _ : -
ID_RE='[A-Za-z0-9][A-Za-z0-9._:-]{0,199}'
redact() {
  LC_ALL=C sed -E -e "s#https?://[^[:space:]\"'<>]*/[kt]/[A-Za-z0-9_-]{43}/mcp#<the company address>#g" \
    -e '/[kKtT](%2[fF]|\/)[A-Za-z0-9_-]{43}/c\
(a line that held the company address was withheld)'
}
have_cmd() {
  command -v "$cmd" >/dev/null 2>&1 && return 0
  echo "connect-agent: the $cmd command is not on the PATH of this shell, so $title cannot be connected by command here (connect-agent.sh programs says what is); the person connects their program from the page \"Connect an agent\" (\"Set it up by hand\")"
  exit 3
}
# the program's own commands
mcp_add() {  # NAME URL ID
  if [ "$program" = codex ]; then codex mcp add "$1" --url "$2" --oauth-client-id "$3"
  else claude mcp add --transport http --scope user --client-id "$3" "$1" "$2"; fi
}
mcp_remove() { if [ "$program" = codex ]; then codex mcp remove "$1"; else claude mcp remove --scope user "$1"; fi; }
mcp_get() { "$cmd" mcp get "$1"; }
# who_for ID: the program a client id is the default of, when it is not this one
who_for() {
  case "$1" in
    memory-claude-code) [ "$program" = claude-code ] || echo "Claude Code" ;;
    memory-codex) [ "$program" = codex ] || echo "Codex" ;;
    memory-claude-desktop) echo "Claude (the app or claude.ai)" ;;
    memory-chatgpt) echo "ChatGPT" ;;
  esac
}
other_program() {
  echo "connect-agent: that line is for $1, not $title; nothing was changed. Use the sentence or the command the page \"Connect an agent\" shows for $title"
  exit 2
}

case "$sub" in
  programs)
    for p in claude-code:claude codex:codex; do
      if command -v "${p#*:}" >/dev/null 2>&1; then echo "${p%%:*}: found"; else echo "${p%%:*}: missing"; fi
    done ;;
  add-link)
    [ ! -t 0 ] || pm_die "add-link reads one line on its standard input: the secret window (secret.sh give --purpose company-address) or the line the person pasted, passed on"
    line=""
    IFS= read -r line || [ -n "$line" ] || { echo "connect-agent: nothing arrived; nothing was changed"; exit 2; }
    cat > /dev/null
    # a command of the other program is refused before anything is read out of it
    case "$program:$line" in
      claude-code:*"codex mcp"*|claude-code:*"--oauth-client-id"*) line=""; other_program "Codex" ;;
      codex:*"claude mcp"*|codex:*"--client-id"*) line=""; other_program "Claude Code" ;;
    esac
    url="$(printf '%s\n' "$line" | LC_ALL=C grep -oE "$ADDR_RE" | head -n 1)"
    id="$(printf '%s\n' "$line" | LC_ALL=C sed -nE "s/.*--(oauth-)?client-id[= ]+['\"]?($ID_RE).*/\2/p" | head -n 1)"
    if [ -z "$id" ]; then
      # the page's sentence: "client ID: X," in every language of the interface ("client ID : X" in French, where a
      # no-break space comes before the colon); the id is the whole word after it, up to the comma
      id="$(printf '%s\n' "$line" | LC_ALL=C sed -nE "s/.*client ID[^:]{0,3}:[ ]{1,2}($ID_RE)(,|[[:space:]]|$).*/\1/p" | head -n 1)"
      if [ -z "$id" ] && printf '%s\n' "$line" | LC_ALL=C grep -q 'client ID'; then
        line=""; url=""; echo "connect-agent: the client ID in that line is not one this skill can pass to a command; nothing was changed"; exit 2
      fi
    fi
    line=""
    [ -n "$url" ] || { echo "connect-agent: what arrived holds no company address (https://.../t/.../mcp); nothing was changed"; exit 2; }
    [ -n "$id" ] || id="$default_id"
    other="$(who_for "$id")"
    [ -z "$other" ] || { url=""; other_program "$other (client ID $id)"; }
    have_cmd
    tmp="$name-new"
    # a NAME-new left by an earlier run that stopped half-way is this skill's own
    mcp_remove "$tmp" >/dev/null 2>&1 || :
    had=no; ! mcp_get "$name" >/dev/null 2>&1 || had=yes
    if [ "$had" = yes ]; then
      # the existing registration stays until the new one is accepted
      out="$(mcp_add "$tmp" "$url" "$id" 2>&1)"; rc=$?
      [ -z "$out" ] || printf '%s\n' "$out" | redact
      if [ "$rc" != 0 ]; then url=""; echo "connect-agent: $title refused the new registration (exit $rc); the registration $name it had is kept unchanged"; exit 1; fi
      if ! mcp_remove "$name" >/dev/null 2>&1; then
        url=""; mcp_remove "$tmp" >/dev/null 2>&1 || :
        echo "connect-agent: the registration $name $title had could not be replaced; it is kept unchanged"; exit 1
      fi
    fi
    out="$(mcp_add "$name" "$url" "$id" 2>&1)"; rc=$?
    url=""
    [ -z "$out" ] || printf '%s\n' "$out" | redact
    out=""
    pflag=""; [ "$program" = claude-code ] || pflag=" --program $program"
    if [ "$rc" != 0 ]; then
      if [ "$had" = yes ]; then
        pm_set mcp_name "$tmp"; pm_set mcp_client_id "$id"; pm_set mcp_program "$program"
        pm_journal "$title on this computer: the memory's new registration is kept as $tmp (the name $name was refused)"
        echo "connect-agent: $title refused the name $name (exit $rc); the new registration is kept as $tmp: connect-agent.sh login$pflag --name $tmp"; exit 1
      fi
      echo "connect-agent: $title refused the registration (exit $rc); nothing of it was kept here"; exit 1
    fi
    [ "$had" = no ] || mcp_remove "$tmp" >/dev/null 2>&1 || :
    pm_set mcp_name "$name"; pm_set mcp_client_id "$id"; pm_set mcp_program "$program"
    pm_journal "$title on this computer: the memory added as $name (through the company address)"
    echo "added: $name (the company address is kept in $title's own settings only)"
    echo "next: connect-agent.sh login$pflag; the memory's tools then appear in a NEW $title session" ;;
  login)
    have_cmd
    # the program's own text is not shown: it can carry the company address
    "$cmd" mcp login "$name" >/dev/null 2>&1 < /dev/null; rc=$?
    echo "name: $name"
    echo "login-exit: $rc"
    echo "program: $program"
    echo "note: the sign-in needs a browser window and a local port for its answer; when no window opened or the exit is not 0, run this step again where the agent may open the browser and listen on a local port (outside its sandbox); only when that cannot be done does the person run \"$cmd mcp login $name\" themselves" ;;
  status)
    have_cmd
    mcp_get "$name" >/dev/null 2>&1 < /dev/null; rc=$?
    echo "name: $name"
    if [ "$rc" = 0 ]; then echo "registered: yes"; else echo "registered: no"; fi
    echo "get-exit: $rc" ;;
  remove)
    pflag=""; [ "$program" = claude-code ] || pflag=" --program $program"
    [ "$yes" = yes ] || pm_die "remove takes $title's entry $name away: ask the person first, then run: connect-agent.sh remove --yes$pflag"
    if command -v "$cmd" >/dev/null 2>&1 && mcp_remove "$name" >/dev/null 2>&1 < /dev/null; then echo "registration removed: $name"; fi
    for f in "$PM_STATE_DIR/agent-key" "$PM_STATE_DIR/mcp-headers.sh"; do
      [ ! -e "$f" ] || { rm -f "$f" && echo "removed: $f (left by an earlier version of this skill)"; }
    done
    pm_journal "$title registration $name removed" ;;
  *) sed -n '2,32p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
