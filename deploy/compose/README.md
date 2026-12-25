# deploy/compose — the public install

One compose file, `compose.yaml`, run by `deploy/compose/setup`, the command that installs. `setup` writes `.env`
next to the file, creates the directories and secret files under `MEMORY_HOME`, builds the images on this machine, or
loads them from an offline kit with `--offline KIT`, and starts the stack. Every variable is described in
`.env.example`.

Docker Compose **2.40.3** is the minimum known to work, tested with the distribution's client. `setup` requires
2.40.3 or newer. This version honors `create_host_path: false` at runtime but omits it from `config --format json`;
read that key in `compose.yaml` itself.

Once `setup` has run, this command starts the stack by hand. On a new server run `setup` first: it makes `.env`, the
home directory and the secrets that the command needs.

```bash
docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml --env-file deploy/compose/.env up -d
```

Without `.env` Compose stops at once, because the file that `--env-file` names is missing; with an incomplete `.env` it
stops on the first missing variable (`MEMORY_INSTANCE_ID`, `MEMORY_HOME`, `MEMORY_UID`, `MEMORY_GID`,
`MEMORY_VERSION` have no default). It does not create root-owned directories. It does not check what the secret files
hold: `setup` does, before it starts the stack.
Do not add a `compose.override.yaml` or a second `-f`: `setup` refuses an override file, because one could silently
widen what is published.

## Services

| Service | Image | Networks | Published | Mounts under `MEMORY_HOME` |
| --- | --- | --- | --- | --- |
| `db` | `prisma-memory-db` (pgvector + `memory-schema` + own `pg_hba.conf`) | `db` | — | `data/pg`, `run/pg`, `secrets/db` (ro) |
| `migrate` (job) | `prisma-memory-db` | none (`network_mode: none`) | — | `run/pg`, `secrets/migrate` (ro) |
| `s3` | versitygw, pinned by digest | `s3` | — | `data/s3`, `data/s3-iam`, `secrets/s3` (ro) |
| `gateway` | `prisma-memory-app` | `db`, `s3`, `models`, `egress` | `${MEMORY_PUBLISH_ADDR:-127.0.0.1}:${GATEWAY_PORT:-8080}` → 8080 | `run/admin`, `run/workplace`, `run/cli`, `secrets/gateway` (ro), `data/guard` (ro) |
| `workers` | `prisma-memory-app` | `db`, `s3`, `models`, `egress` | — | `secrets/workers` (ro), `data/audit-ship` |
| `web` | `prisma-memory-web` (panel and workplace; the workplace alone with `ADMIN_PORT`) | `webpub` | `${MEMORY_PUBLISH_ADDR:-127.0.0.1}:${WEB_PORT:-8081}` → 3000 | `run/admin` (ro; with `ADMIN_PORT` the empty `run/admin-off` instead), `run/workplace` (ro) |
| `web-admin` (profile `admin-port`) | `prisma-memory-web` (the panel alone) | `adminpub` | `${MEMORY_PUBLISH_ADDR:-127.0.0.1}:${ADMIN_PORT:-8082}` → 3000 | `run/admin` (ro) |
| `demo-models` (profile `demo`) | `prisma-memory-demo-models` | `models` | — | — |

- **Order of start:** `db` healthy → `migrate` applies the schema and exits 0 → `gateway` and `workers` → `web` once the
  gateway is healthy (`/livez`). `migrate` runs on every `up`. Run on an existing database, it finds every fresh step
  already applied, sets the role logins again and exits 0. A failure there keeps the gateway down instead of starting
  new code on an old schema.
- **The superuser** is reachable only on the database's unix socket (`run/pg`), which only `db` and `migrate` mount.
  No network line of `pg_hba.conf` names `postgres`.
- **Networks:** `db`, `s3` and `models` are internal (no way out). `egress` carries the gateway port and the way out to
  model providers and connectors. `webpub` carries only the web port and `adminpub` only the admin port, both with no
  outbound NAT. `web` and `web-admin` share no network with the gateway or with each other: they talk to the gateway
  through the workplace and admin unix sockets (`web-admin` through the admin socket only; with `ADMIN_PORT`, `web`
  through the workplace socket only). The gateway therefore sees the panel's
  requests on its internal channel, even in profile `internet`, where only loopback counts as internal. Every network is
  IPv4 only.
