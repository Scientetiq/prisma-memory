#!/bin/sh
# net-survey.sh — how this server is reached and what comes back after a restart, read only: it changes nothing,
# installs nothing, asks nothing, and runs nothing as root. A fact only root may read is `UNKNOWN (needs root)`;
# the reference names the read-only check the person runs as root for it (references/network-access.md).
#
#   net-survey.sh [--port N]...     the ports whose listeners are reported (default: 8080 8081 443)
#
# Output: `name: value` lines. A value begins with a status word where there is one to judge: ok, absent, FAILED
# (something this skill's network branch never leaves in place, or a protection that is not in force), STOP (the
# person's own use of a program that the network branch does not touch: the branch ends there) or UNKNOWN (this
# account may not read it, or the program did not answer in time). What it never prints: an account name, a device
# or network name of a private network, a key, a credential or any part of one, a command line of a running program.
# Every read of Docker, Tailscale and systemd is limited in time, so a stuck daemon does not hang the survey.
LC_ALL=C; export LC_ALL
say() { printf '%s: %s\n' "$1" "$2"; }
have() { command -v "$1" >/dev/null 2>&1; }
# a read limited in time (where the system has `timeout`; a daemon that does not answer counts as no answer)
t() { if have timeout; then timeout 15 "$@"; else "$@"; fi; }
ports=""
while [ $# -gt 0 ]; do
  case "$1" in
    --port) case "${2:-}" in ''|0*|*[!0-9]*) echo "net-survey: --port is a port number" >&2; exit 2 ;; esac; ports="$ports $2"; shift 2 ;;
    *) echo "net-survey: unknown option: $1" >&2; exit 2 ;;
  esac
done
[ -n "$ports" ] || ports="8080 8081 443"
have timeout || say time-limit "UNKNOWN (no timeout on this server: the reads are not bounded)"
# the files read below live under / on a server; NET_SURVEY_ROOT, when set, is put in front of every path read
R="${NET_SURVEY_ROOT:-}"
# a root-only read: only when this account is root, never through sudo; otherwise nothing runs (exit 125)
as_root() { if [ "$(id -u)" = 0 ]; then "$@"; else return 125; fi; }
# a field of a JSON document on standard input, by a short Python program; UNKNOWN without python3
json() { if have python3; then python3 -I -c "$1" 2>/dev/null; else return 1; fi; }

# --- a private network of devices (Tailscale) --------------------------------------------------------------------
if have tailscale; then
  say tailscale "present (version $(t tailscale version 2>/dev/null | head -n 1 | tr -cd 'A-Za-z0-9.+-'))"
  st="$(t tailscale status --json 2>/dev/null | json 'import json,sys; print(json.load(sys.stdin).get("BackendState",""))')" || st=""
  case "$st" in
    Running) say tailscale-state "ok (Running)" ;;
    '') say tailscale-state "UNKNOWN (tailscale status did not answer)" ;;
    *) say tailscale-state "$(printf '%s' "$st" | tr -cd 'A-Za-z') (not connected)" ;;
  esac
  # what Serve passes on: the HTTPS ports and their local targets, never the device's name in the private network
  sv="$(t tailscale serve status --json 2>/dev/null | json '
import json, sys
d = json.load(sys.stdin) or {}
out = []
for hp, web in sorted((d.get("Web") or {}).items()):
    port = hp.rsplit(":", 1)[-1]
    for path, h in sorted((web.get("Handlers") or {}).items()):
        t = h.get("Proxy") or ("a folder or a file" if h.get("Path") else "text")
        out.append("https:%s%s -> %s" % (port, "" if path == "/" else path, t))
for port, tcp in sorted((d.get("TCP") or {}).items()):
    if tcp.get("TCPForward"):
        out.append("tcp:%s -> %s" % (port, tcp["TCPForward"]))
print("; ".join(out) if out else "none")
print("on" if any((d.get("AllowFunnel") or {}).values()) else "off")')" || sv=""
  if [ -n "$sv" ]; then
    say tailscale-serve "$(printf '%s\n' "$sv" | sed -n 1p)"
    case "$(printf '%s\n' "$sv" | sed -n 2p)" in
      on) say tailscale-funnel "FAILED (on: Funnel puts the served pages on the public internet; this branch never uses it)" ;;
      *) say tailscale-funnel "ok (off)" ;;
    esac
  else
    say tailscale-serve "UNKNOWN (tailscale serve status did not answer to this account)"
    say tailscale-funnel UNKNOWN
  fi
  pf="$(t tailscale debug prefs 2>/dev/null | json '
