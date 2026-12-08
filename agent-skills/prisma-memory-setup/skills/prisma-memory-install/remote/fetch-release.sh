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
# clone.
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
case "$tag" in ''|*[!A-Za-z0-9._-]*|-*) echo "fetch-release: --tag is a release tag such as v0.3.0" >&2; exit 2 ;; esac
case "$url" in https://*|/*|file:///*) ;; *) echo "fetch-release: --url is an https:// address (or a path on this server)" >&2; exit 2 ;; esac
case "$expect" in ''|*[!0-9a-f]*) [ -z "$expect" ] || { echo "fetch-release: --expect-commit is a full commit id" >&2; exit 2; } ;; esac
command -v git >/dev/null 2>&1 || { echo "fetch-release: git is not installed on this server"; exit 3; }

# an address without a trailing slash or .git, for comparing two spellings of one repository
bare_url() { u="${1%/}"; printf '%s' "${u%.git}"; }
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
  [ -d "$dir/.git" ] || { echo "fetch-release: the clone failed (the tag does not exist, or the server cannot reach the repository)"; exit 3; }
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
