#!/bin/sh
# external-check.sh — before the external part is installed: the facts its installer will check, read only. It
# changes nothing and prints no secret (the key file is read by openssl only to compare its public half).
#
#   external-check.sh --name NAME [--cert FILE --key FILE] [--port N] [--expect ADDR] [--forwarded-from ADDR]
#
# Output: `name: value` lines, then `check:` lines (`ok`, or `FAILED` with the reason in plain words). The
# certificate checks are the installer's own (deploy/compose/edge-link and deploy/compose-edge/setup): a PEM
# certificate, not expiring within a day, matching its key, valid for the name. The chain is counted, not judged.
# --forwarded-from ADDR: the person said that ADDR (their organisation's firewall, router or load balancer) forwards
# port 443 to this server; a name that points at ADDR then passes, on their word (server.sh reach proves it later).
LC_ALL=C; export LC_ALL
say() { printf '%s: %s\n' "$1" "$2"; }
name=""; cert=""; key=""; port=443; expect=""; fwd=""
while [ $# -gt 0 ]; do
  case "$1" in
    --name) name="${2:-}"; shift 2 ;; --cert) cert="${2:-}"; shift 2 ;; --key) key="${2:-}"; shift 2 ;;
    --port) port="${2:-}"; shift 2 ;; --expect) expect="${2:-}"; shift 2 ;;
    --forwarded-from) fwd="${2:-}"; shift 2 ;;
    *) echo "external-check: unknown option $1" >&2; exit 2 ;;
  esac
done
case "$name" in ''|-*|.*|*..*|*[!A-Za-z0-9.-]*) echo "external-check: --name is a DNS name" >&2; exit 2 ;; esac
case "$port" in ''|*[!0-9]*) echo "external-check: --port is a number" >&2; exit 2 ;; esac
[ -z "$fwd" ] || printf '%s\n' "$fwd" | grep -Eqx '([0-9]{1,3}[.]){3}[0-9]{1,3}' || { echo "external-check: --forwarded-from is an IPv4 address" >&2; exit 2; }
failed=0
bad() { echo "check: FAILED $*"; failed=1; }

# the name, as this server's resolver sees it, and this server's own addresses
resolved="$(getent ahostsv4 "$name" 2>/dev/null | awk '{print $1}' | sort -u | tr '\n' ' ')"
say resolves "${resolved:-nothing}"
addrs="$(ip -4 -o addr show scope global 2>/dev/null | awk '{print $4}' | cut -d/ -f1 | tr '\n' ' ')"
say addresses "${addrs:-unknown}"
dev="$(ip -4 route show default 2>/dev/null | awk '{for (i = 1; i < NF; i++) if ($i == "dev") {print $(i + 1); exit}}')"
[ -z "$dev" ] || say default-address "$(ip -4 -o addr show dev "$dev" scope global 2>/dev/null | awk '{print $4}' | cut -d/ -f1 | head -n 1)"
if [ -z "$resolved" ]; then bad "the name $name does not resolve yet: its DNS record is missing or not visible yet"
else
  hit=0; via=0
  for a in $resolved; do
    for b in $addrs $expect; do [ "$a" != "$b" ] || hit=1; done
    [ -z "$fwd" ] || [ "$a" != "$fwd" ] || via=1
  done
  if [ "$hit" = 1 ]; then echo "check: ok the name $name points at this server"
  elif [ "$via" = 1 ]; then echo "check: ok the name $name points at $fwd, which forwards port 443 to this server (said by the person; server.sh reach proves it after the opening)"
  else bad "the name $name points at $resolved, not at this server (${expect:-its addresses} $addrs${fwd:+, nor at $fwd})"; fi
fi

# the port the front will listen on
if command -v ss >/dev/null 2>&1; then
  if ss -Hltn 2>/dev/null | awk '{print $4}' | grep -Eq "[:.]$port\$"; then
    if command -v docker >/dev/null 2>&1 && docker ps --filter label=com.docker.compose.project=prisma-edge -q 2>/dev/null | grep -q .; then
      echo "check: ok port $port is used by the external part itself (installed earlier)"
    else bad "port $port is in use by another program on this server"; fi
  else echo "check: ok port $port is free"; fi
else bad "the tool ss is missing: the installer refuses without it"; fi

# the certificate and its key, as the installer checks them
if [ -n "$cert" ] || [ -n "$key" ]; then
  if [ ! -r "$cert" ]; then bad "the certificate file $cert is missing or not readable by $(id -un)"
  elif ! openssl x509 -noout -in "$cert" 2>/dev/null; then bad "$cert is not a PEM certificate"
  else
    say certificate-ends "$(openssl x509 -noout -enddate -in "$cert" 2>/dev/null | sed 's/^notAfter=//')"
    say certificate-chain "$(grep -c 'BEGIN CERTIFICATE' "$cert") certificate(s) in the file"
    openssl x509 -noout -checkend 86400 -in "$cert" >/dev/null 2>&1 || bad "$cert expires within a day or has expired"
    openssl x509 -noout -checkhost "$name" -in "$cert" 2>/dev/null | grep -q 'does match' || bad "$cert is not valid for $name"
    [ "$(grep -c 'BEGIN CERTIFICATE' "$cert")" -ge 2 ] || echo "check: note the file holds the certificate alone, without its chain: ask the issuer for the full chain (often called fullchain)"
    if [ ! -r "$key" ]; then bad "the key file $key is missing or not readable by $(id -un)"
    else
      c="$(openssl x509 -noout -pubkey -in "$cert" 2>/dev/null | openssl sha256 2>/dev/null)"
      k="$(openssl pkey -pubout -in "$key" 2>/dev/null | openssl sha256 2>/dev/null)"
      [ -n "$c" ] && [ "$c" = "$k" ] || bad "the certificate and the key do not belong together"
    fi
  fi
fi
[ "$failed" = 0 ] && echo "check: all ok" || echo "check: not ready"
exit "$failed"
