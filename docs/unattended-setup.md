# Unattended setup

This page is for the owner of an installation whose coding agent, or a script, installs and configures Prisma Memory
without a browser. It describes the whole path — install, create the first administrator by API, configure with the
system key and with provisioning files, close setup mode, verify — and says which steps still need a person.

## In brief

- A new installation has a **setup mode**. It opens by itself when the first administrator is created and stays open
  for 72 hours, or until you close it.
- While setup mode is open, the **system key** and the **provisioning command** may change everything that otherwise
  only an administrator signed in through the identity provider changes: the protected settings, the settings that
  are otherwise set only in the panel, the administrator roles. (A protected setting that has never been set is
  written by the provisioning command also with setup mode closed; see step 3.)
- When the configuration is done, **close setup mode**. From then on the usual rules apply, and only a person can
  open it again, in the panel, for a limited time.
- An installation upgraded from 0.1.x that already has an administrator starts with setup mode closed. Nothing
  changes for it. One upgraded before its first administrator was created is treated as a new installation: creating
  the first administrator opens setup mode for 72 hours.
- Setup mode exists only in the security mode `basic`.

## The steps

Run everything on the server, as the account that owns the installation. `<home>` is the `Home:` line of the summary
that `setup` prints. The examples use `curl` and `jq`.

### 1. Install

```bash
deploy/compose/setup
```

See [Installation](./installation.md). `setup` needs no browser.

### 2. Create the first administrator by API

The first-run call needs the install code; the summary of `setup` names its file. The call answers on the admin
socket of the home directory.

```bash
umask 077
SOCK=<home>/run/admin/api.sock
jq -n --rawfile code <home>/secrets/gateway/first-run-code --rawfile password ~/first-admin-password \
  '{code: ($code | rtrimstr("\n")), login: "admin@local", password: ($password | rtrimstr("\n"))}' > ~/first-run.json
curl -sS -o ~/first-run-answer.json -w '%{http_code}\n' --unix-socket "$SOCK" \
  -H 'Content-Type: application/json' -X POST http://admin/api/v1/first-run --data @"$HOME/first-run.json"
rm ~/first-run.json
```

