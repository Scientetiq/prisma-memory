#!/bin/sh
# net-origin.sh — before a Cloudflare Tunnel connector on this server carries the agents' address: does the front
# answer at the address and port it listens on now, under the external name, with its certificate checked; and under
# which address does the front see a caller from this server (the peer address, the one to believe as an upstream
# proxy). It changes nothing: it sends three requests to the front and reads the front's own access log.
#
#   net-origin.sh [--home DIR] [--ca FILE]
#   net-origin.sh --look METHOD --since EPOCH [--route NAME]
#
#   --home DIR   the external part's home (default ~/prisma-memory-edge): its .env names the external name, the
#                address and port the front is published on, the upstream proxies believed now, and the kit
#   --ca FILE    the certificate of a private authority that issued the front's certificate (a public one needs none)
#   --look       sends nothing: reads the front's access log since EPOCH (this server's clock, in seconds) for the
#                lines with that method (and route): `look-count: N`, `look-routes: ...`, and one `look-client: ADDRESS
#                global|other|invalid` line per distinct client address (global: a public address, by Python's
#                ipaddress; other: private, loopback, shared or reserved). Used for requests sent from elsewhere
#
# Every request runs curl with -q (no ~/.curlrc) and --noproxy '*' (no proxy of the environment): the request goes
# from this server to the address named, and the certificate is checked.
#
# The requests use a method made fresh for this run (PROBE- and twelve random hex digits), which no client sends and
# nobody else can guess; the front answers it with its uniform "not found" and logs one line for each: the method, the
# client address and the route, never a path or a header (deploy/compose-edge/front/Caddyfile). The peer counts only
# when exactly three lines since just before the requests carry that method, all with route no_route and one valid
# address; anything else is UNKNOWN. While no upstream proxy names the client, the logged client address of a request
# from this server is the peer itself; this request sends no X-Forwarded-For.
#
# Output: `name: value` lines — external-name, front, upstream-before, kit, origin (ok / FAILED / UNKNOWN), peer (an
# address or UNKNOWN). Exit 0: the origin answered and the peer is known; 1: not; 2: a wrong call.
LC_ALL=C; export LC_ALL
say() { printf '%s: %s\n' "$1" "$2"; }
have() { command -v "$1" >/dev/null 2>&1; }
t() { if have timeout; then timeout 30 "$@"; else "$@"; fi; }
home="${HOME:-}/prisma-memory-edge"; ca=""; look=""; since=""; route=""
while [ $# -gt 0 ]; do
  case "$1" in --home|--ca|--look|--since|--route) [ $# -ge 2 ] && [ -n "$2" ] || { echo "net-origin: $1 needs a value" >&2; exit 2; } ;; esac
  case "$1" in
    --home) home="$2"; shift 2 ;;
    --ca) ca="$2"; shift 2 ;;
    --look) look="$2"; shift 2 ;;
    --since) since="$2"; shift 2 ;;
    --route) route="$2"; shift 2 ;;
    *) echo "net-origin: unknown option: $1" >&2; exit 2 ;;
  esac
