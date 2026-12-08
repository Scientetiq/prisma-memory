# The site folder

An organisation that runs Prisma Memory often needs a few things of its own next to it: a small service that feeds
the memory from an internal system, the root certificate of its own certificate authority, a set of settings it
applies to every installation, a script that notifies a team after an upgrade. The site folder is the supported place
for them. It lives **outside the clone**, so a new release never touches it and the version of the installation never
becomes `-dirty` because of a local edit to a tracked file.

Without a site folder `deploy/compose/setup` behaves exactly as before; nothing on this page applies.

## Name it once

```bash
deploy/compose/setup --site /srv/prisma-site
```

`setup` writes `MEMORY_SITE_DIR=/srv/prisma-site` into `deploy/compose/.env` and uses it on every later run and on
`setup upgrade`. To add a site folder to an installation that runs already, run `setup --site DIR` with the other
options of the installation: it adds the key and keeps everything else. A `--site` that differs from the key in `.env`
is refused; edit the key to move the folder. To stop using a site folder, stop its services (below) and delete the
line from `.env`.

The path is absolute, made of letters, digits, `.`, `_`, `-` and `/`, and is the real directory, not a symbolic link
to it. It lies outside the clone and outside `MEMORY_HOME`, and neither of them lies inside it. Every parent directory
up to `/` belongs to root or to the user who runs `setup` and is writable by nobody else, unless it has the sticky bit
(as `/tmp` has): otherwise another user could put a different folder in its place after the checks.

## What it may hold

Everything is optional except the manifest. Anything else is refused (deny by default).

```text
/srv/prisma-site/
├── site.yaml            the manifest (required)
├── compose.site.yaml    site services
├── site.env             values for the site services (mode 0600)
├── ca/*.crt             extra trusted root certificates for the core's outbound TLS
├── provision/*.json     settings applied after every install and upgrade
├── hooks/post-install   run after every successful run of setup (install or re-run)
├── hooks/post-upgrade   run after a successful upgrade
├── modules/             build contexts and read-only files of the site services
├── README.md, .gitignore, .git/   for your own version control; not judged
```

Every file `setup` reads (`site.yaml`, `compose.site.yaml`, `site.env`, `ca/*.crt`, `provision/*.json` and the
Dockerfiles of site builds) is plain UTF-8 text: no NUL byte, no byte-order mark, nothing that is not valid UTF-8
(UTF-16 or UTF-32 would let a key pass unseen). Every entry belongs to the user who runs `setup`, is a plain file or directory (no symbolic link, socket or device),
and is writable by nobody else, and a file has no second name (a hard link could be another name of a secret of
the installation). Names are letters, digits, `.`, `_`, `+`, `@` and `-`. When `setup` runs as root, the
site folder belongs to root, and the files that site services bind from `modules/` must be readable by the user their
image runs as.

These rules are checked each time `setup` runs. A directory that a site service binds from `modules/` stays mounted
for as long as the service runs: a file its owner adds or links there later is visible to the container at once,
without a new check. Keep the owner of the site folder the only one who can change it, and run `setup` again after
you change it.

### site.yaml

```yaml
format: prisma-site/1
requires: 0.3.0
hook_timeout: 300
```

- `format` names the format of the folder. This version of `setup` reads `prisma-site/1` and refuses any other.
- `requires` is the lowest core version the folder works with. `setup` compares it with the version of the tree (the
  tag or the `VERSION` file; a version with a suffix, such as `0.3.1-beta.1`, counts as `0.3.1`) and refuses an older core, or a tree
  whose version names no `X.Y.Z`.
- `hook_timeout` (optional, 1 to 3600, default 300) is the time limit of a hook in seconds.

Only these keys and `#` comment lines are allowed.

### compose.site.yaml — site services

Additional services that start, stop and upgrade together with the core. They run as a compose project of their own,
`prisma-site-<instance>` (`prisma-site-core` for the default instance), so they can never change a service, network
or volume of the core project `prisma-memory-<instance>`.

`setup` lets Compose resolve the file (with `deploy/compose/site/project.yaml`, which defines the two networks) and
judges the result with `deploy/compose/site/check.awk`. The rules:

- **Names.** Every service name starts with `site-`. A core service (`gateway`, `db`, …) cannot be redefined or
  extended, and no site service can take the name of a core service on the shared network.
- **One file, plain YAML.** The words `extends`, `include` and `label_file` do not appear in the file at all (not in
  a comment or a value either), and there is no `$` interpolation (`$$` is a literal `$`), no backslash, no `!` (so
  no YAML tag) and no explicit `?` key. `setup` reads the file as text first, so Compose never fetches or reads
  anything outside the folder while the folder is judged. Values that differ per server go into `site.env`; a
  command that needs one of these characters goes into a script under `modules/`.
- **Hardening, as every core service has it.** `read_only: true`, `cap_drop: [ ALL ]`,
  `security_opt: [ "no-new-privileges:true" ]` (no other security option), a positive `mem_limit` and `pids_limit`,
  and logs that rotate: `logging: { driver: local }`, or `json-file` with `max-size` and `max-file`. A
  `memswap_limit` is positive (not `-1`), a `shm_size` no larger than `mem_limit`. Every key has the shape Compose
  gives it (a list stays a list, a map a map).
- **Never.** `privileged`, `network_mode`, `pid`, `ipc`, `uts`, `userns_mode`, `cgroup`, `cap_add`, `devices`,
  `volumes_from`, `sysctls`, `extra_hosts`, `dns`, `container_name`, `profiles`, `secrets`, `configs`, `runtime`;
  `hostname`, `domainname`, `links` and `external_links` (in Docker's DNS a site service answers to its service name
  only, so it can never answer for a core service); `models`; labels that start with `com.docker.`; a logging driver
  other than `json-file` or `local`; an `environment` entry without a value (it would come from the environment
  `setup` runs in). Top-level `secrets`, `configs` and anything but `services` and `volumes` are refused too.
- **Images.** An image is named by digest (`name@sha256:<64 hex digits>`), or built from a context inside
  `modules/` (build options: `context`, `dockerfile`, `args`, `target`; no argument named `BUILDKIT_…`, since
  `BUILDKIT_SYNTAX` would pick a frontend image). A built service has no `image:` of its own:
  Compose names it after the project, so it can never replace an image of the core. A build is pinned like an image:
  in every Dockerfile it uses (`deploy/compose/site/dockerfile.awk` judges them), each `FROM`, `COPY --from=` and
  `RUN --mount=…,from=` names a stage of the same file (a stage number only for a stage above that line), `scratch`
  or an image by digest (never through a variable); `--mount` options carry no quotes and their keys count in any
  case;
  there is no parser directive (`# syntax=`, `# escape=`, `# check=`) and no `ADD` of a URL or a git repository. What
  a `RUN` step downloads is not judged: give it a checksum.
- **Mounts.** A bind mount is read-only and comes from `modules/`. The Docker socket, the clone and anything in
  `MEMORY_HOME` (data, secrets, sockets, state) are never mounted. State goes into a named volume declared in this
  file; it belongs to the site project (`prisma-site-<instance>_<name>`) and has no `external`, `name`, `driver` or
  `driver_opts`. `tmpfs` mounts are allowed.
- **Networks.** Each service names its networks, from two:
  - `site` — an internal network of the core project (no way out) on which the **gateway is the only core
    service**. A site service reaches the product's public API at `http://gateway:8080` and nothing else of the
    core: not the database, not the object store, not the workers.
  - `outbound` — the site project's own network with a way out, for a service that calls a system outside.
  No aliases, fixed addresses or other options on them, and no other network.
- **Ports.** A published port names its host address and one host port: `127.0.0.1`, or with
  `--profile internal-http` also the installation's `MEMORY_PUBLISH_ADDR` — the same rule as the core's two ports. The
  gateway's and the panel's ports cannot be taken.