- **Secrets:** one directory per service, read-only at `/run/credentials` (`CREDENTIALS_DIRECTORY`). `web` has none.
  `s3` reads its two root keys with a small shell entrypoint into the process environment, not into `environment:`.
  The two storage account pairs stay in `secrets/setup` on the host and are mounted nowhere. Back up
  `MEMORY_HOME/secrets`: without `settings-key-1` the encrypted settings cannot be read.
- **Free space:** the gateway measures free space on `data/guard`, an empty directory on the filesystem of
  `MEMORY_HOME`. It stops accepting files when under 10 % is free. The data itself is not mounted into the gateway,
  because every container runs as the same uid.

## Rules every service follows

Read-only root, `cap_drop: [ALL]`, `no-new-privileges`, tmpfs `/tmp`, `pids_limit`, a memory limit from `.env`,
json-file logs 20m × 5, one `user: ${MEMORY_UID}:${MEMORY_GID}` (never root). Nobody uses the host network, the
host's namespaces, `privileged`, `cap_add`, devices or the Docker socket. There is no named volume, no mount of this
clone, no `env_file`, no `secrets:` / `configs:` block, and no secret value anywhere in the file. There are two
exceptions: `db` has `shm_size`; `migrate` has `restart: "no"` and `network_mode: none`.

A new service, including a module profile such as document processing or speech, takes the same anchor and follows
the same rules.

## Compose environment variables

`.env.example` lists every variable that `compose.yaml` reads. This table explains the instance name, the limits that
`setup` writes into `.env` when it sizes the install for the server's memory, and one limit that `setup` leaves to its
default.

| Variable | Explanation |
| --- | --- |
| `MEMORY_INSTANCE_NAME` | Display name used when the schema job first creates the instance. Defaults to `Prisma Memory`. |
| `MEMORY_MEM_DB` | Container memory limit for `db`. |
| `MEMORY_MEM_MIGRATE` | Container memory limit for the `migrate` schema job. |
| `MEMORY_MEM_GATEWAY` | Container memory limit for `gateway`. |
| `MEMORY_MEM_WORKERS` | Container memory limit for `workers`. |
| `MEMORY_MEM_WEB` | Container memory limit for `web`. |
| `MEMORY_MEM_S3` | Container memory limit for `s3`. |
| `MEMORY_MEM_DEMO_MODELS` | Container memory limit for `demo-models` in the `demo` profile. |
| `MEMORY_HEAP_GATEWAY` | Node.js old-generation heap limit for `gateway`, in MiB. |
| `MEMORY_HEAP_WORKERS` | Node.js old-generation heap limit for `workers`, in MiB. |
| `MEMORY_HEAP_WEB` | Node.js old-generation heap limit for `web`, in MiB. |
| `MEMORY_PG_SHARED_BUFFERS` | Memory allocated to PostgreSQL shared buffers. |
| `MEMORY_PG_EFFECTIVE_CACHE_SIZE` | Estimate of cache available to the PostgreSQL query planner. |
| `MEMORY_PG_WORK_MEM` | Base memory limit for PostgreSQL query operations such as sorts or hash tables. |
| `MEMORY_PG_SHM_SIZE` | Size of the `db` container's `/dev/shm` filesystem. |
| `MEMORY_PG_MAX_CONNECTIONS` | PostgreSQL's `max_connections`. Defaults to 180; `setup` does not write it. |

The default of `MEMORY_PG_MAX_CONNECTIONS` covers the connection pools and the dedicated connections of every service
of this install, the external-server link included, with one process per service and one model connection test at a
time in the gateway. It leaves at least 13 connections free: 3 that PostgreSQL keeps for its superuser and at least 10
for backup, restore and an administrator's own sessions. Raise it only when you add something that connects to `db`.
Every open connection uses memory inside `MEMORY_MEM_DB`.

## Checks

On the server, Docker is enough to see what the running install publishes:

```bash
docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml --env-file deploy/compose/.env \
  ps --format '{{.Service}} {{.Ports}}' | grep -F -e '->'
```

It prints exactly two lines: `gateway` with `127.0.0.1:8080->8080/tcp` and `web` with `127.0.0.1:8081->3000/tcp`,
or the publish address and the two ports that `.env` sets. With the panel on its own port the same command prints a
third line, `web-admin` with `127.0.0.1:8082->3000/tcp` or the `ADMIN_PORT` of `.env`: `ps` lists every running
container of the install, whatever its profile. Any other line, or another address, is a finding: stop
the stack with the same `docker compose` options and `stop`, then compare `compose.yaml` and `.env` with this tree.

