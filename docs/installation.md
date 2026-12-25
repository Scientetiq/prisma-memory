# Installation

This guide is for the administrator who installs **Prisma Memory** on a Linux server with Docker Compose.
It covers the requirements, the preparation of the server, the installer, the first sign-in and the models. People's
agents connect through the external part, on the same server or on a second one: [External server](./external-server.md).
See also: [quick start](./quickstart.md), [models](./models.md), [configuration](./configuration.md) and
[troubleshooting](./troubleshooting.md).

Not an administrator? [Installing with an agent](./install-with-an-agent.md) describes a skill for any coding agent
with a shell (Claude Code, Codex, Cursor and others) that leads you through the same installation step by step, the
external part included, and does the work on the servers for you.

## In brief

1. Take a supported Linux server and, as an account with `sudo`, put a copy of the repository on it, a `git clone`
   or an unpacked archive.
2. Prepare the server once from that copy, as [Prepare the server](#prepare-the-server) shows: it installs Docker,
   creates the account that will own the installation, in the group `docker`, and closes the server.
3. Log in as that account, put a copy of the repository in its home, for example `~/prisma-memory`, and install
   from there: `deploy/compose/setup` builds the images on the server and starts the stack.
4. Open the panel through an SSH tunnel and create the first administrator with the install code.
5. Connect a chat model and an embedding model. Until then, search works by keyword.

## Requirements

| What | Requirement |
| --- | --- |
| System | Ubuntu 22.04, 24.04 or 26.04; Debian 12 or 13; amd64 or arm64 |
| Docker | Rootful Docker Engine 24 or newer, not rootless, on its default local socket, with the Compose plugin 2.40.3 or newer |
| Memory | 7 GiB (7168 MiB) of RAM and swap together, or more |
| Disk | 20 GiB free, or more |
| Tools | `openssl`, `mktemp`, `flock`, `ss`, `cmp` and `free`; `sha256sum` too for an install from an offline kit |
| Account | The account that runs `setup` must be in the group `docker` and have logged in again since it was added, or be root; on a server of your own, [Prepare the server](#prepare-the-server) makes such an account |
| Network | An online install downloads the base images of Node.js and of PostgreSQL with pgvector and the storage server's image from Docker Hub, and pnpm (through Corepack) and the npm packages of `pnpm-lock.yaml` from the npm registry; nothing else is contacted; an install from an offline kit (`--offline KIT`) downloads nothing. Preparing the server downloads system packages from the server's package sources and, where it is missing, Docker from Docker's own repository |

The installer checks Docker, memory, disk and tools before it starts anything. It also checks paths, ownership,
configuration, conflicts with existing deployments, ports and credential files.
`deploy/compose/setup --check` runs the same preflight without taking the lock or writing files. Check the system and
network requirements separately.

## Prepare the server

Run the preparation script once, as root, before the installer. It installs Docker from Docker's own repository,
creates the account that runs the installation when `--user` names it, closes the firewall, switches SSH to
key-only login and sets a few safe system limits. Running it again is safe. The installation needs no open port
besides SSH: both of its ports listen on `127.0.0.1`.

```bash
# a server of your own: every block
sudo bash deploy/host/prepare-host.sh --user memory --pubkey-file ~/memory.pub

# a server run by your IT team: Docker only, nothing else is touched
sudo bash deploy/host/prepare-host.sh --managed

# look without changing anything
bash deploy/host/prepare-host.sh --check
```

`~/memory.pub` is your public SSH key: copy it to the server before you run the script. With `--managed` the script
creates no account: the IT team gives you an account in the group `docker`, and you log in with it.

Important: closing password login and the firewall could lock you out, so the script asks for proof.

- **It prints** `ACTION: open a second connection now` with the exact `ssh` command.
- **You open** a second terminal and log in with your key.
- **It keeps** the two changes only after it has seen that login. Otherwise it does not keep them: it rolls both back,
  or never applies them when no account has an authorized key, and exits with 75.

When one of the last lines of its report reads `reboot-required` and `yes`, reboot the server before the installer
and log in again by key.

The blocks, the firewall rules, the Docker guard and the exit codes are described in `deploy/host/README.md`.

## Install

Run the installer as the account that will own the installation. In a terminal it asks one question, after its
checks: where the external part runs, the part every agent connects to (see
[One server or two](#one-server-or-two)). Enter alone leaves the choice for later. Without a terminal, with `--yes`
or with `--servers one|two` it asks nothing.

```bash
deploy/compose/setup
```

It works in this order. Each step can be run again: it keeps the data, the secrets and `.env` that exist, and it
builds the images and starts the services again:

1. It checks the server and stops with exit code 3 if a check fails. Its lock directory
   `deploy/compose/.setup.lock` stays in the folder of `deploy/compose`.
2. It writes `deploy/compose/.env`, which never holds a secret.
3. It creates the directories and the secret files under the home directory: `~/prisma-memory-home` by default,
   `/var/lib/prisma-memory` when it runs as root. The home directory must lie outside the copy of the repository.
4. It builds the images on this server and starts the database, the storage, the gateway, the workers and the
   web interface.
5. It stores the storage settings and checks that each data class has its own storage key.
6. It prints a summary: the addresses, the home directory and the file that holds the install code.

| Option | Purpose |
| --- | --- |
| `--check` | Only the checks of step 1; writes nothing; exit 0 when all pass, 3 when one fails |
| `--home DIR` | Where data, secrets and sockets live. Use an absolute path outside the copy of the repository with an existing parent. Use only letters `A–Z` and `a–z`, digits, `.`, `_`, `-` and `/`. Path parts cannot be `.` or `..`. This option wins over the default |
| `--instance NAME` | The name of this installation on the server, `core` by default; a second installation needs its own name, its own home and two free ports |
| `--profile internal-http --publish ADDR` | A closed company network reached over plain HTTP, on the given IPv4 address |
| `--admin-port PORT` | Runs the admin panel alone on its own port, published like the other two; the web port then serves the workplace alone. See [The admin panel on its own port](#the-admin-panel-on-its-own-port) |
| `--demo` | Also starts a model simulator for a first look; its answers do not come from a model. Its model key, `demo-models-key` in `deploy/compose/provision/demo-models.json`, is fixed and is not a secret: the simulator accepts any non-empty key and runs on an internal network of the installation with no way out |
| `--offline KIT` | Installs from an offline kit made with `tools/release/offline-kit.sh` from the same commit; it loads the kit's images and neither builds nor pulls |
| `--servers one\|two` | Where the external part runs, the part every agent connects to: `one` on this server, `two` on a second server (recommended). Recorded as `MEMORY_SERVERS` in `.env`. See [One server or two](#one-server-or-two) |
| `--yes` | Asks nothing: no question about the servers, and nothing is recorded without `--servers` |

Exit codes: 0 done; 1 failed in the middle, run it again and it continues; 2 wrong call; 3 refused, with the
reason on the line that starts with `setup: refused:`.

With `--profile internal-http` on a server prepared with every block, the Docker guard lets the closed network in
only after you run the command that the `Firewall:` line of the summary prints.

If the address of `--publish` belongs to an interface that comes up after Docker, a VPN for example, the
containers that publish on it fail at boot with `cannot assign requested address` and are not started again. Once
the interface is up, remove them with the `down` command of [Stop and start](#stop-and-start) and run `setup`
again; `docker start` alone leaves a container without a network.

The installer names the version after the copy of the repository: `git describe --tags --always` in a git clone,
with `-dirty` when a tracked file was changed; the first line of a file `VERSION` in an unpacked archive;
otherwise `0.0.0-local`. The version tags the images it builds, and an installation runs only with the copy it
was installed from.

Important: keep a copy of the directory `secrets` of the home directory. Without it the encrypted settings
cannot be read.

The services, the networks and the rules every container follows are described in `deploy/compose/README.md`.

### One server or two

Agents on the internet reach Prisma Memory through the [external server](external-server.md), a second part that
holds a copy of the open records only. It runs on a second server (recommended) or on this one. On one server you give
up a wall: the door to the internet and every record share one machine, kept apart only by Docker, with no network
firewall between them. There is no supported move from one server to two yet, so choose with that in mind.

`setup` asks once, in a terminal, when neither `--servers` nor `MEMORY_SERVERS` in `.env` gives the choice: `1` or
`one`, `2` or `two`; Enter alone, or the end of the input, leaves it for later, and after three other answers it
leaves it too. Nothing is recorded without a choice, and the internal installation works the same either way. The
line after `Channel:` in the summary says what was chosen and the next command: on one server
`deploy/compose/setup edge-link one-server`, on two servers the steps of the external server's page. Choose later with
`deploy/compose/setup --servers one` or `--servers two`; an option against the key in `.env` is refused.

The installer opens the external access itself, as far as the product allows: `one-server` does it as its last step
(`--closed` skips it), and on two servers the last step is `deploy/compose/setup edge-link open` on this server, once
the external server runs; the two-server lines of the summary say so. The export of the open records opens once the
external part runs and has reported; sign-in from outside also needs a connected Active Directory with its protections,
or, in an installation without a directory, only what the variant of passwords for agents needs, and what is missing
is printed in plain words. See
[What is still closed and why](external-server.md#what-is-still-closed-and-why).

The external part of a new installation accepts Claude Code, Codex, Claude (the app and claude.ai) and ChatGPT. Once
sign-in from outside is open, the product makes one company address for each kind of agent by itself; the addresses
of Claude and ChatGPT come only while a second factor is required for everyone (the default), because those two look
for sign-in at the root of the public name. An installation made by an earlier version keeps its two agents (Claude
Code and Codex) after an upgrade; [Claude and ChatGPT](external-server.md#claude-and-chatgpt) gives the two commands
that add the other two. Cursor and VS Code have no client in a new installation: the workplace offers them once an
administrator adds and signs one ([Agent clients](external-server.md#agent-clients)).

## The admin panel on its own port

By default the panel and the workplace share the web port, 8081. To open the panel to a narrower network than the
workplace, give it a port of its own:

```bash
deploy/compose/setup --admin-port 8082
```

The installer adds `ADMIN_PORT=8082`, `MEMORY_PANEL_URL=http://<publish address>:8082` and an empty
`MEMORY_WEB_ADMIN_URL=` to `deploy/compose/.env`
and starts a second web process that serves the panel alone on that port. Port 8081 then serves the workplace
alone: every panel page and panel route answers `404` there (a path with a trailing slash, such as `/admin/`, first
gets the `308` to the same path without it that every path gets), and the panel's port answers `404` to every
workplace page. Each process decides by its own role, not by the request's `Host` or `X-Forwarded-*` headers. The workplace
process gets no admin socket at all.

- `MEMORY_PANEL_URL` is the panel's address as a browser opens it. The workplace shows it only to a signed-in
  person who holds an administrator role (an "Admin panel" item in the menu), never on the sign-in page or an error
  page; the links in administrators' mail name it too. Change it in `.env` when the panel has another name, for example
  `https://admin.example.com` behind a TLS proxy of your own, and run `setup` again.
- Set `access.workplace_url` in the panel, so that the panel's links back to the workplace ("View as") work.
- OpenID Connect for administrators: register `<MEMORY_PANEL_URL>/admin/login/callback` as a redirect URI of the
  panel's client and set `admin.oidc_redirect_uri` to it. The workplace's redirect URI does not change; a client
  shared by both needs both URIs.
- An existing installation switches with the same command, run in its folder with the tree it runs. `setup upgrade`
  keeps `.env` as it is, so an installation with one port keeps one port.
- Switching, to the panel's own port or back to one port, signs everybody out: every session of administrators and
  of people ends, and they sign in again. Data and accounts stay.

`deploy/compose/README.md` ([The admin panel on its own port](../deploy/compose/README.md#the-admin-panel-on-its-own-port))
has a network example, the firewall notes and how to go back to one port.

## Stop and start

From the root of the copy of the repository, this command stops the installation. Its data, its secrets and its
images stay. For an installation made with `--demo`, add `--profile demo` before `stop` or `down`; with
`--admin-port`, add `--profile admin-port`.

```bash
docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml --env-file deploy/compose/.env stop
```

To start it again, run `deploy/compose/setup` again with the options of the installation. The same command with
`down` in place of `stop` also removes the containers and the networks of the installation; the data stays in the
home directory, and `setup` creates them again. A demo installation and
a second installation on the same server are described in `deploy/compose/README.md`, in the sections
[Stop and start](../deploy/compose/README.md#stop-and-start) and
[A second install on one server](../deploy/compose/README.md#a-second-install-on-one-server).

A running installation starts again when Docker starts; a stopped one stays stopped. With the
[external server](external-server.md) set up, its link services and the external part's own processes have boot
commands for the time after a restart of Docker or a reboot (`deploy/compose/setup edge-link boot`, the external part's
`setup boot`). The internal command waits for `db` and `gateway`. The external command waits for `edge-pg` and the
front. Each tries to start eligible existing containers. The internal command can also attempt the address repair
described in [the external-server guide](external-server.md#when-the-relay-does-not-run-after-a-restart). To have them
run at every start of Docker, install the boot unit once as root; `setup` and `setup edge-link up` print the command
with the values of the installation, for example:

```bash
sudo bash deploy/host/prepare-host.sh --only boot --boot-user user --boot-inner /home/user/prisma-memory/deploy/compose
```

## First sign-in

Both ports listen on `127.0.0.1`. From your own computer, open a tunnel for the gateway's port (8080, for keys) and
the panel's port, then the panel:

```bash
ssh -N -L 8080:127.0.0.1:8080 -L 8081:127.0.0.1:8081 <you>@<server>
```

8080 and 8081 are the default ports; the `Tunnel:` line in the summary printed by `setup` shows the ports of your
installation.

Open `http://127.0.0.1:8081/admin/first-run`; the address `http://127.0.0.1:8081` alone opens the sign-in page of
the workplace. With `--admin-port`, the panel is on its own port: tunnel that port too (the `Tunnel:` line names
it) and open `/admin/first-run` there. The panel asks for the install code once and creates the first administrator. The summary of `setup`
names the file with the code; read it on the server with `cat`.

People sign in through a company directory (LDAP or OpenID Connect). Its settings are protected settings, and on a new installation you set them from the server; see [Protected settings](#protected-settings) and [Sign-in through OpenID Connect](#sign-in-through-openid-connect).
Without a directory, the administrator adds each person on the panel page `/admin/people/local`, with an e-mail and a
name, and gives them the one-time link that the page shows: it works once, for 72 hours, and opens the page
`/set-password`, where the person sets a password of at least 12 characters. The person then signs in to the
workplace with the e-mail and that password. These accounts work in the security mode `basic`, the default.
People's agents connect through the external part ([External server](./external-server.md)), at its public name,
with the company address from the workplace page **Connect an agent**, the person's password and a second factor;
there is no other sign-in of agents. Scripts and services that hold a key (a personal or a service key) call
`http://127.0.0.1:8080/mcp` with it. On a default installation the gateway's port 8080 answers only what such callers
use, also for a request from the server itself: MCP (`/mcp`), the agent skill, signed links to original files,
uploads with an upload ticket and a health check that shows only the status. The second published port, 8081, serves the panel and the workplace. The
administrator works in the panel or on the server: `deploy/bin/memory-admin` reaches the gateway through its
command-line socket, and the admin API answers on the socket `run/admin/api.sock` of the home directory. The
[quick start](./quickstart.md) makes a first person and a key through that socket.

The first administrator can also be created without a browser, by one call to the admin socket; see
[Unattended setup](./unattended-setup.md). Either way, creating the first administrator opens setup mode for 72
hours; the status line at the top of every panel page shows until when it is open.

### What you see after the first sign-in

The panel's home page, `/admin`, opens with the **launch list**: ten steps in three groups, each with one sentence
on why it matters and one button that opens the page where it is done.

| Group | Steps |
| --- | --- |
| Required | create the administrator (done by the first sign-in); connect the models; set up employee sign-in (the company directory, single sign-on or accounts made by hand); add people and link your own account to your person |
| Recommended on the first day | set the address of memory (`access.workplace_url`); turn on mail; add a second step to the panel sign-in; connect a document converter (optional: without one the memory reads the text layer of PDF files and the tables of CSV files itself, and recognising scans and reading Word, PowerPoint and Excel files need a converter; none is publicly available in this release, see [Document formats](./configuration.md#document-formats)) |
| When everything is ready | on a new installation, first the keyword search languages (below this table; not a step of the panel's list); look at the workplace as an employee; **Finish setup** |

Work from top to bottom: the green button marks the first required step that is not done. A done step keeps its row,
ticked. The counter shows the required steps only. **Finish setup** closes setup mode, with the same confirmation as on
the **Security mode** page; on the home page it is available once the required steps are done. Without a separate
admin plane there is no setup mode, and the list has nine steps.

On a new installation, before the first documents, notes and meetings, those of **View as** included, save the list of
keyword search languages in Settings, tab Search, and reload the page until the block **Keyword search language** shows
it as applied in both databases. If it still does not after a few minutes, start the change in the block; when it
refuses, it gives the reason. See [Keyword search languages](./configuration.md#keyword-search-languages).

The step that looks at the workplace as an employee opens the panel page **View as** (titled **Preview**). It creates
two fictional people with fixed logins, `demo.head@corp.test` and `demo.employee@corp.test`, in a demo department,
with a showcase space of sample records, and opens the workplace as one of them, read-only, for one hour. The panel
never opens a real person's workplace.

The state of every step comes from what the panel already reads: the health checks, the settings, the model
connections, the people list, the list of administrators (whether your login is linked to a person), the local
accounts made by hand and the state of setup mode. Data that did not load never ticks a step. Below the list stand only the attention items no step
explains, one line instead of empty counters until the first records arrive, and the gateway checks, folded behind a
one-line summary (they open by themselves when a check fails that no step covers). When the required steps are done
and setup mode is closed, the list folds into the line **Launch complete** and the page shows the dashboard of queue,
checks and the last 24 hours.

At the top of every panel page one status line shows the state of the gateway, until when setup mode is open and the
security mode; **details** opens what stands behind each part. A gateway that cannot be reached or refuses requests
(`fail_closed`) keeps its own full red banner with the explanation.

Until the first administrator exists, `deploy/bin/memory-admin health` reports `fail_closed`. This is expected on a
new installation and ends when the panel has created the first administrator.

Some settings of the directory are protected settings: on a new installation set them from the server, as
[Protected settings](#protected-settings) describes.

## Models

**What it provides.** A chat model writes the summary of a meeting, extracts its events and describes a document.
An embedding model adds search by meaning. An installation without models stores records and searches them by keyword.

**Which data goes where:**

- The chat model receives the text of records. The embedding model receives passages and search queries.
- A model call goes out only to an endpoint and a model that the data policy lists: `models.allow_open` for open
  records, `models.allow_closed` for open and closed records. Any other call is refused and the record waits.
- A fresh installation lists nothing, so connect the models and list them before you load the first documents.

**Settings** (the model settings of the panel, or one provisioning file):

| Key | Default | Purpose |
| --- | --- | --- |
| `models.chat_provider`, `models.chat_base_url`, `models.chat_model`, `models.chat_api_key` | empty | The chat model connection |
| `models.embeddings_provider`, `models.embeddings_base_url`, `models.embeddings_model`, `models.embeddings_api_key` | empty | The embedding model connection |
| `models.embeddings_params` | `{}` | Overrides of the embedding profile, for example the dimension |
| `models.allow_open`, `models.allow_closed` | `[]` | The endpoints and models that may receive records |

To set them from the server, copy `deploy/compose/provision/models.example.json`, put in your addresses and
model names, and apply the copy. An item can be written when its stored value is NULL or the seed default. If the
proposed value is already in force, provisioning reports `same_value`.

```bash
deploy/bin/memory-admin provision apply - < models.json
```

Enter the API keys in the panel, where they are stored encrypted: the fields of `models.chat_api_key` and
`models.embeddings_api_key` on the page `/admin/settings?cat=models`. The legacy gateway is one shared
OpenAI-compatible model gateway (such as LiteLLM) at `models.gateway_base_url`, which serves every model role that
has no address of its own. Its key `models.gateway_api_key` is used for a role only when that role has no key of its
own and its address has the same origin as the gateway address. The recommended embedding model and the measurements
behind it are in [models](./models.md#recommended-models).

**How to check.** In the authenticated admin `GET /api/v1/health` response, look at `checks.embedder.detail`: with
no active embedder it gives a `keyword-only` reason, and a search in the default mode `hybrid` carries the note
`No embedding model is configured: results are keyword-only`. `deploy/bin/memory-admin health` shows the status,
the version and the storage check of the installation, not the state of the models.

**A model endpoint on the same server.** The containers cannot reach an endpoint that listens only on `127.0.0.1`
of the server. Let the endpoint listen on another address of the server (in the example `192.0.2.10`, port `4000`),
write that address into the base URL (`http://192.0.2.10:4000/v1`), and let the installation's `egress` network in
through the host firewall; with ufw (`prepare-host.sh` sets incoming to deny), as root:

```bash
N=prisma-memory-core_egress   # prisma-memory-<instance>_egress
ID=$(docker network inspect -f '{{.Id}}' "$N" | cut -c1-12)
SUB=$(docker network inspect -f '{{(index .IPAM.Config 0).Subnet}}' "$N")
ufw allow in on "br-$ID" from "$SUB" to 192.0.2.10 port 4000 proto tcp
```

The network exists after the first `setup`. When it is created anew (for example after `docker compose down`), its
id changes: add the rule again.

## Protected settings

Some settings decide who may sign in and from where. Among them are the addresses of the directory and of the OpenID
Connect provider, the sign-in of administrators, the mail transport of alerts, and additions to `access.internal_networks` and `access.trusted_proxies`. In the security mode
`basic`, the default, the panel accepts a change to them only in the session of a person who signed in through the
directory. Anyone else, the first administrator too, gets the refusal `human_session_required`, and the refusal names
the settings it concerns.

On a new installation, set them from the server. Write them into a provisioning file in the format of
`deploy/compose/provision/models.example.json`, look at the dry run, then apply it. Each setting that nobody has
changed yet is written through the same checks as in the panel; a setting whose save needs checks of the panel only
is refused with `panel_only` and is changed in the panel. Apply the agents' address and the workplace address
(`access.cloud_agent_base_url` or `access.public_base_url`, and `access.workplace_url`) and the directory in one
file. The settings of agent sign-in inside the network (`agent_auth.*`, `oauth.*`) are retired: nothing reads
them, and a file that tries to change one is refused.

```bash
deploy/bin/memory-admin provision apply - --dry-run < settings.json
deploy/bin/memory-admin provision apply - < settings.json
```

During the first setup there is a shorter way. When the first administrator is created, the installation enters
**setup mode** for 72 hours: while it is open, the system key and provisioning files may set the protected settings
and the `panel_only` ones, and may grant the administrator roles. Close it when the configuration is done
(`deploy/bin/memory-admin setup-mode close`, or **Finish setup** in the panel); afterwards only an administrator who
signed in through the directory can open it again, in the panel. [Unattended setup](./unattended-setup.md) describes
the whole path without a browser and what an open setup mode exposes. An installation upgraded from 0.1.x that
already has an administrator starts with setup mode closed; one upgraded before its first administrator was created
opens setup mode at its first-run, as a new installation does.

To change one of them later, run `deploy/bin/memory-admin recover set '<key>=<value as JSON>'`. It accepts only
protected settings: any other key is refused with `recovery_key_not_allowed` and is changed in the panel. Every change
is written to the audit log. This works only in the security mode `basic`.

### Recovery from the server

When nobody can get into the panel any more — the directory or the identity provider is broken, the trusted networks
were narrowed too far, or no person holds the memory administrator role — the command line of the server gets the
installation back. It needs no key and no session: the right to use it is the right to run `docker` on the server.
It works only in the security mode `basic`, and every change is written to the audit log.

```bash
deploy/bin/memory-admin recover keys
deploy/bin/memory-admin recover set 'oidc.issuer="https://id.example.com/realms/company"' oidc.client_secret
deploy/bin/memory-admin recover grant --login jane.miller@example.com --role memory_admin --basis ticket-1001
deploy/bin/memory-admin recover revoke <grant id>
```

- `recover keys` lists the settings and the roles that can be recovered on this installation.
- `recover set` takes `<key>=<value as JSON>` (a string in JSON quotes; `null` returns the default). A key without
  `=` asks for its value without echo, for secrets. Clearing a setting the installation cannot run without needs
  `--confirm-clear`.
- `recover grant` gives the role `memory_admin` or `security_auditor` to a person who exists and is active; `--basis`
  is the number of the request or decision behind it, at least 3 characters. The answer is the grant's id, which
  `recover revoke` takes to withdraw a wrong grant.

## How people sign in

There are three ways, and an installation may use several:

| Way | What it needs | Settings |
| --- | --- | --- |
| A directory over LDAP | Active Directory, or a directory that offers the same attributes (see [Sign-in through LDAP](#sign-in-through-ldap)) | `ldap.*` |
| OpenID Connect | An identity provider that sends a stable id in the form of a GUID and the person's groups (see [Sign-in through OpenID Connect](#sign-in-through-openid-connect)) | `oidc.*` |
| Accounts made in the panel | Nothing: an e-mail and a password per person, made on `/admin/people/local` (see [First sign-in](#first-sign-in)) | none |

**A company with no directory** runs the product with accounts made in the panel: people use the workplace, agents
connect through the external part with each person's password for agents and a second factor, administrators work in
the panel. Two things work differently:

- the **personal administrator session**. A change that answers `human_session_required` (the protected settings,
  turning on sign-in, export or writing from outside, clearing an automatic shutdown of the export, opening setup mode
  again) needs a personal administrator. With a directory, that is an administrator who signed in to the panel through
  OpenID Connect (`admin.sso_login_enabled`) and whose account the panel then checks in the directory over LDAP.
  Without a directory, in the security mode `basic`, it is a panel login confirmed on the server:
  `deploy/bin/memory-admin personal-admin confirm --login <login>`. The login must be enabled, linked to an active
  person's card and have the panel's own code (an authenticator app), and only a session signed in with that code (not
  a recovery code) counts. The confirmation ends by itself when the login's password, code, link to a person or
  enabled state changes, or when a directory is switched on: confirm it again then. Further administrators are
  confirmed the same way, or by a personal administrator in the panel, never for their own login. Until one is
  confirmed, the protected settings are set from the server (`deploy/bin/memory-admin recover set`, or a provisioning
  file, see [Protected settings](#protected-settings));
- the **external server**: its sign-in checks the password for agents that the product makes for each person, never
  the work password, and the second factor is always required
  ([the two variants](./external-server.md#the-two-variants-of-the-sign-in-from-outside)).

What it does without: spaces whose members follow a directory group, and the search for colleagues in the directory.

**A code at the workplace sign-in.** A person who signs in to the workplace with an e-mail and a password can add a
code from an authenticator app: the workplace page **Sign-in and password** (`/password`) has the section **Code at
sign-in**, where the person sets the code up, moves it to a new phone, gets new recovery codes or switches it off. With
`access.local_totp_required` on (it is off by default), every such account signs in with the code: an account without
one sets it up at its next sign-in, straight after the right password, and gets ten recovery codes, shown once.
Turning the setting on ends the workplace sessions of these accounts that began without a code, and **Readiness**
shows how many of the accounts have no code yet. The panel page `/admin/people/local` shows the state of each
account's code; **Reset the code** (a memory administrator, in the security mode `basic`, outside emergency access)
signs the person out everywhere, ends the old recovery codes and keeps the password, and the person sets a new code up
at the next sign-in. People
who sign in through the directory or single sign-on are not asked for this code. The first set-up of the code needs
only the right password, so an administrator who is not sure that a password is still known only to its owner first
issues a new password link (**Reset password**) and only then turns the setting on or resets the code. The product
sends no mail about the code: the administrator tells the person.

## Sign-in through LDAP

The LDAP settings are the keys of category `ldap`. The directory's address and trust are protected settings, so on a
new installation you set them from the server with a provisioning file in the format of
[example.settings.json](../deploy/compose/provision/example.settings.json), then check the connection on the panel
page `/admin/ldap` (**Test connection**).

How a sign-in goes: the memory binds as its service account (`ldap.bind_dn`, `ldap.bind_password`), looks the person
up under `ldap.base_dn` with `ldap.user_filter`, then binds as the person with the password they typed. The person
must be in one of `ldap.login_groups` (a DN or a group name; at most 20); `ldap.nested_groups` also counts nested
membership, for groups given by DN.

The full name (`ldap.attributes.name`) and an empty department come from the directory. A sign-in creates a person's
card from the directory entry, and later sign-ins update the full name and fill an empty department from it, on a card
a sign-in created and the people import never wrote (the import marks the cards it writes with
`attrs.name_source: people_import`; a card with a role or a manager also keeps its name). With the directory connected,
a sign-in through OpenID Connect does the same: after it, the gateway reads the person's entry by the stable id with the
service account, in the background, and the sign-in does not wait for it. Each change is an audit event `admin` with
`op: person_name_changed`, which names the changed fields without their values.

| Key | Default | Meaning |
| --- | --- | --- |
| `ldap.enabled` | `false` | Turns the sign-in on |
| `ldap.password_login` | `true` | `false` closes the directory password on the workspace sign-in page while sign-in through OpenID Connect is on: people sign in through the identity provider only. Set it when the provider asks for a second factor. The directory stays in use for people search, groups and the sign-in from outside |
| `ldap.servers`, `ldap.port` | `[]`, `0` | The directory servers (names or addresses); port `0` means 636 for LDAPS and 389 otherwise |
| `ldap.tls_mode` | `"ldaps"` | `ldaps`, `starttls`, or `none` (only together with `ldap.insecure_ack`) |
| `ldap.ca_cert`, `ldap.tls_server_name` | `""` | The root certificate of a private CA; the name to check when the servers are given as addresses |
| `ldap.bind_dn`, `ldap.bind_password` | `""`, none | The read-only service account; the password is stored encrypted |
| `ldap.base_dn` | `""` | Where people are looked up |
| `ldap.user_filter` | `(&(objectCategory=person)(objectClass=user)(\|(sAMAccountName={account})(userPrincipalName={upn})(mail={upn})))` | The search for a person: `{account}` is the short name, `{upn}` the name as typed |
| `ldap.login_groups`, `ldap.nested_groups` | `[]`, `false` | Who may sign in |
| `ldap.domains` | `[]` | Domains allowed in the sign-in name; empty allows any |
| `ldap.attributes` | `account` `sAMAccountName`, `mail` `mail`, `name` `displayName`, `department` `department`, `groups` `memberOf`, `guid` `objectGUID`, `employee_id` `employeeID`, `title` `title`, `given_name` `givenName` | The attribute names; a name left out keeps its default |

The defaults are Active Directory's attribute names and filter. Two things are Active Directory's own and do not
change with the settings:

- **The stable id.** `ldap.attributes.guid` is read as binary and must be a 16-byte value, as Active Directory's
  `objectGUID` is; the memory links the person's card to it. A directory whose stable id is text (for example a UUID
  written as text) does not work as it is: its sign-in is refused with `ldap_attribute_missing`.
- **The directory searches beyond sign-in** (finding colleagues, the members of a group bound to a space, nested
  groups, the check of an administrator's account) use Active Directory's filters (`objectCategory`,
  `userAccountControl` and its rule for nested membership).

So Active Directory works as it is. Another directory works only where it offers a 16-byte stable id attribute and
answers those filters; this release names no other directory that does.

## Sign-in through OpenID Connect

The OpenID Connect settings are the keys of category `oidc`. All of them except `oidc.timeout_sec` are protected settings, so on a new installation you set them from the server with a provisioning file. The template is [oidc.example.json](../deploy/compose/provision/oidc.example.json). A file that holds the complete section (issuer, client, secret, groups, enabled) applies in one call. The client secret is stored encrypted; do not keep the file on the server after applying it.

Set up the client at the provider like this:

- Create a confidential client: client authentication on, authorization code flow.
- Set its valid redirect URI to exactly the value of `oidc.redirect_uri`: `<workplace address>/auth/oidc/callback`. The path is fixed, with no `?` or `#`. Use https; plain http is accepted, and the check marks it with a warning. The workplace address is where people open the workplace (port 8081, or the address of a proxy in front of it).
- With the admin panel on its own port, administrators who sign in through the provider come back to the panel's address: add `<MEMORY_PANEL_URL>/admin/login/callback` as a redirect URI of the client the panel uses, and set `admin.oidc_redirect_uri` to it.
- Make the provider send these claims in the ID token or from the userinfo endpoint (the memory reads userinfo when the ID token lacks the stable id): the person's stable id (`LDAP_ID` by default), `email`, `email_verified`, `name`, `preferred_username` and `groups`. `department`, `employee_id` and `given_name` are optional. The memory needs `email` as the person's login, and `email_verified` true to create a new person's card.
- The stable id must be a string in the form of a GUID, 8-4-4-4-12 hexadecimal digits (any case), and not all zeros. A missing value or a value of another shape is refused with `oidc_claim_missing`. It is read as Active Directory writes an `objectGUID` as text, so a person who signs in both through LDAP and through the provider has one card when the provider passes the directory's `objectGUID`.
- `groups` is a list of strings (or one string). A person may sign in when one of them equals an entry of `oidc.login_groups`.
- Make sure the gateway can reach the issuer over the network.

| Key | Default | Meaning |
| --- | --- | --- |
| `oidc.enabled` | `false` | Turns the sign-in on. When true, `oidc.issuer`, `oidc.client_id`, `oidc.client_secret`, `oidc.redirect_uri` and `oidc.login_groups` are required, otherwise the file is refused. |
| `oidc.issuer` | `""` | Issuer URL exactly as the provider publishes it, for example `https://idp.example.com/realms/example`. |
| `oidc.client_id` | `""` | Client ID. |
| `oidc.client_secret` | none | Client secret. Secret setting. |
| `oidc.redirect_uri` | `""` | `https://memory.example.com/auth/oidc/callback`, as described above. |
| `oidc.login_groups` | `[]` | Required. Only a person who sends one of these groups may sign in; others are refused with `oidc_not_in_group`. At most 20. The match is exact and case-sensitive; an entry without a leading slash also matches the same name with one (`memory-users` matches `/memory-users`), not a group of that name under another parent. |
| `oidc.ca_cert` | `""` | PEM text of the root certificate of a private CA that signed the provider's TLS certificate. At most 10 certificates, 64000 characters. |
| `oidc.private_networks` | `[]` | Required when the issuer's host name resolves to a private address; otherwise the gateway refuses it with `oidc_address_blocked`. IP addresses or CIDR blocks inside 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 100.64.0.0/10 or fc00::/7, at most 20, for example `10.0.0.5/32`. |
| `oidc.scopes` | `"openid profile email"` | Must include `openid`. |
| `oidc.claims` | object: `guid` `LDAP_ID`, `mail` `email`, `mail_verified` `email_verified`, `name` `name`, `department` `department`, `employee_id` `employee_id`, `groups` `groups`, `username` `preferred_username`, `given_name` `given_name` | The claim names the provider uses. A name left out of the stored object keeps its default. `claims.guid` names the claim with the stable id. |
| `oidc.timeout_sec` | `10` | How long one call to the provider may take, in seconds. Not protected. |

Check the file first with a dry run, then apply it:

```bash
deploy/bin/memory-admin provision apply - --dry-run < oidc.json
deploy/bin/memory-admin provision apply - < oidc.json
```

Then open the panel page `/admin/sso` (Single sign-on) to check the connection to the provider.

**Which providers work.** Any OpenID Connect provider that can put a GUID-shaped stable id and the person's groups
into the ID token or the userinfo answer, under the claim names of `oidc.claims`. A provider in front of Active
Directory that passes the directory's `objectGUID` (for example Keycloak with an LDAP user federation and a mapper for
`LDAP_ID`, and a group membership mapper for `groups`) works as it is. A provider whose only stable id is not a GUID
(a number, an e-mail address or another opaque string) does not: `oidc.claims.guid` can name another claim, but not
change the shape it must have. The sign-in of administrators to the panel through the provider
(`admin.sso_login_enabled`) also looks the administrator up in the directory over LDAP by that id.

## Publishing over HTTPS

The installer has no TLS option yet: `setup` does not accept `--domain`. Keep both ports on `127.0.0.1` and reach
them through an SSH tunnel, or use `--profile internal-http` inside a closed network. Do not publish plain HTTP on
the internet.

**What this means for colleagues.** With both ports on `127.0.0.1`, only a person with an SSH tunnel to the server
reaches the workplace and the panel. Every person must open the workplace at least once before their agent can
connect: the code for agents (the second factor), required by default, is set up at the top of the page **Connect an
agent**, and the same page shows the company address and, without a directory, the password for agents. The external part shows none of this. So on a
server on the internet, without a closed network, colleagues cannot use the workplace and their agents cannot connect
until they have a way to the pages: a VPN that contains the server, with the installation made with
`--profile internal-http --publish <its address in that network>`; a TLS proxy of your own before the workplace
port (below); or a private network of the devices of the people concerned whose HTTPS front on the server passes
the workplace port, such as Tailscale Serve to `http://127.0.0.1:8081` (it passes the original `Host` and
`X-Forwarded-Proto: https`, as below; the installation keeps both ports on `127.0.0.1`, and who is in that network is
decided in the account with its provider, not by the memory). Such a program can put its own firewall jump above
`DOCKER-USER`, which bypasses the Docker guard (`deploy/host/README.md`, "The first rule of `FORWARD`"); Tailscale
adds none with `--netfilter-mode=nodivert`. The installer makes none of them. The install skill
([Install with an agent](./install-with-an-agent.md)) explains the private network's setup, offered only on a
server of your own, and checks it; it is unverified on a real server in this release.

If you put a TLS proxy of your own in front of the panel and workplace port (8081), make it pass the original `Host`
and the header `X-Forwarded-Proto: https`. The session cookies are marked `Secure` from that header; without it they
are set as for plain HTTP.

A TLS front on a server of its own is described in [deploy/front/README.md](../deploy/front/README.md). It serves
the gateway's port for keys only: the workplace and the panel are never behind it. That procedure is unverified end
to end between two servers; read its warnings before you use it.

With `--profile internal-http`, callers from the loopback and from the private networks (RFC 1918 and the IPv6 unique
local range) count as internal. A company network on other addresses, such as the shared range of RFC 6598, counts
as external until the setting `access.internal_networks` lists it; adding a network is a protected change, see
[Protected settings](#protected-settings).

**The REST API.** In the default profile `internet` every caller of the gateway's port counts as external, a caller
through the SSH tunnel too: Docker's port forwarding hands the gateway the address of its network bridge, not the
loopback. The external channel serves only `/mcp` (with a key), the skill routes, `/api/v1/originals/`,
`/api/v1/uploads/` and `/api/v1/health`; every other REST route answers `404`, `POST /api/v1/ingest/documents` and
`POST /api/v1/ingest/transcripts` among them. Agents upload over MCP (`memory_upload`, `memory_meeting_upload`). A
service that posts to the REST API needs an installation with `--profile internal-http` inside a closed network,
where its private address counts as internal.

## Upgrade and backup

With the [external server](external-server.md) set up, stop it first, on its own host:
`docker compose -p prisma-edge stop`. People can already work while the upgrade can still roll back on its own, and what
they change then must not reach it. [Its own upgrade](external-server.md#upgrading) starts it again.

An installation runs the version of the repository it was installed from. To move it to a newer release, get the new
tree in the **same folder** and run `setup upgrade` there, as the user who installed it:

```bash
git fetch --tags && git checkout <tag>
deploy/compose/setup upgrade
```

After an upgrade that rolled back by itself, do not start the external server. Follow
[When the upgrade went back by itself](external-server.md#when-the-upgrade-went-back-by-itself), whether you try the
upgrade again or stay on the installed version.

Pass the options of the installation again, for example `--home` and `--instance` for a second installation on the
server, and `--offline KIT` with a kit made from the new tree. `setup upgrade` asks one question that names both
versions; `--yes` answers it, and without a terminal `--yes` is required. With `--yes` nothing waits for the external
server to be stopped: stop it before you run the command. In this order, `setup upgrade`:

1. runs the checks of `setup` and refuses (exit 3, nothing changed) when there is no installation here, when the tree
   has no version (an unpacked archive without a `VERSION` file), when the tree is the installed version (`nothing to
   upgrade`, exit 0), when an earlier upgrade is unfinished, when the home's file system has less free space than
   the size of `data/pg` plus 1 GiB, or when `data/pg` is on another file system than the home (a rollback moves the
   database by renaming it);
2. builds the images of the new version, or loads them from the kit, while the installation still runs. The images of
   the installed version stay on the server;
3. stops every service;
4. copies `data/pg` and `.env` into `<home>/upgrade/<UTC time>-from-<installed version>/`, with a file `state` that
   names both versions. `data/s3` and `secrets` are not copied: the upgrade does not change them;
5. writes the new version into `.env`, starts the installation as `setup` does (the schema job `migrate` brings the
   database to the new version), stores the storage settings and checks the storage isolation. On an installation
   with the model simulator (`--demo`) it builds and starts the simulator of the new version too and applies the demo
   model settings as `setup --demo` does: a setting is written only where nobody changed it, and if an administrator
   changed any of the seven model settings of that file, all seven are kept;
6. prints `Upgraded: <old> -> <new>` and the saved folder.

The installation is down from step 3 until the new version reports healthy: the time to copy the database and to start.
The build runs before, while the installation still serves.

Restart agent sessions that were open during an upgrade: a session that keeps the older tool list can reject an answer
of the new version.

If anything fails after the copy, `setup upgrade` rolls back on its own and exits 1: it stops every service, moves the
upgraded database into the saved folder as `pg.failed`, puts the copy back as `data/pg`, puts the saved `.env` back and
starts the installed version with its own images, without a build. The tree stays at the new version: fix the cause
and run `setup upgrade` again, or check out the installed commit before you run `setup`. An interrupted upgrade
(Ctrl-C) rolls back the same way. Run the upgrade in a session that survives a dropped connection, for example `tmux`
or `screen`: a run that is cut off hard cannot roll back on its own.

After an upgrade that was cut off hard, first look for the file `<home>/upgrade/current`. If it is there, go back as
described below. If it is not there, do not roll back: `--rollback` could take the copy of an earlier upgrade. Run
`setup upgrade` again instead; if it says `nothing to upgrade`, the installation already has the new version. With a
site folder, then run `deploy/compose/setup`: it starts the site services and runs the hook `post-install`, but not a
missed `post-upgrade` hook.

To go back after a finished upgrade, or after one that was cut off hard and left the file `<home>/upgrade/current`, run
the command below. Its question names both versions and the time of the copy: answer no if they are not those of this
upgrade. With the link to the [external server](external-server.md) set up, do not run it from here: follow
[Rolling back](external-server.md#rolling-back) instead, which contains this command and what comes before and after it.

```bash
deploy/compose/setup upgrade --rollback
```

It uses the folder of the unfinished upgrade, else the newest finished one, and asks first: everything written since
the upgrade is lost, the database returns to the copy. A rollback needs no free disk space and builds nothing.
Afterwards the installation runs the earlier version, but the folder keeps the newer tree checked out. `setup` there
refuses, because the tree and the installation differ: check out the commit that the rollback names (`to run setup
again, check out <commit> in this folder`) before you run `setup` of the earlier version again, or run
`setup upgrade` from the newer tree to upgrade again.

`setup upgrade` never deletes anything. The saved folder holds a full copy of the database, and with it every secret
stored in the database: keep it private, and remove it yourself once the new version has proved itself.

`setup upgrade` is not a backup: it keeps one copy of the database on the same disk. Backups stay a manual procedure;
how to make a copy of an installation and how to bring it back is described in [backup and restore](./backup.md).

## Your own additions: the site folder

Services of your own next to the product, the root certificate of your own certificate authority, settings applied to
every installation, and scripts run after an install or upgrade live in a site folder outside the clone:
`deploy/compose/setup --site DIR`. `setup` judges it on every run (deny by default) and `setup upgrade` judges it
against the new release before it changes anything. See [the site folder](./site-folder.md).

## Security notes

- Both ports speak plain HTTP and listen on loopback by default. On a closed network,
  `--profile internal-http --publish ADDR` binds both ports to the chosen IPv4 address.
  Do not publish them on the internet.
- Whoever may run Docker on the server may run `deploy/bin/memory-admin`: it needs no key and no session.
- The directory `secrets` of the home directory holds the generated passwords of the installation and the keys that
  decrypt its encrypted settings. Keep it and its copies private.
- In the security mode `basic`, an administrator alone can reset the password of an account made in the panel. The
  reset ends the person's sessions and agent connections and shows a one-time link that works for one hour: whoever
  opens the link sets the new password.

## If something goes wrong

| Symptom | What to check |
| --- | --- |
| `setup` ends with exit code 3 | It refused to go on: the line that starts with `setup: refused:` names the reason. Fix it and run `setup` again |
| `setup` refuses a home inside the clone | Choose a directory outside the copy of the repository and run it again with `--home DIR` |
| `setup` ends with exit code 1 | It failed in the middle; run it again, it continues and creates no secret twice. What it made stays and is used again: `deploy/compose/.env`, the home directory with `secrets` and the storage accounts |
| A port is already in use | Free port 8080 or 8081, or write `GATEWAY_PORT=<port>` or `WEB_PORT=<port>` into `deploy/compose/.env` with mode 0600; the file may be created before the first run, and the installer adds the other keys |
| The panel answers `404` on port 8081 | The panel runs on its own port (`ADMIN_PORT` in `deploy/compose/.env`): open it there. If nothing answers there either, the service `web-admin` was started without `--profile admin-port`; run `setup` again |
| `storage isolation not confirmed` | The gateway did not report its storage check; run `deploy/bin/memory-admin health` |
| `prepare-host.sh` ends with exit code 75 | Key login proof is missing. The script skips the SSH and firewall changes if no eligible account has an authorized key. If the check expires or the run is interrupted while waiting, it attempts to roll those changes back. Read the access failure before running it again |
| Search finds nothing by meaning | No embedding model is connected or listed; see [Models](#models) |
| `setup` refuses the compose project of another copy | Give this installation its own name with `--instance NAME` and its own home with `--home DIR` |
| `setup` refuses a home that another copy owns, or a folder that is not empty | Choose a new or an empty directory with `--home DIR` |
| `health` reports `fail_closed` on a new installation | The first administrator does not exist yet; create it in the panel with the install code |
| The panel refuses with `human_session_required` | The setting is protected; set it from the server, see [Protected settings](#protected-settings) |
| `setup` ends with exit code 1 after `all predefined address pools have been fully subnetted` | Docker has no free address range left for the five networks of the installation. Each installation on the server needs five: remove the networks of installations you no longer use with their `down` command, see [Stop and start](#stop-and-start) |
| `setup: refused: git describe failed in …` | The copy has a `.git` folder without a commit. Install from a `git clone` of the repository, or from a copy without the `.git` folder |

See also: [models](./models.md), [configuration](./configuration.md), [troubleshooting](./troubleshooting.md).

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
