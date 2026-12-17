#!/bin/sh
# preflight.sh — facts about this server, read only: it changes nothing, installs nothing, asks nothing.
# Output: `name: value` lines, then `verdict:` lines that compare the facts with what the installer requires
# (Ubuntu 22.04/24.04/26.04 or Debian 12/13, amd64 or arm64, RAM + swap >= 7168 MiB, 20 GiB free, Docker 24+ with
# Compose 2.40.3+). The installer runs its own checks again; this is the early look that lets the person decide.
LC_ALL=C; export LC_ALL
say() { printf '%s: %s\n' "$1" "$2"; }
# a list of words: one space between them, none at the ends, `none` when empty
sayl() { n="$1"; shift; set -f; set -- $*; set +f; if [ $# = 0 ]; then say "$n" none; else say "$n" "$*"; fi; }
have() { command -v "$1" >/dev/null 2>&1; }

say user "$(id -un 2>/dev/null) (uid $(id -u 2>/dev/null))"
groups="$(id -Gn 2>/dev/null)"
say groups "$groups"
if [ "$(id -u)" = 0 ]; then say root "yes"
elif have sudo && sudo -n true 2>/dev/null; then say root "sudo without a password"
elif have sudo; then
  case " $groups " in
    *" sudo "*) say root "sudo with a password (in group sudo)" ;;
    *" wheel "*) say root "sudo with a password (in group wheel)" ;;
    *) say root "sudo asks for a password, or this account may not use it" ;;
  esac
else say root "no (sudo is not installed)"; fi

os_id=""; os_ver=""; os_name=""
if [ -r /etc/os-release ]; then
  os_id="$(sed -n 's/^ID=//p' /etc/os-release | tr -d '"')"
  os_ver="$(sed -n 's/^VERSION_ID=//p' /etc/os-release | tr -d '"')"
  os_name="$(sed -n 's/^PRETTY_NAME=//p' /etc/os-release | tr -d '"')"
fi
say system "${os_name:-unknown} (id ${os_id:-?}, version ${os_ver:-?})"
arch="$(uname -m 2>/dev/null)"
say architecture "$arch"
say kernel "$(uname -r 2>/dev/null)"
say cpus "$(nproc 2>/dev/null || getconf _NPROCESSORS_ONLN 2>/dev/null || echo unknown)"

ram_mb=0; swap_mb=0
if have free; then
  ram_mb="$(free -m | awk '/^Mem:/ {print $2}')"; swap_mb="$(free -m | awk '/^Swap:/ {print $2}')"
fi
say memory "${ram_mb} MiB RAM, ${swap_mb} MiB swap"
# Inside a container (and on some container-style VPSes) `free` shows the host's memory, not what this server may
# use: the cgroup's limit (v2 memory.max, v1 memory.limit_in_bytes) is the real one when it is below the RAM.
# PREFLIGHT_SYSROOT, when set, is put in front of the paths of the files read here.
sysroot="${PREFLIGHT_SYSROOT:-}"
lim=""
for f in "$sysroot/sys/fs/cgroup/memory.max" "$sysroot/sys/fs/cgroup/memory/memory.limit_in_bytes"; do
  [ -r "$f" ] || continue
  lim="$(head -n 1 "$f" 2>/dev/null | tr -d ' \r')"; break
done
case "$lim" in ''|*[!0-9]*) ;; *)
  # "no limit" in cgroup v1 is a number near 2^63: too long to be a real limit, and kept out of the arithmetic
  if [ "${#lim}" -le 15 ] && [ "$(( lim / 1048576 ))" -lt "${ram_mb:-0}" ]; then
    ram_mb=$(( lim / 1048576 ))
    say memory-limit "$ram_mb MiB (cgroup)"
  fi ;;
esac
virt=no
if have systemd-detect-virt; then systemd-detect-virt -c >/dev/null 2>&1 && virt=yes
elif [ -e "$sysroot/.dockerenv" ] || [ -e "$sysroot/run/.containerenv" ]; then virt=yes; fi
[ "$virt" = no ] || say virtualization "container"
home_fs="${HOME:-/}"
disk_kb="$(df -Pk "$home_fs" 2>/dev/null | awk 'NR==2 {print $4}')"
say disk "$(( ${disk_kb:-0} / 1048576 )) GiB free in $home_fs"
root_kb="$(df -Pk / 2>/dev/null | awk 'NR==2 {print $4}')"
say disk-root "$(( ${root_kb:-0} / 1048576 )) GiB free in /"
fs_type="$(df -PT / 2>/dev/null | awk 'NR==2 {print $2}')"
say filesystem "${fs_type:-unknown}"

