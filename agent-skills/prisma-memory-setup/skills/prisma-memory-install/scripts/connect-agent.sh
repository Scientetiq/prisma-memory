#!/bin/sh
# connect-agent.sh — connect Claude Code on this computer to the memory through the company address of the page
# "Connect an agent". The address is a secret of the installation: it arrives only from the secret window
# (`secret.sh give --purpose company-address`), goes into the one command that adds the server to Claude Code, and is
# never printed, kept by this skill, or written to the state file or the journal.
#
#   connect-agent.sh add-link [--name NAME]   standard input: the line the person copied (only from secret.sh): the
#                                       company address alone, or the first command of the page for Claude Code; runs
#                                       `claude mcp add --transport http --scope user --client-id ID NAME ADDRESS`.
#                                       A registration of the same NAME is kept until the new one is accepted: the
#                                       new one is added as NAME-new first, then the old one is removed, then NAME is
#                                       added and NAME-new removed
#   connect-agent.sh login [--name NAME]      `claude mcp login NAME`: Claude Code opens the browser where the person
#                                       signs in with their login, their password for agents and their second factor
#   connect-agent.sh status [--name NAME]     whether Claude Code has the server (the address is never shown)
#   connect-agent.sh remove --yes [--name NAME]  removes the registration, and the files an earlier version of this
#                                       skill kept for its own connection (agent-key, mcp-headers.sh); only after the
#                                       person's yes, which --yes states (the assistant asks first)
#
# NAME is prisma-memory unless given. status and login print fixed lines of their own (the name, registered or not,
# the exit code), never Claude Code's text. What `claude mcp add` prints passes through a filter: a company address
# becomes "<the company address>", and a line that holds one in another form is withheld.
. "$(dirname -- "$0")/lib.sh"

name="prisma-memory"; yes=no
sub="${1:-status}"; [ $# -gt 0 ] && shift
while [ $# -gt 0 ]; do
  case "$1" in --name) name="${2:-}"; shift 2 ;; --yes) yes=yes; shift ;; *) pm_die "unknown option: $1" ;; esac
done
case "$name" in ''|-*|*[!a-z0-9-]*) pm_die "--name is lowercase letters, digits and -" ;; esac

# the shape of a company address (the product's own): https, a host, an optional path, /t/ or /k/, 43 characters, /mcp
ADDR_RE='https://(\[[0-9A-Fa-f:.]+\]|[A-Za-z0-9.-]+)(:[0-9]+)?(/[A-Za-z0-9._~-]+)*/[kt]/[A-Za-z0-9_-]{43}/mcp'
redact() {
  LC_ALL=C sed -E -e "s#https?://[^[:space:]\"'<>]*/[kt]/[A-Za-z0-9_-]{43}/mcp#<the company address>#g" \
    -e '/[kKtT](%2[fF]|\/)[A-Za-z0-9_-]{43}/c\
(a line that held the company address was withheld)'
}
have_claude() {
  command -v claude >/dev/null 2>&1 && return 0
  echo "connect-agent: the claude command is not on the PATH of this shell: this skill connects Claude Code only; the person connects their program from the page \"Connect an agent\" themselves"
  exit 3
}