import json, sys
p = json.load(sys.stdin) or {}
routes = [r for r in (p.get("AdvertiseRoutes") or []) if r not in ("0.0.0.0/0", "::/0")]
exitnode = any(r in ("0.0.0.0/0", "::/0") for r in (p.get("AdvertiseRoutes") or []))
print("on" if p.get("RunSSH") else "off")
print(len(routes))
print("yes" if exitnode else "no")
print("yes" if (p.get("ExitNodeID") or p.get("ExitNodeIP")) else "no")')" || pf=""
  if [ -n "$pf" ]; then
    case "$(printf '%s\n' "$pf" | sed -n 1p)" in
      on) say tailscale-ssh "STOP (on: SSH of the private network claims port 22 of this server's address there; the SSH route is not moved)" ;;
      *) say tailscale-ssh "ok (off)" ;;
    esac
    n="$(printf '%s\n' "$pf" | sed -n 2p)"
    if [ "$n" = 0 ]; then say tailscale-routes "ok (none advertised)"; else say tailscale-routes "STOP ($n advertised: the person's own setup of that network)"; fi
    if [ "$(printf '%s\n' "$pf" | sed -n 3p)" = yes ]; then say tailscale-exit-node "STOP (this server offers itself as an exit node: the person's own setup of that network)"
    elif [ "$(printf '%s\n' "$pf" | sed -n 4p)" = yes ]; then say tailscale-exit-node "STOP (this server sends its traffic through an exit node: the person's own setup of that network)"
    else say tailscale-exit-node "ok (none)"; fi
  else
    say tailscale-ssh "UNKNOWN (tailscale debug prefs did not answer to this account)"; say tailscale-routes UNKNOWN; say tailscale-exit-node UNKNOWN
  fi
else
  say tailscale absent
fi

# --- the agents' address through Cloudflare Tunnel (cloudflared) -------------------------------------------------
cf_units=""
if have systemctl; then
  cf_units="$(t systemctl list-units --all --type=service --no-legend --plain 'cloudflared*' 2>/dev/null | awk '{print $1}' | grep '^cloudflared[A-Za-z0-9@._-]*\.service$')" || cf_units=""
