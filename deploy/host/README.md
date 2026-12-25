# Preparing the server: `prepare-host.sh`

One command, run once as root on a fresh server before `deploy/compose/setup`. It installs Docker from Docker's own
repository, creates the account that runs the installation when `--user` names it, closes the firewall, switches SSH
to key-only login and sets a few safe system limits. Running it again is safe: it changes only what differs and prints
`OK` for the rest.

```sh
# a server of your own: every block
sudo bash deploy/host/prepare-host.sh --user memory --pubkey-file ~/memory.pub

# a server run by your IT team: Docker only, nothing else is touched
sudo bash deploy/host/prepare-host.sh --managed

# look without changing anything (as root it can see the firewall and SSH too)
bash deploy/host/prepare-host.sh --check
```

Supported systems: Ubuntu 22.04, 24.04 and 26.04; Debian 12 and 13 (amd64 and arm64). Anything else is refused before
the first change.

## The one step that needs you: the second connection

Closing password login and switching the firewall to "deny incoming" are the two changes that could lock you out.
The script applies them last, together, and keeps them only after it has seen a **new key login** in the system journal:

1. it arms a rollback timer (`prisma-host-rollback`, 300 s) that restores the previous SSH and firewall state;
2. it applies both changes and prints `ACTION: open a second connection now…` with the exact `ssh` command;
3. you open a second terminal and log in with your key (as the `--user` account or as the account you ran `sudo` from);
4. as soon as the journal shows `Accepted publickey for <that account>`, the timer is disarmed and the changes stay.

The wait is measured by the clock and always ends at least 15 s before the timer fires; a login seen after the timer
has fired counts as no login. No login within `--login-wait` seconds (default 240), Ctrl-C, or a lost session: both changes are rolled back, the other
blocks stay, and the script exits with 75. Run it again when you are ready. Only lines written by `sshd` itself as
root count as proof; a line any local user could write with `logger` does not. If no account has an authorized key,
nothing is switched and the script tells you to pass `--user NAME --pubkey-file FILE`.

## Blocks

Blocks always run in this order; `--only docker,ssh` runs a subset in the same order.