case "$sub" in
  add-link)
    [ ! -t 0 ] || pm_die "add-link reads the company address from the secret window only (secret.sh give --purpose company-address)"
    line=""
    IFS= read -r line || [ -n "$line" ] || { echo "connect-agent: nothing arrived; nothing was changed"; exit 2; }
    cat > /dev/null
    case "$line" in *"codex mcp"*) line=""; echo "connect-agent: that is the command for Codex; this skill connects Claude Code only (the command that begins with claude mcp add, or the address alone)"; exit 2 ;; esac
    url="$(printf '%s\n' "$line" | LC_ALL=C grep -oE "$ADDR_RE" | head -n 1)"
    id="$(printf '%s\n' "$line" | LC_ALL=C sed -nE "s/.*--client-id[= ]+['\"]?([A-Za-z0-9][A-Za-z0-9._:-]{0,199}).*/\1/p" | head -n 1)"
    line=""
    [ -n "$url" ] || { echo "connect-agent: what arrived holds no company address (https://.../t/.../mcp); nothing was changed"; exit 2; }
    [ -n "$id" ] || id=memory-claude-code
    have_claude
    tmp="$name-new"
    # a NAME-new left by an earlier run that stopped half-way is this skill's own
    claude mcp remove --scope user "$tmp" >/dev/null 2>&1 || :
    had=no; ! claude mcp get "$name" >/dev/null 2>&1 || had=yes
    if [ "$had" = yes ]; then
      # the existing registration stays until the new one is accepted
      out="$(claude mcp add --transport http --scope user --client-id "$id" "$tmp" "$url" 2>&1)"; rc=$?
      [ -z "$out" ] || printf '%s\n' "$out" | redact
      if [ "$rc" != 0 ]; then url=""; echo "connect-agent: Claude Code refused the new registration (exit $rc); the registration $name it had is kept unchanged"; exit 1; fi
      if ! claude mcp remove --scope user "$name" >/dev/null 2>&1; then
        url=""; claude mcp remove --scope user "$tmp" >/dev/null 2>&1 || :
        echo "connect-agent: the registration $name Claude Code had could not be replaced; it is kept unchanged"; exit 1
      fi
    fi
    out="$(claude mcp add --transport http --scope user --client-id "$id" "$name" "$url" 2>&1)"; rc=$?
    url=""
    [ -z "$out" ] || printf '%s\n' "$out" | redact
    out=""
    if [ "$rc" != 0 ]; then
      if [ "$had" = yes ]; then
        pm_set mcp_name "$tmp"; pm_set mcp_client_id "$id"
        pm_journal "Claude Code on this computer: the memory's new registration is kept as $tmp (the name $name was refused)"
        echo "connect-agent: Claude Code refused the name $name (exit $rc); the new registration is kept as $tmp: connect-agent.sh login --name $tmp"; exit 1
      fi
      echo "connect-agent: Claude Code refused the registration (exit $rc); nothing of it was kept here"; exit 1
    fi
    [ "$had" = no ] || claude mcp remove --scope user "$tmp" >/dev/null 2>&1 || :
    pm_set mcp_name "$name"; pm_set mcp_client_id "$id"
    pm_journal "Claude Code on this computer: the memory added as $name (user scope, through the company address)"
    echo "added: $name (the company address is kept in Claude Code's own settings only)"
    echo "next: connect-agent.sh login; the memory's tools then appear in a NEW Claude Code session" ;;
  login)
    have_claude
    # Claude Code's own text is not shown: it can carry the company address
    claude mcp login "$name" >/dev/null 2>&1; rc=$?
    echo "name: $name"
    echo "login-exit: $rc"
    echo "note: when no browser window opened, or the exit is not 0, the person runs \"claude mcp login $name\" in a terminal of their own" ;;
  status)
    have_claude
    claude mcp get "$name" >/dev/null 2>&1; rc=$?
    echo "name: $name"
    if [ "$rc" = 0 ]; then echo "registered: yes"; else echo "registered: no"; fi
    echo "get-exit: $rc" ;;
  remove)
    [ "$yes" = yes ] || pm_die "remove takes Claude Code's entry $name away: ask the person first, then run: connect-agent.sh remove --yes"
    if command -v claude >/dev/null 2>&1 && claude mcp remove --scope user "$name" >/dev/null 2>&1; then echo "registration removed: $name"; fi
    for f in "$PM_STATE_DIR/agent-key" "$PM_STATE_DIR/mcp-headers.sh"; do
      [ ! -e "$f" ] || { rm -f "$f" && echo "removed: $f (left by an earlier version of this skill)"; }
    done
    pm_journal "Claude Code registration $name removed" ;;
  *) sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