The resolved configuration holds no secret. To compare it with the tables above, render it on the server:

```bash
docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml --env-file deploy/compose/.env \
  config --format json > compose.json
```

Look in it at what this page promises for every service: the two published ports and nothing else, the mounts of
the table, the networks, `read_only`, `cap_drop`, `security_opt`, `user`, and no `env_file`, `secrets` or `configs`
block.

## Profiles and closed networks

`MEMORY_DEPLOY_PROFILE=internet` is the default and the only value `setup` writes without `--profile internal-http`.
An `internal-http` install treats RFC 1918 and ULA client addresses as internal. It also inherits the softer handling
of zoned IPv6 addresses outside `internet`. No such address can reach the gateway on this
file's IPv4-only networks, but it is a difference from `internet`, written here on purpose.

The gateway port is 8080 unless `GATEWAY_PORT` says otherwise. Until a public address is configured (the settings
`access.cloud_agent_base_url` or `access.public_base_url`, see
[Protected settings](../../docs/installation.md#protected-settings)), links the gateway writes into answers name port
8080. With another port `setup` prints a warning line. `setup` never writes `MEMORY_PUBLIC_URL` or
`MEMORY_TRUSTED_PROXIES`; only the overlay `compose.proxy.yaml` of the TLS front
([deploy/front/README.md](../front/README.md)) passes them to the gateway.

## The admin panel on its own port

By default the panel (`/admin…`) and the workplace are one process on one port, `WEB_PORT`. With `ADMIN_PORT` the
panel gets a port of its own, so that a firewall can open it to a narrower network than the workplace:

```bash
deploy/compose/setup --admin-port 8082
```

- `setup` writes `ADMIN_PORT=8082`, `MEMORY_PANEL_URL=http://<MEMORY_PUBLISH_ADDR>:8082` and an empty
  `MEMORY_WEB_ADMIN_URL=` into `.env` and starts the
  compose profile `admin-port`: the service `web-admin`, a second process of the web image in the role `panel`. The
  port is published on `MEMORY_PUBLISH_ADDR`, like the web port, with the same rules (`127.0.0.1` unless the profile
  is `internal-http`).
- `web` then runs in the role `workplace`. Every panel page, the panel's sign-in, its first-run page and its routes
  answer `404` there, with no mention of another address. The only redirect is the one every path with a trailing
  slash gets: `/admin/` answers `308` to `/admin`, exactly as `/no-such-page/` answers `308` to `/no-such-page`, and `/admin` then
  answers `404`. `web-admin` answers `404` to every
  workplace page and workplace route. The process decides by its role, which comes from its environment, not from
  the request: a `Host` or `X-Forwarded-*` header cannot move a request to the other side. `web-admin` reaches the
  gateway only through the admin socket. `web` gets no admin socket at all: no admin address (`MEMORY_WEB_ADMIN_URL`
  is empty) and, where the socket's directory was, the empty directory `run/admin-off`; the check of the resolved
  configuration refuses the layout otherwise.
- `MEMORY_PANEL_URL` is the panel's address as a browser opens it. The workplace names it only to a signed-in person
  who holds an administrator role (an "Admin panel" item in the menu) and on the way back from "View as"; never on the
  sign-in page, an error page or to a visitor who is not signed in. The links in administrators' mail name it too.
  Put your own address there when the panel is reached by another name or through a TLS proxy of your own, for example
  `MEMORY_PANEL_URL=https://admin.example.com`, then run `setup` again. Without it the workplace shows no link into
  the panel.
- The panel links back to the workplace through the setting `access.workplace_url`. Set it in the panel (Settings),
  or the "View as" pages open `/` of the panel's own port, which answers `404`. The panel's sign-in page links to
  the workplace's sign-in on that address only for a browser that already holds a panel session (before sign-in the
  panel cannot read the setting); otherwise it shows no link to the workplace.
- The value must differ from `GATEWAY_PORT` and `WEB_PORT` and be free; `setup` refuses anything else and changes
  nothing.
- A plain `docker compose … up -d` must name `--profile admin-port` while `ADMIN_PORT` is set. Without it `web` serves
  the workplace alone and the panel answers nowhere; nothing is exposed, but you cannot sign in to the panel until
  `setup` (or `up` with the profile) runs.

A network example with documentation addresses: the server is `192.0.2.10`, the workplace is for the office network
`198.51.100.0/24` and the panel for the administrators' network `203.0.113.0/28`.

```bash
deploy/compose/setup --profile internal-http --publish 192.0.2.10 --admin-port 8082
# the summary prints the three published pairs: 192.0.2.10:8080 (keys of scripts and services), :8081 (workplace), :8082 (panel)
```

Then let the office reach `192.0.2.10:8080` and `192.0.2.10:8081`, and let only `203.0.113.0/28` reach
`192.0.2.10:8082`. On the server, the Docker guard of `deploy/host/prepare-host.sh` does that: the panel's pair goes
in `--admit-admin`, and `--admit-admin-from` gives it the administrators' network alone (without it, the pair is
admitted from the networks of `--admit-from`, like the other two):