| Block | What it does | Files it writes | How to undo |
|---|---|---|---|
| `updates` | `apt-get update` and `apt-get --with-new-pkgs upgrade`; unattended security upgrades; reports a pending reboot (never reboots) | `/etc/apt/apt.conf.d/52prisma-memory-auto-upgrades` | delete the file |
| `docker` | Docker Engine and the compose plugin from `download.docker.com` (key fingerprint `9DC8 5822 9FC7 DD38 854A E2D8 8D81 803C 0EBF CD88` checked with a throw-away gpg home, suite checked first); log limits 50 MB × 5 when there is no `daemon.json` yet; masks `cloud-init-hotplugd.socket` (it fails on every Docker interface; not under `--managed`). A Docker that is already there is kept: a distribution Docker (`docker.io`) without the compose plugin is reported as a failure and nothing is installed or removed; so is a server without Docker that has any package docker-ce conflicts with (`docker.io`, `docker-doc`, `docker-compose`, `docker-compose-v2`, `podman-docker`, `containerd`, `runc` — apt would remove them while installing docker-ce): the failure lists them and the script never removes a package; Docker counts as installed when `docker --version` and `docker compose version` answer (neither needs the daemon), and `--check` reports `docker.service` on its own line; when only the compose plugin of an installed docker-ce is missing, only `docker-compose-plugin` is installed (the engine is not upgraded); Docker is restarted for the log limits only when this run installed the engine or started it, or no container is running (otherwise a `WARN` says the limits apply after Docker's next restart) | `/etc/apt/keyrings/docker.asc`, `/etc/apt/sources.list.d/docker.sources`, `/etc/docker/daemon.json` (only if absent) | `apt-get purge docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin`, delete the three files, `systemctl unmask cloud-init-hotplugd.socket` |
| `user` | with `--user NAME`: a regular account with a locked password and no sudo; adds the keys of `--pubkey-file` that are not there yet; adds it to the group `docker` | the account's `~/.ssh/authorized_keys` (written as that account) | `gpasswd -d NAME docker`, `userdel -r NAME` |
| `firewall` | ufw: allows every SSH port of `sshd -T` (and of the current connection) and no other port, then deny incoming by default and enable (access step above); never resets, deletes or rewrites a rule, never changes outgoing or routed policy (see "Rules of yours in ufw"). The Docker guard (below), with the pairs of --admit | `/usr/local/sbin/prisma-docker-guard`, `/etc/systemd/system/prisma-docker-guard.service` | `ufw disable`; `systemctl disable --now prisma-docker-guard`, delete both files, then `iptables -D DOCKER-USER -j PRISMA-DOCKER-GUARD; iptables -F PRISMA-DOCKER-GUARD; iptables -X PRISMA-DOCKER-GUARD` (and the same with `ip6tables`) |
| `hostrules` | with `--hold`: the rule sets the installers print for the product's bridges, applied and kept across restarts of Docker and of the host (see "Host rules of the product's bridges"); without `--hold` or `--unhold` and nothing held: `SKIP` | `/usr/local/sbin/prisma-host-rules`, `/etc/systemd/system/prisma-host-rules.service` | `--unhold all`; or `systemctl disable --now prisma-host-rules`, delete both files, then `iptables -D DOCKER-USER -j PRISMA-HOST-FWD; iptables -D INPUT -j PRISMA-HOST-IN; iptables -F PRISMA-HOST-FWD; iptables -X PRISMA-HOST-FWD; iptables -F PRISMA-HOST-IN; iptables -X PRISMA-HOST-IN` (and the same with `ip6tables`) |
| `boot` | with `--boot-user` and `--boot-inner` or `--boot-edge`: a unit that starts the link services and the external part's processes again after every start of Docker (see "After a restart of Docker or a reboot"); without them and no unit installed: `SKIP` | `/usr/local/sbin/prisma-memory-boot`, `/etc/systemd/system/prisma-memory-boot.service` | `systemctl disable --now prisma-memory-boot`, delete both files, `systemctl daemon-reload` |
| `swap` | when RAM is below 7.5 GB and swap below 3.9 GB: a 4096 MB `/swapfile` (refused on btrfs or zfs, with less than 6 GB free, or when `/swapfile` exists already) | `/swapfile`, one line in `/etc/fstab` | `swapoff /swapfile`, remove the fstab line, delete the file |
| `time` | switches on clock synchronisation (`systemd-timesyncd`, or keeps `chrony`); the time zone is not touched | — | `timedatectl set-ntp false` |
| `journald` | caps the system journal at 1 GB | `/etc/systemd/journald.conf.d/60-prisma-memory.conf` | delete the file, `systemctl restart systemd-journald` |
| `oom` | the OOM killer spares `ssh` and `fail2ban` (`OOMScoreAdjust=-500`) when a build runs out of memory | `/etc/systemd/system/{ssh,fail2ban}.service.d/60-prisma-memory.conf` | delete the files, `systemctl daemon-reload` |
| `fail2ban` | `fail2ban` with the SSH jail reading the systemd journal | `/etc/fail2ban/jail.d/prisma-memory.local` | delete the file, `apt-get purge fail2ban` |
| `ssh` | key-only login: password and keyboard-interactive login off; `PermitRootLogin` is never written; the main `sshd_config` and other drop-ins are never edited. The number 10 is below cloud-init's `50-cloud-init.conf`, so it wins; the result is checked with `sshd -T` | `/etc/ssh/sshd_config.d/10-prisma-memory.conf` | delete the file, `systemctl reload ssh` |

### Rules of yours in ufw

`ufw allow 22/tcp` would silently *replace* a rule with the same match and another action (`ufw limit 22/tcp`,
`ufw deny 22/tcp`), so the script adds an allow only for a port that no incoming TCP rule names. For a port that has
one, your rule is kept byte for byte, also after a rollback:

- an allow or a rate limit (`limit`) from anywhere counts as open (`OK`);
- an allow or a rate limit for some sources, interfaces or destinations only (`allow from 203.0.113.7 to any port 22 proto tcp`): kept,
  no broader rule is added; it is `OK`, and the key login check shows whether you can still log in;
- a `deny` or `reject` from anywhere: kept; while ufw is on a `WARN`; while ufw is off a `FAIL`, and ufw is not
  switched to deny incoming, because that would cut the login;
- a `deny` or `reject` for some sources, interfaces or destinations only (`deny from 203.0.113.7 to any port 22 proto tcp`):
  it opens nothing, so the script adds its allow for everyone after it; the match differs, ufw keeps your rule, and as
  the earlier rule it still turns that source away.

Application profiles (`ufw allow OpenSSH`) are not resolved: the script adds its own allow next to them.

Ports 80 and 443 are not opened: they belong to the TLS profile, which this release does not have yet. A rule for 80
or 443 that an earlier run of this script added (comment `prisma-memory`) is kept until you delete it. The ports of
the installation itself are published by Docker and never pass through ufw: the Docker guard below decides who reaches
them.

`--managed` runs block `docker` only: on a server run by an IT team, patching, swap, firewall, login and accounts are
theirs. Add the installing account to the group `docker` yourself (or ask them to).

**The group `docker` equals root.** Anyone in it can start a container that mounts the host's file system. Add only
the account that runs the installation.

## The Docker guard

Docker publishes container ports with its own firewall rules, which bypass ufw: a port published on `0.0.0.0` by
mistake is reachable from the internet even with ufw on. The core of Prisma Memory publishes on `127.0.0.1` only, so
the guard is a second line of defence. Its rules (`--print-docker-guard` prints them):

```
*filter
:PRISMA-DOCKER-GUARD - [0:0]
-A PRISMA-DOCKER-GUARD -i lo -j RETURN
-A PRISMA-DOCKER-GUARD -i docker0 -j RETURN
-A PRISMA-DOCKER-GUARD -i br-+ -j RETURN
-A PRISMA-DOCKER-GUARD -i docker_gwbridge -j RETURN
-A PRISMA-DOCKER-GUARD -i pmle-+ -j RETURN
-A PRISMA-DOCKER-GUARD -i pmad-+ -j RETURN
-A PRISMA-DOCKER-GUARD -i pm-edge-public -j RETURN
-A PRISMA-DOCKER-GUARD -i pm-edge-link -j RETURN
-A PRISMA-DOCKER-GUARD -m conntrack --ctstate NEW -j DROP
COMMIT
```

A new connection that enters from anything but loopback or a Docker bridge is dropped, whatever its destination,
unless you admit it. The Docker bridges are Docker's default names and the fixed names Prisma Memory gives its own
bridges: `pmle-<id>` (the link to the second server, `deploy/compose/edge-link`), `pmad-<id>` (the external part's
way to the directory) and `pm-edge-public`, `pm-edge-link` (`deploy/compose-edge`). Replies, established connections
and everything containers start themselves are untouched; `RETURN` (not `ACCEPT`) keeps Docker's own isolation rules
in force, and the narrowing rules the installers print for those bridges below the jump still decide.

To let a closed network reach an installation set up with `--profile internal-http --publish 192.0.2.10`, admit the
two ports it publishes there, optionally only from your network:

    sudo bash deploy/host/prepare-host.sh --only firewall --admit 192.0.2.10:8080,192.0.2.10:8081 --admit-from 198.51.100.0/24

Each pair adds one line before the `DROP` (one per pair and network with `--admit-from`):

    -A PRISMA-DOCKER-GUARD -s 198.51.100.0/24 -p tcp -m conntrack --ctstate NEW --ctorigdst 192.0.2.10 --ctorigdstport 8080 -j RETURN

The address is the one Docker publishes the port on (`MEMORY_PUBLISH_ADDR` in the installation's `.env`), never
`0.0.0.0` or `127.0.0.1`; the guard compares it with the destination of the connection before Docker's address
translation. Pairs are IPv4 and are loaded into `iptables` only; `ip6tables` gets the rules without them. Every run
of block `firewall` writes the guard from its own options: a run without `--admit` admits nothing again, and says in a
`WARN` which earlier rule it no longer has. `--print-docker-guard` with the same options prints the IPv4 rules.
`--check` compares the loaded guard with the options it is given, so it takes the same `--admit` and `--admit-from`.

The admin panel on its own port (`deploy/compose/setup --admin-port`) can be admitted from a narrower network than the
other ports: name its pair in `--admit-admin` instead of `--admit`, and its networks in `--admit-admin-from`. Without
`--admit-admin-from` the pair is admitted from the networks of `--admit-from`, like every pair:

    sudo bash deploy/host/prepare-host.sh --only firewall --admit 192.0.2.10:8080,192.0.2.10:8081 --admit-from 198.51.100.0/24 \
      --admit-admin 192.0.2.10:8082 --admit-admin-from 203.0.113.0/28

Any other pair of `--admit` can have networks of its own the same way: `--admit-source ADDR:PORT@NET[,NET...]`
(once per pair; the pair is named in `--admit` too). The pairs without one keep the networks of `--admit-from`, or
anywhere without it. For example, on the second server of two, port 443 from anywhere and the copy's database from
the memory's server alone:

    sudo bash deploy/host/prepare-host.sh --only firewall --admit 198.51.100.9:443,192.0.2.30:5432 \
      --admit-source 192.0.2.30:5432@192.0.2.20

`--check`, as root while Docker runs, also lists the ports the running containers publish: a pair of `--admit` is
`OK`; a pair the guard drops is `TODO` and names the `--admit` that lets it in; a port on every address (`0.0.0.0`),
on IPv6, a range or a UDP port is `TODO` too; a port on `127.0.0.1` draws no line. `deploy/compose/setup
--profile internal-http` prints the line to run for its two ports.

The chain is jumped to as the first rule of
`DOCKER-USER`; `DOCKER-USER` itself is never emptied, other rules in it are kept (the script warns about them). The
unit `prisma-docker-guard.service` runs before `docker.service`, after `ufw`, `nftables` and `netfilter-persistent`,
and again with every Docker restart, so containers with a restart policy never start before the guard after a reboot.

The guard leaves the rules after its jump in `DOCKER-USER` alone, the jump to the held host rules (block `hostrules`,
right after the guard's jump) among them; `--check` and a run warn about any other rule there.

Limits: the guard recognises Docker bridges by name (`docker0`, `br-*`, `docker_gwbridge` and the product's `pmle-*`,
`pmad-*`, `pm-edge-public`, `pm-edge-link`) — a network created with another custom bridge name is treated as
external, and a server whose default route uses one of those names is refused. It works with Docker's `iptables` firewall backend; the `nftables` backend is reported as a failure. UDP 443 (HTTP/3) to
a container stays closed. A server that forwards traffic between other interfaces (a router, a VPN gateway) loses
new forwarded connections that pass through `DOCKER-USER`.

**The first rule of `FORWARD`.** Block `firewall` requires the first rule of the IPv4 `FORWARD` chain to be the jump
to `DOCKER-USER` (`iptables -S FORWARD`, the first `-A` line): a rule above it decides about new connections before
the guard sees them. When another program puts a jump or a rule of its own first (a VPN client or another firewall
tool can do this when it starts), `--check` prints `FAIL firewall the first FORWARD rule is not the jump to
DOCKER-USER: the guard is bypassed`, and a run of block `firewall` loads the guard, then stops with exit 1 and the
same line ending in `the guard would be bypassed`. Tailscale's documentation says its default netfilter mode puts
its own jump first, and that `--netfilter-mode=nodivert` keeps that jump out of `FORWARD` and `INPUT`; this release
has not been tried with Tailscale. The script never moves, deletes or reorders that other rule, and it does not relax
the check. To see the order by hand, as root:

    iptables -S FORWARD | grep '^-A' | head -n 3
    iptables -L FORWARD -n -v --line-numbers

The first command must print `-A FORWARD -j DOCKER-USER` first; the second shows which rule is first and how many
packets it has taken. Then settle the order with whoever runs that program (have it add its rule below the jump to
`DOCKER-USER`, or into `DOCKER-USER` after the guard), and run `--check` again: whether a restart of Docker or of
that program changes the order depends on them, and only `--check` says what is in force.

## Host rules of the product's bridges (block `hostrules`)

The installers print host rules for the product's own bridges and leave them to you: on the external part, the egress
rules of the front (`pm-edge-public`) and, on two hosts, the rule that keeps edge-pg's port for the internal server
(`pm-edge-link`); on the internal server, the rules of `link-egress` (`pmle-<id>`) and of the sign-in check's
directory network (`pmad-<id>`). Block `hostrules` applies them and keeps them: it records which sets you hold (the
kinds, bridges, addresses and ports; nothing secret) in its helper, and a oneshot unit loads them after the Docker
guard and before Docker, and again at every start of either, a reboot included. Each command the installers print
names the `--hold` value to give:

    sudo bash deploy/host/prepare-host.sh --only hostrules --hold front-egress                       # one server, the external part
    sudo bash deploy/host/prepare-host.sh --only hostrules --hold edge-db=198.51.100.7               # two hosts, the external host
    sudo bash deploy/host/prepare-host.sh --only hostrules --hold link-egress=pmle-core@192.0.2.10:5432   # two hosts, the internal server
    sudo bash deploy/host/prepare-host.sh --only hostrules --hold directory=pmad-core@192.0.2.40:636     # the directory servers

| Kind | Rules (IPv4) | IPv6 |
|---|---|---|
| `front-egress` | `FORWARD` and `INPUT`: new connections from `pm-edge-public` to other networks and to this host are logged (prefix `memory-edge-egress: `, at most 10 a minute) and refused | the same |
| `edge-db=NET` | new connections to port 5432 behind `pm-edge-link` are refused unless they come from NET (one address, or a network address with a prefix) | all refused |
| `link-egress=BRIDGE@ADDR:PORT` | the bridge reaches ADDR:PORT and no other network; its connections to this host are refused | no other network, nothing of this host |
| `directory=BRIDGE[@ADDR:PORT,...]` | the bridge reaches these directory servers (at most 16) and no other network; nothing of this host | no other network, nothing of this host |

- The rules live in two chains of their own: `PRISMA-HOST-FWD`, jumped to from `DOCKER-USER` right after the guard's
  jump, and `PRISMA-HOST-IN`, jumped to first from `INPUT`. A load replaces both chains whole; nothing else in
  `DOCKER-USER`, `INPUT` or `FORWARD` is touched, and a jump that is in place stays where it is.
- A kind named in `--hold` replaces its earlier record; the other kinds stay. `--unhold KIND[,KIND...]` drops kinds,
  `--unhold all` drops every one (the chains are then empty; the unit and the jumps stay). Running the same options
  again changes nothing.
- `--check` says whether the helper and the unit are installed and enabled, whether the chains hold the recorded rules
  and the jumps are in place (as root; `UNKNOWN` otherwise), and lists the kinds recorded.
- "In force" also needs the forwarding rules to be consulted: with Docker running, the block makes the two checks of
  block `firewall` (the first rule of `FORWARD` is the jump to `DOCKER-USER`; Docker does not use the nftables
  firewall backend). When one does not hold, a run and `--check` print `FAIL hostrules the held rules are loaded, but
  their forwarding rules are not consulted: ` and the words of block `firewall`, and no `in force` line.
- A record in the helper that this script does not write is a `FAIL`: run the block twice, first with `--unhold all`
  alone, then again with the `--hold` options.
- The rules hold addresses, not names: run the command again when a directory server's address changes
  (`setup edge-link up` prints the command with the addresses of now).
- A rule you applied by hand from the printed lines stays where it is next to these; remove it with `iptables -D` and
  the same rule text once the held set is in force.

## After a restart of Docker or a reboot (block `boot`)

The core restarts with Docker. The link services of the external part (`deploy/compose/setup edge-link up`) and the
external part's edge-mcp, edge-auth and edge-logpump restart only after a failure, so that a process that refuses its
keys does not loop; after a clean stop of Docker or a reboot the ones that do not run wait for their boot command. Block
`boot` installs a oneshot unit that runs, after Docker and the guard and again with every start of Docker, the boot
command of each installation you name, as the account that installed it:

    sudo bash deploy/host/prepare-host.sh --only boot --boot-user user --boot-inner /home/user/prisma-memory/deploy/compose
    sudo bash deploy/host/prepare-host.sh --only boot --boot-user user --boot-edge /home/user/prisma-memory-edge

Each boot command tries to start eligible existing containers: it waits up to 180 seconds for what Docker starts by
itself (the core; on the external part edge-pg and the front) and starts nothing when that does not run.

- `--boot-inner DIR`: `deploy/compose` of an installation; the unit runs `DIR/setup edge-link boot`. Once boot has seen
  the core running, it requests starts for eligible services its snapshots show as present and not running. On two
  servers it requests `link-egress` first, then the relay, then the remaining services. While the mark left by
  `setup edge-link down` is present, the internal boot command starts nothing. The internal command can also attempt the
  address repair described in
  [the external-server guide](../../docs/external-server.md#when-the-relay-does-not-run-after-a-restart).
- `--boot-edge HOME`: the home of an external part on this host; the unit runs `setup boot --home HOME` with the setup
  of the kit in use (`EDGE_KIT_DIR` of `HOME/.env`). It starts edge-mcp, edge-auth and edge-logpump, only while
  edge-pg and the front run.
- `--boot-user NAME`: the account that installed, any existing account whose name holds no space, `%`, `$`, quote,
  backslash, colon or control character (a directory name such as `john.doe` included); it must own `DIR/.env` and
  `HOME`. The unit names it by its numeric uid (`User=`). The unit runs as root only when NAME is root (an installation
  made as root); then root must own, with no write for group or others, `DIR`, `DIR/setup`, `DIR/edge-link` and
  `DIR/.env`, and `HOME`, `HOME/.env` and the kit's `compose-edge/setup` with its folders; otherwise the block refuses.
- On one server name both; a run that names one keeps the other entry. Running the same options again changes nothing.
- The block refuses (`FAIL`) an installation whose `edge-link` or kit has no command `boot`: run
  `deploy/compose/setup upgrade` (and, for the external part, upgrade it with a kit of this release) first.
- `--check` says whether the helper and the unit are installed as named and enabled. An account other than root that
  cannot look into an installation (a home of mode 0700) gets `UNKNOWN` for it.
- `deploy/compose/setup`, `setup edge-link up` and the external part's `setup` print one line on what happens after a
  restart, and the command above with their own values while the unit is not installed for them.

## Output and exit codes

One line per fact: `LEVEL<TAB>block<TAB>text`, LEVEL is `OK`, `CHANGED`, `SKIP`, `WARN` or `FAIL`; the last lines are
`SUMMARY<TAB>reboot-required<TAB>yes|no` and `SUMMARY<TAB>login-proof<TAB>confirmed|not-needed|missing`. With
`--check` the levels are `OK`, `TODO`, `SKIP`, `UNKNOWN` (needs root) and `FAIL`; it writes nothing, takes no lock and
runs no `apt-get`.

| Code | Meaning |
|---|---|
| 0 | done (`--check`: everything is in place) |
| 1 | a block failed (`--check`: something is not done yet) |
| 64 | wrong option, account name or key file (a private key, a key with options, RSA below 3072 bits); nothing changed |
| 69 | refused before any change: unsupported system, firewalld active, a default route on a Docker bridge name, another run holds the lock (`/run/prisma-prepare-host.lock`) or the lock file cannot be opened |
| 75 | key login proof is missing. The script skips the SSH and firewall changes if no eligible account has an authorized key. If the check expires or the run is interrupted while waiting, it attempts to roll those changes back. The other blocks stay |
| 77 | not root |

When a block needs a reboot (a new kernel after `updates`), `reboot-required` is `yes`: reboot before running `setup`,
then log in again by key.