fi
if have cloudflared || [ -n "$cf_units" ]; then
  if have cloudflared; then say cloudflared "present (version $(t cloudflared --version 2>/dev/null | head -n 1 | awk '{print $3}' | tr -cd 'A-Za-z0-9.+-'))"
  else say cloudflared "present (a unit, the program is not on this account's PATH)"; fi
  tokenfile=no
  if [ -z "$cf_units" ]; then say cloudflared-service "absent (no cloudflared unit)"
  else
    n=0; act=0; en=0; inargs=no
    for u in $cf_units; do
      n=$((n + 1))
      [ "$(t systemctl is-active "$u" 2>/dev/null)" = active ] && act=$((act + 1))
      [ "$(t systemctl is-enabled "$u" 2>/dev/null)" = enabled ] && en=$((en + 1))
      # the unit's command line and environment are read, never printed: whether the credential is written there, and
      # whether it starts from a credential file (an account-managed tunnel, whose settings live in the account)
      shown="$(t systemctl show -p ExecStart -p Environment "$u" 2>/dev/null)" || shown=""
      if printf '%s\n' "$shown" | grep -Eq -- '--token[= ]+[^ ;]|TUNNEL_TOKEN=[^ ;]'; then inargs=yes; fi
      if printf '%s\n' "$shown" | grep -Eq -- '--token-file[= ]+[^ ;]|TUNNEL_TOKEN_FILE=[^ ;]'; then tokenfile=yes; fi
    done
    if [ "$act" = "$n" ]; then a="ok (active)"; else a="FAILED ($act of $n active)"; fi
    say cloudflared-service "$a, $en of $n enabled"
    if [ "$inargs" = yes ]; then say cloudflared-credential "FAILED (in the unit's command line or environment, where any account of this server can read it; start it from a file only root reads)"
    else say cloudflared-credential "ok (not in the unit's command line or environment)"; fi
  fi
  # a running cloudflared with the credential in its arguments (every account sees them): yes or no, nothing more
  if ps -eo args= 2>/dev/null | grep '^[^ ]*cloudflared ' | grep -Eq -- '--token[= ]+[^ ]'; then
    say cloudflared-process "FAILED (a running cloudflared has its credential in its arguments)"
  fi
  # the origin settings: a tunnel started from a credential file takes them from the person's account (not visible
  # here); only a tunnel run from a local file is judged by that file
  cfg=""
  for f in "$R/etc/cloudflared/config.yml" "$R/etc/cloudflared/config.yaml"; do [ -f "$f" ] && { cfg="$f"; break; }; done
  if [ "$tokenfile" = yes ]; then say cloudflared-origin "UNKNOWN (set in the account: the person reads the public hostname's settings there)"
  elif [ -z "$cfg" ]; then say cloudflared-origin "UNKNOWN (no local file: the settings are kept in the person's account)"
  elif ! body="$(cat "$cfg" 2>/dev/null)" || [ -z "$body" ]; then say cloudflared-origin "UNKNOWN (needs root: the local file is not readable to this account)"
  else
    # any value of noTLSVerify other than false (yes, on, true, an empty one...) may switch the check of the front's
    # certificate off: each value is read as [value], so an empty one is [] and counts too
    tv="$(printf '%s\n' "$body" | sed -n 's/^[[:space:]-]*noTLSVerify:[[:space:]]*\([^#[:space:]]*\).*/[\1]/p')"
    if [ -n "$tv" ] && printf '%s\n' "$tv" | grep -vqx '\[false\]'; then
      say cloudflared-origin "FAILED (noTLSVerify is not false: the front's certificate may not be checked)"
    else
      v=""
      printf '%s\n' "$body" | grep -Eq '^[[:space:]-]*originServerName:' && v="$v originServerName"
      printf '%s\n' "$body" | grep -Eq '^[[:space:]-]*httpHostHeader:' && v="$v httpHostHeader"
      printf '%s\n' "$body" | grep -Eq '^[[:space:]-]*caPool:' && v="$v caPool"
      case "$v" in *originServerName*httpHostHeader*) say cloudflared-origin "ok (local file; the certificate is checked; set:$v)" ;;
        *) say cloudflared-origin "FAILED (local file; set:${v:- none}; needed: originServerName and httpHostHeader equal to the external name)" ;; esac
    fi
  fi
else
  say cloudflared absent
fi

# --- the firewall: the guard's place, Docker's backend, the held host rules, this skill's own lines --------------
# iptables waits at most 5 seconds for the lock another program holds
if fw="$(as_root iptables -w 5 -S FORWARD 2>/dev/null)"; then
  first="$(printf '%s\n' "$fw" | grep '^-A FORWARD ' | head -n 1)"
  tgt="$(printf '%s\n' "$first" | sed -n 's/.* -j \([A-Za-z0-9_-]*\).*/\1/p')"
  if [ "$first" = "-A FORWARD -j DOCKER-USER" ]; then say forward-first "ok (the jump to DOCKER-USER)"
  elif [ -z "$first" ]; then say forward-first "FAILED (FORWARD has no rule: Docker's chains are not in place)"
  else say forward-first "FAILED (the first FORWARD rule goes to ${tgt:-a rule of its own}, before DOCKER-USER: the guard is bypassed)"; fi
  if as_root iptables -w 5 -S DOCKER-USER 2>/dev/null | grep -q -- '-j PRISMA-HOST-FWD' && as_root iptables -w 5 -S INPUT 2>/dev/null | grep -q -- '-j PRISMA-HOST-IN'; then
    jumps=yes; else jumps=no; fi
  own="$(as_root iptables -w 5 -S 2>/dev/null | grep -c 'pm-install-')" || own=0
  say skill-firewall-lines "$own"
else
  say forward-first "UNKNOWN (needs root)"; jumps=unknown
  say skill-firewall-lines "UNKNOWN (needs root)"
fi
if have docker; then
  if di="$(t docker info 2>/dev/null)"; then
    if printf '%s\n' "$di" | grep -q 'Firewall Backend: nftables'; then say docker-firewall "FAILED (nftables backend: DOCKER-USER is not consulted)"
    else say docker-firewall "ok (iptables)"; fi
  else say docker-firewall "UNKNOWN (docker does not answer this account)"; fi
else
  say docker absent