`~/first-admin-password` is a file you made with a password of at least 12 characters; reading the code may need
`sudo`. The command prints `201`. First-run works once per installation: after its first administrator was created it
answers `403` for good, also when no administrator is left later. An installation that lost its administrators is
recovered on the server with `recover grant` (see [Recovery from the server](./installation.md#recovery-from-the-server)).
Without a directory, the administrator who changes protected settings in the panel is confirmed on the server too, with
`deploy/bin/memory-admin personal-admin confirm --login <login>` (see
[How people sign in](./installation.md#how-people-sign-in)); nothing confirms one by itself, setup mode included.
The answer file holds the system key (`system_key`, shown only this once) and the state of setup mode:

```json
{"system_key": "mem_sys_…", "note": "The system key is shown only once", "setup_mode": {"open": true, "until": "2030-01-04T09:00:00.000Z"}}
```

Keep the key in a file only you can read, and pass it to curl from that file, so that it never appears in the shell
history or in the process list:

```bash
jq -r '"Authorization: Bearer " + .system_key' ~/first-run-answer.json > ~/admin-header
```

### 3. Configure

There are two ways, and you can mix them.

**Provisioning files** are applied by the server command line. A file in the format `prisma-provision/1` holds
settings; `prisma-provision/2` holds settings and objects:

```json
{
  "format": "prisma-provision/2",
  "items": [
    {"category": "locale", "key": "timezone", "value": "Europe/Berlin"},
    {"category": "smtp", "key": "host", "value": "smtp.example.com"}
  ],
  "objects": [
    {"object": "people", "csv": "login,display_name\njane.miller@example.com,Jane Miller\nrobert.hayes@example.com,Robert Hayes\n"},
    {"object": "service", "name": "meetings", "kind": "pipeline", "tier": "T0"},
    {"object": "service_key", "principal": "meetings", "key_sha256": "<64 hex digits>", "key_prefix": "mem_s_ab"},
    {"object": "connector", "kind": "mcp_source", "name": "Company catalogue", "scope": "instance",
     "config": {"url": "https://catalog.example.com/mcp", "system": "catalogue", "auth": {"type": "bearer"},
                "lookup": {"company": {"tool": "search_companies"}}},
     "secrets": {"token": {"file": "connector-catalogue-token"}}},
    {"object": "space", "kind": "project", "name": "Launch", "slug": "launch", "owner": "jane.miller@example.com",
     "members": [{"login": "robert.hayes@example.com"}]},
    {"object": "grant", "login": "jane.miller@example.com", "role_code": "memory_admin", "scope_kind": "company",
     "basis_source": "manual", "basis_ref": "setup-1"}
  ]
}
```

```bash
deploy/bin/memory-admin provision apply - --dry-run < setup.json
deploy/bin/memory-admin provision apply - < setup.json
```

The command runs inside the gateway container, so the file goes in through standard input.

How a file is applied:

- The settings of a file are checked together, on the state the whole file leaves, so their order does not matter: one
  file can switch on sign-in through the identity provider (`oidc.*`, `oidc.enabled: true`) and close the directory
  password on the workspace sign-in page (`ldap.password_login: false`), which alone would be refused.
- Settings come first, then the objects in the order of the file. The first refusal stops the run; what was done
  before it stays.
- A file is safe to apply again. A setting is written only when nobody changed it; an object that exists under its
  key is kept and never modified. The keys are: a person's login, employee ID or linked account, a service's name, a
  service key's fingerprint, a connector's kind and name, a space's slug, and for a role grant the person, the role
  and the scope.
- For settings, the provisioning command does not depend on setup mode: it runs on the server, and at any time, with
  setup mode open or closed, it writes a setting that has never been set, a protected one too. The answer lists the
  protected ones under `through_recovery`: they take the checks, locks and audit events of `recover set`. A value
  that is already set is kept. The settings refused as `panel_only` are accepted only while setup mode is open.
- While setup mode is open, provisioning also writes a setting again when its last writer was provisioning itself or
  the system key, so an agent can correct its own values. A setting that a person changed in the panel is kept.
- The system key on the admin API is another matter: with setup mode closed it changes no protected setting, set or
  not (the refusal is `human_session_required`).
- Every object is created by the same route of the admin API that the system key would call, with the same checks,
  log events and alerts. The fields of an object are the fields of that route (`POST /api/v1/admin/services`,
  `/keys`, `/connectors`, `/spaces`, `/grants`, `PUT /api/v1/admin/people`). So an object is accepted exactly when the
  system key would be accepted at that moment. Where the system key is switched off for the admin API
  (`admin.system_key_admin`), provisioning creates no objects either.
- **No secret goes into a file.** A service key is made on the host of the service with
  `tools/keys/gen-service-key.mjs`; the file carries only its fingerprint. A connector secret is the name of a file in
  the gateway's credentials directory (`<home>/secrets/gateway`), whose name starts with `connector-`; it must be a
  plain file, not a symbolic link:
  `"secrets": {"token": {"file": "connector-catalogue-token"}}`.
- A connector is created as a draft; switching it on is a separate step. A connector that writes meetings or into a
  personal space runs as the administrator who creates it — every `webhook` connector does — so it is created by that
  person in the panel: provisioning and the system key have no person card, and the route refuses them. A connector
  that writes into a team or project space names its run-as person and the space by their ids (`owner_id`,
  `target_space_id`), as the route does.
- A people list is CSV text in the field `csv` of the people object. Its first row names the columns; `login` and
  `display_name` are required, `active` is `true` or `false`, a column `attrs.<name>` goes into the person's
  attributes. Only people who do not exist yet are added: a row that matches an existing person by login, by
  employee ID or by a linked account (`attrs.identities`) is kept and changes nothing — no renaming, no reactivation,
  no change of roles. An existing department is used as it is: the new person joins it as a member, and a row that
  would make someone its head or deputy, or move it under another department, refuses the whole list. A department
  that does not exist yet is created. The dry run gives the same answer as the apply. To take the CSV from a file when
  applying:
  `jq --rawfile people people.csv '(.objects[] | select(.object == "people")) |= {object, csv: $people}' setup.json | deploy/bin/memory-admin provision apply -`.
  Rows can also be given directly as `"people": [{"login": "…", "display_name": "…"}]`.
- The dry run checks the shape of the file, which objects exist, and what the rules would answer now for the kinds
  that need setup mode. The checks of each route run at the real apply.

**The admin API** takes the same changes from the system key on the admin socket:

```bash
curl -sS --unix-socket "$SOCK" -H @"$HOME/admin-header" -H 'Content-Type: application/json' \
  -X PUT http://admin/api/v1/admin/settings \
  --data '{"items":[{"category":"oidc","key":"issuer","value":"https://id.example.com/realms/company"}]}'
```

The REST contract is [`contracts/openapi-ingest.yaml`](../contracts/openapi-ingest.yaml).

### 4. Close setup mode and rotate the system key

The recommended last step closes setup mode and replaces the system key in one transaction:

```bash
umask 077
deploy/bin/memory-admin setup-mode close --rotate-system-key > ~/system-key.json
jq -r '"Authorization: Bearer " + .system_key' ~/system-key.json > ~/admin-header
rm -f ~/first-run-answer.json
```

Every copy of the old key — in the first-run answer, in header files, in your agent's context and logs — stops
working at once. The new key is in the field `system_key` of `~/system-key.json`, and the second line writes the
header file of step 2 again from it, for the new key. The command prints the key only into a pipe or a file, never to
a terminal. Keep both files where only you can read them, or delete them after step 5 if nothing needs the admin API
(`rm -f ~/system-key.json ~/admin-header`).

Other ways to close: `deploy/bin/memory-admin setup-mode close` (keeps the key); the system key with
`POST /api/v1/admin/setup-mode/close` — with `{"revoke_system_keys": true}` it revokes every system key, its own
included, and a new one is then issued on the server with `deploy/bin/memory-admin system-key issue` (the admin API
never hands out a system key); or **Finish setup** in the panel, the last step of the launch list on the home page or
the **Security mode** page. If nobody closes it, it closes by itself when its time is over.

### 5. Verify

In the same shell as the earlier steps (`SOCK` is set in step 2), with the header file of step 4:

```bash
deploy/bin/memory-admin setup-mode status
deploy/bin/memory-admin health
curl -sS --unix-socket "$SOCK" -H @"$HOME/admin-header" http://admin/api/v1/admin/readiness
```

`setup-mode status` must say that it is closed. The readiness answer lists an open setup mode as a warning (`setup_mode`),
and its detail names the alerts raised during the last window.
In the audit log, every change that was accepted only because setup mode was open carries `setup_mode: true`.

## What setup mode allows

For the system key and for provisioning, and for nobody else, while it is open:

| What | Without setup mode |
| --- | --- |
| The protected settings: the addresses of the directory and of the OpenID Connect provider, the sign-in of administrators, the mail transport of alerts, additions to the trusted networks and proxies, and the other settings that answer `human_session_required` — except those of the external perimeter (below) | Only an administrator signed in through the identity provider (without a directory: a panel login confirmed on the server with `personal-admin confirm`); from the server, `recover set`, and the provisioning command for a setting that has never been set |
| The settings provisioning refuses as `panel_only`: `admin.webauthn_required`, `admin.second_signature`, `admin.local_login`, `admin.local_totp_required`, `admin.webauthn_rp_id` and `edge.mfa_mode`. The checks of the panel still run: the checks against locking the administrators out are made for the administrators as a group | The panel, or the admin API |
| Granting and revoking the roles `memory_admin` and `security_auditor` | Only an administrator signed in through the identity provider; from the server, `recover grant` |
| Writing a setting again that provisioning or the system key wrote | Kept |

The settings of the former inside sign-in of agents (`agent_auth.*`, `oauth.*`) are retired, setup mode or not:
nothing reads them, and a change to one is refused. People's agents sign in only through the
[external part](./external-server.md).

Once the external sign-in is prepared — the host has marked it, or external sign-in or export is switched on — setup
mode stops lifting what it had lifted among the settings that sign-in reads: the directory's address and trust
(`ldap.servers`, `ldap.port`, `ldap.ca_cert`, `ldap.tls_server_name`, `ldap.base_dn`), `edge.ad_pdc` and
`admin.webauthn_required`. These need a person again. The other directory and `edge.*` settings it reads (for example
`ldap.bind_dn`, `ldap.user_filter`, `ldap.login_groups`) never needed a person: the system key writes them as before,
with or without setup mode, under the checks they always had.

Sessions are not affected: the local administrator account, a tool session and emergency access follow the usual
rules whether setup mode is open or not.

## What always needs a person

Setup mode never lifts these:

- **The security mode.** Turning `advanced` on, and everything of `advanced`. Turning it on closes setup mode. This
  release refuses to turn it on at all ([security mode and anchors](configuration.md#security-mode-and-anchors)).
- **The external perimeter.** Turning on sign-in, export or the second channel from the internet
  (`edge.login_enabled`, `edge.export_enabled`, `edge.c2_enabled`), widening the groups allowed to sign in from outside
  (`edge.login_groups`, `edge.deny_groups`, `edge.deny_admin_count`) or, without a directory, who is admitted and for
  how long (`edge.agents_admit_default` back on, `edge.agents_idle_days` off or longer), and weakening the protections of an open
  perimeter — the lock-out and failure limits, the second factor, the device and passkey rules, the checks of what
  goes out (`open_check.*`). Opening or widening access from the internet, and weakening its protections, always
  needs a person. The external server itself is installed as in [External server](external-server.md).
  The one exception is the installer on the server: `memory-admin edge on` on the server's command-line socket opens
  the export and sign-in from outside — and with sign-in, writing from outside as a person's save would — in the
  basic mode only. If writing's own conditions are not met yet (its service has not reported a few minutes after a
  start), sign-in opens without it, and a later run opens writing alone, as long as nobody has decided about writing.
  It changes nothing else: not the groups, not a protection, not a confirmation; the readiness
  gate and the confirmations a person signs hold it exactly as they hold a person, and what they keep closed it names
  in plain words. Setup mode neither helps nor hinders it. The system key, provisioning and `recover set` still
  cannot open the perimeter, with setup mode open or closed. When sign-in opens, the product makes the default
  company addresses (`contracts/edge/links.md`, section 17); those of Claude and ChatGPT only while the second factor
  is required for everyone, and the command's answer names those that wait, in one line:
  `waiting for a required second factor: Claude, ChatGPT` (the names of the addresses it would make).
- **Lowering the second factor under the addresses of Claude and ChatGPT.** While a company address the product made
  for an agent that looks for sign-in at the root of the public name is live (also while paused), every door that saves
  settings refuses to lower `edge.mfa_mode` below `required` (`mfa_needed_for_root_links`, naming the addresses): the
  panel, provisioning and the system key alike. Block or remove those addresses first.
- **An administrator's security key.** It is registered in a browser, by the person who holds it.
- **The trust anchors** and the settings they pin while they are in force: they change only with a new signed file.
- **Immutable settings**, for example `access.link_signing_key`.
- **The credentials of real people.** A person issues their own keys in the workplace; a person's second factor is
  reset by an administrator in person.
- **Confirmations a person signs**: the confirmations on the "Security mode" page, the confirmation of a colleague's
  request for external access.
- **Incident actions**: lifting an automatic shutdown of the export, releasing its findings, acknowledging a high
  alert.
- **Alert letters.** The system key and provisioning never cancel a queued alert letter, whether setup mode is open
  or not. Every alert raised while setup mode is open is also written to the audit log, and the readiness line
  `setup_mode` lists the alerts of the last window from there; no caller of the admin API can remove them.
- **Opening setup mode itself.**

## Opening it again

Only a memory administrator signed in through the identity provider can open setup mode again: on the panel page
**Security mode**, with **Allow configuration through the API**, for 1 to 72 hours (4 by default). A person who has
security keys touches one first. All administrators get an alert when it is opened and when it closes; the opening
also sends an alert letter to every memory administrator.

While setup mode is still open, it is not extended through what automation made in that window: if the system key or
provisioning set the administrators' sign-in (`oidc.*`, `ldap.*`, `admin.oidc_*`, `admin.ad_admin_group`,
`admin.sso_login_enabled`) or granted the caller the memory administrator role since the window opened, the panel
answers `setup_mode_extend_refused`. Close setup mode first; a person can then open it again.

There is no command and no API call for the system key that opens it. The local administrator account, a tool
session and emergency access cannot open it either. The recovery commands of the server command line
(`recover set`, `recover grant`) work as before and do not depend on setup mode.

## Security: what an open setup mode exposes

Read this before you leave it open for long.

- **While setup mode is open, whoever holds the system key is as powerful as the installation's owner.** They can
  change who signs in and where — point the identity provider at another server (the directory too, until the
  external sign-in is prepared), change the mail transport of alerts — and
  make any person a memory administrator. With setup mode closed, the system key can do none of this.
- It can also take power away: revoke the memory administrator role from the real administrators and the security
  auditor role from the auditors. The last-administrator rule (`last_admin_role`, for every caller, also when a card
  would be deactivated) keeps the last memory administrator only on an installation that has no local administrator
  account. An installation made by this guide has one — `admin@local`, created by first-run — so there the rule never
  applies: the local administrator account stays the way into the panel, and `recover grant` on the server gives a
  role back. First-run cannot be used to take the installation over afterwards: it works once, and once the first
  administrator was created it stays closed whatever happens to the administrators.
- That includes renewing the window. A holder of the system key can point the administrators' sign-in at an identity
  provider it controls, make a person of its own a memory administrator, sign in as that person and open setup mode
  again. The panel refuses to extend a window that is still open through such a sign-in or role, but once the window
  has closed, nothing in the product can tell that person from a real administrator. The window bounds an honest
  agent; it is not a limit against someone who already holds the key while it is open. The opening raises a high alert
  that also stands on the readiness page and in the panel banner; its letter travels by the configured mail transport,
  which a holder of the key may have changed while the window was open.
- **Setup mode protects the installation after it was closed, from a later holder of the system key**: a copy of the
  key that leaks afterwards cannot change the sign-in or the protected settings, and cannot grant or revoke the
  administrator roles. It can still deactivate people through the people import, as in 0.1.1. On an installation made
  by this guide that includes a person who holds the memory administrator role, even the only one: the
  last-administrator rule protects that person only where no local administrator account exists, and this guide
  creates one. The local administrator account remains the way in. Close it with `--rotate-system-key` and even that copy stops working; any script that holds the old
  system key needs the new one after the rotation.
- What it never exposes, open or closed: the external perimeter (opening sign-in or export from the internet,
  widening who may sign in from outside, weakening its protections — only `memory-admin edge on` on the server opens
  it, and not through the system key), the security mode, the trust anchors, the
  credentials of real people, and the alert letters already queued — the system key cannot cancel them. Once the
  external sign-in is prepared, setup mode also stops lifting the directory's address and trust, `edge.ad_pdc` and
  `admin.webauthn_required`, which that sign-in reads (see [What setup mode allows](#what-setup-mode-allows)). The
  identity provider (`oidc.*`) is not read by the external sign-in and stays open to the key while the window is open.
- It is written down: the audit log marks each change made through it, every alert raised while it is open is also in
  the audit log and listed on the readiness page, an alert goes out when a person opens it and when it closes, and
  the status line at the top of every panel page shows it, with the moment it closes, the whole time.
- An installation that is already in use is not exposed by an upgrade: its setup mode starts closed, and only a
  person can open it. An installation upgraded before its first administrator was created has nobody to protect yet:
  its first-run opens setup mode for 72 hours, as on a new installation.
- **Whoever has root on the server is outside what any switch can enforce.** Whoever can run `docker` there, or read
  the home directory, can read the secrets and the database, and can use the recovery commands. Setup mode limits the
  system key and the provisioning command; it does not limit the server's own administrator. Limit who can sign in to
  the server.