```bash
sudo bash deploy/host/prepare-host.sh --only firewall --admit 192.0.2.10:8080,192.0.2.10:8081 \
  --admit-from 198.51.100.0/24 --admit-admin 192.0.2.10:8082 --admit-admin-from 203.0.113.0/28
```

A network firewall in front of the server can hold the same split. Inside the product, `admin.networks` (`["203.0.113.0/28"]`) also refuses administrators' sign-in through the
identity provider from any other network.

**OpenID Connect for administrators.** The panel's callback is `<MEMORY_PANEL_URL>/admin/login/callback`. Register it
as a redirect URI of the panel's client at the provider and set the setting `admin.oidc_redirect_uri` to it. The
workplace's own callback (`oidc.redirect_uri`, `/auth/oidc/callback` on the workplace address) does not change. If the
panel and the workplace share one client, the client needs both redirect URIs. WebAuthn keys of administrators are
bound to the panel's origin: list `MEMORY_PANEL_URL` in `admin.webauthn_origins` and its host name in
`admin.webauthn_rp_id`.

**Cookies.** Browsers do not separate cookies by port: on one host name the workplace's and the panel's cookies are
sent to both ports. Each process reads only its own (the panel's cookie is scoped to `/admin`, which the workplace
answers with `404`), so this is harmless; give the panel a host name of its own if you want the browser to keep them
apart.

**Switching an existing installation.** Run `deploy/compose/setup --admin-port 8082` in the folder of the
installation, with the same tree it runs. `setup` adds the three keys to `.env`, checks that the port is free and
recreates `web` in the role `workplace` next to the new `web-admin`; data and secrets are not touched. To go back to
one port, remove `web-admin` (`docker compose … --profile admin-port rm -sf web-admin`), remove `ADMIN_PORT`,
`MEMORY_PANEL_URL` and `MEMORY_WEB_ADMIN_URL` from `.env` and run `setup` again; while a `web-admin` container of
the installation is left, `setup` refuses and names the command that removes it. `setup upgrade` keeps whatever `.env` says: an installation with
one port keeps one port.

A switch in either direction signs everybody out: every session of the panel and of the workplace ends, and
administrators and people sign in again (their pages say the session has expired). Data and accounts stay. A plain
`setup` run that changes nothing, or a restart of the gateway, keeps the sessions.

## Stop and start

From the root of the clone, this stops the install; its data, its secrets and its images stay:

```bash
docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml --env-file deploy/compose/.env stop
```

For an install made with `--demo`, put `--profile demo` before `stop`, or the model simulator keeps running. The
command acts on the install of this clone only, the one its `.env` names. A stopped install stays stopped after a
reboot of the server; a running core starts again when Docker starts.