if have docker; then
  dv="$(docker --version 2>/dev/null | sed 's/^Docker version //; s/,.*//')"
  cv="$(docker compose version --short 2>/dev/null || echo none)"
  say docker "$dv, compose $cv"
  if docker info >/dev/null 2>&1; then
    say docker-access "yes"
    say docker-rootless "$(docker info --format '{{json .SecurityOptions}}' 2>/dev/null | grep -q rootless && echo yes || echo no)"
    say containers "$(docker ps -aq 2>/dev/null | wc -l | tr -d ' ') on this server ($(docker ps -q 2>/dev/null | wc -l | tr -d ' ') running)"
    say prisma-containers "$(docker ps -a --filter 'label=com.docker.compose.project' --format '{{.Label "com.docker.compose.project"}}' 2>/dev/null | grep -c '^prisma-memory-' | tr -d ' ')"
  else
    say docker-access "no (this account cannot reach the Docker daemon: it is not in the group docker, or Docker is not running)"
  fi
else
  say docker "not installed"
fi

missing=""
for t in git curl openssl flock ss cmp free mktemp tar setsid ssh-keygen sha256sum ip; do have "$t" || missing="$missing $t"; done
sayl missing-tools "$missing"

if have ss; then
  sayl listening "$(ss -Hltn 2>/dev/null | awk '{print $4}' | sed 's/.*://' | sort -un | tr '\n' ' ')"
  # 8080 and 8081: the memory's own ports; 443: the external part's front
  for p in 8080 8081 443; do
    if ss -Hltn 2>/dev/null | awk '{print $4}' | grep -Eq "[:.]$p\$"; then say "port-$p" "in use"; else say "port-$p" "free"; fi
  done
fi
if have ip; then
  sayl addresses "$(ip -4 -o addr show scope global 2>/dev/null | awk '{print $4}' | cut -d/ -f1 | tr '\n' ' ')"
fi
if have ufw; then say firewall-ufw "$(ufw status 2>/dev/null | head -n 1 || echo 'installed (its state needs root)')"; else say firewall-ufw "not installed"; fi
if have systemctl && systemctl is-active firewalld >/dev/null 2>&1; then say firewall-firewalld "active"; else say firewall-firewalld "not active"; fi
if have systemctl; then
  sayl services "$(systemctl list-units --type=service --state=running --no-legend 2>/dev/null | awk '{print $1}' | grep -Ev '^(systemd-|user@|getty@|serial-getty@|dbus|cron|rsyslog|ssh|sshd|polkit|networkd-dispatcher|unattended-upgrades|multipathd|snapd|chrony|qemu-guest-agent|cloud-|ModemManager|udisks2|irqbalance|accounts-daemon|fwupd|upower|packagekit)' | tr '\n' ' ')"
fi
found=""
for d in "$HOME/prisma-memory" "$HOME/prisma-memory-home" /var/lib/prisma-memory; do
  [ -e "$d" ] && found="$found $d"
done
sayl existing-install "$found"
say time "$(date -u '+%Y-%m-%dT%H:%M:%SZ') UTC"

# ---- verdicts
ok=1
case "$os_id:$os_ver" in
  ubuntu:22.04|ubuntu:24.04|ubuntu:26.04|debian:12|debian:13) echo "verdict: system supported" ;;
  *) echo "verdict: STOP system not supported (the installer supports Ubuntu 22.04, 24.04, 26.04 and Debian 12, 13)"; ok=0 ;;
esac
case "$arch" in x86_64|amd64|aarch64|arm64) echo "verdict: architecture supported" ;; *) echo "verdict: STOP architecture $arch not supported (amd64 or arm64)"; ok=0 ;; esac
total=$(( ${ram_mb:-0} + ${swap_mb:-0} ))
if [ "$total" -ge 7168 ]; then echo "verdict: memory enough ($total MiB of RAM and swap, 7168 needed)"
elif [ "${ram_mb:-0}" -ge 3072 ]; then echo "verdict: memory short ($total MiB of RAM and swap, 7168 needed): preparing the server adds a 4096 MiB swap file, which is enough"
else echo "verdict: STOP memory too small ($total MiB of RAM and swap; even with the 4096 MiB swap file the 7168 MiB are not reached)"; ok=0; fi
if [ "$(( ${disk_kb:-0} / 1048576 ))" -ge 20 ]; then echo "verdict: disk enough"; else echo "verdict: STOP disk too small (20 GiB free are needed where the installation lives)"; ok=0; fi
# `fit` speaks of the system, the memory and the disk; tools that are missing are named here, so that it is not read as
# "ready"
set -f; set -- $missing; set +f
if [ $# -gt 0 ]; then
  case " $missing " in
    *" git "*) echo "verdict: tools missing ($*): the release cannot be fetched until git is installed" ;;
    *) echo "verdict: tools missing ($*): they are installed with the system's package manager before the step that needs them" ;;
  esac
fi
[ "$ok" = 1 ] && echo "verdict: fit" || echo "verdict: not fit"