- **Values.** A site service gets its values from two places only: what `compose.site.yaml` writes out
  (`environment` and build `args` entries with a value: `NAME=value` or `NAME: value`) and `site.env`. A file names
  `site.env` and nothing else, in one spelling: `env_file: [ site.env ]` on a line of its own. Any other line that
  contains the letters `env_file`, in any case, is refused — also a name such as `APP_ENV_FILE`, a value or a comment:
  the plain form `env_file: site.env` could go on in the next, deeper line and become another path, and telling a key
  from a name would take a YAML parser. The file has LF line ends (a carriage return is refused). A name without a value (`environment: [ NAME ]`, `NAME: null`, `args: [ NAME ]`)
  is refused, as Compose would take it from the environment `setup` runs in. Because some Compose versions resolve
  these while rendering (Compose 2.40 merges an `env_file` into `environment` and leaves no trace of the file),
  `setup` judges the file a second time as requested (`config --no-interpolate`): there every `env_file` must be
  `site.env`, and every value of the resolved configuration must be written in the file or be a name of `site.env`;
  a service that only the request shows (one hidden by `profiles`) is refused too. The core never reads `site.env`,
  and `setup` never prints a value from it.

How a request from a site service counts at the gateway: it comes from an address of a Docker network with the Host
name `gateway`. With the profile `internet` that is the external channel, with the rules for agents from outside
(only `/mcp`, the OAuth and skill routes, `/api/v1/originals/`, `/api/v1/uploads/` and `/api/v1/health`; see
[Publishing over HTTPS](installation.md#publishing-over-https)). A site service authenticates like any other service,
with a service key (`mem_s_…`): it is made with `tools/keys/gen-service-key.mjs`, and only its fingerprint is
registered for the service (see the worked example below).

### site.env

`NAME=value` lines and `#` comments for the site services. Mode `0600` (group and others no access). It requires a
`compose.site.yaml` that names it. Compose substitutes `$NAME` in such a file, lets a quoted value go on over several
lines and reads a backslash as an escape (also before a closing single quote), so each value stands on its own line,
holds no backslash and is either plain (no `$`, quote or backtick), in single quotes (`NAME='p$ss word'`, taken as it
is) or in double quotes without `$`, `"` and backtick. LF line ends only (a carriage return is refused).

### ca/*.crt — trusted roots for outbound TLS

For a directory, an OpenID Connect provider, a mail server or a model gateway behind a certificate authority of your
own. Each file holds exactly one CA certificate in PEM (one `BEGIN CERTIFICATE` block, basic constraints `CA:TRUE`
and, if it has a key usage, `keyCertSign`) and nothing else: no key, no other text. `setup` checks every file with
`openssl x509 -purpose` (the certificate must be good as an `SSL server CA`) and, where `openssl` has `-ext`
(OpenSSL 1.1.1 and later), reads its basic constraints with `-ext basicConstraints`: OpenSSL 3 alone would also take
a certificate without basic constraints whose key usage allows signing. It joins them into
`MEMORY_HOME/site/ca/bundle.pem` and mounts it read-only into the gateway and the workers as `NODE_EXTRA_CA_CERTS`.
The built-in roots stay trusted. The overlay that does this is `deploy/compose/site/core-ca.yaml`; it is used only
when `ca/` holds a certificate.

### provision/*.json — settings

Files in the format of `memory-admin provision apply` (`{"format": "prisma-provision/1", "items": [...]}`), at most
1 MiB each. After every successful install and upgrade `setup` applies them in name order with
`deploy/bin/memory-admin provision apply -`. The command writes a key only when no administrator ever changed it, so
applying the same file again is safe and a value changed in the panel stays. A file the command refuses is reported
as a warning and ends the site step of that run: the files after it, the site services and the hook do not run, and
`setup` exits with 4. The core is not stopped and not rolled back.

### hooks/post-install and hooks/post-upgrade

Executables that `setup` runs as the user who runs `setup`, in the site folder, with standard input from `/dev/null`,
under `timeout` (the limit of `hook_timeout`; the package `coreutils` provides `timeout`) and with only these
variables. `post-install` runs at the end of every successful `deploy/compose/setup` run: the first install and every
later run on an installed host. `post-upgrade` runs at the end of a successful `setup upgrade`. Neither runs with
`--check`, after a failed or rolled-back upgrade, after a settings file of `provision/` failed, or when the site
folder changed after the checks.

| Variable | Value |
|---|---|
| `MEMORY_SITE_EVENT` | `post-install` or `post-upgrade` |
| `MEMORY_SITE_DIR` | the site folder |
| `MEMORY_INSTANCE_ID` | the instance name |
| `MEMORY_GATEWAY_URL` | `http://<publish address>:<gateway port>` |
| `MEMORY_PANEL_URL` | `http://<publish address>:<panel port>` |
| `MEMORY_VERSION_BEFORE` | the version before an upgrade; empty after an install |
| `MEMORY_VERSION_AFTER`, `MEMORY_COMMIT_AFTER` | the version and commit now installed |
| `PATH`, `HOME`, `LC_ALL` | `/usr/local/bin:/usr/bin:/bin`, the home directory of that user's account (not an inherited `HOME`), `C` |

No secret is passed, but a hook is **not confined** like a site service: it runs on the host as the user who runs
`setup` (root when `setup` runs as root), so it can read what that user can read, `MEMORY_HOME/secrets` included.
Treat a hook as code you install on the server, review it like that, and keep the site folder's owner the only one
who can change it. The time limit stops the hook and the processes it started in its own process group; a process
that left the group (`setsid`, a daemon) keeps running. A hook that fails or runs past its limit is reported,
recorded in `MEMORY_HOME/site/state`, and `setup` exits with **4** instead of 0. The core stays as it is: a hook never
rolls it back.

## What setup does with it

1. **Checks** (step 1, also with `--check`, and before `setup upgrade` touches anything): everything above. A site
   folder that does not pass is a refusal (exit 3) with the reason, and nothing is changed. `setup` prints what it
   takes, for example:

   ```text
   setup: site: /srv/prisma-site (prisma-site/1, needs core 0.3.0): compose.site.yaml (services site-hello; ports site-hello 127.0.0.1:8090), site.env, ca (1 certificate(s)), hooks (post-install)
   setup: site: digest 3b9f…, changed since the last run (was 51c0…)
   ```

   The digest is a SHA-256 over every file of the folder (path, mode and content; `.git/` left out). `setup` records it
   in `MEMORY_HOME/site/state` and compares it on each run, so a changed site folder is visible before an upgrade.
   The configuration Compose rendered and the checks passed is what the site services are started from, never
   `compose.site.yaml` again: `setup` keeps it in its own memory and hands exactly that to Compose on standard input
   (`-f -`), so no file can be swapped between the check and the use. A copy for you to read is
   `MEMORY_HOME/site/compose.judged.json` (mode 0600, its SHA-256 in `state` as `judged=`); `setup` never reads it.
   Depending on the Compose version it holds the values of `site.env` (Compose 2.40 merges them into `environment`
   while rendering), so it is kept like `site.env` itself: owner only, in the home's owner-only `site/` directory.
   One difference from starting the YAML by hand: in the judged rendering a short bind mount carries `bind: {}`, so a
   bind source that does not exist makes the start fail instead of being created as an empty directory.
2. **Certificates**: `MEMORY_HOME/site/ca/bundle.pem`, before the core starts.
3. **The core** starts as always; with site services the gateway also joins the network `site`
   (`deploy/compose/site/core-network.yaml`).
4. After the storage isolation is confirmed: the **settings** of `provision/`, then the **site services**
   (`docker compose -p prisma-site-<instance> -f - up -d --build --wait --remove-orphans` with the judged rendering on
   standard input; with `--offline` nothing is pulled), then the **hook**, then the record in
   `MEMORY_HOME/site/state`. Right before each settings file, before the site services and before the hook `setup`
   computes the digest of the folder again: whatever changed after the checks is not run, and `setup` stops with
   exit 1.
5. The summary names the site folder, its digest, its services and its certificates, and every warning.

If the site services do not start, `setup` stops with exit 1; the core keeps running. Fix the site folder and run
`setup` again.

With the [external server](external-server.md) linked as well, nothing changes for the site folder and no extra step
is needed: each time `setup` starts the core it records which of the two overlays it used
(`MEMORY_HOME/site/core-compose`, mode 0600), and `setup edge-link up` and the link's part of `setup upgrade` start
the gateway with the same overlays, so it stays on the network `site` and keeps the extra trusted roots. In turn
`setup` keeps the link's additions to the core when it runs again, upgrades or rolls back.

## Upgrade

`setup upgrade` judges the site folder against the new tree first (its `requires` included). A folder that no longer
passes stops the upgrade with the reason, before any image is built or any service stopped. During the upgrade the
site services stop first, before the core; they start again after the new core is up and isolated, then
`hooks/post-upgrade` runs with `MEMORY_VERSION_BEFORE` and `MEMORY_VERSION_AFTER`. A failing site step after that point
never rolls the core back.

If an upgrade fails and is rolled back, the old core starts with its own images; the site services start again with
the images on this host when the folder was judged in that run, otherwise they stay stopped until `setup` runs.
`setup upgrade --rollback` does not judge the site folder (a broken folder must not block a rollback) and leaves the
site services stopped.

## Stop and start

The site services are the containers of the project `prisma-site-<instance>`:

```bash
docker compose -p prisma-site-core ps
docker compose -p prisma-site-core logs site-hello
docker compose -p prisma-site-core stop
```

`setup` starts them again. Stop them this way before you remove `compose.site.yaml` or the whole site folder; `setup`
does not remove containers of a site project it no longer has a file for. The core's own stop command
([Stop and start](../deploy/compose/README.md#stop-and-start)) does not stop them, and the core started by hand
without the overlay of the site network leaves the gateway off that network: start the core with `setup`.

## A worked example: site-hello

A tiny service that asks the product's API whether it is healthy, with a service key, and nothing else.
The names are placeholders.

```text
/srv/prisma-site/
├── site.yaml
├── compose.site.yaml
├── site.env
└── modules/hello/
    ├── Dockerfile
    └── hello.sh
```

`site.yaml`:

```yaml
format: prisma-site/1
requires: 0.3.0
```

`site.env` (mode 0600) holds the service key. Make it with `node tools/keys/gen-service-key.mjs` (it needs Node.js
only) where the secret will be kept: the first line of its output is the secret, the second the fingerprint
(`key_sha256`, `key_prefix`). The secret goes into `site.env`. Register the fingerprint for a service, for example
`site-hello`: in the panel under **Services** (create the service, then **Key**), with `POST /api/v1/admin/keys`, or
with the objects `service` and `service_key` of a provisioning file
([Unattended setup](unattended-setup.md#3-configure)). The panel takes only the fingerprint and never shows a
service's secret.

```bash
HELLO_KEY=mem_s_<the secret>
```

`modules/hello/Dockerfile` (pin the base image by digest; `docker buildx imagetools inspect <image>:<tag>` prints the
digest of a tag on its `Digest:` line):

```dockerfile
FROM <a small base image with sh and curl>@sha256:<digest>
COPY hello.sh /hello.sh
USER 10001:10001
ENTRYPOINT ["/bin/sh", "/hello.sh"]
```

`modules/hello/hello.sh`:

```sh
while :; do
  curl -fsS -H "Authorization: Bearer $HELLO_KEY" http://gateway:8080/api/v1/health >/dev/null \
    && echo "the gateway answers" || echo "the gateway does not answer"
  sleep 300
done
```

`compose.site.yaml`:

```yaml
services:
  site-hello:
    build: { context: modules/hello }
    env_file: [ site.env ]
    networks: [ site ]
    read_only: true
    cap_drop: [ ALL ]
    security_opt: [ "no-new-privileges:true" ]
    mem_limit: 64m
    pids_limit: 32
    logging: { driver: local }
    restart: unless-stopped
```

Then:

```bash
chmod 0600 /srv/prisma-site/site.env
deploy/compose/setup --site /srv/prisma-site --check   # judge it, change nothing
deploy/compose/setup --site /srv/prisma-site
docker compose -p prisma-site-core logs site-hello
```

## Exit codes

As for every run of `setup`: 0 done, 1 failed in the middle (run it again), 2 wrong call, 3 refused by the checks
(nothing changed), and **4**: the core is done, but a settings file or a hook of the site folder failed (the warning
lines name it).
