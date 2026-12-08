#!/bin/sh
# fetch-release.sh — put the product on this server at one published release tag and say exactly what arrived.
#
#   fetch-release.sh --url REPOSITORY --tag TAG [--dir DIR] [--expect-commit SHA]
#
# DIR (default ~/prisma-memory) is created by `git clone` at TAG, or, when it already holds a clone, checked as a
# fresh one would be: its origin must be REPOSITORY, and its commit the one REPOSITORY's tag names now.
# Prints `tag:`, `commit:` (the commit the tag names), `describe:` (what the installer will call the version),
# `tree: clean|changed`, then `verified: yes` (with --expect-commit, which matched), `verified: tag only` (without
# it: the commit was compared with the repository's tag, not with one looked up elsewhere) or `verified: NO` (exit
# code 4; nothing is kept from a fresh clone, an existing one is left as it was). It never runs anything from the
# clone. Only the tag is ever asked for: no branch, and nothing falls back to main. A failure to reach the repository
# says why, on a line of its own after the message (exit 3):
#   reason: unreachable     the address did not answer (no network, no name, no connection, a certificate refused)
#   reason: refused CODE    the address answered with a refusal (an HTTP code, not-found, or sign-in)
#   reason: no-tag          the repository answered and has no such tag
#   reason: newer           the repository answered, has no such tag, and has a newer release tag; take the newest
set -u
LC_ALL=C; export LC_ALL
url=""; tag=""; dir="$HOME/prisma-memory"; expect=""
while [ $# -gt 0 ]; do
  case "$1" in
    --url) url="${2:-}"; shift 2 ;; --tag) tag="${2:-}"; shift 2 ;; --dir) dir="${2:-}"; shift 2 ;;
    --expect-commit) expect="${2:-}"; shift 2 ;;
    *) echo "fetch-release: unknown option $1" >&2; exit 2 ;;
  esac
done
case "$tag" in ''|*[!A-Za-z0-9._-]*|-*) echo "fetch-release: --tag is a release tag of the form vX.Y.Z" >&2; exit 2 ;; esac
case "$url" in https://*|/*|file:///*) ;; *) echo "fetch-release: --url is an https:// address (or a path on this server)" >&2; exit 2 ;; esac
case "$expect" in ''|*[!0-9a-f]*) [ -z "$expect" ] || { echo "fetch-release: --expect-commit is a full commit id" >&2; exit 2; } ;; esac
command -v git >/dev/null 2>&1 || { echo "fetch-release: git is not installed on this server"; exit 3; }

# an address without a trailing slash or .git, for comparing two spellings of one repository
bare_url() { u="${1%/}"; printf '%s' "${u%.git}"; }
# git without a terminal to ask on: a request for a sign-in is a refusal, not a wait
export GIT_TERMINAL_PROMPT=0
# refusal TEXT: the refusal git reports in TEXT (an HTTP code, not-found, sign-in), or nothing when the address was
# not reached
refusal() {
  code="$(printf '%s' "$1" | sed -n 's/.*returned error: \([0-9][0-9][0-9]\).*/\1/p' | head -n 1)"
  if [ -n "$code" ]; then printf '%s' "$code"; return; fi
  case "$1" in
    *"Authentication failed"*|*"could not read Username"*|*"terminal prompts disabled"*|*"Invalid username or password"*) printf 'sign-in' ;;
    *"Repository not found"*|*"does not appear to be a git repository"*|*"repository"*"not found"*) printf 'not-found' ;;
  esac
}
# why_not: the tag is not to be had; says why, from a fresh question to the repository, and exits 3
why_not() {
  wn_f="$(mktemp "${TMPDIR:-/tmp}/pm-tags.XXXXXX")" || { echo "fetch-release: cannot make a temporary file"; exit 3; }
  wn_err="$(git ls-remote --tags -- "$url" 2>&1 >"$wn_f" </dev/null)"; wn_rc=$?
  wn_tags="$(cat "$wn_f" 2>/dev/null)"; rm -f "$wn_f"
  wn_err="$(printf '%s' "$wn_err" | tr '\n' ' ' | sed 's/  */ /g; s/ $//' | cut -c1-300)"
  if [ "$wn_rc" != 0 ]; then
    wn_why="$(refusal "$wn_err")"
    if [ -n "$wn_why" ]; then echo "fetch-release: $url answered with a refusal ($wn_why); nothing was fetched"; echo "reason: refused $wn_why"
    else echo "fetch-release: this server cannot reach $url (${wn_err:-no answer}); nothing was fetched"; echo "reason: unreachable"; fi
    exit 3
  fi
  newest="$(printf '%s\n' "$wn_tags" | sed -n 's|.*refs/tags/\(v[0-9][0-9]*\.[0-9][0-9]*\.[0-9][0-9]*\)$|\1|p' | sort -t. -k1.2,1n -k2,2n -k3,3n | tail -n 1)"
  later="$(printf '%s\n%s\n' "$tag" "$newest" | sort -t. -k1.2,1n -k2,2n -k3,3n | tail -n 1)"
  if [ -n "$newest" ] && [ "$later" = "$newest" ] && [ "$newest" != "$tag" ]; then
    echo "fetch-release: the repository has no tag $tag; the newest release is $newest: take it (server.sh release names it); nothing was fetched"
    echo "reason: newer"
  else
    echo "fetch-release: the repository has no tag $tag; nothing was fetched"
    echo "reason: no-tag"
  fi
  exit 3
}
fresh=0
if [ -d "$dir/.git" ]; then
  echo "clone: already there ($dir)"
  origin="$(git -C "$dir" remote get-url origin 2>/dev/null || echo none)"
  if [ "$(bare_url "$origin")" != "$(bare_url "$url")" ]; then
    echo "verified: NO — the clone in $dir comes from $origin, not from $url; nothing was changed (it is the person's to move away)"
    exit 4
  fi
