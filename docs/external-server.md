# The external server

The external server lets AI agents on the internet use Prisma Memory without reaching the internal server. It is a
second installation, on a second server (recommended) or on the same server as the internal one (supported; see
[What you lose on one server](#what-you-lose-on-one-server)). It holds a copy of the **open** records only, signs agents' users
in, and receives everything from the internal server in one direction: the internal server always opens the
connection, the external server never connects inward.

It is the one way people's agents connect: the internal server has no sign-in of agents of its own (keys for scripts
and services still call its `/mcp`). The [installation skill](./install-with-an-agent.md) leads the installation
described on this page, for one server or two, with the commands below.

This page covers the **internal half**: the services on the internal server, the keys, and the kit that carries the
external server's part. Installing the external host from the kit is described in
[`deploy/compose-edge/README.md`](../deploy/compose-edge/README.md).

Requirements:

- An installation made with `deploy/compose/setup` (security mode `basic`).
- One of two ways to check the passwords of people who sign in on the external server; `init` takes the one the
  installation has (see [The two variants of the sign-in from outside](#the-two-variants-of-the-sign-in-from-outside)):
  Active Directory, where the password check runs on the internal server against the domain controllers (the PDC
  emulator, account state, lockout), or, without a directory, a password for agents that the product makes for each
  person. Other directories are not supported for the sign-in from outside.
- A second factor is required by default (`init --mfa-min required`): codes from an authenticator app (TOTP), with
  recovery codes. It is the only kind of second factor in this release.

## How the two halves talk

```
 internet ──TLS──▶ front ──▶ edge-mcp :8480 / edge-auth :8481 ──▶ edge-pg   (external server)
                                                                     ▲
                                                 TLS, client certificate per role, server pinned
                                                                     │
 authcheck ─┐                                         (two hosts: link-egress)
 exporter  ─┤
 intake    ─┼── mTLS :8445 ──▶ memory-relay ──────────────────────────┘     (internal server)
 reconciler ┤
 callexec  ─┘ ──unix socket──▶ gateway     (db, storage: internal networks only)
```

- **memory-relay** is the only process that talks to the external server, and only to its database. It joins the link
  network and an internal network of the four inside services; it listens only on its address in the latter, and
  resolves no names.
- **exporter** sends open records (only the columns of `contracts/edge/export-whitelist.json`); **intake** takes the
  external server's logs and back channel; **reconciler** compares inventories and asks the relay to look for the
  canary records; **authcheck** opens the sealed sign-in checks and answers them; **memory-callexec** takes the sealed
  calls of agents connected from outside (writes, and searches by meaning), checks them and hands them to the gateway
  over a unix socket (see [Writing from outside](#writing-from-outside); it runs while writing from outside or search
  by meaning from outside is on, and stays idle only with both off).

The link has two modes, chosen at `init`:

- **Two hosts** (the normal deployment; `--edge-address`). The external server publishes its database on an address
  of its host (`deploy/compose-edge`, link mode `address`). On the internal server, `memory-relay` sits on an internal
  network with no way out; its only neighbour is **link-egress**, a small process of the relay image that accepts
  connections from the relay's address only and joins each one to exactly that address and port, as raw bytes. The TLS
  session (client certificate per role, server certificate pinned by the anchors) runs end to end between the relay
  and the external database; link-egress holds no key and resolves no name.
- **One host** (one server; `--link-network`). Both compose projects share one internal Docker network, whose only
  members are `memory-relay` and the external database. `setup edge-link one-server` sets this up in one command.
  Calls from outside, search by meaning among them, take the same lane as on two hosts.

`setup install` records the choice as `MEMORY_SERVERS=one|two` in `deploy/compose/.env` (`setup --servers one|two`,
or its one question in a terminal; Enter alone leaves it open). `init` refuses a link mode against the recorded
choice, and `setup` refuses a recorded choice against the link mode in `.env.edge-link`.

### What you lose on one server

On one server the part that faces the internet and every record share one machine: one kernel, one Docker and one
administrator account, kept apart only by Docker, with no network firewall between them. A captured front can open
connections to this server's own addresses, the internal server's published ports included, until the egress rules of
[`deploy/compose-edge/README.md`](../deploy/compose-edge/README.md#egress-log-optional) (step 1) are applied, as root;
the external server's setup prints them on one server, with the command that applies them and keeps them across
restarts (`deploy/host/prepare-host.sh --only hostrules --hold front-egress`). On two hosts the external host holds
only a copy of the open records and never opens a connection to the internal server. There is no supported move from
one server to two yet.

## The two variants of the sign-in from outside

The password a person types on the external server is checked on the internal server, by `authcheck`, in one of two
ways. The key ceremony signs the way into the anchors (`password_source`), so a change in the database alone never
moves where passwords are checked.

| | Directory | Agents (no directory) |
| --- | --- | --- |
| Chosen when `init` finds | `ldap.enabled` on | `ldap.enabled` off |
| Who checks the password | authcheck, against Active Directory: the person's work password | authcheck, in the database: the person's password for agents, made by the product and shown in the workplace on the page **Connect an agent**; it is not the work password and opens nothing inside |
| Second factor | as `--mfa-min` says (`required` by default) | always required |
| Who is admitted from outside | members of the groups of **edge.login_groups**, by the directory sweep | every active account, by default (**edge.agents_admit_default**); an administrator switches a person, or the default, off in the panel, **External access** |
| Who switches a leaver off | the directory sweep, once the account is disabled in the directory | nobody automatically: an administrator, or the idle rule (**edge.agents_idle_days**) |
| What authcheck may reach | the database, the relay and the directory servers (network `auth-dc`, narrowed by the host rule `up` prints); it holds the gateway's settings key | the database and the relay only: no network with a way out, no settings key |

`init` asks the database and says which in one line, `variant: directory - …` or `variant: agents - …`. The option
`--password-source directory|agents` overrides that: `agents` while a directory is switched on is refused (a directory
link wins), `directory` without one is allowed, and the readiness page then names what the directory still lacks. A
link keeps the variant it was made with: `.env.edge-link` records `EDGE_PASSWORD_SOURCE=agents` for the agents variant
(a directory link has no such line), and `init` refuses an option against it. Another variant is a new key ceremony in
a new key folder, which this release does not automate. A new agents ceremony is also refused while the database has
applied anchors of an earlier link, because the gateway would refuse the new serial as a rollback: restore the key
folder from the backup instead ([Backup](backup.md)).

### The agents variant

- **What authcheck does not hold.** It gets no settings key of the gateway (`svc/authcheck/settings-key-1` is not made,
  and `up` refuses to start while a settings key lies in that folder) and no way out: the overlay
  `deploy/compose/compose.edge-link-agents.yaml`, which `setup` and `setup edge-link` name after the link's mode file
  only for this variant, leaves it only the internal networks `db-auth` and `relay-api`. `up` prints no host rule for
  the directory bridge.
- **What people do.** Each person sets up the code for agents (the second factor) at the top of the page **Connect an
  agent** in the workplace and finds the login and the password for agents on the same page; "make a new one" replaces the password and ends that person's connections
  from outside.
- **Who is admitted.** Every active account, by default. An administrator switches a person off, or the default, in
  the panel, **External access**; while the default is off, the administrator admits each person there.
- **The idle rule.** With **edge.agents_idle_days** at a number of days (1 to 365; `0`, the default, is off), outside
  access rests for a person who has not signed in to the workplace for that long, and comes back by itself after
  their next sign-in to the workplace.
- **Leavers.** Without a directory nobody switches a leaver off automatically. Switch the person off in the panel,
  **External access** (or deactivate their card), or use the idle rule.
- **A personal administrator.** Protected settings are changed in the panel only by a personal administrator: without
  a directory, a panel login confirmed on this server with
  `deploy/bin/memory-admin personal-admin confirm --login <login>`; the login must be linked to a person and have the
  panel's own code ([Installation](installation.md#how-people-sign-in)).

`init`, `up` and `one-server` end with these three facts for the agents variant, and `open` says them instead of the
directory's sentences. The installer confirms no administrator and changes no setting.

## Steps on the internal server

On one server, one command does steps 1 to 4 and the install of the external part from the kit, removes the
temporary kit and, last, opens the external access as far as the product allows (step 5 below; see
[`deploy/compose-edge/README.md`](../deploy/compose-edge/README.md#one-server-in-one-command)):

```bash
deploy/compose/setup edge-link one-server --edge-name memory.example.com \
  --front-cert /etc/ssl/memory.example.com/fullchain.pem --front-key /etc/ssl/memory.example.com/privkey.pem \
  --publish 192.0.2.10
```

The opening never changes the exit code of `one-server`: the installation is done either way, and its last lines say
what is open and what is still missing. To install it closed, see [Installing it closed](#installing-it-closed).

On two servers, and on one server by hand:

```bash
# 1. images of the link and of the external server (needs the image and package registries, like setup)
deploy/compose/setup edge-link images

# 2. the key ceremony (see "Keys"); NAME is the public DNS name agents use
#    two hosts: the external database at 198.51.100.7:5432, the edge's own front in front of it
deploy/compose/setup edge-link init --edge-name memory.example.com --edge-address 198.51.100.7 --front builtin
#    one host instead: create the shared network first, then
#    docker network create --internal --subnet 172.31.251.0/24 prisma-edge-link
#    deploy/compose/setup edge-link init --edge-name memory.example.com --front builtin

# 3. start the link services (database logins, canary list, services)
deploy/compose/setup edge-link up

# 4. the kit for the external server (no network needed); then install it there with its setup
#    (deploy/compose-edge/README.md)
deploy/compose/setup edge-link kit --out /var/tmp/prisma-edge-kit

# 5. the last step, back on this server once the external server runs: open the external access
deploy/compose/setup edge-link open
```

`open` asks the gateway to switch on the export of the open records and sign-in from outside, and with sign-in writing
from outside, through the gateway's own command (`deploy/bin/memory-admin edge on`) and the same readiness gate as the
panel: what the gate refuses stays closed, and `open` prints the reasons, one per line, and the next step. It waits up
to three minutes (`--wait SECONDS`) while the services have not reported yet after a start, and writes the canary list
after the export is first switched on (see [Canaries](#canaries)). `--check` only says what would open and changes
nothing. It prints the number of company addresses, never an address. Exit code: `0` the export and sign-in are on;
`4` the export is on, sign-in is not; `3` the export is closed, or the gateway refused or did not answer; `1` failed
in the middle; `2` wrong call. With `--check` the code is what it would be: what would open counts as open. Run it
again when the reasons are dealt with; an administrator can also open it in the panel. Only the basic mode lets the
installer open it: in the advanced mode the gateway refuses (`edge_open_needs_person`) and an administrator opens it
in the panel. On two servers the external server cannot call the internal one, so the opening is this last step on the
internal server; its setup says so at the end.

### Installing it closed

`deploy/compose/setup edge-link one-server … --closed` installs everything and skips the opening: it changes nothing
of the external access, which is left as it is (closed on a new installation; what an earlier run or an administrator
opened stays open), and its last line says how to open it later. The choice is not stored: a later `one-server`
without `--closed` opens. On two servers, skip step 5. In both cases `deploy/compose/setup edge-link open`, or an
administrator in the panel, opens it later.

### What is still closed and why

The export of the open records opens once the external part runs and its services have reported to the internal server
(their run mode, the anchors they hold). The last comparison, if there was one, must have run without an error and found
nothing extra and no canary, and its revocation must not have failed.

In the directory variant, sign-in from outside also needs a connected company directory (Active Directory) with its
protections: the directory channel the security mode allows, the lockout threshold and window, the PDC emulator,
administrators kept out, the groups whose members may sign in (**edge.login_groups**) and single sign-on for
administrators; and the service that checks passwords must have reported that it is ready. In the agents variant none
of the directory's conditions apply; the service that checks passwords must have reported that it is ready. In the
advanced mode the automatic pause on password spraying is a condition too. Writing from outside opens with sign-in
(see [Writing from outside](#writing-from-outside)).

Some protections are **advice** in the basic mode: the product recommends them, and an administrator may decide
against them. They are the automatic pause on password spraying (**edge.spray_auto_pause**), daily quotas that refuse
(**edge.quota_mode** = `enforce`), the four pause thresholds of writing from outside (**edge.c2_pause**), and settings
of the external access stored weaker than the product's defaults that nobody has confirmed since they were last
changed. In the basic mode such a reason never keeps anything closed and never refuses a save: the access opens and
the save goes through, and the advice is said in the answer, in the audit record, on the panel (tab **Calls from
outside** after a save; page **Readiness** as a yellow line, with **Confirm** for each unconfirmed setting) and in the
installer's answer (`advice`). In the advanced mode each of them refuses: an unconfirmed setting waits for an
administrator to confirm it on the readiness page, and until then the switch it concerns stays off. Alert e-mail is
advised but not required in the basic mode: without it nobody hears of a high alert, such as a password spray paused
or the access opened by the installer, until they open the panel. `open` names each missing condition in plain words;
the panel's page **External access** shows the same.

`init` options:

- `--edge-name NAME` (required): the public DNS name of the external server.
- `--front builtin` (required, no default): the external server trusts client addresses only from its built-in front
  (`172.31.250.2/32`), and `init` prints the address it signed into the anchors. The external server always runs
  that front, so every request reaches its processes from `172.31.250.2`: `--front own` is refused. A reverse proxy
  of your own goes in front of the built-in front and is named on the external server
  (`deploy/compose-edge/setup --upstream-proxy`, see
  [Behind a company proxy](../deploy/compose-edge/README.md#behind-a-company-proxy)).
- Two hosts: `--edge-address IPv4` (the external host's address), `--edge-pg-port N` (`5432`), `--link-subnet CIDR`
  (`172.31.253.0/29`), `--relay-link-ip IPv4` (`172.31.253.2`), `--link-egress-ip IPv4` (`172.31.253.3`).
- One host: `--link-network NET` (`prisma-edge-link`), `--edge-pg-ip IPv4` (`172.31.251.10`), `--relay-link-ip IPv4`
  (`172.31.251.20`).
- `--relay-api-subnet CIDR` (`172.31.254.0/28`), `--relay-api-ip IPv4` (`172.31.254.2`),
  `--mfa-min required|optional|off` (`required`; the agents variant allows only `required`), `--clients FILE` (see
  "Agent clients").
- `--password-source directory|agents` (derived from `ldap.enabled` when absent; see
  [The two variants of the sign-in from outside](#the-two-variants-of-the-sign-in-from-outside)).

The choices are kept in `deploy/compose/.env.edge-link`; running `init` again with other values is refused, and every
later command checks the values in that file again as `init` does. The subnets the link creates must not overlap
each other or any Docker network of the host (the external server's own networks included, when both run on one
host for a test): `init` and `up` refuse an overlap and name the network.

The kit is made from one commit: `kit` refuses when `deploy/compose-edge` has changes that are not committed (untracked
files included), and when the revision label (`org.opencontainers.image.revision`) of any of the five external images
is not the clone's `HEAD`. After moving the clone to another commit, run `setup upgrade` and `setup edge-link images`
before the next kit.

Export starts only when **edge.export_enabled** is on; sign-in from outside only with **edge.login_enabled**, and, in
the directory variant, only for people the directory sweep admitted from the access group (**edge.login_groups**);
nobody switches it on by hand for a person (a person who switched their own access off may switch it on again in the
workplace). In the agents variant every active account is admitted by default (**edge.agents_admit_default**). Two ways switch
them on: `setup edge-link open` on the internal server (above; `one-server` runs it as its last step), in the basic mode
only, and an administrator in a personal session in the panel. The system key cannot switch them on, also while setup
mode is open ([Unattended setup](unattended-setup.md#what-always-needs-a-person)).

An export switched off after a comparison that failed, found extra records or could not revoke them stays refused
(`reconcile_dirty`): no comparison runs while it is off. Remove the cause, then set the kill switch by hand, as in step
3 [after a restore](#after-restoring-the-internal-database) but with `SELECT edge_kill('manual');`; the answer is then
`manual`, or the reason of a switch that was set already. Comparisons run under it. Once the page **Edge export** shows
one made after the switch that found no extra records, clear the automatic shutdown there, then turn the export on.
Missing records do not matter here: the export sends them. If clearing is refused, the page names what is still
missing. While the kill switch stands, agents outside get no answers and sign-in from outside is paused. Clearing it
lifts the pause; answers and sign-in come back when the export is on again and its first comparison has ended clean.

`setup edge-link status` prints the fingerprints, the anchors serial and the last kit number; `setup edge-link down`
stops the link services and leaves the core running; they stay stopped, also after a restart of Docker, until
`setup edge-link up`. After a restart of Docker or a reboot, `setup edge-link boot` is the command for the link
services. Once boot has seen the core running, it requests starts for eligible services its snapshots show as present
and not running. On two servers it requests `link-egress` first, then the relay, then the remaining services. The relay
goes before its neighbours because it has a fixed address in the internal network `relay-api`, and Docker gives the
other link services of that network theirs out of the same subnet. When the start command for the relay fails, boot
makes at most one attempt in that run to free the relay's address (the repair,
[below](#when-the-relay-does-not-run-after-a-restart)). When a start command fails, boot prints the last lines of
Docker's output and ends with 1, unless the failed start was the relay's and the attempt succeeded. A failure of
another service still counts. `journalctl -u prisma-memory-boot.service` shows the boot unit's runs; the boot unit runs
it at every start of Docker (install it once as root: `deploy/host/prepare-host.sh --only boot`, the command
`setup edge-link up` prints;
[`deploy/host/README.md`](../deploy/host/README.md#after-a-restart-of-docker-or-a-reboot-block-boot)). The external
part has the same command, `compose-edge/setup boot`, named by the same unit (`--boot-edge`).

During an upgrade with a link configured, the link step checks the installation and builds missing link images. While
the `down` mark is present it skips the start step. Otherwise it runs the same start procedure as `up`, including the
conditional repair. An ordinary failure of the link step gives a warning and the core upgrade continues. The offline
kit does not contain the link images. Have the link images of the new version available locally before an offline
upgrade. If either is missing, the link step attempts a build, which can require network access.

`setup upgrade --rollback` brings back the core only. The link services (authcheck, exporter, intake, reconciler,
memory-callexec, memory-relay, and link-egress on two hosts) are not part of the rollback. With an external server,
follow [Rolling back](#rolling-back): it stops them first and starts them again with the images of the version the
rollback restored.

With a [site folder](site-folder.md) as well, the gateway keeps what the site folder adds to it — the network `site`
for site services and the extra trusted roots of `ca/*.crt` — through every `edge-link up` and every `setup upgrade`,
and `setup` keeps the link's additions when it runs again or rolls back: both scripts start the core with the same
full list of compose files. `edge-link` never reads the site folder; it takes the site additions from what `setup`
recorded when it last started the core (`MEMORY_HOME/site/core-compose`), and `up` and `status` say so in one line.
No extra step is needed. If `.env` names a site folder and `setup` has not run with it yet, `edge-link` refuses until
it has.

### Two hosts: the host rule

link-egress connects only to the address and port of `.env.edge-link`. To enforce the same below Docker, add a host
rule for its bridge (`EDGE_LINK_EGRESS_BRIDGE` in `.env.edge-link`); `setup edge-link up` prints the three lines: the
first two narrow what the bridge may forward, the third keeps it away from the internal host's own listeners (the
published ports of the core included):

```bash
iptables -I DOCKER-USER -i <bridge> ! -o <bridge> -j DROP
iptables -I DOCKER-USER -i <bridge> -p tcp -d <edge address> --dport <port> -j ACCEPT
iptables -I INPUT -i <bridge> -j DROP
```

To apply them and keep them across restarts of Docker and of the host, run once as root the `prepare-host.sh` command
`up` prints after them (for example `--only hostrules --hold link-egress=pmle-core@192.0.2.10:5432`,
[`deploy/host/README.md`](../deploy/host/README.md#host-rules-of-the-products-bridges-block-hostrules)).

On the external host, allow the published database port only from the internal server's address (its
`--relay-addr`). The internal server's address as the external database sees it is the internal host's address:
link-egress leaves through the host's NAT.

## Canaries

The reconciler asks the relay to look for the canary records in the external copy. The markers live in the control
database and in the relay's list (`MEMORY_HOME/data/edge-link/relay-canaries/canaries.json`, `0600`), never on a
network of the services. `up` writes the list. `setup edge-link open` writes it again after it switched the export on
(or whenever the list still holds no marker while the export is on): every 10 seconds until the list holds a marker,
at most two minutes, and otherwise one warning that names `setup edge-link canaries`. After the export is first
switched on in the panel instead, and after **Recreate canaries**, run `setup edge-link canaries` yourself (the worker
plants the canaries within a minute) — until then the reconciler's run fails and the first switch-on waits. The command prints only the number of markers; a cron entry of
the installing user can run it every few minutes.

## Agent clients

The anchors list the agent clients the external server accepts. A new key ceremony without `--clients` signs four:
Claude Code (`memory-claude-code`) and Codex (`memory-codex`), with loopback redirects only, and Claude
(`memory-claude-desktop`, kind `claude_desktop`: the app and claude.ai) and ChatGPT (`memory-chatgpt`, kind `chatgpt`),
which come back to the vendor's own address and look for sign-in only at the host root (`"discovery": "root"`; see
"Claude and ChatGPT" below). A link made by an earlier version keeps the two clients it has: a re-sign never changes
the clients without `--clients`. To replace the list, write a JSON array of
`clients` entries of the anchors (`contracts/edge/anchors.schema.json`: `client_id`, `enabled`, `redirects`, optional
`kind`, `title`, `dpop_required`) and give it to `init --clients FILE`, or later to

```bash
deploy/compose/setup edge-link sign-anchors --clients /path/to/clients.json
```

Optional fields of a client entry (`contracts/edge/links.md`): `kind` (`claude_code`, `codex`, `cursor`,
`vscode`, `claude_desktop`, `chatgpt`, `local_other`), `discovery` (`path`, the default: the client finds the
authorization server under the link; `root`: it looks only at the host root, so the root fallback serves team links of
its kind, and its kind cannot hold a personal link) and `registration` (`{"names": […]}`: a program that registers
itself, as Codex and Cursor do, is answered this `client_id` when its redirect addresses match). The whole document is
checked against the anchors schema of the services (redirect rules included) before anything is signed. `sign-anchors` signs the anchors again with two signers, with the serial raised by one and new key terms;
the clients are recorded in `secrets/edge-link/link.json`, the replaced anchors are kept under
`secrets/edge-link/etc/anchors-history/serial-N/`, and the running link services restart. Then make a new kit and
install it on the external server. `sign-anchors` without `--clients` renews the signature and the terms (the X25519
and signing key terms in the anchors run one year) and, on a link made before calls from outside, signs their keys in.

**Cursor and VS Code.** The workplace page **Connect an agent** can show both (the sentence for the agent and, under
**Set it up by hand**, the entry for the program's settings file), but a new installation signs no client for them:
until an administrator adds one, the page names them as not set up yet and says to ask the administrator. To add one,
write a clients file with the four default entries (the file of "Claude and ChatGPT" below) and the new entry, and
sign it as above; once the new anchors run on the external server, the product makes the company address of that
kind by itself, as for the four defaults. The entry names the kind (`cursor` or `vscode`) and, in `redirects`, the
address the program's sign-in comes back to, which the program's own documentation gives. This document gives no
ready entry for either program: their redirect addresses are unverified with the programs in this release.

`sign-anchors --mfa-min required|optional` raises the second-factor floor the anchors carry (`mfa_mode_min`; the
same value is recorded in `link.json`). The floor only rises: the same floor signs as without the option, a lower one
is refused (exit 3, `edge-keys: refused: the second-factor floor is never lowered by a re-sign: it is required`) and
nothing is signed. Without the option the floor is kept. The last line of the command names the floor in force:

```text
edge-link: anchors: signed again. Next: deploy/compose/setup edge-link kit --out DIR, then on the external server ...
edge-link: second-factor floor in force: required
```

### Claude and ChatGPT

Claude and ChatGPT look for sign-in only at the host root, so the root fallback (`contracts/edge/links.md`, 5.2)
serves them. That makes the host answer as an authorization server while their company link is active, so the
product makes their company links (issuer `product:default`, section 17 of the same contract) only while a second
factor is required for everyone: the mode in force, the setting **edge.mfa_mode** raised to the anchors' floor, is
`required` — the default of a new installation. Under `optional` or `off` the panel's **Company links** says that
their addresses wait for a required second factor, and the root answers "not found" unless an administrator issued
such a link by hand. Once the mode is `required`, the next pass (at once after the save, or within 15 minutes) makes
one link for each. While a link the product made for them is live (also while paused, and also once turned into an
organisation connector), a save that lowers the mode is refused (`mfa_needed_for_root_links`, naming the links): block
or remove them first. Under a lower mode the panel does not unblock or reissue such a link, nor give a link the product
made one of their kinds (`409 mfa_needed_for_root_links`); a reissue under `required` keeps the link the product's, so
the new address holds the mode as the old one did.

An upgrade makes the Claude and ChatGPT company addresses by itself (for a kind that never had a company link), at the
first pass while sign-in from outside is on, where the anchors list those clients and the second factor is required.
An installation made by an earlier version
gets the same with two commands on the internal server, then a new kit
installed on the external server (section "Upgrading"):

```bash
# 1. the four default clients (Claude Code, Codex, Claude, ChatGPT) in a file, then signed into the anchors
deploy/compose/setup edge-link sign-anchors --clients /path/to/clients.json
# 2. only where the anchors' floor is lower than required (the last line of step 1 names it)
deploy/compose/setup edge-link sign-anchors --mfa-min required
```

The file holds the two clients the link has and the two rows of Claude and ChatGPT:

```json
[{"client_id": "memory-claude-code", "kind": "claude_code", "title": "Claude Code", "enabled": true,
  "redirects": [{"scheme": "http", "host": "localhost", "port": "any", "path": "/callback"},
                {"scheme": "http", "host": "127.0.0.1", "port": "any", "path": "/callback"},
                {"scheme": "http", "host": "[::1]", "port": "any", "path": "/callback"}]},
 {"client_id": "memory-codex", "kind": "codex", "title": "Codex", "enabled": true,
  "redirects": [{"scheme": "http", "host": "127.0.0.1", "port": "any", "path_regex": "^/callback(/[A-Za-z0-9_-]{8,32})?$"}]},
 {"client_id": "memory-claude-desktop", "kind": "claude_desktop", "title": "Claude", "enabled": true, "discovery": "root",
  "redirects": [{"scheme": "https", "host": "claude.ai", "port": 443, "path": "/api/mcp/auth_callback"}]},
 {"client_id": "memory-chatgpt", "kind": "chatgpt", "title": "ChatGPT", "enabled": true, "discovery": "root",
  "redirects": [{"scheme": "https", "host": "chatgpt.com", "port": 443, "path": "/connector_platform_oauth_redirect"}]}]
```

An upgrade alone changes nothing here: a re-sign keeps the clients and the floor the link has.

## Connecting agents: company links

Every route of the external server lives under a hidden address, a sign-in link; the host root answers "not found" to
everything. An employee never receives or keeps a link: an administrator of the internal server, signed in personally
through the identity provider, issues **company links** in the panel, section **Company links**. The address is
`https://NAME/t/<code>/mcp`. When the agent connects it opens a browser: the employee signs in with their work login,
password and, as the mode says, the second factor. People get outside access through the access group and the
directory sweep; nobody switches it on by hand. In the agents variant the employee types the login and the password
for agents from the page **Connect an agent** and always the second factor, and every active account is admitted by
default.

The order that works:

1. **The anchors first.** The panel offers only the kinds of the enabled anchors clients that `edge.disabled_clients`
   does not list, so a kind missing from the anchors cannot be chosen. The anchors must hold a client of the kind
   (section "Agent clients" above: `sign-anchors`, then a new kit, then install it on the external server); for a
   hosted assistant, with the vendor's callback address, and for a vendor client that looks for the authorization
   server only at the host root, with `"discovery": "root"`. The anchors of a new installation already hold Claude
   and ChatGPT, and their company links come by themselves ("Claude and ChatGPT" above). Example entries for an
   organisation connector of another title, following the vendors' documentation (unverified against the live
   services in this release):

   ```json
   {"client_id": "memory-claude-team", "kind": "claude_desktop", "title": "Claude (Team, Enterprise)", "enabled": true,
    "discovery": "root",
    "redirects": [{"scheme": "https", "host": "claude.ai", "port": 443, "path": "/api/mcp/auth_callback"}]}
   {"client_id": "memory-chatgpt", "kind": "chatgpt", "title": "ChatGPT (Business, Enterprise)", "enabled": true,
    "discovery": "root",
    "redirects": [{"scheme": "https", "host": "chatgpt.com", "port": 443, "path": "/connector_platform_oauth_redirect"}]}
   ```

2. **By default the pause of a link follows the number of people with access.** A team link pauses new sign-ins for
   `edge.team_link_pause_min` minutes (60 by default) after too many refused sign-ins through it in an hour or a day.
   By default both numbers are counted from the colleagues with external access: an hour allows one for every five of
   them, rounded up, at least 20 and at most 1000, and a day three times that — 20 and 60 for 5 or 50 people, 60 and
   180 for 300, 200 and 600 for 1000. A number from 3 in `edge.team_link_failures_per_hour` or
   `edge.team_link_failures_per_day` replaces the count for that setting; 0 brings the count back. The tab
   **Company links** shows the numbers in force, when they can be read, and where each comes from. A larger number lets
   more refused sign-ins through one link before it pauses, whoever makes them: with 300 people 180 a day and with 1000
   people 600, where it was 60. They share one counter of the link with colleagues' honest mistakes and wrong codes,
   and nothing shares them out over the accounts; the limits of each account and of one address, the spray rule and
   the second factor stay as they are. See `contracts/edge/links.md`, section 8.
3. **The panel.** An administrator issues the link in **Company links**: the agent (a client kind of the anchors), a
   name (the form starts with the name of the system, `locale.product_name`, and the administrator may type
   another), optionally the vendor's source networks, and "Who uses this address" — one of the two forms below. A
   link created without a name of its own carries the name of the system; existing links keep their names.
4. **What each form needs:**
   - **An organisation connector** — for hosted assistants connected for a whole organisation (Claude Team and
     Enterprise, ChatGPT Business and Enterprise). The address is shown once, to the administrator, with one client ID
     of its kind beside it; the organisation's owner pastes the address, and that client ID where the vendor's form
     asks for one, into the assistant's organisation settings. It is stored nowhere. Every member then presses Connect
     in the assistant and signs in. The workplace tells employees to look for the connector by its name: keep the name
     of the system and give the connector the same name in the assistant's organisation settings, or type here the
     name the connector already has there.
   - **Every employee, in the workspace** — for agents each person sets up alone (Claude Code, Codex, Cursor, an IDE,
     a personal assistant). The code is also kept inside, sealed with the settings keyring, and the workplace page
     **Connect an agent** shows each employee whose outside access is on what that kind of agent needs, the same for
     everybody, to copy at any time: for Claude Code, Codex, Cursor and VS Code a sentence with the address and the
     client ID that the person sends to their agent in its chat (with the commands or the settings entry under
     **Set it up by hand**), for a hosted assistant the address and the client ID in its steps. There is at most one
     such link per kind of agent. The administrator needs to send nothing to anyone.

A company link can be blocked (**Block**), unblocked (**Unblock**), replaced (**Issue a new link**) and removed in the
panel; too many failed sign-ins through it pause new sign-ins through it by themselves until the time the panel shows
("Paused until …"; working connections go on), and **Unblock** lifts a pause at once. If the panel says that employees
cannot get a link's address now (its sealed code no longer opens, for example after a key was lost), issue a new link.

**What a leak gives, and the cure.** The address of a link employees see is known to every employee and sits in their
agents' settings: treat it as "not public", not as "secret". A holder without an account can only try passwords
within the account, address and spray budgets, and can make the link pause new sign-ins for everybody for
`edge.team_link_pause_min` minutes; working connections go on. With the second factor required a leak gives no
access. That the page tells employees to send the sentence with the address to their agent in its chat is expected;
keep the address out of public places, and out of your proxy's logs. The cure is **Issue a new link** in the panel:
everything connected through the old address is disconnected, and every employee copies the new sentence (or address)
from the page **Connect an agent** and connects again.

**Personal links** (`https://NAME/k/<code>/mcp`, one per person, issued by the person in the workplace) are an option
of the installation, off by default: setting `edge.personal_links`. Turning it on adds a way in, so while sign-in from
outside is on it needs the administrator's confirmation. While it is off nobody can issue or reissue a personal link
and the workplace says nothing about them; links issued earlier keep working until they end by their own rules or an
administrator revokes them. An administrator revokes a person's live personal link, with everything made through it, in
the panel: page **External access**, tab **Colleagues**, action **Revoke personal link** in the person's row (a personal
administrator session). The same step over the API is `POST /api/v1/admin/external/people/:id/link/revoke`, in a
personal administrator session too (`:id` — the person's id; `contracts/edge/links.md`, section 13).

**What the gateway reads for the links.** The workplace page **Connect an agent** and the panel's **Company links** take the
external address and the programs from the signed anchors, which the gateway reads and verifies itself (it only
reads). With the link set up, `setup` gives the gateway two read-only mounts:
`MEMORY_HOME/secrets/edge-link/etc/anchors` (the document and its signatures) and
`MEMORY_HOME/secrets/edge-link/etc/anchor-signers.pub` (their signers), under the folder that
`MEMORY_EDGE_LINK_ANCHORS_DIR` names ([configuration](configuration.md)). Docker does not create
either of them, so `setup` (an install, a re-run, `setup upgrade` and `--check`) refuses with exit code 3, before
anything changes, when one of them is missing, is not a folder or a regular file, or is a symbolic link. Every refusal
names the path; for a missing path or one of the wrong type it also says to restore `secrets/edge-link` from backup or
to run `setup edge-link init` again. `setup upgrade --rollback` refuses a missing one (a symbolic link that leads
nowhere counts as missing) in the same way but accepts a symbolic link, so it can start what ran before. When
the gateway cannot read or verify the document, the button answers "Sign-in from outside is not set up on this
server" and the gateway logs `edge_document_unavailable` with the reason.

**Search by meaning from outside.** The external server keeps the text of the open records and a full-text index;
it holds no vectors and no model key, and it opens no connection inward. When an agent connected from outside asks
`memory_search` in mode `hybrid` or `semantic`, the external server starts its own search by words and, at the same
time, sends the query, sealed, as a call of the calls lane ([Writing from outside](#writing-from-outside)). The
internal server runs its ordinary search as that person, over what the person reads from outside (open records only),
and answers with record ids and scores, never text. The external server keeps only the ids it holds and the person
may read, takes titles and snippets from its own copy and merges them with its own hits. Modes `keyword`, `title` and
`recent` stay on the external server alone.

Where the query text goes: it is sealed to the internal server's key and carried by the relay; the internal server
writes it to its journal as it does for any search; it is sent to the embeddings model, and to the reranker, when one
is set up, with the passages of the open records the reranker orders. Both models get it as text of the open class, so
only a model listed in `models.allow_open` or `models.allow_closed` receives it ([models](models.md)). The external
server receives ids and scores only.

The setting **edge.search_semantic** (on by default; an upgrade adds it switched on) turns this off: the panel, page
**External access**, tab **Calls from outside**, "Search by meaning for agents connected from outside". Off, search
from outside runs by words. It does not need writing from outside. When the internal server cannot answer (it did not
take the call in time, no embeddings model is set up, the model failed twice, the setting is off), the search runs as
mode `keyword` (the full text and the title) and its answer names the reason in `notes`.

The internal server answers a search from outside only while sign-in from outside (**edge.login_enabled**) and the
export (**edge.export_enabled**) are on: closing the perimeter closes search by meaning from outside as it closes
writing. While search by meaning from outside is on, **memory-callexec** on the internal server runs and opens the
calls of the external server even where writing from outside is off; a write call is then refused.

## Writing from outside

Agents connected from outside can also write: notes, files, corrections, deletions of their own records. Writing
**opens with sign-in from outside**, once per installation and only where nobody has decided about writing yet: the
save that turns sign-in on (in the panel, or `setup edge-link open`) also turns writing on with the default actions,
when its conditions below hold; otherwise sign-in opens alone and the answer says why writing did not. An upgrade
does not switch writing from outside on, and after a person's own decision about writing the product never opens it by itself. Everything an agent writes from outside is done by the internal server, as the person, under
the same rules as inside; the external server only carries sealed calls and their answers
(`contracts/edge/calls.md`).

What runs for it (the same lane carries searches by meaning from outside):

- **memory-callexec** on the internal server, one of the link services. It pulls the sealed calls through the relay,
  checks the signature of `edge-mcp` and the key, and hands each call to the gateway over the unix socket in
  `MEMORY_HOME/run/calls` (the gateway listens there and accepts only the executor's token). It has its own database
  login (`memory_callexec`) and network. It runs while writing from outside (**edge.c2_enabled**) or search by meaning
  from outside (**edge.search_semantic**) is on, and stays idle only with both off. With writing off, a write call is
  refused while a search call is answered.
- On the external server, `edge-mcp` takes the calls and keeps them in a queue of the external database until the
  executor fetches them. **Exactly one `edge-mcp` process runs**: upload links and the bodies of calls waiting for the
  executor live in its memory, so a second process would lose them; `setup` refuses a start with more than one.

### Switching writing on

Writing opens with sign-in (above), or later in the panel, page **External access**, tab **Calls from outside**, by an
administrator in a personal session (the system key cannot, also while setup mode is open). `setup edge-link open` run
again while sign-in is on and nobody has decided about writing adds it the same way. Before the switch takes,
**Readiness** checks every condition and names what is missing:

- sign-in from outside (**edge.login_enabled**) and the export (**edge.export_enabled**) are on, with everything they
  need;
- memory-callexec runs and reports that it holds a key the anchors name (a fresh heartbeat), and the gateway has
  opened the calls socket;
- at least one action is allowed (**edge.c2_actions**);
- in the advanced mode also: **edge.quota_mode** is `enforce` (with writing on the daily limits refuse, they do not
  only log; a new installation starts with `enforce`) and the pause has its four thresholds (**edge.c2_pause**). In the
  basic mode these two are advice (above): writing opens without them, and the save says so.

Two more settings are not checked by Readiness but are needed in practice; no default sets them:

- **access.workplace_url** is set, as a plain address (`https://memory.example.com`, with no user name, query or
  fragment): when the open-data check finds something in a record written from outside, the record is saved closed in
  the author's personal space and the answer to the agent carries a link to it on the workplace.
- Mail works (**smtp.enabled** and its health check, see
  [the launch list](configuration.md#the-launch-list-on-the-panels-home-page)): a paused account and a lifted pause are
  told by mail to the person and to the administrators.

Links to records are a setting of their own, for reading and writing alike: **edge.record_link_base** (empty by
default) is the address of the workplace that agents connected from outside use for links, one plain address with no
slash at the end (`https://memory.example.com`). With it set, `memory_me` and the instructions an agent gets when it
connects say that a record's page is this address followed by the record's path, so the agent shows a record it cites
or saves as a link. The address is sent to the external server and every agent connected from outside learns it;
`access.workplace_url` itself stays inside. The page opens only for a person signed in to the workplace, and only from
where the workplace can be reached (often only the company network). Empty — agents outside cite the path. While
sign-in from outside is on a change needs a personal session; in `advanced` it needs a second signature.

Then, on the same tab: turn on **Writing from outside is on**, tick the actions to allow, check the thresholds, and
save. Allowing an action needs the Readiness confirmation; removing one applies at once.

Start narrow. A first set that covers most use: **Save notes and events in open spaces** (`note`), **Upload text and
Markdown files** (`text_file`), **Correct their own records** (`correct_own`) and **Propose corrections to other
people's records** (`suggest_correction`). Add deletions and hiding (`delete_own`, `close_own`), documents (`document`:
PDF, CSV without a converter, and the formats enabled for a converter when one is connected; the text of a document is
processed after the upload and may be unavailable, see [document formats](configuration.md#document-formats)),
projects (`project_create`), bulk changes (`bulk`) and meetings (`meeting`) when people ask for them. With
`project_create`, **Name colleagues of a new project** (`project_members`) lets an agent name up to 20 colleagues of a
project it creates for the person: a person with an account joins at once, a person of the company directory is
invited until the first sign-in, any other address is skipped. The answer never says who was found (the person sees
it on the project's page), each member is recorded in the journal, and each named address counts as a change toward
the pause. `project_members` is never allowed alone: a list with it and without `project_create` is refused at save.
Whatever the settings say, from outside an agent never opens a closed record, never changes the members of a space
that exists, never writes into a space that keeps closed records and never writes into the work profile.

**Participant statuses of meetings** (**edge.meeting_statuses**, off by default; section **Participant statuses of
meetings from outside** of the same tab, saved by an administrator in a personal session): when it is on, the answer to
a meeting uploaded from outside tells for each participant the person named whether the memory knows them (`resolved`),
only the company directory does (`in_directory`), or neither (`not_found`) — never a login, a name from the directory
or a department — and an agent may check the participants without saving anything (`check_only`). Up to 300
participants a person a day; over that the meeting is still saved without the statuses. Off, an agent outside gets the
names as written and `check_only` is refused. The setting is read by the internal server only.

What people see:

- A connection made while writing was off stays **read-only**: its sign-in asked only for reading. The agent's write
  calls answer that the connection was made for reading only and the program must be connected again. When a person
  connects again with writing on, the sign-in page names the allowed actions and asks for consent to write.
- A record written from outside shows "written from outside by {program}" on its page in the workplace, and the
  journal marks the call with `origin: edge`; the record reaches the external copy within seconds, like any open
  record.
- A new record the open-data check finds something in is not refused: it is saved closed in the author's personal
  space, and the agent is told so in plain words, with the link if **access.workplace_url** is set. The text of a PDF,
  CSV or office file is checked separately from the upload, and the agent is not told the outcome: after a finding
  there the memory tries to move the document closed to the same place. If the move fails, the record stays hidden; if
  none can be made, the document is refused, without an entry in **Data class moves**. The agent only sees that it still
  cannot read the document later; its author looks for it in the workplace, and if it is not there, an administrator
  looks in **Data class moves**. Refused instead (`open_check`), with nothing saved or changed, are a note for a shared
  space that names the records it was made from (`derived_from`), a correction or a proposal of one (except a new text
  for the person's own note in their personal space, which is saved closed), the name, slug or description of a new
  project, and a file the memory already holds when it is to appear in one more space.

### Limits and the pause

- The daily limits of **edge.quota_daily** count every write call from outside (kinds `c2_items` and `c2_mib`); the
  internal server counts them again and refuses with `quota_exceeded`. A person's own limits inside apply as well.
- A file inside a call may be at most **edge.calls_body_max_mib** MiB (default 20, at most 50). A file that does not
  fit inline in the call goes through an upload link the tool hands out (valid for **edge.calls_upload_link_sec**,
  default 900 s); over the limit the external server answers `413`.
- **Upload links.** Up to 16 links of a connection and 32 of a person wait for their files at a time, apart from the
  two files of a person being written at once. A request for a link over either cap is refused with
  `upload_links_limit` and the seconds until the oldest waiting link expires; no request ends another link. A file
  sent while two of the person's files are being written answers `busy`, and its link keeps working.
- **The pause.** The internal server counts per person the deletions and the changes (corrections, proposals, hidden
  records) made from outside. A call that would go over a threshold of **edge.c2_pause** (per hour or per day; by
  default 100 and 300 deletions, 200 and 600 changes) is not run, and the person's access from outside is **paused**:
  every call of their connections, reads included, answers that the account is paused, and sign-in from outside is
  refused. The connections are suspended, not revoked. The person and the administrators get a mail, and the alert
  `edge_calls_account_paused` (high) is raised.
- **Lifting a pause.** Same tab, section **Paused accounts**: **Lift the pause** for the person (or
  `POST /api/v1/admin/external/people/{id}/resume`). The connections work again at once and the counters start from
  zero; the person gets a mail. Look at what was deleted or changed before you lift it: the journal lists the calls
  with `origin: edge`.

### Switching writing off

Turn **Writing from outside is on** off (allowing no action, or turning sign-in or the export off, turns writing off
too). Calls the internal server has already taken finish and are answered; every new write call is refused
(`c2_off`), and the write tools leave the agents' tool lists the next time they ask. Connections and their consent
stay: when writing is switched on again, connections made with consent to write can write again.

**After a restore of the internal database** from a backup or a rollback, the record that keeps a call from running
twice is the restored one, and a call younger than two minutes could otherwise run again. That is why step 1 of
[After restoring the internal database](#after-restoring-the-internal-database) also deletes the calls that wait on the
external server.

## When the relay does not run after a restart

`memory-relay` has a fixed address in the internal network `relay-api`; the other link services of that network get
theirs from Docker out of the same subnet. After a restart of Docker or of the host, and also during
`setup edge-link up` or `setup upgrade`, one of them can start first and be given the relay's address. Docker then
refuses to start the relay.

A possible sign is a relay container shown as `Created` or `Exited` beside running link containers. The failed start
can report `Address already in use`. Earlier boot versions discarded the command's output. Agents connected from
outside can get `edge_stale`, and the renewal of a sign-in from outside can be refused with `temporarily_unavailable`
(HTTP 503).

**What this release does.** When boot's start command for the relay fails, or the start step of `setup edge-link up`
fails, the command makes at most one attempt in that run to free the relay's address (the repair). It reads first and
goes on only if every read holds - among them: Docker lists exactly one regular container of `memory-relay` for this
folder's Compose project and reads it as `created` or `exited`; the relay's fixed address in `relay-api` is the one the
link file gives; Docker lists exactly one member at that address (the holder), lists it as a regular container of
`authcheck`, `exporter`, `intake`, `reconciler` or, with calls from outside, `memory-callexec` of this folder's
project, and reads it as running; on two servers Docker also lists exactly one regular `link-egress` container and
reads it as running. Immediately before the stop, the repair checks the relay's state and the listed
holder again. When the checks pass, the repair requests a stop of the holder, requests a start of the relay only if the
stop returned 0, and requests a start of the holder in either case. If the repair reaches its final report, it prints
the command results and the three observations. A command can fail or have no effect. Interruption can leave the holder
stopped without a final report. A failed start of the original holder can leave it stopped even when the repair prints
its final report. The attempt counts as done only when the three commands returned 0 and the relay's container was read
as running, it was the sole listed holder of the address, and the original holder's container was read as running; boot
then drops the relay's failed start from its result, and `up` runs its start step once more. `done` does not establish
continued operation or the success of the enclosing command.

Use a different Compose project name for each installation on a server. The name is `prisma-memory-` and the name of the
installation, which `setup --instance NAME` gives
([A second install on one server](../deploy/compose/README.md#a-second-install-on-one-server)). The four-label check
applies to the repair's own stop and start commands. The surrounding Compose commands, including a second `up` start
step, can select containers the repair did not inspect.

**What to do** depends on what was printed. If the repair printed no line, begin with the caller's output and the
service logs it names.

- **The link was stopped on purpose** with `setup edge-link down`, by itself or as a step of
  [After restoring the internal database](#after-restoring-the-internal-database): while the mark that `down` leaves is
  there, neither boot nor `setup upgrade` starts the link services or makes the attempt. An explicit
  `setup edge-link up` can start services while the mark is present. It attempts to remove the mark only after its
  Compose start step returns 0, on the first call or on the one retry. If neither call returns 0, the mark stays even if
  some services have started. During a restore, run `up` only at the step that section names.
- **Look first** whenever the attempt printed a line and did not end with `done`: it names what it read - for example a
  container that holds the address and that Docker does not list as a link service of this folder (a one-off container,
  a container of another project or folder); more than one container or network where one is expected, or a read that
  failed; a relay, a holder or a `link-egress` in another state than the attempt needs; Docker reported no free address
  when the repair tried to start the original holder; a relay that is read as `exited` right after its start. Find the
  cause in what was printed and in the logs it names.

Before a retry, check the reported containers (`docker ps -a` when the observations changed or a read failed), then run
the command again: `boot`, or `up` (`up --probe` where the probe ran).

For an interrupted core upgrade, follow the upgrade and rollback instructions. Complete the external server's upgrade as
described in [Upgrading](#upgrading).

An earlier release makes no such attempt. The upgrade to this release brings it; its link step makes the same attempt
under the same conditions ([Upgrading](#upgrading)). The external server needs no step for this conflict.

## Upgrading

The external server is new in 0.3. A later upgrade moves both servers to the new version, in one window. Stop the
external server first, on its own host: `docker compose -p prisma-edge stop`. Until its own upgrade below starts it
again, agents connected from outside can neither read nor write, and nobody signs in from outside. Why it is stopped:
[Upgrade and backup](installation.md#upgrade-and-backup). If the upgrade of the internal server rolls back:
[When the upgrade went back by itself](#when-the-upgrade-went-back-by-itself).

Then get the new release in the clone on the internal server: `git fetch --tags && git checkout <tag>`. With the old
release still checked out, `setup upgrade` says `nothing to upgrade`, and on one server the external server stays
stopped.

On one server, one command after `setup upgrade` does the rest:

```bash
deploy/compose/setup upgrade                          # the core; then the link step
deploy/compose/setup edge-link one-server-upgrade     # --edge-home DIR, --work-dir DIR, --clients FILE as for one-server
```

It builds the images when they are not built from the clone's `HEAD`, signs the anchors again (as `sign-anchors`; it
refuses before anything changes when two of the three signer keys are not in place), makes a kit in a temporary folder,
runs that kit's `compose-edge/setup upgrade` and removes the folder. When the kit in use is the one the external
part's state records as installed (its last install or upgrade finished), names the clone's commit and the current
anchors serial, the anchors carry the keys of calls from outside, and no `--clients FILE` is given, it says so and
changes nothing; with `--clients FILE` it always runs and signs the anchors with those agent clients. It opens and
closes nothing: the external access stays as it was. If it stopped part-way:
[When a link command stops part-way](#when-a-link-command-stops-part-way).

On two servers:

```bash
deploy/compose/setup upgrade                          # the core; then the link step
deploy/compose/setup edge-link images
deploy/compose/setup edge-link sign-anchors           # --clients FILE to change the agent clients, --mfa-min to raise the floor
deploy/compose/setup edge-link kit --out /srv/edge-kit-3
# on the external host, with the setup of the NEW kit:
#   /srv/edge-kit-3/compose-edge/setup upgrade --kit /srv/edge-kit-3
```

- During an upgrade with a link configured, the link step checks the installation and builds missing link images. While
  the `down` mark is present it skips the start step. Otherwise it runs the same start procedure as `up`, including the
  conditional repair. An ordinary failure of the link step gives a warning and the core upgrade continues. The offline
  kit does not contain the link images. Have the link images of the new version available locally before an offline
  upgrade. If either is missing, the link step attempts a build, which can require network access.
- `sign-anchors` signs the anchors again (serial + 1, new key terms) and needs two of the three private signer keys in
  place (see [Keys](#keys)). It decides by what runs after the signature: where the relay runs without memory-callexec,
  it starts memory-callexec; it restarts a running gateway whose calls socket is missing (not with `--without-calls`);
  it restarts the running link services, the probe not among them. If it stopped part-way:
  [When a link command stops part-way](#when-a-link-command-stops-part-way).
- `kit` refuses images of another commit than the clone's `HEAD`, and uncommitted changes in `deploy/compose-edge`.
- The external server runs the setup **of the new kit**, not the installed one: an installed setup of an earlier
  version does not know the files a newer kit carries and refuses the kit for them.
- Connections made through a link keep working after the upgrade. Restart long agent sessions when the tool contract
  changed (`contracts/MCP-CHANGELOG.md`): a client that keeps the old tool list can reject new fields and values.
- The external server gives agents the tool texts and the skill of its kit: new ones reach them only after a kit is
  built from the new version and installed.
- An upgrade keeps the agent clients and the second-factor floor of the anchors. To offer Claude and ChatGPT as a new
  installation does, give `sign-anchors` (or `one-server-upgrade`) the clients file of
  [Claude and ChatGPT](#claude-and-chatgpt), and raise the floor with `sign-anchors --mfa-min required` where it is lower.

## When a link command stops part-way

A link command that stops says in its last lines what is the case; this table reads them.

| The last lines | What is the case | What to do |
| --- | --- | --- |
| `refused: ...` (code 3) | nothing was replaced | put it right; what a second line names, else the same command |
| `edge-link: failed: ...` and one more line | a part may be done | what the second line says |
| `failed: DONE, but ...`, `first:`, `then:` | `DONE` is made and stays | `first:`, then `then:` |
| `edge-keys: state: ...` above `failed:` | the key tool stopped | what stands after `Left:` |
| `edge-link: note: ...` as the last line | no publish request is confirmed | what the note says; see below |

Inside `one-server` and `one-server-upgrade` the same command is the wrapper with all its options, and a refusal there
leaves what its earlier steps made. Wherever `up` is named it is `up --probe` where the probe ran: `down` stops the
probe, and neither `boot` nor a restart starts it. A link stopped with `setup edge-link down` is not started to finish a
change: its services read the new files at their next `up`. After the `down` and `up` of the note the exporter sends
everything anew: it is done when its log has `full_sync_done` and the reconciler's has `reconcile_ok` after it (an alarm
`reconcile_missing` can come before that).

## Rolling back

Keep this page open: a check-out below replaces it with an older one.

After an upgrade that was cut off hard, look for the file `<home>/upgrade/current` on the internal server. If it is not
there, do not roll back: run `setup upgrade` again ([Upgrade and backup](installation.md#upgrade-and-backup)).

A rollback returns the database only, not the key folder `<home>/secrets/edge-link`.

### When the upgrade went back by itself

If the external server still ran during the upgrade, check out the commit that the rollback named and do steps 1 and 3
to 9 of [After restoring the internal database](#after-restoring-the-internal-database). If it was stopped before:

1. Ask people what they closed, hid, deleted, switched off or reset after the new version had started, and do it again.
   If nobody can say, the external server stays stopped. If somebody used or renewed a recovery code since then, do as
   if the external server still ran: step 5 there removes the old codes.
2. On the external host, run the block of [step 1](#after-restoring-the-internal-database) below. Go on only after its
   last line, `SESSIONS ENDED`.
3. Then choose:
   - **Try the upgrade again:** remove the cause and follow [Upgrading](#upgrading).
   - **Stay on the installed version:** on the internal server, check out the commit that the rollback named. If the
     file `<home>/data/edge-link/down` is there, the link was stopped on purpose: leave it and the external server
     stopped. Otherwise start the external server on its host:

     ```bash
     EDGE_HOME=~/prisma-memory-edge      # as root: /var/lib/prisma-memory-edge
     "$(sed -n 's/^EDGE_KIT_DIR=//p' "$EDGE_HOME/.env")/compose-edge/setup" restart --home "$EDGE_HOME"
     ```

     and then the link on the internal server: `deploy/compose/setup edge-link up` (`--probe` if the probe ran before).

### Going back by hand

Do [step 1](#after-restoring-the-internal-database) below. Then, on the internal server, with two of the three signer
keys in place ([Keys](#keys)):

```bash
deploy/compose/setup edge-link sign-anchors --without-calls && deploy/compose/setup upgrade --rollback
```

If the first command finds no image `prisma-memory-inner`, run `deploy/compose/setup edge-link images`, then the line
again. Then `git checkout` the commit that the rollback names.

- **Back to 0.1.x:** stop here and leave the external server stopped.
- **Otherwise** go on with step 3 below. For a version before 0.3.3, install the kit in step 7 as
  [the external part's README](../deploy/compose-edge/README.md#rolling-back) says.

Records written since the upgrade are gone; the reconciler removes them from the external copy (`reconcile_extra`).

## After restoring the internal database

A restored database shows as open what was closed, hidden or deleted after the copy was made. Follow these steps
whenever the internal database comes back from a [backup](backup.md) or from `setup upgrade --rollback`. With one
server, "the external host" is that server.

**If a step fails, or if nobody can say what was closed or withdrawn after the copy, stop there and leave the external
server stopped.** The steps end every earlier session and keep withdrawn programs and keys out; for people, spaces,
links, settings and records they rest on your list and on what people say.

Two cases have a section of their own: [the external server is lost](#if-the-external-server-is-lost) and
[the key folder of today is lost](#if-the-key-folder-of-today-is-lost). If one lost server held both parts, both apply.

Note the time of the copy, in the form `2026-12-24T10:30:01Z`. For a rollback, the name of the folder
`upgrade/20261224T103001Z-from-<version>` gives it. If the database went back more than once, use the earliest time.

The commands are for `bash`, in the root of the clone. The SQL steps use this:

```bash
psql_control() { docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml \
  --env-file deploy/compose/.env exec -T -u postgres db psql -X -v ON_ERROR_STOP=1 -d memory_control "$@"; }
```

1. **Stop the link and the external server, and end every session.** First, on the internal server, note whether the
   link runs, with or without `--probe`, and stop it: `deploy/compose/setup edge-link down`. If the command refuses
   because the database or the key folder is lost, go on.

   Then paste the whole block on the external host:

   ```bash
   ( set -e
     edge() { docker compose -p prisma-edge "$@"; }
     edge stop
     edge start edge-pg
     n=0
     until edge exec -T -u postgres edge-pg psql -X -v ON_ERROR_STOP=1 -d memory_edge -c "
         UPDATE edge_connections SET state = 'revoked', revoked_at = now(), revoked_reason = 'restore'
          WHERE state = 'active';
         DELETE FROM edge_tokens; DELETE FROM login.sessions; DELETE FROM login.codes; DELETE FROM login.tx;
         DELETE FROM calls.queue;" </dev/null
     do
       n=$((n + 1)); [ "$n" -lt 30 ]; sleep 2
     done
     edge stop
     echo "SESSIONS ENDED" )
   ```

   Errors while the database starts are normal. **If the last line is not `SESSIONS ENDED`, do not go on, whatever the
   lines above it say:** find the cause and paste the block again.

   Last, ask people to stop working in the memory until the restore is done. The audit log goes back too: open the panel
   page **Audit log** (`/admin/audit`), set **From** to the day before the copy, and write down, outside this server,
   what was closed, deleted, removed, switched off or changed since. Members removed from a space by an administrator
   appear only as a number.
2. **Bring the database back and keep the keys of today.** After a [rollback](#rolling-back) this is done.

   For a backup, follow [Bring a copy back](backup.md#bring-a-copy-back). **After the unpack, before `setup`**, choose:
   - **The backup has no key folder,** as it is older than the link: `deploy/compose/.env.edge-link` stays moved aside
     (there is no link). Run `deploy/compose/setup` without the `down` below, and do only steps 4 and 6. The external
     server stays stopped until the link is set up anew, [as the first time](#steps-on-the-internal-server), on an
     [emptied](#if-the-external-server-is-lost) host, with `--clients` and a file as in point 1
     [here](#if-the-key-folder-of-today-is-lost): otherwise withdrawn programs come back.
   - **The home moved aside still holds its key folder:** put that in the place of the older one, as root:

     ```bash
     mv /home/<user>/prisma-memory-home/secrets/edge-link /home/<user>/prisma-memory-home.old/edge-link.of-the-copy \
       && cp -a /home/<user>/prisma-memory-home.old/secrets/edge-link /home/<user>/prisma-memory-home/secrets/edge-link
     ```

   - **That home, or its key folder, is lost:** put there a copy of the key folder that you know was made after the
     last command that [Keys](#keys) names under "Backup". Without one, leave the folder of the backup and note it for
     step 7.

   Then run `deploy/compose/setup`, and `deploy/compose/setup edge-link down` again: a restore can start the link.
3. **Set the kill switch in the restored database.** It holds the export and every sign-in from outside until step 8:

   ```bash
   psql_control -c "SELECT edge_kill('restore');"
   psql_control -c "SELECT killed_reason, EXISTS (SELECT 1 FROM auth_pause WHERE reason = 'kill'
     AND lifted_at IS NULL) AS paused FROM edge_export_status;"
   ```

   Go on only after the reason given, here `restore`, and `t`.
4. **Close what the copy reopened**, in the panel, as an administrator in a personal session:
   - compare the second-factor mode **edge.mfa_mode** with the mode that was in force. If the copy brought a weaker
     one, set **edge.mfa_required_grace_days** to `0` first, then the mode;
   - switch off again the outside access that was switched off after the copy;
   - note for step 7 whose second factor was reset or replaced after it;
   - leave **edge.export_enabled** as the copy brought it.
5. **Check that the second factors can be read, then confirm the sign-in check.** Compare two lists:

   ```bash
   psql_control -c "SELECT key_version, string_agg(login, ' ') FILTER (WHERE disabled_at IS NULL) AS people
     FROM mfa_factors f JOIN people p ON p.id = f.person_id GROUP BY key_version ORDER BY key_version;"
   ls <home>/secrets/edge-link/svc/authcheck/ | grep '^mfa-key-'
   ```

   Every number N of the first list needs a file `mfa-key-N` in the second. A missing one was retired after the copy;
   move it back, do not copy it:

   ```bash
   mv <home>/secrets/edge-link/retired/svc/authcheck/mfa-key-N <home>/secrets/edge-link/svc/authcheck/
   ```

   When the restore is done, `reseal` and `retire` again ([Rotation](#rotation)); 0.4.6 and earlier have no `reseal`:
   there, after the next upgrade. If the file is in neither folder, or was retired as leaked, note the people listed
   beside N for step 7; a reset keeps the old row, so without the file `reseal` always ends with an error.

   Then confirm the second-factor mode now in force (`off`, `optional` or `required`; the command refuses another one).
   It removes the unused recovery codes from before the kill switch; people make new ones. Every new
   `edge_kill('restore')` removes the confirmation.

   ```bash
   psql_control -c "SELECT * FROM edge_restore_auth_confirm('required');"
   ```

6. **Narrow again by hand what was narrowed after the copy**, from the list of step 1:
   - archive the spaces again; remove the members, groups and roles; switch off the people and services; revoke the
     keys, renew the passwords, block or reissue the company and personal links; change the settings;
   - for records closed, hidden, deleted or corrected, ask their authors or the owners of their spaces to do it again.

   Then check people, spaces, members and settings for more.

   If the link was stopped on purpose before step 1, stop here until you want it.
7. **Start the external server with a new kit, then the link.** This needs two of the three signer keys in place. With
   the key folder of the backup, first do [If the key folder of today is lost](#if-the-key-folder-of-today-is-lost). On
   a new or emptied host, run `deploy/compose/setup edge-link images` first.

   **One server** (`--edge-home DIR` in the second command if its home is not the default one):

   ```bash
   deploy/compose/setup edge-link sign-anchors && deploy/compose/setup edge-link one-server-upgrade
   ```

   **Two servers** (`--home DIR` in the last command if the home is not the default one):

   ```bash
   deploy/compose/setup edge-link sign-anchors && deploy/compose/setup edge-link kit --out <new folder>
   # on the external host, once the folder belongs (chown -R) to the account that runs this:
   #   <new folder>/compose-edge/setup upgrade --kit <new folder>
   ```

   **Go on only when the line `setup: done: the external server …` was printed.** Otherwise run
   `docker compose -p prisma-edge stop` on the external host at once: setup can have started the earlier kit again.
   Remove the cause and repeat from `sign-anchors`.

   Then, on the internal server, run `deploy/compose/setup edge-link up` (`--probe` if the probe ran before), and the
   reconciler once with the time of the copy. It puts on hold (`restore_tomb`) every record whose withdrawal after the
   copy the external server knows; it forgets withdrawals after 30 days, and then only your list knows them.

   ```bash
   docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml \
     -f deploy/compose/compose.edge-link.yaml -f deploy/compose/compose.edge-link-address.yaml \
     --env-file deploy/compose/.env --env-file deploy/compose/.env.edge-link \
     run --rm --no-deps reconciler node --import tsx packages/edge-sync/src/reconciler.ts \
     --config /run/credentials/edge-sync.json restore-rebase --since <time of the copy>
   ```

   On one host (`EDGE_LINK_MODE=network` in `deploy/compose/.env.edge-link`) put `compose.edge-link-network.yaml` in
   place of `compose.edge-link-address.yaml`. With a site folder, add `-f deploy/compose/site/core-network.yaml` and
   `-f deploy/compose/site/core-ca.yaml` after `compose.yaml` where `MEMORY_HOME/site/core-compose` says `network=1` and
   `ca=1`. In the agents variant (`EDGE_PASSWORD_SOURCE=agents` in `.env.edge-link`), add
   `-f deploy/compose/compose.edge-link-agents.yaml` as the last file. The answer is one line,
   `{"tombstones": N, "holds": M}`; without it, run the command again.

   Last, reset in the panel the second factors noted in steps 4 and 5.
8. **Clear the kill switch.** If the export is to stay off, stop here. Otherwise, as an administrator in a personal
   session, on the page **Edge export**, clear the automatic shutdown with a reason. It is refused until step 5 is done
   (`restore_auth_unchecked`; the panel says step 4) and a reconciliation after the kill switch found nothing extra. If
   no canaries exist (`canary_none`), press **Recreate canaries** there; when the page shows `Canaries in place: 6`, run
   `deploy/compose/setup edge-link canaries`, and after the next reconciliation clear again. If the copy brought
   **edge.export_enabled** off, turn it on now; 0.4.6 and earlier refuse this (`reconcile_dirty`) while the page counts
   missing records: there it waits for an upgrade.
9. Once the export runs again, go through [Search language of the copy](#search-language-of-the-copy).

With the export on, ask the database:

```bash
psql_control -c "SELECT killed_at, last_full_sync_at, watermark_sent_at, jsonb_pretty(reconcile_result),
  to_timestamp((reconcile_result->>'full_sync_at')::numeric / 1000) = last_full_sync_at AS of_this_export
  FROM edge_export_status;"
```

All is well when `killed_at` is empty, `last_full_sync_at` is later than step 8, `watermark_sent_at` is seconds old,
`of_this_export` is `t`, and the result has no `error_code`, 0 for `extra`, `missing` and `canary`, and `none` or
`done` for `revoke`. Release a record on hold only when you know why it is open again.

### If the external server is lost

Use this too when the block of step 1 cannot be brought to `SESSIONS ENDED`. Keep a lost machine off the network for
good; if somebody else may hold it, also replace its keys ([Rotation](#rotation)). No command of this release replaces
`k_link`, `k_dev` and the TLS keys of the kit.

Leave out the block of step 1 and, in step 7, the reconciler's command. In place of the new kit of step 7:

1. If anything of the old external server is still on the host, remove it:

   ```bash
   EDGE_HOME=~/prisma-memory-edge      # as root: /var/lib/prisma-memory-edge
   docker compose -p prisma-edge down --volumes \
     && left="$(docker volume ls -q --filter label=com.docker.compose.project=prisma-edge)" && test -z "$left" \
     && { test ! -e "$EDGE_HOME" || mv "$EDGE_HOME" "$EDGE_HOME.old-$(date +%s)"; } && echo EMPTIED
   ```

   Go on only after `EMPTIED`. The old home, moved aside, holds the certificate and its key (`front-tls/`); delete it
   at the end.
2. On the internal server run `deploy/compose/setup edge-link sign-anchors`. Its last line names the second-factor
   floor.
3. Set the server up closed.
   - **One server**, set up with `one-server`: `deploy/compose/setup edge-link one-server` with the options of the first
     time, `--closed` and `--mfa-min` with that floor, and without `--clients`.
   - **Two servers, or one server set up with `init`:** `deploy/compose/setup edge-link kit --out <new folder>`, then
     `compose-edge/setup install` of that kit on a host with the same address and link network as before
     ([Install](../deploy/compose-edge/README.md#install)). Do not run `edge-link open`.

Then start the link and reset the second factors as in step 7, and go on with step 8.

### If the key folder of today is lost

The key folder of the backup can bring back an agent client, a lower floor or a key that was withdrawn since. Before
the commands of step 7:

1. Write a clients file with only the programs that may connect today; [Claude and ChatGPT](#claude-and-chatgpt) shows
   its form. Leave out every program you are not sure of. If nobody can vouch for any, the external server stays
   stopped.
2. Find the second-factor floor that was in force. If the external host is still there, its installed kit names it:
   `mfa_mode_min` in `etc/anchors/trust-anchors.json` of the folder `EDGE_KIT_DIR` (in the `.env` of its home); a floor
   raised after that kit went in counts instead. If nobody can say, take `required`; a floor cannot be lowered later. If
   it was `off`, leave `--mfa-min` out below.
3. With two signer keys in place, put your home, the path of the file and the floor into this block and paste it whole:

   ```bash
   ( set -e
     K=<home>/secrets/edge-link
     deploy/compose/setup edge-link sign-anchors --clients /path/to/clients.json --mfa-min <floor>
     for F in svc/authcheck/authcheck-x25519 svc/callexec/callexec-x25519 edge/edge-auth/edge-auth-sign \
              edge/edge-auth/k_rt edge/calls/edge-mcp-sign; do
       KEY=${F##*/}
       set -- $(ls "$K/$F"-* | sed 's/.*-//' | sort -n)
       while [ $# -gt 1 ]; do deploy/compose/setup edge-link retire "$KEY-$1"; shift; done
       deploy/compose/setup edge-link rotate "$KEY"
       deploy/compose/setup edge-link retire "$KEY-$1"
     done
     echo "KEYS REPLACED" )
   ```

   Install no kit yet, whatever the commands say, and leave out the waits of [Rotation](#rotation). Go on only after
   `KEYS REPLACED`; after an error do what the message says and paste the block again.
4. If the external server still exists, repeat `deploy/compose/setup edge-link sign-anchors` until the anchors serial of
   `deploy/compose/setup edge-link status` is **higher** than `Anchors serial (installed kit)` of
   `compose-edge/setup status` on the external host.

If a factor key (`mfa-key`, `mfa-recovery-key`) was retired after the backup, rotate it once the restore is done.

## Search language of the copy

The external server searches its copy of the open records in a language of its own. The internal server sends the list
it applies to the open records with the settings; the answer names the version of the settings stored there now, not
whether the list was applied. A copy of at most 10000 passages that knows every name of the list can switch inside the
settings call that carries it. A larger copy, or one that lacks a name, keeps its list. A copy that answers searches
does so in the list it applies.

The settings arrive only while the export is on; the page **Edge export** of the internal server shows whether it is.
If it is off, stop here.

Act in a quiet hour, while no change of the search language is open. The block **Keyword search language** shows an
open one; an internal server of a version without this block, such as 0.4.6 after a rollback, runs no such change.

1. On the internal server, read the list it applies to the open records: the health check `fts_index` names it.
2. On the external server, open the external database as its owner,

   ```bash
   docker compose -p prisma-edge exec -u postgres edge-pg psql -X -d memory_edge
   ```

   and read the list received and the list applied:

   ```sql
   SELECT settings->'fts_configs' AS received, fts_configs AS applied FROM edge_meta WHERE id;
   ```

   When both are the list of step 1, the same names in the same order, the work is done. Go on to step 3 only when
   `received` is that list. When it is empty or another one, wait a few minutes and read both again, and the list of
   step 1 too: it can have changed. If `received` still differs from it, stop and look at the health check `fts_index`
   of the internal server and at the log of its service `exporter`.
3. Every name of `received` has to be in the answer of this query, which lists the names of the two schemas a forced
   call looks in. While one is missing, a forced call changes nothing and repeating it does not help: the way out is
   to change the internal server to a list whose names both servers have. An internal server without the block
   **Keyword search language** cannot change the list of a database that has passages: stop until it runs a version
   that has the block.

   ```sql
   SELECT cfgname FROM pg_ts_config WHERE cfgnamespace IN ('pg_catalog'::regnamespace, 'public'::regnamespace);
   ```

4. Apply the list received, whatever the number of passages, in one transaction:

   ```sql
   BEGIN;
   SET LOCAL statement_timeout = 0;
   SET LOCAL lock_timeout = '1min';
   SELECT 1 FROM edge_meta WHERE id FOR UPDATE;
   SELECT edge_fts_apply(settings->'fts_configs', true) FROM edge_meta WHERE id;
   COMMIT;
   ```

   The second `SELECT` answers `true` when it switched the list and `false` when it changed nothing. A `WARNING` above
   the answer can name the reason; settings without a list give none.
5. Read the two lists again as in step 2: the work is done when both are the list of step 1. Otherwise remove the cause
   first, where a `WARNING` or an error names one (after `lock timeout`, the session that holds the lock), and only then
   begin again at step 1.

While the transaction runs, publications wait and no freshness marker is stored; whether calls from outside are
answered as stale depends on the age the copy had and on the length of the transaction.

## Keys

`init` makes every key on the internal server, in a one-shot container of the inner image with no network, a
read-only root and only `MEMORY_HOME/secrets/edge-link` writable. It never prints a secret, never replaces an existing
file and refuses a damaged or mismatched one. Running it again changes nothing. Files are made only by the first run,
before the anchors exist: from then on a missing key, secret, certificate or signer is a refusal that names the file,
never a new file (restore it from backup). Only `rotate`, and the first `sign-anchors` that brings in the keys of calls
from outside, make a key later.

`init` of a new link asks the memory's database which variant it is, so the memory must be running. Check the external
part's name (`--edge-name`) before the first `up`. Copy the key folder `MEMORY_HOME/secrets/edge-link` to a safe place
right after `init`. Never delete the key folder to start again: after the first start, a new key ceremony for an
installation without a directory is refused.

| What | Kept | Given to |
|---|---|---|
| three anchor signers (ed25519) | `secrets/edge-link/signers/` | nobody; their public keys are the trust root of both sides |
| trust anchors (signed by two of the three) | `secrets/edge-link/etc/anchors/` | every link service; the kit |
| kit signing key | `secrets/edge-link/kit/` | its public key travels in every kit |
| skill signing key | `secrets/edge-link/signers/` | the signature of the skill in the kit |
| authcheck X25519 key, factor keys | `svc/authcheck` | authcheck only |
| executor X25519 key (`callexec-x25519`), its relay certificate, its database password, the token of the calls socket | `svc/callexec` | memory-callexec only; the gateway gets only the token's verifier |
| `edge-mcp`'s signing key (`edge-mcp-sign`), the verifier of the relay role `edge_calls` | `secrets/edge-link/edge/calls/` | the kit only |
| relay certificates and role passwords | `svc/relay` | the relay only; the external database gets only SCRAM verifiers |
| CAs | `secrets/edge-link/pki/` | nobody; services get only their own certificates |
| external server's TLS keys, sign-in signing key, token keys | `secrets/edge-link/edge/` | the kit only |

**Hardening.** In `basic` the three signers live on the internal server. Move the private files of signers 2 and 3
(`signers/signer-2`, `signers/signer-3`) to offline storage after `init`, and leave their `.pub` files in place: `init`,
`up` and `kit` need only the public keys. Every command that signs the anchors (`sign-anchors`, `rotate` and `retire`
of an anchored key) needs two of the three private signer keys in place while it runs, and otherwise refuses, naming
the missing files; bring one back for that command, then move it out again. A missing `.pub` file is a refusal too,
never a new signer.

**Backup.** After every `init`, `one-server`, `one-server-upgrade`, `sign-anchors`, `rotate` and `retire`, copy
`<home>/secrets/edge-link` to your encrypted backup. It is the only record of which agent clients and keys were
withdrawn.

## Security notes

- **One uid for the link services.** In `basic` every link service runs as the installing user, like the core
  services of the public installer. A per-process-uid layout (one uid per service, as on a dedicated server) separates
  them at the kernel; here the separation is by mounts: each link service mounts only its own `svc/<service>` folder
  read-only, the public anchors read-only and its own data folder — no service sees another service's folder,
  `signers/`, `kit/` or `pki/`. A process that
  escapes its container would act as the installing user and could read the whole `MEMORY_HOME`, as it could for the
  core services.
- **authcheck holds the settings key, and its network has a way out (directory variant only).** In the agents variant
  it holds neither (see [The agents variant](#the-agents-variant)). To bind to the directory as the service
  account, authcheck must open the encrypted `ldap.bind_password` setting, so it gets a hard link of the gateway's
  settings key (`secrets/gateway/settings-key-1`). That key opens every encrypted setting of the installation, not only
  the directory password; authcheck reads only the directory settings through its own database view, but a fault in
  authcheck reachable from the sign-in checks the external server sends would expose the key. authcheck is also the
  only link service with a way out: the network `auth-dc` (bridge `EDGE_AUTH_DC_BRIDGE`, `pmad-<instance>`) carries
  it to the domain controllers, and Docker alone does not narrow where it can go. `setup edge-link up` prints the host
  rule that does, from the settings `ldap.servers`, `ldap.port` and `ldap.tls_mode`:

  ```bash
  iptables -I DOCKER-USER -i pmad-<instance> ! -o pmad-<instance> -j DROP
  iptables -I DOCKER-USER -i pmad-<instance> -p tcp -d <directory server> --dport <port> -j ACCEPT   # one per server
  iptables -I INPUT -i pmad-<instance> -j DROP
  ```

  Apply it and keep it across reboots with the `prepare-host.sh` command `up` prints after it (`--only hostrules
  --hold directory=pmad-core@192.0.2.40:636`, one ADDR:PORT per server), and run `up` and that command again after the
  directory servers change. iptables holds addresses, not names: `up` prints a server given by name with the addresses
  this host resolves it to at that moment (apply the lines again when they change), or with a placeholder `<address of NAME>` to replace by hand when the name does not resolve
  here. Name resolution is not affected: Docker answers it inside the container.
- **Database logins of the link roles.** Each of the six link roles may log in to `db` only from the fixed subnet of
  its own network (`db-auth` 172.31.254.32/28 for authcheck, `db-edge` 172.31.254.16/28 for exporter, intake and
  reconciler, `db-probe` 172.31.254.48/28 for the probe, `db-callexec` 172.31.254.64/28 for memory-callexec, which
  reaches only the control database); every other role is refused on those subnets, and the link roles are refused on
  the core's `db` network (`deploy/compose/db/pg_hba.conf`). These four subnets and the relay API default
  `172.31.254.0/28` are reserved for the link: `init` and `up` refuse a Docker network of the host that overlaps them.
- **The calls socket.** memory-callexec reaches the gateway only through the unix socket in `MEMORY_HOME/run/calls`
  (`0700`, mounted read-only into the executor), and the gateway accepts there only the executor's token, whose
  verifier is a hard link in `secrets/gateway`. The gateway reads the verifier and opens the socket when it starts:
  `sign-anchors` and `up` restart a running gateway whose socket `MEMORY_HOME/run/calls/calls.sock` is missing. `up`
  does so only when the anchors carry the keys of calls from outside. If the list of running services cannot be read:
  [When a link command stops part-way](#when-a-link-command-stops-part-way).
- **The kit is a secret and is not encrypted.** It holds the external server's TLS keys, its sign-in signing key, its
  token keys and the SCRAM verifiers of the relay roles. Write it to a folder only the installing user can read (the
  helper makes it `0700`, files read-only), carry it on an encrypted medium or over SSH, install it, then delete every
  copy (`shred -u` on the files, or destroy the medium). The external installer keeps its own copy under its home;
  the internal server can always make a new kit, so a lost kit is replaced, never searched for.
- **Signatures.** The kit's `KIT.sig` signs `SHA256SUMS`, which lists every file; the external installer checks it
  against the kit key pinned at its first install, and refuses a kit with a lower number.

## Rotation

Seven keys come in generations, files `NAME-N` side by side in one folder; the services use every generation they
find (the newest to make new things, the older ones to read what was made with them), and the ceremony discovers and
signs every generation of the four anchored keys:

| Key | Folder | In the anchors | Who uses it |
|---|---|---|---|
| `authcheck-x25519-N` | `svc/authcheck` | yes (`authcheck_keys`, two at most) | authcheck opens the sealed sign-in checks |
| `edge-auth-sign-N` | `edge/edge-auth` (kit) | yes (`edge_auth_sign_keys`, two at most) | edge-auth signs the sign-in checks |
| `k_rt-N` | `edge/edge-auth` (kit) | no | edge-auth derives refresh tokens |
| `mfa-key-N` | `svc/authcheck` | no | authcheck seals second factors with it |
| `mfa-recovery-key-N` | `svc/authcheck` | no | authcheck keys the stored hashes of recovery codes with it |
| `callexec-x25519-N` | `svc/callexec` | yes (`call_keys`, two at most) | the external server seals calls to it; memory-callexec opens them |
| `edge-mcp-sign-N` | `edge/calls` (kit) | yes (`edge_mcp_sign_keys`, two at most) | edge-mcp signs every call |

A rotation is two steps. Each is followed by a new kit, except for `mfa-key` and `mfa-recovery-key`: they are in no
kit, and the external server never holds them.

1. `deploy/compose/setup edge-link rotate KEY` adds `KEY-(N+1)` beside the old one (mode `0400`). For the four anchored
   keys it signs the anchors with both generations at once (serial + 1, two signers needed). The running link services
   restart. Then a new kit and its setup on the external server, as the last line of the command names them; none for
   the two factor keys, and `sign-anchors` first while the anchors lack the keys of calls from outside.
   - For `callexec-x25519`: the external server seals new calls to the newest generation once it runs the new kit;
     calls sealed to the old one before still open. Retire the old generation an hour after the new kit runs.
   - For `edge-mcp-sign`: memory-callexec accepts every generation the anchors list; `edge-mcp` signs with the newest
     once it runs the new kit.
   - For `mfa-key`: `deploy/compose/setup edge-link reseal` restarts authcheck where it runs, so that it has read the
     new generation, and then seals the stored second factors with it, in the context of the authcheck service. It can
     be repeated, and on a stopped link it needs only the database. Then step 2.
   - For `mfa-recovery-key`: nothing is re-sealed. New sets of recovery codes use the new generation; a code made with
     the old one needs it until the code is used or its owner makes a new set. Then step 2, which counts them.
2. When nothing needs the old generation any more (every key but the two factor keys: once the new kit runs;
   `callexec-x25519` an hour after that; `k_rt` also only after the longest connection term has passed),
   `deploy/compose/setup edge-link retire KEY-N` moves it out of its service folder into `secrets/edge-link/retired/`
   (kept, never deleted; no service on this server and no kit reads that folder). For a factor key it first restarts
   authcheck where it runs, then counts in the database what still needs that generation, stored second factors or
   unused recovery codes, and refuses while the count is not 0. For an anchored key the anchors are signed again
   without it. The running link services restart. Then a new kit, except for the two factor keys.

If one of these commands stopped part-way:
[When a link command stops part-way](#when-a-link-command-stops-part-way).

The newest generation is never retired, an anchored key never has more than two generations (rotate refuses a third
until the oldest is retired), and `sign-anchors` or `init` after a rotation keep exactly the generations that are in
the folders. A lower serial is refused by every service (`anchors_rollback`), and so is the same serial with another
document (`anchors_serial_reused`); a kit with a lower number is refused by the external installer. Certificates (CAs
three years, the others 825 days) and the signers themselves are not rotated by the tool in this release.

## The probe and its synthetic sign-in

An optional service of the link, `probe`, looks at the external server from outside, the way an agent reaches it. It
runs only when the link is started with `deploy/compose/setup edge-link up --probe` (compose profile `edge-probe`),
and does nothing until it is switched on in the panel:

- **edge.probe_enabled** (off by default) checks on a schedule (**edge.probe_interval_min**, 5 minutes) that the
  external address answers and serves nothing extra. It connects to **edge.probe_connect_addr**, the external
  listener in front of the external server; empty, the probe runs nothing and raises no alert.
- **edge.synthetic_login_enabled** (off by default) also signs in from outside with a service account,
  **edge.synthetic_login_account**, every **edge.synthetic_login_interval_min** minutes (60), and raises
  `synthetic_login_failed` after two failures in a row. The account needs the password people type on the external
  server — its directory password, or, in the agents variant, its password for agents from the page **Connect an agent**
  (the file keeps its name `synthetic-ad-password`) — and an authenticator secret where a second factor is required
  (always in the agents variant); it signs in through its own personal link. The synthetic sign-in is unverified in the
  agents variant.

The secrets of the synthetic sign-in are files in the probe's key folder, `MEMORY_HOME/secrets/edge-link/svc/probe`,
mode `0600`, never in the settings: `synthetic-ad-password`, `synthetic-totp-secret` (base32) and `synthetic-link`
(the account's personal link, taken on **Connect an agent** while `edge.personal_links` is on — turn it on for
the moment of the issue if the installation keeps it off; the link keeps working after it is turned off again).
They are read before every sign-in, so replacing one needs no restart.
Without `synthetic-link` the synthetic sign-in reports "not set up" and raises no alert; the probe then runs only its
checks of the root. The panel switches the probe and the synthetic sign-in on only while the probe service runs and
reports in.

## What is proven in this release

This release's two-host coverage includes the install, an upgrade of both hosts, sign-in links and the
uniform "not found" at the root through an upstream proxy. End-to-end coverage of writing from outside is limited to
a one-host installation. The connectors of hosted
assistants (Claude Team and Enterprise, ChatGPT Business and Enterprise) follow the vendors' documentation and remain
unverified against the live services. The steps of the page **Connect an agent** for Cursor and VS Code are unverified
with those programs. A truly offline external host and a real DMZ are unverified.

## Known limits of this release

- The internal offline kit (`tools/release/offline-kit.sh`) does not carry the link images: build them once with
  network access (`setup edge-link images`).
- Originals (files) are not exported: the link that `setup edge-link` sets up gives the exporter no account that
  reads the stored files. Records, links and everything else are exported; agents on the external server get no file
  downloads.
- In the directory variant, `authcheck` holds the gateway's settings key (`svc/authcheck/settings-key-1`, see
  "Security notes") and needs a way out to the domain controllers (`auth-dc`); `up` prints the host rule that narrows
  it and the `prepare-host.sh --only hostrules --hold directory=…` command that applies and keeps it; running that
  command is the operator's step. A key that opens only the directory settings is not built in this release.
- The optional probe (profile `edge-probe`) looks at the external server's public address through `probe-egress`,
  which has no host rule of its own.
- Sign-in from outside checks passwords against Active Directory or, without a directory, against the password for
  agents the product makes; no other directory is supported for it, and an installation does not move from one
  variant to the other (that is a new key ceremony in a new key folder). Without a directory nobody switches a leaver
  off automatically.
- The agents variant was checked with stub commands and the rendered Compose configuration only: a run on a real host
  without a directory was not part of this release's tests.
- `setup edge-link one-server` was checked with stub commands only: a run on a real host, as root and as a user of
  the docker group, was not part of this release's tests. There is no supported move from one server to two.
- `setup edge-link open` and `setup edge-link one-server-upgrade` were checked with stub commands only: the wait
  against real services after a start, the canary list after a real first switch-on, and the upgrade on a real host
  (as root and as a user of the docker group) were not part of this release's tests.
- Setting the kill switch does not immediately prevent every publication. The exporter checks the switch when it reads
  the export state and settings. The normal wait after a successful enabling pass is five seconds. An `edge_kill`
  notification can wake the next check sooner. A notification can be missed while the control subscription is
  unavailable or still being established. Restoring the subscription does not itself refresh the export state.

  Until the exporter acts on the switch, it can send enabled marks and publications. An enabled mark already in
  progress can still be sent before the disabled mark. A publication pass already in progress can send publications
  even after the disabled mark has been sent. Failed state or settings reads can prolong the exposure. The disabled
  mark can arrive later than in 0.4.5, and shutdown can leave it unsent. A later successful startup can send it if
  export was previously enabled and the bridge is configured.

  The control subscription can return later than in 0.4.5, because a replacement waits until the earlier attempt has
  ended and its connection has closed. An `edge_kill` notification can be missed meanwhile, and an enabled mark or a
  publication that 0.4.5 would not have sent can then follow: after an ordinary close, after a lost connection, and
  after a close that itself failed. The replacement can also bring a publication notification before the exporter has
  read the switch. These orders were seen only in the simulations described below.

  In controlled-clock simulations where both versions sent a disabled mark, the largest additional delay observed over
  0.4.5 was 4.995 seconds with readable settings and 126.71 seconds with failing settings reads. Some shutdown schedules
  ended without a disabled mark. The simulations used stand-ins for the database driver, store and bridge, with at most
  one kill and at most one shutdown signal per schedule. They did not use PostgreSQL. These observations establish
  neither a delivery bound nor an estimate of occurrence probability.
- When the retirements of two anchored keys both stopped after their files were moved (an earlier release can
  leave this), `setup edge-link retire` refuses each because of the other: "NAME-N is signed in the anchors and lies in
  retired/FOLDER: finish its retirement first". Move one of the two files (do not copy it) from
  `secrets/edge-link/retired/FOLDER/` back to `secrets/edge-link/FOLDER/`, for example `svc/callexec`, retire the other
  key, then retire the first again.
