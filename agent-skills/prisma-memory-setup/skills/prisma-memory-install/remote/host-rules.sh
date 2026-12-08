#!/bin/sh
# host-rules.sh — the root firewall rules the product's documents give for the external part, applied as root. The
# rules are the documents' own lines, with only the addresses filled in and a comment that marks them as this helper's:
#
#   host-rules.sh egress
#       the server where the external part runs: the four lines of deploy/compose-edge/README.md, "Egress log", step 1
#       (the front's bridge pm-edge-public may open no new connection, to other networks or to this host)
#   host-rules.sh edge-db RELAY_ADDR
#       two servers, on the second server: only the memory's server reaches the copy's database
#       (deploy/compose-edge/README.md, "Two hosts", the host rule)
#   host-rules.sh link-egress LINK_FILE
#       two servers, on the memory's server: the three lines of docs/external-server.md, "Two hosts: the host rule",
#       with the bridge (pmle-...), the address and the port of the link file (deploy/compose/.env.edge-link)
#
# A run never leaves the server with fewer of these rules than before. It reads this helper's earlier lines of the
# kind first (by their exact text, from iptables -S), then inserts the whole new set at the top, in the documents'
# order, each line marked pm-install-<kind>_<run>. Only when every new line went in does it delete the earlier lines,
# by their exact text; when one did not, it takes out the lines this run added and leaves every earlier line as it
# was, says so, and ends with 1 (a line of this run that could not be taken out is named, and stays on top). When an
# earlier line cannot be deleted, the new set is in place and that line stays below it, named, and the run ends with
# 1. A half-applied set, or one with an address that has changed since, so ends as the documented set. The rules hold
# until the server restarts; keeping them across a restart is the firewall's own tool (iptables-persistent).
set -u
LC_ALL=C; export LC_ALL
[ "$(id -u)" = 0 ] || { echo "host-rules: run as root" >&2; exit 77; }
command -v iptables >/dev/null 2>&1 || { echo "host-rules: iptables is missing" >&2; exit 1; }
ipv4() {
  case "$1" in ''|*[!0-9.]*|.*|*.|*..*) return 1 ;; esac
  [ "$(printf '%s' "$1" | tr -cd . | wc -c | tr -d ' ')" = 3 ] || return 1
  for o in $(printf '%s' "$1" | tr . ' '); do [ "${#o}" -le 3 ] && [ "$o" -le 255 ] || return 1; done
}
port_ok() { case "$1" in ''|*[!0-9]*) return 1 ;; esac; [ "${#1}" -le 5 ] && [ "$1" -ge 1 ] && [ "$1" -le 65535 ]; }
kind="${1:-}"
tag="pm-install-$kind"
# the mark of this run's lines: letters, digits, - and _ only, so that iptables -S prints it without quotes
run_tag="${tag}_$(date +%s)_$$"
NL='
'
plan=""
# line CHAIN RULE: one line of the set, in the documents' order (RULE is one word list, quoted as in a shell)
line() { plan="$plan$1|$2$NL"; }
case "$kind" in
  egress)
    B=pm-edge-public
    line DOCKER-USER "-i $B ! -o $B -m conntrack --ctstate NEW -j DROP"
    line DOCKER-USER "-i $B ! -o $B -m conntrack --ctstate NEW -m limit --limit 10/min -j LOG --log-prefix \"memory-edge-egress: \""
    line INPUT "-i $B -m conntrack --ctstate NEW -j DROP"
    line INPUT "-i $B -m conntrack --ctstate NEW -m limit --limit 10/min -j LOG --log-prefix \"memory-edge-egress: \"" ;;
  edge-db)
    ipv4 "${2:-}" || { echo "host-rules: edge-db needs the memory's server address as the second server sees it" >&2; exit 2; }
    line DOCKER-USER "-o pm-edge-link -p tcp --dport 5432 ! -s $2/32 -j DROP" ;;
  link-egress)
    f="${2:-}"; [ -r "$f" ] || { echo "host-rules: the link file $f is not readable" >&2; exit 2; }
    br="$(sed -n 's/^EDGE_LINK_EGRESS_BRIDGE=//p' "$f" | tail -n 1)"
    ad="$(sed -n 's/^EDGE_LINK_ADDR=//p' "$f" | tail -n 1)"
    po="$(sed -n 's/^EDGE_LINK_PORT=//p' "$f" | tail -n 1)"
    printf '%s\n' "$br" | grep -Eqx 'pmle-[a-z0-9]{1,10}' || { echo "host-rules: the link file names no two-server bridge pmle-... (EDGE_LINK_EGRESS_BRIDGE)" >&2; exit 2; }
    ipv4 "$ad" || { echo "host-rules: the link file names no address of the second server (EDGE_LINK_ADDR)" >&2; exit 2; }
    port_ok "$po" || { echo "host-rules: the link file names no port (EDGE_LINK_PORT)" >&2; exit 2; }
    line DOCKER-USER "-i $br ! -o $br -j DROP"
    line DOCKER-USER "-i $br -p tcp -d $ad --dport $po -j ACCEPT"
    line INPUT "-i $br -j DROP" ;;
  *) sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac

# 1. this helper's earlier lines of the kind, by their exact text, before anything changes
earlier=""
for ch in $(printf '%s' "$plan" | cut -d'|' -f1 | sort -u); do
  listed="$(iptables -w -S "$ch" 2>/dev/null)" || { echo "rule: FAILED: iptables -S $ch; nothing was changed"; exit 1; }
  while IFS= read -r l; do
    case " $l " in *" --comment $tag "*|*" --comment ${tag}_"*|*" --comment \"$tag\" "*|*" --comment \"${tag}_"*) ;; *) continue ;; esac
    # only a line of plain characters is read back as words (it is root's own table, read with care all the same)
    case "$l" in "-A $ch "*) ;; *) continue ;; esac
    case "$l" in *[!A-Za-z0-9\ ._:/!\"=,+-]*) echo "rule: an earlier line of this helper in $ch is not of plain characters; it is left as it is"; continue ;; esac
    earlier="$earlier$l$NL"
  done <<EOF
$listed
EOF
done

# 2. the new set, each line at the top, in the documents' order (as their own "iptables -I" lines do)
added=""; bad=0
while IFS= read -r p; do
  [ -n "$p" ] || continue
  ch="${p%%|*}"; r="${p#*|}"
  eval "set -- $r"
  if iptables -w -I "$ch" "$@" -m comment --comment "$run_tag"; then echo "rule: added: iptables -I $ch $r"; added="$added$p$NL"
  else echo "rule: FAILED: iptables -I $ch $r"; bad=1; fi
done <<EOF
$plan
EOF

# 3a. a line did not go in: take this run's lines out again; every earlier line stays as it was
if [ "$bad" = 1 ]; then
  stuck=0
  while IFS= read -r p; do
    [ -n "$p" ] || continue
    ch="${p%%|*}"; r="${p#*|}"
    eval "set -- $r"
    if ! iptables -w -D "$ch" "$@" -m comment --comment "$run_tag"; then
      echo "rule: this run's line could not be taken out again: iptables -I $ch $r (it stays, in front of the earlier lines; it is marked $run_tag, and the next run of this kind removes it)"
      stuck=1
    fi
  done <<EOF
$added
EOF
  if [ "$stuck" = 1 ]; then
    echo "rules: NOT applied: a line did not go in; every line this helper had applied before is still in place, and so is the line of this run named above"
  else
    echo "rules: NOT applied: a line did not go in; every line this helper had applied before is still in place"
  fi
  exit 1
fi

# 3b. every new line went in: the earlier lines go, each by its exact text
failed=0
while IFS= read -r l; do
  [ -n "$l" ] || continue
  eval "set -- $l"; shift
  if iptables -w -D "$@"; then echo "rule: removed an earlier line of this helper from $1"
  else
    echo "rule: an earlier line of this helper in $1 could not be removed; it stays below the new ones: iptables -D ${l#-A }"
    # the earlier line drops every address but the one it names: an address that changed since is dropped by it
    [ "$kind" != edge-db ] || echo "rule: when the memory's server address has changed since that line, the line drops the new address too: the copy's database stays blocked to the memory's server until that line is removed (the command above, as root)"
    failed=1
  fi
done <<EOF
$earlier
EOF
[ "$failed" = 0 ] || echo "rules: the new set is in place; an earlier line named above is still there, below it"
echo "rules: these hold until the server restarts; keep them with the firewall's own tool (for example iptables-persistent)"
exit "$failed"
