#!/bin/sh
# usage-skill.sh — the memory's own skill (its short rules for agents) in the personal skills folder of the person's
# agent program on this computer, taken from THIS installation.
#
#   usage-skill.sh status --program claude-code|codex|cursor|other
#       first line: "installed VERSION", "not installed" or "unsupported"; then "folder: PATH" (not for unsupported)
#   usage-skill.sh install --yes --program claude-code|codex|cursor|other
#       only after the person's yes, which --yes states. Takes the manifest and the archive of the memory skill from
#       the memory's server (remote/admin.sh skill-file, through the installation's SSH helper, the way every admin
#       step reaches it), checks the archive's SHA-256 against the manifest's digest, unpacks it beside the folder and
#       only then replaces the old copy as a whole. Any failure leaves the copy that was there as it was.
#       Prints "installed VERSION" (exit 0, and records usage_skill=installed VERSION), "unsupported" (exit 3), or
#       "usage-skill: REASON; the copy that was there is kept" (exit 1).
#
# The personal skills folders: Claude Code ~/.claude/skills, Codex ~/.agents/skills, Cursor ~/.cursor/skills; another
# program is "unsupported" (the rules still come from the memory server itself).
. "$(dirname -- "$0")/lib.sh"

SKILL=prisma-memory
sub="${1:-}"; [ $# -gt 0 ] && shift
program=""; yes=no
while [ $# -gt 0 ]; do
  case "$1" in --program) program="${2:-}"; shift 2 ;; --yes) yes=yes; shift ;; *) pm_die "unknown option: $1" ;; esac
done
case "$program" in
  claude-code) base="$HOME/.claude/skills" ;;
  codex) base="$HOME/.agents/skills" ;;
  cursor) base="$HOME/.cursor/skills" ;;
  other) base="" ;;
  *) case "$sub" in status|install) pm_die "--program is claude-code, codex, cursor or other" ;; esac ;;
esac
dest="${base:+$base/$SKILL}"

# version FILE: the version line of a SKILL.md's head
version_of() { sed -n '1,30{s/^[[:space:]]*version:[[:space:]]*"\{0,1\}\([A-Za-z0-9._-]*\)"\{0,1\}[[:space:]]*$/\1/p;}' "$1" 2>/dev/null | head -n 1; }
sha256_of() {
  if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | awk '{print $1}'
  elif command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}'
  elif command -v openssl >/dev/null 2>&1; then openssl dgst -sha256 "$1" | awk '{print $NF}'
  fi
}
fail() { echo "usage-skill: $*; the copy that was there is kept"; exit 1; }

case "$sub" in
  status)
    [ -n "$dest" ] || { echo "unsupported"; exit 0; }
    if [ -f "$dest/SKILL.md" ]; then v="$(version_of "$dest/SKILL.md")"; echo "installed ${v:-unknown}"; else echo "not installed"; fi
    echo "folder: $dest" ;;
  install)
    [ -n "$dest" ] || { echo "unsupported"; exit 3; }
    [ "$yes" = yes ] || pm_die "install puts the memory's rules into $dest, replacing a copy that is there: ask the person first, then run: usage-skill.sh install --yes --program $program"
    pm_state_init
    work="$(mktemp -d "$PM_STATE_DIR/run/usage-skill.XXXXXX")" || fail "no temporary folder"
    # everything of this run lives in WORK, or beside the folder under a name of its own; both go at the end
    stage=""; old=""
    cleanup() {
      [ -z "$stage" ] || [ ! -d "$stage" ] || rm -r -- "$stage"
      rm -r -- "$work" 2>/dev/null || :
    }
    trap cleanup EXIT
    sh "$PM_SKILL_DIR/scripts/server.sh" admin skill-file manifest > "$work/manifest.json" 2> "$work/err"; rc=$?
    if [ "$rc" != 0 ]; then
      # an admin.sh of an earlier version knows no skill-file: it prints its usage and ends with 2
      if [ "$rc" = 2 ] || grep -q "unknown action" "$work/err"; then fail "the helper programs on the memory's server are of an older version: run remote.sh push --as install, then this step again"; fi
      fail "the memory's server did not give the skill's manifest ($(tail -n 1 "$work/err"))"
    fi
    digest="$(LC_ALL=C sed -n 's/.*"archive":{[^}]*"digest":"sha256:\([0-9a-f]\{64\}\)".*/\1/p' "$work/manifest.json" | head -n 1)"
    want_v="$(LC_ALL=C grep -o '"version":"[A-Za-z0-9._-]*"' "$work/manifest.json" | head -n 1 | sed 's/.*:"\(.*\)"/\1/')"
    [ -n "$digest" ] || fail "the manifest names no SHA-256 for the archive"
    sh "$PM_SKILL_DIR/scripts/server.sh" admin skill-file archive > "$work/skill.zip" 2> "$work/err" \
      || fail "the memory's server did not give the skill's archive ($(tail -n 1 "$work/err"))"
    got="$(sha256_of "$work/skill.zip")"
    [ -n "$got" ] || fail "this computer has no program to compute a SHA-256 (shasum, sha256sum or openssl)"
    [ "$got" = "$digest" ] || fail "the archive's SHA-256 is not the one its manifest names (the archive was changed or cut on the way)"
    # every entry under prisma-memory/, none that climbs out
    if command -v unzip >/dev/null 2>&1; then entries="$(unzip -Z1 "$work/skill.zip" 2>/dev/null)"
    elif command -v tar >/dev/null 2>&1; then entries="$(tar -tf "$work/skill.zip" 2>/dev/null)"
    else fail "this computer has neither unzip nor tar to unpack the archive"; fi
    [ -n "$entries" ] || fail "the archive could not be read"
    bad="$(printf '%s\n' "$entries" | awk -v s="$SKILL/" 'index($0, s) != 1 || /(^|\/)\.\.(\/|$)/ || /\\/ {print; exit}')"
    [ -z "$bad" ] || fail "the archive holds an entry outside $SKILL/ ($bad)"
    mkdir -p "$base" || fail "cannot make $base"
    stage="$(mktemp -d "$base/.$SKILL.new.XXXXXX")" || fail "cannot make a folder in $base"
    if command -v unzip >/dev/null 2>&1; then unzip -q "$work/skill.zip" -d "$stage" || fail "the archive could not be unpacked"
    else tar -xf "$work/skill.zip" -C "$stage" || fail "the archive could not be unpacked"; fi
    [ -f "$stage/$SKILL/SKILL.md" ] || fail "the archive has no $SKILL/SKILL.md"
    new_v="$(version_of "$stage/$SKILL/SKILL.md")"
    [ -z "$want_v" ] || [ "$new_v" = "$want_v" ] || fail "the archive's SKILL.md says version ${new_v:-none}, its manifest $want_v"
    # the old copy goes aside, the new one into its place; if that fails the old one comes back
    if [ -e "$dest" ]; then
      old="$base/.$SKILL.old.$$"
      mv -- "$dest" "$old" || fail "the old copy could not be moved aside"
    fi
    if ! mv -- "$stage/$SKILL" "$dest"; then
      [ -z "$old" ] || mv -- "$old" "$dest"
      fail "the new copy could not be put in place"
    fi
    [ -z "$old" ] || rm -r -- "$old"
    pm_set usage_skill "installed ${new_v:-unknown}"
    pm_journal "the memory skill ${new_v:-unknown} installed for $program in $dest (from this installation, SHA-256 checked)"
    echo "installed ${new_v:-unknown}"
    echo "folder: $dest" ;;
  *) sed -n '2,19p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