fi

# a unit is ok only when it is enabled (it starts after a restart) and active (it runs, or its rules are loaded)
unit() { # NAME LABEL
  if ! have systemctl; then say "$2" "UNKNOWN (no systemctl)"; return; fi
  e="$(t systemctl is-enabled "$1" 2>/dev/null)" || :
  case "$e" in
    enabled) a="$(t systemctl is-active "$1" 2>/dev/null)" || :
      if [ "$a" = active ]; then say "$2" "ok (enabled, active)"; else say "$2" "FAILED (enabled, $(printf '%s' "${a:-unknown}" | tr -cd 'a-z-'))"; fi ;;
    ''|not-found) say "$2" "absent" ;;
    *) say "$2" "FAILED (installed, $(printf '%s' "$e" | tr -cd 'a-z-'))" ;;
  esac
}
unit prisma-docker-guard.service guard-unit
! have tailscale || unit tailscaled.service tailscaled-unit
unit prisma-host-rules.service host-rules-unit
unit prisma-memory-boot.service boot-unit
if have systemctl && t systemctl cat prisma-memory-boot.service >/dev/null 2>&1; then
  ex="$(t systemctl cat prisma-memory-boot.service 2>/dev/null | sed -n 's#^ExecStart=/usr/local/sbin/prisma-memory-boot ##p' | head -n 1)"
  k=""; case " $ex " in *" inner "*) k="$k inner" ;; esac; case " $ex " in *" edge "*) k="$k edge" ;; esac
  say boot-entries "${k# }"
fi
# the kinds recorded on the helper's "# hold:" lines (the values hold addresses only, and stay unprinted)
hr="$R/usr/local/sbin/prisma-host-rules"
if [ -f "$hr" ]; then
  if held="$(sed -n 's/^# hold: \([a-z-]*\).*/\1/p' "$hr" 2>/dev/null)"; then
    kinds="$(printf '%s\n' "$held" | grep . | sort -u | tr '\n' ' ' | sed 's/ $//')"
  else kinds="not readable"; fi
  case "$jumps" in
    yes) say host-rules "ok (held: ${kinds:-none}; the chains' jumps are in place)" ;;
    no) say host-rules "FAILED (held: ${kinds:-none}; the chains' jumps are not in place)" ;;
    *) say host-rules "UNKNOWN (needs root; held: ${kinds:-none})" ;;
  esac
else
  say host-rules absent
fi

# --- who listens on the ports, and on which addresses --------------------------------------------------------------
if have ss; then
  ls_out="$(ss -Hltn 2>/dev/null)"
  for p in $ports; do
    addrs="$(printf '%s\n' "$ls_out" | awk -v p="$p" '{ a = $4; n = split(a, x, ":"); if (x[n] == p) { sub(":" p "$", "", a); print a } }' | sort -u | tr '\n' ' ' | sed 's/ $//')"
    say "listen $p" "${addrs:-none}"
  done
else
  for p in $ports; do say "listen $p" "UNKNOWN (no ss)"; done
fi

# --- the containers: the front's bridge, each service's state and restart policy -----------------------------------
if have docker && t docker info >/dev/null 2>&1; then
  # the external part's public network is prisma-edge_public (compose project prisma-edge, network public); its
  # bridge interface is pm-edge-public. Its gateway is information only: the address under which the front sees a
  # caller from this server is observed (net-origin.sh), never taken from here
  if t docker network inspect prisma-edge_public >/dev/null 2>&1; then
    gw="$(t docker network inspect prisma-edge_public -f '{{range .IPAM.Config}}{{.Gateway}} {{end}}' 2>/dev/null | tr -cd '0-9a-f.:/ ' | sed 's/ *$//')" || gw=""
    say edge-public-bridge "${gw:-no gateway recorded} (information only, not an address to trust)"
  else say edge-public-bridge absent; fi
  for id in $(t docker ps -aq --filter label=com.docker.compose.project 2>/dev/null); do
    t docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}/{{index .Config.Labels "com.docker.compose.service"}} {{.State.Status}} {{.HostConfig.RestartPolicy.Name}}' "$id" 2>/dev/null
  done | grep '^prisma-' | sort | while read -r name status policy; do
    say "service $name" "$status, restart ${policy:-no}"
  done
else
  say services "UNKNOWN (docker does not answer this account)"
fi
exit 0