The link services of the external part (`setup edge-link up`) restart only after a failure: a service that exits
without its keys must not loop. After a restart of Docker or a reboot the ones that do not run wait for
`deploy/compose/setup edge-link boot`. Once boot has seen the core running, it requests starts for eligible services its
snapshots show as present and not running. On two servers it requests `link-egress` first, then the relay, then the
remaining services. It builds nothing, makes no key and changes no setting. It starts them only while the core (`db`,
`gateway`) runs: Docker may still be starting the core when boot runs, so boot waits for it up to 180 seconds, then
starts nothing and says so; a stopped install therefore stays stopped. When the start command for the relay fails it
makes at most one attempt to free the relay's address (the repair), and only when its checks find a link container that
holds it (the holder), [the guide](../../docs/external-server.md#when-the-relay-does-not-run-after-a-restart). When the
checks pass, the repair requests a stop of the holder, requests a start of the relay only if the stop returned 0, and
requests a start of the holder in either case. If the repair reaches its final report, it prints the command results and
the three observations. A command can fail or have no effect. Interruption can leave the holder stopped without a final
report. Boot is quiet when its first checks find all the link services running. It reports its start commands, prints up
to 20 lines from a failed command and reports any repair as described in the guide. After the pass, boot returns 1 if it
reached a service absent from the container snapshot, or if any start command failed, disregarding only the failed relay
start for which the repair returned 0. Otherwise it returns 0. After `setup edge-link down` the services stay stopped, a
restart and `setup upgrade` included, until `setup edge-link up`. To have boot run at every start of Docker, install the
boot unit once as root (`setup` and `setup edge-link up` print the command with this install's values;
[deploy/host/README.md](../host/README.md)). For an install made by the account `user` in `/home/user/prisma-memory`:

```bash
sudo bash deploy/host/prepare-host.sh --only boot --boot-user user --boot-inner /home/user/prisma-memory/deploy/compose
```

To start it again, run `deploy/compose/setup` again with the options of the install. It keeps the data, the secrets
and `.env` that exist, builds the images again, starts the stack and checks the storage isolation again, as on the
first run.

## A second install on one server

Every install has its own copy of the code, its own name, its own home and its own two ports. The name gives the
compose project `prisma-memory-<name>`: `setup` writes `core` unless `--instance NAME` gives another one (1 to 63
characters, starting with a lowercase letter or digit, followed only by lowercase letters, digits, `_` or `-`). Without
`--instance`, the second copy is refused: the project `prisma-memory-core` belongs to the first copy, and the refusal
names `--instance NAME`.

Before the first run of the second copy, write its two ports into its `deploy/compose/.env`. Group and others must
have no access to the file (the command below creates it with mode 0600 when it does not exist yet), and `setup` adds
the other keys. Then run
`setup` with a name and a home of its own. From the root of that copy:

```bash
(umask 077 && printf 'GATEWAY_PORT=8090\nWEB_PORT=8091\n' > deploy/compose/.env)
deploy/compose/setup --instance second --home ~/prisma-memory-second
```

`setup` refuses a home that the install of another copy owns (its file `.setup-tree` names that copy), and a folder
that is not an install's home but holds anything `setup` never makes there. Both refusals name `--home DIR`.

## The site folder

An organisation's own additions — site services in a compose project of their own (`prisma-site-<name>`), extra
trusted root certificates for the outbound TLS of the gateway and the workers, settings files and hooks — live in a
directory outside the clone, named once with `setup --site DIR` (`MEMORY_SITE_DIR` in `.env`). `setup` judges it on
every run, deny by default; the rules of the site services are in `site/check.awk`, and the two overlays it adds to
`compose.yaml` only when the folder needs them are `site/core-network.yaml` (the gateway joins the internal network
`site`) and `site/core-ca.yaml` (the certificate bundle). See [docs/site-folder.md](../../docs/site-folder.md).

## Where the external part runs

The external part, the only part agents connect to (this server signs no agent in; its gateway address serves keys
of scripts and services), runs on a second server (recommended) or on this one
(see [docs/external-server.md](../../docs/external-server.md)). The choice is `setup --servers one|two`, recorded as
`MEMORY_SERVERS` in `.env`; no container reads the key. Without the option and without the key, `setup install` asks
once when it runs in a terminal, after its checks; Enter alone leaves the choice open, and nothing is recorded then,
nor with `--yes`, `--check` or `setup upgrade`. An option against the key in `.env` is refused. Once the link of the
external part is set up, the key must agree with it (`EDGE_LINK_MODE` in `.env.edge-link`: `network` for one server,
`address` for two). The summary of `setup` says on the line after `Channel:` what is chosen and what comes next; on
one server that is `deploy/compose/setup edge-link one-server`, which opens the external access itself as its last step
(`--closed` skips it). On two servers the next line names the last step: `deploy/compose/setup edge-link open` on this
server once the kit's setup has run on the second server. After `setup upgrade` on one server,
`deploy/compose/setup edge-link one-server-upgrade` brings the external part to the new version; `setup upgrade` names
it before it asks to go on.
