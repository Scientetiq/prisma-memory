# The external server: `deploy/compose-edge`

The external server lets agents use Prisma Memory without reaching the internal server; it is the only place agents
sign in (the internal server signs no agent in: its address serves keys of scripts and services). It is a
second installation, on a host of its own (recommended) or on the internal server's host. It holds a copy of the **open** records only, signs agents in, and opens no
connection of its own: everything it receives comes from the internal server, which always starts the connection.

This folder installs it from an **edge kit**, a folder made on the internal server. The edge host needs no network
for the install: no image registry, no package registry, no clone of the repository (the kit carries this folder).

## What runs

| Service | Role | Network | Runs as |
|---|---|---|---|
| `front` | TLS with your certificate; the route table of `contracts/edge/routes.yaml`; everything else answers 404 | `serve` (internal) and `public` (its published port only) | uid 62004 |
| `edge-mcp` | `/mcp` for agents, protected-resource metadata, the signed skill, the route of originals by signed link (no originals are exported in this release, see [the external server](../../docs/external-server.md#known-limits-of-this-release)), the queue and upload links of calls from outside; exactly one process | `serve` only | uid 62001 |
| `edge-auth` | agent sign-in (OAuth 2.1, PKCE), sign-in and consent pages | `serve` only | uid 62002 |
| `edge-pg` | PostgreSQL with the copy of the open records | `link` only | uid 999 |
| `edge-schema` | one-shot: database, schema, sign-in of the edge processes | none | uid 999 |
| `edge-place` | one-shot: copies the checked kit into one volume per process | none | root, only `CHOWN`, `DAC_OVERRIDE`, `FOWNER` |
| `edge-logpump` | the host's egress log into the edge log; runs only when the host feeds it (see "Egress log") | none | uid 62003 |

Every container has a read-only root file system, drops all capabilities and cannot gain new privileges.

- `serve` is an internal Docker network: `edge-mcp` and `edge-auth` have no way out and publish no port. The front
  has the fixed address `172.31.250.2`; the signed anchors trust `X-Forwarded-For` from that address only.
- `public` holds only the front. Its outgoing NAT is switched off, so the front cannot reach the internet.
- `link` holds edge-pg and the relay of the internal server, and nothing else. The relay signs in to edge-pg over
  TLS with a client certificate per role (`edge_writer`, `edge_logship`, `edge_backchannel`, and `edge_calls` for the
  calls from outside) and a SCRAM password, and only from the relay address you give to setup. The edge processes use edge-pg's socket by peer authentication,
  each as its own role. The database superuser has no password and signs in over the socket only.
- Each process mounts only its own keys, read-only, owned by its own uid. No key is in an image or in `.env`.
- Exactly one `edge-mcp` runs: the upload links and the bodies of calls from outside that wait for the internal server
  live in its memory. Its fixed address keeps a second container from starting, and `install`, `upgrade` and
  `restart` refuse to finish with more than one `edge-mcp` container; do not scale it.

## Before you start

- The internal server runs the same version of Prisma Memory as the kit and has the edge link set up: `deploy/compose/setup edge-link init`,
  `edge-link up` (see [docs/external-server.md](../../docs/external-server.md)). Agents' users sign in with their **Active Directory** password,
  or, in an installation without a directory, with the password for agents the product makes; the internal server checks it;
  generic LDAP and OIDC are not supported for this sign-in.
  The second factor, codes from an authenticator app (TOTP), is required by default.
- The edge host: Linux with Docker Engine 24 or later and the compose plugin, `ssh-keygen` (OpenSSH), `openssl`,
  `flock` (util-linux), `sha256sum` (coreutils), `tar`, `ss` (iproute2), and for two hosts `ip` (iproute2). `deploy/host/prepare-host.sh`
  installs Docker and closes the host firewall; it is **not in the kit**: take it from the release archive or the
  repository of the same version.
- **One server is supported; two hosts are recommended.** On one server you give up a wall: the part that faces the
  internet and every record share one kernel, one Docker and one administrator account, kept apart only by Docker,
  with no network firewall between them. A captured front can open connections to the addresses of its host, the
  internal server's published gateway and panel ports included, until the egress rules ("Egress log", step 1) are
  applied; setup prints them on one server. On two hosts ("Two hosts" below) the edge host holds only a copy of the
  open records and never opens a connection to the internal server: the internal server always starts the
  connection. There is no supported move from one server to two hosts yet: choose before the first install. Either
  way, apply the egress rules before the first start: they name the fixed bridge `pm-edge-public`, so they can be
  applied before anything is installed, and until they are applied the gap described above stays open.
- A DNS name for the external server (for example `edge.example.com`) and a TLS certificate with its key for that
  name (PEM, full chain). The external server never asks a certificate authority itself.

## Install

On the internal server, make the kit and note the sum it prints:

```sh
deploy/compose/setup edge-link kit --out /srv/edge-kit-1
```

Carry the folder to the edge host by your own means (it holds the edge's keys: treat it like a key). Keep its files
readable by the installing user only (`chmod -R go= /srv/edge-kit-1/secrets`).

The two halves are linked in one of two ways, chosen on the internal server when the keys are made
(`setup edge-link init`):

- **Two hosts** (`--edge-address <an address of the edge host>`): the internal server connects to edge-pg on that
  address of the edge host. See "Two hosts" below.
- **One server** (`--link-network prisma-edge-link`): both halves share one internal Docker network.

### One server in one command

On one server, one command on the internal server does every step below, as the user who installed it (or root):

```sh
deploy/compose/setup edge-link one-server --edge-name edge.example.com \
  --front-cert /etc/ssl/edge.example.com/fullchain.pem --front-key /etc/ssl/edge.example.com/privkey.pem \
  --publish 192.0.2.10
```

In order, holding the installer's lock: it creates the internal network `prisma-edge-link` (`172.31.251.0/24`) unless
it exists, after checking that no Docker network overlaps it (an existing one must be internal, with that subnet); it
builds the images unless those of this commit are there; it makes the keys (`init --front builtin`); it starts the
link services (`up`); it makes a kit in a new temporary folder that only you can read, outside the clone,
`MEMORY_HOME` and the edge home, and runs this setup's `install` from it with the sum of the kit and the relay's
address; then it removes that folder, and only that folder. Last, it opens the external access as
`deploy/compose/setup edge-link open` does: the export of the open records and sign-in from outside (and writing with
it), as far as the readiness gate allows; its outcome never changes the exit code. Its last lines say where the
external part listens, that the egress rules are still to be applied, what is open now and what is still missing, each
reason on a line of its own. `--closed` skips the opening and says how to open later. It never writes `.env`. A second
run installs nothing again, says that the external part was installed already and runs the opening step again; once
the external part is installed, a new version goes in, after `deploy/compose/setup upgrade`, with
`deploy/compose/setup edge-link one-server-upgrade` (it makes a new kit and runs its `upgrade`, and opens and closes
nothing). After a failed install, fix the cause and run the command again: it makes a new kit.

The command starts the front, and the egress rules ("Egress log", step 1) are printed after it. Apply them as root
before you run it if you can: the bridge `pm-edge-public` they name is fixed, so they hold from the first start of the
front. Until they are applied, the gap named under "Before you start" is open: a captured front can reach this
server's own addresses, the internal server's published ports included.

| Option | Meaning |
|---|---|
| `--edge-name` | the external name agents use (the certificate's name) |
| `--front-cert`, `--front-key` | the TLS certificate (PEM, full chain) of that name and its key |
| `--publish`, `--port` | the IPv4 address of this server and the port (default 443) where the front listens |
| `--mfa-min`, `--clients FILE` | as for `setup edge-link init` |
| `--edge-home DIR` | this setup's `--home` (default `~/prisma-memory-edge`; as root `/var/lib/prisma-memory-edge`) |
| `--work-dir DIR` | where the temporary kit folder is made (default `$TMPDIR`, or `/tmp`) |

It refuses when `.env` records `MEMORY_SERVERS=two`, when the link is set up for two hosts, and when the keys were made
for another name. Before its first step it also checks what a later step would refuse, with the same checks: the
certificate and key against the name, that the clone is at the commit the install runs (otherwise run
`deploy/compose/setup upgrade` first), changes under `deploy/compose-edge` that are not committed, the tools (`openssl`,
`sha256sum`, `git`, `ss`), the edge home, and that the port is free. Such a refusal changes nothing. The steps by hand
follow.

### One server by hand

Create the network once, before either side joins it:

```sh
docker network create --internal --subnet 172.31.251.0/24 prisma-edge-link
```

Then, on the edge side:

```sh
/srv/edge-kit-1/compose-edge/setup install --kit /srv/edge-kit-1 \
  --sums <the sum the internal server printed> \
  --relay-addr 172.31.251.20 \
  --front-cert /etc/ssl/edge.example.com/fullchain.pem --front-key /etc/ssl/edge.example.com/privkey.pem \
  --publish 192.0.2.10
```

`--sums` ties the first install to the kit made on your internal server. setup then pins the kit signing key and the
anchor signers in its home. Every later kit must be signed with the same key and name the same signers.

| Option | Meaning |
|---|---|
| `--relay-addr` | the address the relay connects from: one server, the relay's one address on `prisma-edge-link` (172.31.251.20 unless set otherwise inside); two hosts, the internal server's address as the edge host sees it, or its network up to a /24, never an address of the edge host |
| `--publish`, `--port` | where the front listens on this host (default `127.0.0.1:443`; change it later with `setup publish`, "Moving the front to another address or port") |
| `--upstream-proxy CIDR` | a company proxy in front of the front, believed for the client address (repeatable; default: none; "Behind a company proxy") |
| `--proxy-protocol` | the upstream proxies name the client with a PROXY protocol header instead of `X-Forwarded-For` |
| `--home DIR` | state, the checked kit and `.env` (default `~/prisma-memory-edge`; as root `/var/lib/prisma-memory-edge`) |
| `--check` | run the checks only, on the kit where it is; nothing is written or loaded |
| `--allow-database-on-front-address` | two hosts only: accept a kit that publishes edge-pg on the `--publish` address (see "Two hosts") |

What setup checks before it loads anything, and refuses (exit 3) when one fails:

1. the kit folder holds plain files and folders only, nothing that group or others can write, and secrets readable
   by you only. setup then copies the **whole kit**, images included, into a new folder of its home that only you can
   read, and every later check and every later use reads that copy only (`--check` reads the kit where it is);
2. the copy holds only the files of format `prisma-edge-kit/1`;
3. `KIT.sig` verifies over `SHA256SUMS` (which must end in a line feed) with the kit signing key: on the first
   install the kit's own `kit-signing.pub`, and the sum of `SHA256SUMS` must equal `--sums`; on every later install
   the key pinned at the first one, never the kit's copy, and the anchor signers must equal the pinned ones;
4. every file matches its sum, and the files are exactly the ones listed;
5. the kit's `seq` is newer than the installed one, and its anchors serial is not lower; a stored `seq` or serial that
   is not a number is a refusal;
6. the anchors and signers match their sums in `KIT`; each image archive holds exactly one image, under exactly the
   name `KIT` gives it, with the id `KIT` names, and nothing else;
7. `--relay-addr` fits the link mode; the front certificate is valid for the external name, matches its key, and does
   not expire within a day; the address range `172.31.250.0/24` overlaps no Docker network; the link network exists
   and is internal; nothing listens on `--port` (checked with `ss`; without `ss` setup refuses), unless a container of
   `prisma-edge` already runs.

A refusal before the copy changes nothing. A refusal after it keeps the copy as `kit/refused-<time>` in the home and
says so: it holds the kit's secrets, like the kit itself, so delete it when you no longer need it.

Then the checked copy becomes `$HOME/prisma-memory-edge/kit/<seq>-<time>`; the images are loaded from it and their
archives dropped from it. setup writes `.env` (no secret in it), places the keys, starts edge-pg, runs the schema step
and starts edge-mcp, edge-auth and the front. Every compose call uses `--pull never` and `--no-build`.

## Two hosts

This is the production mode. The two-host mode was tested in this release: the install, an upgrade of both
hosts, sign-in links and the uniform "not found" at the root through an upstream proxy. Writing from outside was exercised end to end on one host, not on two; the connectors of hosted assistants were
not tried against the live services ([what is proven](../../docs/external-server.md#what-is-proven-in-this-release)).

With a kit made by `setup edge-link init --edge-address 192.0.2.10 [--edge-pg-port 5432]`, edge-pg is published on
that address and port of the edge host, and on nothing else. It is the only member of its own network (bridge
`pm-edge-link`, `172.31.252.0/24`, no outgoing NAT). setup refuses the kit if the address is not one of this host's
addresses. The internal server's relay connects out to it through its link-egress service. TLS runs end to end from
the relay to edge-pg, and the relay pins edge-pg's certificate.

Install as above, with `--relay-addr` set to the address the internal server's connections arrive from (its address,
or the address of the NAT in between). Three things then decide who reaches edge-pg:

1. **The host rule.** It admits only the internal server. `install`, `upgrade` and `status` print it with a warning
   line and the command that holds it; run that command as root **before** the internal server's relay first
   connects: until the rule is in place, edge-pg's port answers everyone who reaches that address. The rule:

   ```sh
   iptables -I DOCKER-USER -o pm-edge-link -p tcp --dport 5432 ! -s 198.51.100.7/32 -j DROP
   ```

   `prepare-host.sh` of the release (it is not in the kit) applies it and records it, and loads it again at every
   start of the Docker guard and of Docker, a reboot included (block `hostrules`,
   [deploy/host/README.md](../host/README.md)):

   ```sh
   sudo bash deploy/host/prepare-host.sh --only hostrules --hold edge-db=198.51.100.7
   ```

   Docker publishes ports past the host firewall, so a firewall rule alone (`ufw`, `firewalld`) does not do this.
   Check it from a third host, neither the internal server nor the edge host: `nc -vz -w 3 192.0.2.10 5432` must not
   connect, before and after a reboot of the edge host.
2. **pg_hba of edge-pg.** Only the four relay roles may connect, only from `--relay-addr`, over TLS, with the client
   certificate of the role and its SCRAM password.
3. **The relay's pin.** The relay checks edge-pg's certificate against the pin in the anchors.

Open the published port in the network between the two hosts for the internal server only. The edge host needs no
other way in from the internal server.

**The last step, on the internal server.** This host cannot call the internal server, so it cannot open the external
access: after `install`, its last line names the last step, on the memory's server:
`deploy/compose/setup edge-link open` (after an `upgrade` the same line says it applies if the access is not open
yet). It opens the export of the open records and sign-in from outside as far as the
product allows and says what is still missing. Skip it to keep the access closed; an administrator can also open it in
the panel ([the external server](../../docs/external-server.md#what-is-still-closed-and-why)).

Give edge-pg an address the internet does not reach (a second interface or a private address). setup refuses a kit
whose link address is the front's `--publish` address, unless you pass `--allow-database-on-front-address`; then the
host rule is the only thing between the internet and PostgreSQL's handshake.

## Behind a company proxy

The built-in front is always there, because it is what keeps the edge processes off any network with a way out.
Make the keys with `setup edge-link init --front builtin`. setup refuses a kit whose anchors trust any address other
than the front's (`172.31.250.2/32`), because every request reaches the edge processes from the front. A company
reverse proxy (a DMZ proxy, a load balancer) therefore goes **in front of the front**, and the front is told to believe
it:

```sh
setup install … --upstream-proxy 198.51.100.4 --upstream-proxy 198.51.100.5   # header mode: X-Forwarded-For
setup install … --upstream-proxy 198.51.100.0/29 --proxy-protocol             # or the PROXY protocol (v1 or v2)
setup upstream --upstream-proxy 198.51.100.4 [--proxy-protocol] | --none     # change it later (recreates the front)
```

- **Which address to list.** List the address the front sees the proxy connect from. That is the proxy's own address
  when it reaches `--publish` over the network. With `--publish 127.0.0.1` and a proxy on the same host, it is the
  gateway of the bridge `pm-edge-public`. At most 16 entries, each with a prefix of /8 or longer.
- **What the front does with it.**
  - Header mode: only for connections from a listed address, the client is the rightmost address in their
    `X-Forwarded-For` that is not itself listed.
  - PROXY protocol mode: only a listed address may open the connection with a PROXY header, and its source address is
    the client. Any other peer's connection is never read for a header, so a header it sends breaks its own TLS.
    `X-Forwarded-For` is then believed from no one.
  - From every other peer, forwarded headers are ignored and the peer itself is the client.
  - Either way, the edge processes get exactly one address in `X-Forwarded-For`. `Forwarded`, `X-Real-IP`,
    `X-Forwarded-Host` and `X-Forwarded-Port` are removed.
  - With no `--upstream-proxy` (the default), no upstream is believed.
- **Why it matters.** Without the list, every agent appears to come from the proxy's address. The limits per address
  then count all agents together, and the "new network for a connection" alarm never fires.
- **TLS between the proxy and the front.** The proxy does not end TLS for the front's routes as a separate site. It
  either:
  - opens a new TLS connection to the front, checking the front's certificate for the external name (give the
    front a certificate your proxy trusts, `--front-cert`/`--front-key`), and adds `X-Forwarded-For`; or
  - passes TCP through unchanged with a PROXY header in front (`--proxy-protocol`), so TLS runs from the agent to the
    front.

  The front never accepts plain HTTP. Requests to it must carry the external name as the TLS server name and as
  `Host`.
- **Paths.** Every route lives under a sign-in link that is not public: `/k/<code>/…` or `/t/<code>/…`, or the link
  inserted after a well-known name (`/.well-known/<name>/k/<code>…`). If your proxy filters paths too, use the route
  table of `contracts/edge/routes.yaml` in those forms:
  - `edge-auth`: `P/oauth/*`, `P/account*` and the authorization-server metadata;
  - `edge-mcp`: `P/mcp`, the protected-resource metadata, `P/api/v1/skill/prisma-memory*` and `P/api/v1/originals/*`.

  The bare root paths of the authorization server (`/oauth/authorize`, `/oauth/token`, …) are routed only when a client
  of the anchors discovers at the host root (setup then writes `EDGE_ROOT_DISCOVERY=on`). Everything else is answered by
  the front with the same 404 the edge processes give to a path they do not know.
- **Logs of your proxy.** The link is not public (whoever holds it can try passwords against it, and an organisation
  connector's link is kept as secret as a password) and stands in the path, in `Referer`, in `Location` and in the
  `WWW-Authenticate` header of every 401. Your proxy must not log the path or the query, nor those headers (log the method,
  the status and the client address). The front's own access log keeps only the method, the client address, the route
  name, the status, the size and the duration.
- **The host firewall.** Admit only the proxy to the published port (the Docker guard of `prepare-host.sh` from the
  release, `--admit <address>:<port>`). A listed address that anyone else can use would let them name any client.

## Upgrade and status

```sh
/srv/edge-kit-3/compose-edge/setup upgrade --kit /srv/edge-kit-3       # the setup of the NEW kit
~/prisma-memory-edge/kit/<seq>-<time>/compose-edge/setup status
~/prisma-memory-edge/kit/<seq>-<time>/compose-edge/setup restart
```

Run `upgrade` with the setup that comes in the new kit: an installed setup of an earlier version does not know the
files a newer kit carries (the keys of calls from outside, for one) and refuses the kit for them. Upgrade this host in
the same window as the internal server: from the moment the internal server's link services run the new version until
this host runs its kit, this host refuses every call (`edge_off`), reads and sign-in included
([the external server](../../docs/external-server.md#upgrading)). On one server,
`deploy/compose/setup edge-link one-server-upgrade` on the internal server, after its `setup upgrade`, makes the new kit
and runs this upgrade from it in one command.

`upgrade` makes every check of the install against the pinned keys. It loads the new images, stops the edge
processes, places the new keys and starts the new version. If a step after the stop fails, it puts back the previous
`.env`, places the previous kit's keys again and starts the previous images by their tags. It does **not** restore the
database: the volume is kept as it is, and if the new schema step already ran, the previous version starts on the
changed schema. When the previous version does not accept it (its processes exit, `status` shows them restarting),
rebuild the copy ("Rebuilding the copy"); the internal server sends every open record again. `status` prints the version, the kit `seq`, the anchors serial,
the kit key fingerprint, the link and the state of each service. It never prints a secret. `restart` places the keys of
the installed kit again and starts everything in order.

### After a restart of Docker or a reboot

edge-pg and the front restart with Docker. edge-mcp, edge-auth and edge-logpump restart only after a failure (a
process that refuses its keys must not loop), so after a restart of Docker or a reboot they stay stopped until
`setup boot` runs:

```sh
~/prisma-memory-edge/kit/<seq>-<time>/compose-edge/setup boot
```

It starts edge-mcp, edge-auth and edge-logpump (only when its pipe exists) when their containers exist and do not run,
and nothing else: no kit, no key, no schema, no setting. It starts them only while edge-pg and the front run: Docker
may still be starting those when boot runs, so boot waits for them up to 180 seconds, then starts nothing and says so.
A host stopped with `docker compose -p prisma-edge stop` therefore stays stopped. It prints one line per process it
starts, nothing when all run, and exits 1 when one does not start (a process without a container: `setup restart`). To have it run at every start of Docker,
install the boot unit once as root with `prepare-host.sh` of the release; `install`, `upgrade` and `status` print the
command with this home. For an external part installed by the account `user` in `/home/user/prisma-memory-edge`:

```sh
sudo bash deploy/host/prepare-host.sh --only boot --boot-user user --boot-edge /home/user/prisma-memory-edge
```

On one server the same unit also starts the internal server's link services: name both, `--boot-inner` and
`--boot-edge`, or run it once for each (a run keeps the other entry).

### Moving the front to another address or port

```sh
~/prisma-memory-edge/kit/<seq>-<time>/compose-edge/setup publish --publish 192.0.2.10 [--port 8443]
```

`publish` takes an IPv4 address of this host, `0.0.0.0` or a loopback address, and a port (the one in use when
`--port` is not given). It refuses an address this host does not have, a port another program listens on, and on two
hosts edge-pg's own address, or `0.0.0.0` (which includes it), unless `--allow-database-on-front-address` is given
in that run; a front that moves off edge-pg's address no longer carries that acknowledgement. It writes the new values
into `.env` and recreates the front alone. The front must then run and publish the new address and port. Otherwise, and
also when the run is interrupted (Ctrl-C, a closed session), the previous `.env` is put back and the front is recreated
with it; `publish` says whether the front then runs on the previous address, or what to run when it does not, and
exits 1. The same command run again on the pair `.env` already names looks at the front and recreates it when it
does not run on that pair. On success it prints the new line `front: https://NAME on ADDR:PORT`. After a change of
address or port, a host prepared with the Docker guard of `prepare-host.sh` admits nobody to the new pair until its
block firewall runs again with `--admit ADDR:PORT` (for `0.0.0.0`, the address agents reach) in place of the old pair,
together with all the other `--admit` options of that host: each run replaces the whole list. `publish` prints that
line, except for a loopback address.

setup never deletes a kit folder or a volume. Remove the kit folders under `kit/` that you no longer need; each holds
a copy of the edge's keys.

### Checking the closed root

Every route of the external server lives under a sign-in link (`contracts/edge/links.md`); the host root answers only
"not found". To check without a person, from outside this host:

```sh
curl -si https://edge.example.com/mcp          # 404, the body "Not Found", no other content
curl -si https://edge.example.com/.well-known/oauth-protected-resource/mcp   # the same 404
```

and `compose-edge/setup status` shows the version and `seq` of the installed kit.

### Rolling back

To go back to the version before, together with the internal server
([the external server](../../docs/external-server.md#rolling-back)): the internal server makes a kit of the earlier
version, and this host installs it with the setup of the **installed** (newer) version:

```sh
~/prisma-memory-edge/kit/<seq>-<time>/compose-edge/setup upgrade --rollback --kit /srv/edge-kit-back
```

`--rollback` stops the edge processes, takes the database schema back one version with the rollback files of the
installed version (`edge-schema down`, in its own edge-pg image) and then installs the earlier kit as an upgrade does.
The step back from this version changes no table (schema 7 → 6): calls from outside still queued here stay queued; the
internal server keeps the record of each call.
If the schema step or the start fails, the installed version lays its schema again and starts again.

The installed version carries the rollback files of its own schema step only, so `--rollback` goes back exactly one
version, and no further back than 0.3.1.
An installation that goes back to 0.1.x stops this host instead (`docker compose -p prisma-edge stop`).

## Changing the trust root

A kit signed with another key, or naming other anchor signers, is refused. To accept a new root after a deliberate
change on the internal server:

1. compare the new `kit-signing.pub` and `etc/anchor-signers.pub` with what the internal server shows
   (`deploy/compose/setup edge-link status`);
2. replace `state/kit-signing.pub` and `state/anchor-signers.pub` in the home with them;
3. run `setup upgrade`.

## Rebuilding the copy

The copy in edge-pg can always be sent again from inside; it is never backed up. To start from an empty database
(for example after a schema change that the existing database does not accept):

1. `docker compose -p prisma-edge stop`;
2. `docker volume rm prisma-edge_edge_pg_data`;
3. `setup restart`: it places the keys of the installed kit again, creates the database and its schema, and starts
   the processes.

The relay then loads every open record again.

## Egress log (optional)

`edge-mcp` and `edge-auth` have no route out at all. The front has one network with a way out (`public`, the
bridge `pm-edge-public`), so a captured front could try to open connections. These host steps, run as root, log and
refuse every new connection the front starts, and `edge-logpump` writes them to the edge log. The internal server
then pulls them and raises an alert.

1. Log and refuse new connections from the front, both to other networks and to this host (`-I` puts each rule at the
   top, so the log rule ends up above the refusal):

   ```sh
   iptables -I DOCKER-USER -i pm-edge-public ! -o pm-edge-public -m conntrack --ctstate NEW -j DROP
   iptables -I DOCKER-USER -i pm-edge-public ! -o pm-edge-public -m conntrack --ctstate NEW -m limit --limit 10/min \
     -j LOG --log-prefix "memory-edge-egress: "
   iptables -I INPUT -i pm-edge-public -m conntrack --ctstate NEW -j DROP
   iptables -I INPUT -i pm-edge-public -m conntrack --ctstate NEW -m limit --limit 10/min -j LOG --log-prefix "memory-edge-egress: "
   ```

   `prepare-host.sh` of the release applies the same rules and keeps them: it records them and loads them again at
   every start of the Docker guard and of Docker, a reboot included (block `hostrules`, in chains of its own;
   `--check` says whether they are in force):

   ```sh
   sudo bash deploy/host/prepare-host.sh --only hostrules --hold front-egress
   ```
2. Make the pipe the pump reads. It belongs to the pump's uid, and only the root feeder writes to it:

   ```sh
   install -d -m 0755 ~/prisma-memory-edge/run/egress
   mkfifo -m 0600 ~/prisma-memory-edge/run/egress/kernel.fifo
   chown 62003:62003 ~/prisma-memory-edge/run/egress/kernel.fifo
   ```

3. Feed the kernel log into the pipe with a root service, for example `/etc/systemd/system/prisma-edge-egress.service`:

   ```ini
   [Unit]
   Description=Kernel log for the external server's egress pump
   After=docker.service
   [Service]
   ExecStart=/bin/sh -c 'exec journalctl -k -f -o json --since now >/home/USER/prisma-memory-edge/run/egress/kernel.fifo'
   Restart=always
   [Install]
   WantedBy=multi-user.target
   ```

   `systemctl enable --now prisma-edge-egress`.
4. Run `setup restart`. From now on setup starts `edge-logpump` whenever the pipe exists: on install, upgrade and
   restart.

The pump only sees the destination network, coarsened to /24, plus the protocol and port, and it writes at most one
line per network a minute. It can call one database function and nothing else. When the pipe closes, the pump exits
and Docker starts it again, up to five times in a row; after that, `setup restart`.

## Known limits of this release

- **Link mode is fixed per install.** An upgrade refuses a kit with the other link mode. There is no supported move
  between one server and two hosts yet.
- **One server shares a host.** The external part and the internal server share one kernel, one Docker and one
  administrator account, with no network firewall between them; two hosts are recommended.
- **Outgoing traffic of the front.** With NAT switched off, the front cannot reach the internet. It can still reach
  addresses of this host; on one server those include the internal server's published ports. Apply the INPUT and
  DOCKER-USER rules of "Egress log" (step 1); on one server setup prints them, with the `prepare-host.sh` command that
  holds them, after install and upgrade and in `status`; on a production host they are a prerequisite.
- **The front's port** must be free: install refuses when something listens on it (`ss`), unless `prisma-edge` runs.
- **The published port** passes the host firewall as every Docker port does. Use the Docker guard of
  `prepare-host.sh` from the release (`--admit <address>:<port>`) to decide who may reach it.
- **The egress log and the host rules** need root on the host (see "Egress log" and "Two hosts"); setup does not do
  these steps, `prepare-host.sh` of the release does.
- **One external server per host:** the address range `172.31.250.0/24` and the project name `prisma-edge` are fixed.