elif [ -e "$dir" ]; then
  echo "fetch-release: $dir exists and is not a clone of the repository; nothing was changed"; exit 3
else
  git -c advice.detachedHead=false clone --quiet --branch "$tag" --depth 1 -- "$url" "$dir" 2>&1 | tail -n 5
  [ -d "$dir/.git" ] || why_not
  fresh=1
  echo "clone: made ($dir)"
fi
commit="$(git -C "$dir" rev-parse HEAD 2>/dev/null)"
tagged="$(git -C "$dir" rev-parse -q --verify "refs/tags/$tag^{commit}" 2>/dev/null || echo none)"
describe="$(git -C "$dir" describe --tags --always 2>/dev/null)"
changed="$(GIT_OPTIONAL_LOCKS=0 git -C "$dir" status --porcelain --untracked-files=no 2>/dev/null)"
echo "tag: $tag"
echo "commit: $commit"
echo "describe: $describe"
if [ -z "$changed" ]; then echo "tree: clean"; else echo "tree: changed"; fi
# the commit the repository's tag names now (an annotated tag's ^{} line first, a light tag's own line otherwise)
remote="$(git ls-remote -- "$url" "refs/tags/$tag" "refs/tags/$tag^{}" 2>/dev/null | awk -v t="refs/tags/$tag" '$2 == t "^{}" { p = $1 } $2 == t { l = $1 } END { print (p != "" ? p : l) }')"
bad=""
[ "$tagged" = "$commit" ] || bad="the checked-out commit is not the commit of the tag $tag (tag: $tagged)"
# the tag is not in the repository, or the repository was not reached: say which, and keep the clone as it is
if [ -z "$remote" ] && [ -z "$bad" ]; then
  if [ "$fresh" = 1 ]; then rm -r -- "$dir" && echo "the fresh clone was removed again"; fi
  why_not
fi
if [ -z "$remote" ]; then bad="${bad:+$bad; }the repository could not be asked which commit its tag $tag names"
elif [ "$remote" != "$commit" ]; then bad="${bad:+$bad; }the repository's tag $tag names $remote, not this commit"; fi
[ -z "$expect" ] || [ "$expect" = "$commit" ] || bad="the commit differs from the expected one ($expect)"
[ -z "$changed" ] || bad="${bad:+$bad; }tracked files were changed"
if [ -n "$bad" ]; then
  echo "verified: NO — $bad"
  if [ "$fresh" = 1 ]; then rm -r -- "$dir" && echo "the fresh clone was removed again"; fi
  exit 4
fi
if [ -n "$expect" ]; then echo "verified: yes"
else echo "verified: tag only (the commit is the one the repository's tag names; it was not compared with a commit looked up elsewhere)"; fi