done
case "$home" in /*) ;; *) echo "net-origin: --home is an absolute path" >&2; exit 2 ;; esac

# the front's access log: the lines with METHOD (and ROUTE, when given) since EPOCH. Prints the number of lines, the
# one valid client address when all lines carry the same one (else -), the routes, then each distinct address and its
# kind. Needs docker and python3; exit 1 with an UNKNOWN reason on standard output otherwise
read_log() { # METHOD EPOCH ROUTE
  have docker || { echo "UNKNOWN (no docker on this account's PATH)"; return 1; }
  ids="$(t docker ps -q --filter label=com.docker.compose.project=prisma-edge --filter label=com.docker.compose.service=front 2>/dev/null)" || ids=""
  [ "$(printf '%s\n' "$ids" | grep -c .)" = 1 ] || { echo "UNKNOWN (not exactly one running front of the project prisma-edge)"; return 1; }
  have python3 || { echo "UNKNOWN (no python3 to read the front's log)"; return 1; }
  # the front writes its line as it answers; a moment for Docker's log to take it
  sleep 1
  t docker logs --since "$2" "$ids" 2>&1 | python3 -I -c '
import ipaddress, json, sys
m, r = sys.argv[1], sys.argv[2]
ips, routes = [], set()
for line in sys.stdin:
    i = line.find("{")
    if i < 0:
        continue
    try:
        d = json.loads(line[i:])
    except ValueError:
        continue
    if not isinstance(d, dict) or d.get("method") != m:
        continue
    if r and d.get("route") != r:
        continue
    ips.append(str(d.get("client_ip", "")))
    routes.add(str(d.get("route", "")))
def valid(a):
    try:
        return ipaddress.ip_address(a)
    except ValueError:
        return None
one = valid(ips[0]) if len(set(ips)) == 1 else None
print(len(ips))
print(one if one is not None else "-")
print(",".join(sorted(x for x in routes if x.replace("_", "").isalnum())) or "-")
for a in sorted(set(ips)):
    x = valid(a)
    if x is None:
        print("- invalid")
    else:
        print("%s %s" % (x, "global" if x.is_global else "other"))' "$1" "$3"
}

if [ -n "$look" ]; then
  case "$look" in *[!A-Za-z0-9-]*) echo "net-origin: --look is an HTTP method (letters, digits, -)" >&2; exit 2 ;; esac
  case "$since" in ''|*[!0-9]*) echo "net-origin: --look needs --since EPOCH (seconds)" >&2; exit 2 ;; esac
  case "$route" in *[!a-z0-9_]*) echo "net-origin: --route is a route name of the front" >&2; exit 2 ;; esac
  if ! seen="$(read_log "$look" "$since" "$route")"; then say look "$seen"; exit 1; fi
  say look-count "$(printf '%s\n' "$seen" | sed -n 1p)"
  say look-routes "$(printf '%s\n' "$seen" | sed -n 3p)"
  printf '%s\n' "$seen" | sed -n '4,$p' | while read -r a k; do say look-client "$a $k"; done
  exit 0
fi
[ -z "$ca" ] || [ -r "$ca" ] || { echo "net-origin: --ca $ca is not a readable file" >&2; exit 2; }
envf="$home/.env"
[ -r "$envf" ] || { say origin "UNKNOWN (no external part at $home: its .env is missing or not readable)"; say peer "UNKNOWN (no external part)"; exit 1; }
env_get() { sed -n "s/^$1=//p" "$envf" | tail -n 1 | sed 's/^"//; s/"$//'; }
is_ipv4() { printf '%s\n' "$1" | grep -Eqx '((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])'; }
name="$(env_get EDGE_PUBLIC_HOST)"; addr="$(env_get EDGE_PUBLISH_ADDR)"; port="$(env_get EDGE_PUBLISH_PORT)"
mode="$(env_get EDGE_UPSTREAM_MODE)"; kit="$(env_get EDGE_KIT_DIR)"
# the compose file's own defaults when a value is not written
[ -n "$addr" ] || addr=127.0.0.1
[ -n "$port" ] || port=443
case "$name" in ''|-*|.*|*..*|*[!A-Za-z0-9.-]*) say origin "UNKNOWN (EDGE_PUBLIC_HOST in $envf is not a DNS name)"; say peer UNKNOWN; exit 1 ;; esac
is_ipv4 "$addr" || { say origin "UNKNOWN (EDGE_PUBLISH_ADDR in $envf is not an IPv4 address)"; say peer UNKNOWN; exit 1; }
printf '%s\n' "$port" | grep -Eqx '[1-9][0-9]{0,4}' || { say origin "UNKNOWN (EDGE_PUBLISH_PORT in $envf is not a port)"; say peer UNKNOWN; exit 1; }
case "$mode" in
  header) list="$(env_get EDGE_TRUSTED_PROXIES)" ;;
  proxy-protocol) list="$(env_get EDGE_PROXY_PROTOCOL_FROM)" ;;
  none) list="" ;;
  '') list="$(env_get EDGE_TRUSTED_PROXIES)"; if [ -n "$list" ]; then mode=header; else mode=none; fi ;;
  *) mode=unknown; list="" ;;
esac
printf '%s\n' "$list" | grep -Eqx '[0-9./ ]*' || { mode=unknown; list=""; }
say external-name "$name"
say front "$addr:$port"
say upstream-before "$mode${list:+ $list}"
case "$kit" in /*) say kit "$kit" ;; *) say kit "UNKNOWN (EDGE_KIT_DIR is not in $envf)" ;; esac
# the address a connector on this server reaches the front at: loopback when the front listens on every address
o="$addr"; [ "$o" != 0.0.0.0 ] || o=127.0.0.1
say origin-address "$o:$port"

have curl || { say origin "UNKNOWN (no curl on this server: the person checks by hand)"; say peer UNKNOWN; exit 1; }
tok="$(od -An -N6 -tx1 /dev/urandom 2>/dev/null | tr -cd '0-9a-f')"
[ "${#tok}" = 12 ] || { say origin "UNKNOWN (no random source)"; say peer UNKNOWN; exit 1; }
method="PROBE-$tok"
since=$(( $(date +%s) - 1 ))
n=0; code=""; why=""
while [ "$n" -lt 3 ]; do
  n=$((n + 1))
  # the name is resolved to the origin address here alone; the certificate is checked for that name. -q first: no
  # ~/.curlrc (it could turn the check off); --noproxy: a proxy of the environment would carry the request elsewhere
  if code="$(curl -q --noproxy '*' -sS -o /dev/null --connect-timeout 5 -m 10 -X "$method" --resolve "$name:$port:$o" ${ca:+--cacert "$ca"} \
       -w '%{http_code}' "https://$name:$port/" 2>&1)"; then :
  else
    rc=$?; why="$(printf '%s\n' "$code" | grep -v '^[0-9]*$' | head -n 1)"
    case "$rc" in
      7|28) say origin "FAILED (nothing answers at $o port $port: the front does not listen there; curl exit $rc)" ;;
      35|51|58|59|60|77|83|90|91) say origin "FAILED (the certificate at $o port $port does not verify for $name${ca:+ with $ca}: $why)" ;;
      *) say origin "FAILED (curl exit $rc: $why)" ;;
    esac
    say peer "UNKNOWN (the origin did not answer)"
    exit 1
  fi
done
say origin "ok (https://$name:$port at $o answers with HTTP $code; the certificate verifies for the name)"

if ! seen="$(read_log "$method" "$since" "")"; then say peer "$seen"; exit 1; fi
count="$(printf '%s\n' "$seen" | sed -n 1p)"; peer="$(printf '%s\n' "$seen" | sed -n 2p)"; routes="$(printf '%s\n' "$seen" | sed -n 3p)"
if [ "$count" = 3 ] && [ "$routes" = no_route ] && [ -n "$peer" ] && [ "$peer" != - ]; then
  say peer "$peer"
  exit 0
fi
case "$count" in
  ''|0) say peer "UNKNOWN (the front's log shows none of this run's requests: docker logs of the front does not carry its access log here)" ;;
  3) say peer "UNKNOWN (the three lines do not carry one valid client address and route no_route)" ;;
  *) say peer "UNKNOWN ($count lines carry this run's method, not 3)" ;;
esac
exit 1
