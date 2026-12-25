# Configuration

This guide is for administrators who configure **Prisma Memory** after installation.
It explains settings, startup variables, secrets, language, time zones, and changes without the panel.
See also: [installation](./installation.md), [models](./models.md), and the [glossary](./glossary.md).

## The essentials in one minute

| Area | Required | Where to configure | How to check |
| --- | --- | --- | --- |
| Application settings | Required keys are flagged in the registry | Administrator panel or settings API | Read `missing_required` from the settings API |
| Startup credentials | Instance identifier and database credentials | Installation environment for the instance identifier and credential files for database access | Check process startup and health |
| Model connections | Depends on the configured processing features | Model settings | Inspect the model checks in health |
| Agent text language | Optional | `locale.mcp_language` | Start a new agent session |
| Protected settings | Depends on the security mode and setting policy | Administrator panel, approval, or signed anchors | Inspect the API response and effective value |

**Settings live in the database.** Environment variables provide startup information; they do not replace application
settings.
The machine-readable inventory is [the settings registry](../contracts/settings/registry.json).

## The launch list on the panel's home page

Until the launch is complete, the panel's home page lists what to configure first
([what you see after the first sign-in](./installation.md#what-you-see-after-the-first-sign-in)). Each step is ticked
from data the panel already reads; nothing is stored for the list itself:

| Step | Ticked when |
| --- | --- |
| Connect the models | the processing model has an address and may receive records (`models.allow_open` or `models.allow_closed` lists its pair), and the health check `models` passes |
| Set up employee sign-in | `ldap.enabled` or `oidc.enabled` is on, or a local account made by hand can sign in (a password is set, the account is not turned off, its person is active); the step names the ways that are on |
| Add people | an active person exists who is not a demo or test account, and your administrator login is linked to a person (partly done when only one holds) |
| Set the address of memory | `access.workplace_url` is set |
| Turn on mail | `smtp.enabled` is on and the health check `smtp` passes |
| Add a second step to the panel sign-in | never ticked. While the health answer has a `local_admin_factor` entry (an enabled local administrator has no second factor), the step says so; otherwise it is a plain link to the page that lists the factors. A missing entry is no positive fact: it also means that local sign-in is off, that no factor can be set up, or that the coverage could not be read |
| Connect a document converter (optional) | `integrations.converter_url`, `converter_login` and `converter_password` are set and the health check `converter` passes. Without a converter the memory accepts Markdown, plain text, PDF and CSV and reads the text layer of a PDF and the table of a CSV itself; recognising scans and reading Word, PowerPoint and Excel files need a converter, and no such service is publicly available in this release (see [Document formats](#document-formats)) |
| Finish setup | setup mode is closed |

A step is ticked only on a positive fact. When the data it needs did not load (the models answer, the settings, the
administrators list, the local accounts), the step is not ticked: the models step then says its settings could not be
read and links to its page. A step whose state no answer states as a fact (the second step of the panel sign-in, the
look with an employee's eyes) is a plain link and never ticked. A ticked sign-in step says which ways are set up, not
that they work: a way that fails its health check stays in **Needs attention**. While a step is not done, the warnings
it explains (no sign-in method, a failed models check, your own login without a person) are listed under its sentence
with their links instead of in **Needs attention**.

The launch is complete when the four required steps are done and setup mode is closed (or the installation has no
separate admin plane, so no setup mode). The page then shows its dashboard; the list stays behind **Launch complete**.

## Settings and defaults

**What it provides.** Each setting belongs to an instance and has a category, key, value, and default value.
The category and key form a name such as `processing.night_window`.

The administrator settings API returns masked values, defaults, types, and missing required keys.
Changes use JSON values: `true` is a boolean, `"true"` is a string, and `null` explicitly clears a value.
A value with the wrong JSON type is rejected when the default defines its type.

**Settings:**

| Categories | Purpose |
| --- | --- |
| `models`, `retrieval`, `search` | Model requests, vector preparation, and search behavior |
| `processing`, `limits` | Processing schedules and resource limits |
| `storage`, `integrations` | Object storage and optional connected services |
| `access`, `security`, `admin` | Access policy, security mode, and administrator controls |
| `ldap`, `oidc` | Directory and human sign-in settings |
| `oauth`, `agent_auth` | Retired: the agent sign-in inside the network (see below) |
| `smtp`, `observability` | Mail and operational reporting |
| `meetings`, `open_check` | Meeting handling and checks before writing open records |
| `onboarding`, `topics`, `approvals` | Optional onboarding, topic, and approval features |
| `edge` | External access services |
| `locale` | Installation language, installation time zone, agent text language and the code page of legacy text |

**Sign-in from outside without a directory.** Where the external server's sign-in checks passwords for agents instead
of Active Directory ([the two variants](./external-server.md#the-two-variants-of-the-sign-in-from-outside)), two
settings decide who is admitted; both are changed only by a personal administrator:

| Setting | Default | Meaning |
| --- | --- | --- |
| `edge.agents_admit_default` | `true` | Every active account is admitted from outside; off, an administrator admits each person in the panel, **External access**. No effect with a directory |
| `edge.agents_idle_days` | `0` (off) | Outside access rests for a person who has not signed in to the workplace for this many days (1 to 365), and comes back after their next sign-in |

In that variant `edge.login_groups`, the lockout and PDC keys and `edge.optin_first_confirm` are not read.

**Calls from outside.** Two of the settings of writing from outside
([switching writing on](./external-server.md#switching-writing-on)):

| Setting | Default | Meaning |
| --- | --- | --- |
| `edge.c2_actions` | `[]` | The actions agents connected from outside may take, a list of at most 11 names: `note`, `text_file`, `document`, `correct_own`, `suggest_correction`, `delete_own`, `close_own`, `bulk`, `meeting`, `project_create`, `project_members`. `project_members` (naming colleagues of a new project) takes effect only with `project_create`; a list with it alone is refused at save |
| `edge.meeting_statuses` | `false` | The answer to a meeting uploaded from outside tells each named participant's status, and `check_only` checks participants without saving; up to 300 participants a person a day. Read by the internal server only |

**The code at the workplace sign-in.** `access.local_totp_required` (`false` by default) asks every account made in
the panel for a code from an authenticator app at the workplace sign-in by e-mail and password; an account without one
sets it up at its next sign-in. Saving it on ends the workplace sessions of these accounts that began without a code,
and switching it off is a personal administrator's change. Accounts of the directory and of single sign-on are not
affected ([a code at the workplace sign-in](./installation.md#how-people-sign-in)).

**The second factor and the addresses of Claude and ChatGPT.** `edge.mfa_mode` (`required` by default; `optional`,
`off`) is the second-factor mode of the sign-in from outside; the anchors' floor (`setup edge-link sign-anchors
--mfa-min`) can raise it and never lower it. Claude and ChatGPT look for sign-in at the root of the public name, so
the product makes their company addresses only while the mode in force is `required`; under a lower mode the panel's
**Company links** says that they wait. While such an address the product made is live (also while paused), a save that
lowers the mode is refused (`mfa_needed_for_root_links`, naming the addresses); block or remove them first
([Claude and ChatGPT](./external-server.md#claude-and-chatgpt)).

**Retired settings of the agent sign-in inside the network.** Agents connect through the external part only. The
memory does not sign agents in inside the network — neither through the company identity provider nor through a
built-in sign-in — so these 17 settings decide nothing:

- `agent_auth.mode`, `agent_auth.clients`, `agent_auth.cimd_hosts`, `agent_auth.cimd_any_https`,
  `agent_auth.dcr_enabled`, `agent_auth.dcr_limits`, `agent_auth.dcr_trusted_egress`, `agent_auth.connection_days`,
  `agent_auth.idle_days`;
- `oauth.enabled`, `oauth.issuer`, `oauth.resource_url`, `oauth.scope`, `oauth.allowed_clients`,
  `oauth.connection_days`, `oauth.timeout_sec`, `oauth.ca_cert`.

Their stored values are kept: `GET /api/v1/admin/settings` lists each of them with `retired: true`. A change of one is
refused through every door — the panel, the provisioning file, `memory-admin recover set` and the anchors draft — with
`400 invalid_argument` "This setting is retired: agents connect through the external part. Its stored value is kept
and cannot be changed." A write that repeats the stored value passes, so a provisioning file that names these keys
with the values already stored still applies; one that sets another value is refused and must lose those lines. Health
check `oauth` always reports the agent sign-in inside the network as off, and `GET /api/v1/me/nav` always answers
`oauth_enabled: false`. At every start the gateway marks every agent connection the removed sign-ins left as revoked
(alert `inside_signin_retired` with their count; nothing is deleted from the database).

On reads, most object values merge at the top level: code fallback, then seed default, then stored fields.
The retired `oauth.allowed_clients` and `agent_auth.dcr_limits` are kept whole as saved, never merged with the seed.
An unset value uses the caller's fallback; clearing a required key can make the instance refuse normal requests.

**Address check.** Before it connects, the gateway checks every address that a server name of `ldap.servers`
resolves to. It skips a server whose name resolves to a refused address, such as a link-local or a cloud metadata
address.

**Sign-in with the directory password.** With `ldap.enabled` on, people sign in to the workspace with the directory
password on its sign-in page. `ldap.password_login` set to `false` closes that form while sign-in through the identity
provider (`oidc.enabled`) is on and its section is filled in: the page shows only the button “Sign in with company
single sign-on”, `GET /api/v1/auth/methods` answers `ldap.enabled: false`, and `POST /api/v1/auth/ldap` answers
`403 ldap_password_login_off` without contacting the directory. Any save that closes the form, whichever key does it,
ends the workspace sessions the form issued; API keys and agent connections made while signed in with the password
stay. Switch it off when the identity provider asks for a second factor, so that nobody signs in past it. The directory
keeps serving people search, groups, their sweep and the password check of the sign-in from outside, which this
setting does not change. Saving `false` is refused unless `oidc.enabled` is on and its section is complete in the same
save or before it, and while it is `false`, switching `oidc.enabled` off or leaving its section incomplete is refused
(`password_login_needs_sso`): first set `ldap.password_login` back to `true`. The save checks that the section is filled
in, not that the identity provider answers: press “Check provider” on the panel page “Single sign-on (OpenID Connect)”
first. While it is
`false`, an identity provider outage means nobody signs in to the workspace with a company account; only the workspace
local accounts an administrator created still can. A person with no linked profile whose e-mail address the identity
provider does not confirm cannot create a profile through it, and has no directory-password sign-in to fall back on:
the identity provider must send a confirmed e-mail address for new people.

In `basic` setting it back to `true` applies at once and raises a high alert; in `advanced` it needs a second
signature (the request raises a medium alert). The way back while the identity provider is down is the panel signed in
as the local administrator, where `admin.local_login` is `open`, or the system key through the administrator API, where
`admin.system_key_admin` is on. `memory-admin recover set` does not accept this key, and an emergency access window
does not allow saving settings, so an installation that has neither of those two ways has no way back but the identity
provider. `advanced` is always such an installation: weigh that before closing the form. A provisioning file may set it together with the `oidc.*` keys, in any order; like any value an
administrator changed, a `false` saved in the panel is kept when a provisioning file says `true`.

**How to check.** Read the saved value through the administrator API and inspect health after a change.
Settings normally reload on a one-minute cache; the settings API forces a reload in the gateway handling the change.

**Common errors:**

| Condition | What to do |
| --- | --- |
| Wrong value type | Send the JSON type shown by the setting's default |
| Unknown key | Check the key against the installed registry; saving does not create new settings |
| Missing required value | Restore the required setting and check health again |
| Saved value differs from the effective value | Check signed anchors and the security mode |

## Startup variables

**What it provides.** Startup configuration identifies the instance and opens the databases before settings can be read.
On the Docker Compose install, `deploy/compose/setup` prepares all of it: it writes `MEMORY_INSTANCE_ID` into
`deploy/compose/.env` and creates the credential files of each service under `secrets` of the home directory. Set
no password variable yourself.

| Variable | Purpose |
| --- | --- |
| `MEMORY_INSTANCE_ID` | Selects the installation's settings and data |
| `PG_PASSWORD` | Not used by the Compose install, which gives PostgreSQL a file through `POSTGRES_PASSWORD_FILE` |
| `PG_APP_PASSWORD` | Read only with `MEMORY_SECRETS_MODE=legacy-derived`, as the root of derived credentials. In the default mode `files`, a set `PG_APP_PASSWORD` stops the start |

Preserve the credential files and their key versions with the installation's recovery material.

The [environment allow-list](../contracts/env-allowlist.json) defines which application packages may read each variable.
It includes deployment and test controls; inclusion does not mean that an administrator should set every entry.

| Allowed names | Purpose |
| --- | --- |
| `PG_HOST`, `PG_PORT`, `MEMORY_INSTANCE_ID` | Database connection and instance startup |
| `PG_APP_PASSWORD` | Credential derivation in legacy mode |
| `PORT`, `HTTPS_PORT` | Process listener ports |
| `MEMORY_ROLE`, `MEMORY_WEB_ROLE` | Gateway, worker, and web process roles |
| `GATEWAY_URL`, `GATEWAY_ADMIN_URL` | Web process connections to gateway listeners |
| `MEMORY_PANEL_URL` | The admin panel's browser address when it runs on its own port (`setup --admin-port`): links from the workplace and in administrators' mail |
| `MEMORY_ADMIN_LISTEN`, `MEMORY_WORKPLACE_LISTEN` | Separate administrator and workplace listeners |
| `MEMORY_CLI_LISTEN`, `MEMORY_CLI_SOCKET` | Administrator command listener and socket |
| `CREDENTIALS_DIRECTORY`, `RUNTIME_DIRECTORY`, `XDG_RUNTIME_DIR` | Service credentials and runtime directories |
| `NODE_EXTRA_CA_CERTS` | Additional certificate authorities trusted by Node.js |
| `MEMORY_ANCHORS_DIR`, `MEMORY_RELEASE_UPLOAD` | Signed anchors and release activation topology |
| `MEMORY_EDGE_LINK_ANCHORS_DIR` | Folder of the signed edge anchors document the gateway reads (only reads) for the sign-in links and the program list; set by the external-server link layer, leave it unset otherwise |
| `MEMORY_DISK_GUARD_PATHS` | Data filesystem markers used by the disk guard |
| `MEMORY_SCRYPT_PARALLEL` | Scrypt runs of local accounts at once (1 or 2); the gateway refuses to start when they do not fit its memory limit |
| `MEMORY_LOG_LEVEL`, `MEMORY_COMMIT`, `MEMORY_CONTRACTS_DIR` | Early logging, build identity, and contract location |
| `MEMORY_FIRST_RUN_CODE` | Initial administrator bootstrap |
| `MEMORY_LLM_REQUIRE_FLOOR` | Test and check installations only: with `MEMORY_LLM_REQUIRE_FLOOR=1` model calls wait for a permission from a check-queue arbiter (admin API `llm-gate`); no arbiter program is part of this repository. Leave it unset |
| `MEMORY_TEST_HOOKS`, `MEMORY_LLM_STUB` | Test-only switches: leave them unset |
| `NODE_ENV` | Next.js runtime mode |

**How to check.** Compare variable names with the allow-list and the installed deployment recipe.
Use the installation procedure to change startup credentials; changing a password alone can break decryption or database
access.

## Secrets

**What it provides.** Settings marked `secret` are encrypted with AES-256-GCM before they are written to the database.
The stored row carries an encryption key identifier, `enc_kid`, so the reader can select the matching key.

The legacy encryption key is derived from `PG_APP_PASSWORD` with HKDF-SHA256.
A service credential keyring can supply versioned settings keys; writes use its current key and reads select by
identifier.
The panel API masks populated secrets and rejects the displayed mask as a replacement value.

**How to check.** Inspect `isSet` in the masked settings response and `undecryptable` for secrets that cannot be read.
Keep actual secret values out of terminal arguments, shell history, issue reports, and copied health output.
Use a credential-aware recovery procedure when a settings key is missing; clearing ciphertext does not recover the
secret.

**Common errors:**

| Condition | What to do |
| --- | --- |
| Secret reported as undecryptable | Restore the matching credential key before changing the setting |
| Secret mask rejected | Leave the value unchanged or enter the actual replacement through a protected input |
| `access.link_signing_key` cannot be changed | Use its dedicated lifecycle procedure; the ordinary settings API cannot replace a populated key |

## Language and time zone

**What it provides.** The interface speaks English, Russian, German, Spanish and French. `locale.language` is the
language of the installation, and `locale.languages` lists the languages people may pick with the language switch.
`locale.mcp_language` is the agent language: English or Russian for MCP tool descriptions and instructions, and for
every answer and refusal the server gives an agent or program with a key. Tool names and schemas remain the same in
both languages.

| Key | Default | Purpose |
| --- | --- | --- |
| `locale.language` | `"en"` | Language of the installation: e-mails, alerts, the panel and other texts people see; accepts `en`, `ru`, `de`, `es` or `fr`. While the memory holds no passages and `search.fts_configs` is empty, it also chooses the language of keyword search: see [Keyword search languages](#keyword-search-languages) |
| `locale.languages` | `[]` | Interface languages offered in the language switch, such as `["en", "de"]`; empty offers every language. English cannot be removed, and the installation language is always offered |
| `locale.timezone` | `"UTC"` | Time zone of the installation, an IANA name such as `Europe/Berlin` |
| `locale.mcp_language` | `"en"` | The agent language: what agents and programs with a key read over MCP and the REST API; accepts `en` or `ru` |
| `locale.legacy_charset` | `"windows-1252"` | Code page for document text and imported people files that are not UTF-8: one of `windows-1250` to `windows-1258` |
| `locale.product_name` | `""` | The name of the system as people see it; empty is the software's name, Prisma Memory. See [The name of the system](#the-name-of-the-system) |

A person's choice in the language switch is kept in the cookie `memory_locale`. When a language is no longer offered,
people who picked it see the installation language. A text that has no translation in the chosen language is shown
in English. Numbers and dates follow the conventions of the chosen language.

Who reads which language:

| Caller | Language |
| --- | --- |
| A person signed in through the web app (the workplace or the panel) | The language the web app states, when the installation offers it; else `locale.language` |
| An agent or program with a personal, service or extended key, an agent connection, a service acting on behalf of a person | `locale.mcp_language`, over `/mcp` and the REST API alike, whatever `Accept-Language` says |
| The system key, the command line (also through an administrator's tool session), a request before sign-in | `locale.language` |
| The provisioning run (`memory-admin provision`) and `memory-admin edge on` | English, like the rest of the installer's output |
| A "View as" preview key | Over the REST API, as a person signed in through the web app (the panel's "View as" shows its answers); over `/mcp`, `locale.mcp_language` (what the agent would be told) |
| E-mail, alerts, notices and stored texts, with exceptions below for people and meetings | `locale.language` |

A text that has no translation in that language is shown in English, and so are server messages that are not yet in
the language tables.
Times in notices and security e-mails read `YYYY-MM-DD HH:MM UTC`.

Due dates written in words in meeting records ("tomorrow", "next Friday", "end of the month") are read, for the
list of what is due this week, with the phrases of one language, never several, because a date such as `5/12` reads
differently from language to language. English, Russian, German, Spanish and French phrases are understood. The
language stored with the meeting or document a phrase comes from (where none is stored, the language the meeting's
summary names) is used when it is one of these five. When it is not, or no language is known, the first of two
settings that names one of the five is used: a value `processing.output_language`, where the settings of an
installation hold one (the product defines no such setting), then the language of the installation, `locale.language`.
With neither, English is used. In English the words are dates in the form `YYYY-MM-DD`, today, tonight,
tomorrow, the day after tomorrow, yesterday, this or next week or month, the end of the week or month, in N days or
weeks, and weekday names with this, next or last. German, Spanish and French also read a day with a month name
("5. Dezember", "5 de diciembre", "1er décembre"), a day and month in figures, day first ("5.12.", "5/12"), the end of
a named month ("Ende Dezember", "a finales de diciembre", "fin décembre"), the end of the quarter or year, and the
usual words around them ("bis", "spätestens", "para el", "antes del", "d'ici", "au plus tard"); German also reads a
calendar week ("KW 50"). Accents may be left out ("naechste Woche", "manana", "apres-demain"). Other phrases give no
date.

The summary of a meeting and its cards (decisions, actions, questions and risks, facts) carry their headings and
labels ("Summary", "Decisions", "due date") in one of five languages: English, Russian, German, Spanish or French.
This is the exception for meetings in the last row of the table above: the words are chosen when the record is
written and are stored with it. A summary takes the first of these that names one of the five: the language the
model names for the meeting, the language stored with the meeting, a value `processing.output_language` where the
settings of an installation hold one, the language of the installation, `locale.language`; with none, English. Cards
take first the heading language stored with the current summary of their meeting or, when that summary stores none
that names one of the five, the language the model named for it; then the same order from the language stored with
the meeting on. The language is not promised to be the one the content is written in. A summary or a card keeps the
words it was written with; records written by version 0.4.5 or earlier keep their English headings and labels and
are not converted. A meeting received without a title gets the word for a meeting and the day it started, by UTC,
as the title ("Besprechung 2026-10-05"): the word follows the language stored with the meeting when that names one
of the five, else the same two settings, then English. The meeting title is chosen when the meeting is received.
The summary is written later and can have a heading in another language.

Days and hours in searches, plans and e-mails are counted in `locale.timezone`. When it is empty or not valid, an
older `processing.night_window.tz` is used, and then UTC. The night window follows `locale.timezone` unless it has a
zone of its own. An agent reads the zone and the memory's current time in `memory_me` (`timezone`, `now`), also
through the external server, which receives `locale.timezone` with the other settings it is sent. Times in answers are
UTC; a local time an agent sends without a UTC offset is read in this zone.

**Languages of e-mail.** An e-mail or notification addressed to one person (a custody hand-over, changed account links,
a deletion request on their meeting, the curators' weekly digest) is written in that person's own language when they
have chosen one in the language switch and the installation still offers it (`locale.languages`); otherwise it is in
`locale.language`. Mail to groups and mailboxes, such as alerts to `smtp.admin_email`, is always in `locale.language`.
A person reads and changes their choice with `GET` and `PUT /api/v1/me/language` (`{"language": "de"}`, or `null` to
follow the installation). Texts that are not translated into a language yet appear in English.

**How to check.** Reconnect the agent to check MCP text changes, and read `locale.language` and `locale.timezone` in
the settings to check the language and the zone. The sign-in methods answer (`GET /api/v1/auth/methods`) carries a
`locale` object with `language`, `timezone` and `supported`, the offered languages, and `product_name` while the
installation names the system.

To add a language to the interface, see [Translating the interface](translating.md).

### The name of the system

**What it provides.** An installation gives the system its own name with `locale.product_name`; empty (the default)
keeps the software's name, Prisma Memory. The name is shown as it is written, in every language:

- the title and the header of the workplace and the admin panel, the page description, the page “Connect an agent”
  while the external part is not set up, and the header of the downloaded recovery-codes file;
- e-mail subjects and texts that name the system, and the common subjects of the panel's mail journal;
- the sender name of e-mail while `smtp.from_name` is empty: a new installation seeds `smtp.from_name` empty, an
  installation upgraded from 0.1.x keeps the sender name it has stored (`"Prisma Memory"` unless it was changed), so
  set it to `""` to make it follow the name;
- the relying party of administrators' security keys (`<name> — admin panel`) and the issuer of the local
  administrator's authenticator app. Keys and authenticators enrolled earlier keep the label they were enrolled with;
- the subjects of the external access notices and of the security e-mails of the external second factor, in every
  language, whichever service queues them (the gateway, the external sign-in check service or the edge intake): the
  two services read the name through their settings views and pick up a change within their own refresh (a minute for
  the sign-in check service, the next cycle for the intake). These e-mails carry no links, so a name that would make
  the subject read as a link or an address is not used in them and the software's name stands there instead: a
  domain-like part (`atlas.example`, `Atlas.io`), an at sign, a `www.` part, or "mailto" right before the colon of the
  subject (`Acme mailto`). Other dots are fine: `Atlas 2.0` and `Acme Inc.` stand in the subjects;
- the name of the line of the code for agents in authenticator apps while `edge.mfa_issuer_label` is empty: the name
  followed by “(agents)” (“Prisma Memory (agents)”); a name too long for the mark is used alone. A new installation
  seeds the label empty, an installation upgraded from 0.1.x keeps its stored label (`"Prisma Memory"` unless it
  was changed), so set it to `""` to make it follow the name. A name longer than the label allows (40 UTF-16 units,
  which 40 letters outside the basic plane exceed) gives the software's name. Authenticators set up earlier keep the
  label they were set up with.

A value is one line of 1 to 40 characters, without spaces at its ends, control or invisible formatting characters
(such as a change of text direction) and without `<`, `>`, `"` or `:`, since the same value lands in mail headers and
authenticator labels. The sign-in methods answers carry it as `locale.product_name` while it is set, so the web app
shows it before anyone signs in. A change shows in server texts within a minute (the settings reload), and in the web
app within half a minute, or at once in the process where it was saved.

The pages of the external server do not name the system (they speak of "memory" as a common noun), so the name is
not published to it. What agents read over MCP (the server's title, the skill, the tool texts) keeps the software's
name by design.

Adding this setting changes `contracts/edge/settings-policy.json`. An installation made with `deploy/compose/setup`
has no administrator anchors (see [Security mode and anchors](#security-mode-and-anchors)), so nothing is to be done
there. `deploy/compose/setup edge-link sign-anchors` signs the anchors of the external server, which carry no hash of
the policy file.

## Keyword search languages

**What it provides.** Keyword search finds a word in its other forms ("Vertrag" also finds "Verträge") with PostgreSQL
text search configurations. While the memory holds no passages and `search.fts_configs` is empty, the configurations
follow the language of the installation:

| `locale.language` | Configurations |
| --- | --- |
| `en` | `english` |
| `ru` | `russian` |
| `de` | `german`, `english` |
| `es` | `spanish`, `english` |
| `fr` | `french`, `english` |

A list in `search.fts_configs` wins over the language of the installation:

| Key | Default | Purpose |
| --- | --- | --- |
| `search.fts_configs` | `[]` | 1 to 3 PostgreSQL text search configuration names, such as `["english"]`, `["german","english"]` or `["simple"]` (no stemming); `[]` follows `locale.language` while the memory holds no passages and then keeps what is applied |

A name is lower-case letters and `_`. The database must know it: PostgreSQL has `simple` and a Snowball configuration
for each of its built-in languages, among them `english`, `german`, `spanish`, `french` and `russian`, and the
product's database image is the standard PostgreSQL with pgvector. A name the database does not know changes nothing;
the health check `fts_index` names it.

**Example: a list of your own.** Set one when the table does not make your choice: another pair, `["simple"]`, or a
language outside the five. An installation whose documents are in Italian with English terms mixed in uses both,
`["italian","english"]`. Save the list as `search.fts_configs` on the Settings page, tab Search, or send this body as
[Change a value without the panel](#change-a-value-without-the-panel) describes:

```json
{"items":[{"category":"search","key":"fts_configs","value":["italian","english"]}]}
```

With two configurations, a word that is a stop word in either language (such as "il" or "the") is not searched by
keyword; meaning search is not affected.

**When the change applies.** The block **Keyword search language** on the Settings page, tab Search, shows whether the
list is applied; where it is not, an administrator starts the change there. While no change is open, the workers compare
the list with what each records database applies when they start and when they reload the settings, about once a minute:

- while neither records database holds passages, both can take the list;
- once passages exist, neither a change of `locale.language` nor a new list in `search.fts_configs` changes the index;
  only a records database without passages can take a saved list by itself, when the other one already applies it.
  Otherwise both databases keep their applied language, and search goes on in it.

On a new installation, before the first documents, notes and meetings, those of **View as** included, save the list and
reload the page until the block shows it as applied in both databases. If it still does not after a few minutes, start
the change in the block; when it refuses, it gives the reason.

**Changing the language of a filled installation.** An administrator starts the change in the panel: Settings, tab
Search, block **Keyword search language**. The block first shows what a change would do now, with the estimates it
has, and starts the change after a confirmation; the start reads the state again, so the work can differ from what was
shown. On the server, `deploy/bin/memory-admin search-language status` shows the same state and
`deploy/bin/memory-admin search-language set <name> [<name> …] --check` the same preview; without `--check` it starts
the change, in the security mode `basic` only. One change runs at a time. A change that has started cannot be stopped or
turned back: the way back is a second change. Finish a change of the search language before an upgrade you may want to
roll back: the rollback returns the database to its copy from before the upgrade.

The service keeps working meanwhile. The workers prepare the search of record titles for each new configuration, go
through every passage of a database that does not use the new list yet and rewrite its search data where it differs,
switch both databases to the new list and examine every passage once more. The block shows the step a database has
reached and, where known, about how many passages were examined, as they were when the page was loaded.

**What people may notice.** No document is lost. Saving a document, a meeting or a note can wait behind a short step
of the change. A search that waits too long fails and can be repeated. While the change runs, keyword search can
answer differently than before or after it: a word may find more or fewer of its other forms.

**How long it takes** grows with the number of records and passages. On a test database, preparing the title search of
one configuration took about 0.4 seconds for 100 000 records, and one step that rewrote 500 passages of about 1 200
characters took about a third of a second with three configurations and less with fewer. This describes one test; it
is no promise for another installation.

**After an upgrade.** An installation without passages whose `search.fts_configs` is empty takes the list of its
`locale.language` when the new workers start. An installation with passages keeps its index; where `search.fts_configs`
is empty and the index does not follow the list of `locale.language`, the health check `fts_index` shows a warning, with
search working as before, until an administrator changes the search language or saves the applied list as
`search.fts_configs`.

**The external server.** The copy on the external server keeps a search language of its own: see
[Search language of the copy](./external-server.md#search-language-of-the-copy).

**How to check.** The health check `fts_index` lists the applied configurations of each records database, for example
`open: german + english; closed: german + english`.

### A change that keeps ending unchanged

A change ends without changing the language when the search of record titles could not be prepared for a new
configuration: its build, which gets three seconds, was cancelled three times. Search goes on in the applied language.
The owner of the databases of the internal server (the one that stores the documents) can build the title indexes by
hand, while the block shows no open change.

1. On the Settings page, save the list you want as `search.fts_configs`.
2. If link services of an external server run (`deploy/compose/setup edge-link status` lists them, except the optional
   [probe](./external-server.md#the-probe-and-its-synthetic-sign-in)), note whether they were started with `--probe`
   and stop them: `deploy/compose/setup edge-link down`. Stop the installation
   ([Stop and start](./installation.md#stop-and-start)), run no one-off job, and start the database service alone:

   ```bash
   docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml \
     --env-file deploy/compose/.env start db
   ```

3. Open a session of the database superuser,

   ```bash
   docker compose --project-directory deploy/compose -f deploy/compose/compose.yaml \
     --env-file deploy/compose/.env exec -u postgres db psql -X -d memory_control
   ```

   and wait until no session of the product is left: this query returns no row.

   ```sql
   SELECT datname, usename, state FROM pg_stat_activity WHERE datname LIKE 'memory%' AND pid <> pg_backend_pid();
   ```

4. With the same command and `-d memory_open`, then `-d memory_closed`, open each records database, read the list it
   applies, `SELECT fts_configs FROM retrieval_config;`, and run `SELECT memory_fts_title_index_ensure('german');` for
   every name of that list and of the list you want. Each call answers the name of an index.
5. Run all calls of step 4 again. When each answers the same name as in the round before, all the indexes stand;
   otherwise repeat this step.
6. Start the installation, then the link services if you stopped them in step 2: `deploy/compose/setup edge-link up`,
   with `--probe` if the probe ran. Reload the block **Keyword search language** and start the change to this list in
   it.

### A passage that cannot be rewritten

The block says that a passage could not be rewritten within its time in five attempts. There can be more than one
cause: look at the load and the disk of the database and at its long statements. Nothing needs a restart: the workers
try again about once a minute, and the change goes on by itself once an attempt gets through.

### When the search language needs a repair

The block and the health check `fts_index` say so, and name the reason, when the stored facts about the search
language do not agree. The workers then decide no further step and no new change starts; a step already begun may still
finish. Search goes on. When a settings row is missing, see [A missing settings row](#a-missing-settings-row) first.
In every other case first wait a few minutes, with no uploads, no notes and no meetings in that time, and reload the
block: the workers can set right by themselves what stands in a database without passages. Only if the block still says
it, restore the installation from a backup: with an external server, follow
[After restoring the internal database](./external-server.md#after-restoring-the-internal-database) from its first
step, which comes before the restore; without one, [Bring a copy back](./backup.md#bring-a-copy-back). A restore
returns the installation to the moment of the backup: what was saved since is not in it.

### A missing settings row

Each records database keeps its search language in the one row of the table `retrieval_config`. When it is missing,
the block shows a dash for the list of that database, and the health check `fts_index` names the database. The workers
can write the row again by themselves in a database without passages; a database that has passages does not get its row
back by itself. Wait a few minutes, with no uploads, no notes and no meetings in that time, and reload the block. If
the row is still missing, restore the installation from a backup: with an external server, follow
[After restoring the internal database](./external-server.md#after-restoring-the-internal-database) from its first
step, which comes before the restore; without one, [Bring a copy back](./backup.md#bring-a-copy-back).

## Uploads

One uploaded file is at most `limits.upload_max_bytes`: 20 MiB (20971520 bytes) by default and at most, 1 MiB at
least. The same limit holds for a file that an agent uploads over MCP with `memory_upload`.

**A document that is the record of a meeting.** After processing, a document whose text reads like a conversation (at
least eight lines of named speakers, at least two speakers, at least 60 % of its lines) or that the describe stage
takes for minutes gets a mark, and its page offers its owner **Make it a meeting**. The owner gives the date and time,
the title and the participants, may mark it with a project, and confirms the consent; the workplace makes a closed
meeting from the stored text, in the owner's personal space, seen by the owner and the participants. As for any closed
meeting, the summary, decisions and tasks need a chat model listed in `models.allow_closed`; until then they wait. The
document stays where it is, with a link to the meeting. **No, it is a document** hides the offer for that version of the
document. Only the owner does this, in the workplace; agents do not. Documents processed by an earlier version get the
mark once, in the background, after the upgrade.

## Document formats

Out of the box the memory accepts Markdown (`.md`, `.markdown`), plain text (`.txt`), PDF and CSV documents; text
that is neither UTF-8 nor UTF-16 with a byte-order mark is read in the code page of `locale.legacy_charset`, unless
very few of its letters are outside ASCII: then it is taken for UTF-8 and loses them.

**Without a converter.** The memory reads the text layer of a PDF and the table of a CSV itself, with two built-in
readers. The PDF reader does not recognise pages that are pictures; a scan that already carries a text layer can give
text. Word, PowerPoint and Excel files and the like (`docx`, `doc`, `odt`, `rtf`, `pptx`, `ppt`, `odp`, `xlsx`, `ods`)
are refused; a sheet of a workbook can be saved as `.csv` and uploaded. A converter counts as connected only when all
three settings `integrations.converter_url`, `integrations.converter_login` and `integrations.converter_password` are
set; a partly filled configuration counts as none. The converter is optional: setup and the launch list complete
without one.

**With a converter.** Recognising scans and reading Word, PowerPoint and Excel files need a document converter
service, addressed by those three settings. No such converter is publicly available in this release. The open document
engine contract in `contracts/document-engine/` describes an interface for a converter; no code speaks it yet.
With a converter connected, PDF is still accepted; the other formats, CSV among them, are accepted when
`integrations.converter_formats` (default `["pdf"]`) lists them and the converter offers its fast mode (the panel page
**Processing** says **Fast mode is available**). So after a converter is connected a new CSV is refused until `csv` is
added to that list; it then goes to the converter. The fast mode is one sign for all formats: upload a test file of
each format you add. Office files with macros or a password and legacy `.xls` spreadsheets are never accepted. Intake
does not check whether a PDF needs a password; the built-in reader reports password protection, with its own reason,
when it detects it.

### The route of a document

The route of a document is fixed when it is uploaded. A PDF or CSV uploaded while no converter is connected is read by
the memory itself, also after a converter is connected. A new PDF or another accepted document uploaded while a
converter is connected goes to the converter. Markdown and plain text are read directly.

- Documents that were waiting for the converter when it was disconnected are not read by a built-in reader. They
  wait until a converter is connected again, and a new version is not accepted while the current one is waiting.
- A PDF that gave no readable text is not processed again by itself when a converter is connected later. To have it
  processed by the converter, upload a separate copy under a new file name; the answer of the upload says whether it
  made a new record or found an existing one. Whether text is then recognised depends on the converter.

### The built-in PDF reader

The reader takes the text of each page from the PDF's text layer. Some lines of a PDF's text are stored with an
added backslash so that they are not taken for page marks, headings, code blocks, picture links or tables.

A page without text is judged by a heuristic over the whole document. When the document holds pictures, such a page
counts as one that may need recognition: when other pages give text the extraction result is `partial`, and when no
page gives text it is `unavailable`; otherwise the page counts as empty. The heuristic ignores a picture narrower or
lower than 32 pixels and a picture used as a mask (`/Mask`, `/SMask`), and it does not count a picture that repeats
on at least three pages and on at least 30 % of the pages, when the use of the picture can be established. A page
that the PDF library could not read always counts as one that may need recognition. When no page gives text, no
readable text was obtained from the document.

| Limit | Value |
| --- | --- |
| Time | 120 seconds for the extraction of one document, kept by the worker process, which ends the reader's process then; the process aims to stop itself at 119 seconds (a timer and elapsed-time checks, which long synchronous work can delay); the read of the original, the wait for a free slot and the steps after extraction are outside it |
| Original | 32 MiB read from storage; a larger original is refused, and no extraction starts |
| Pages | 10 000 |
| Result | 16 MiB for the result the reader's process returns, measured as canonical JSON of the pages' text (structure and escaped characters included); the channel allows 48 bytes more for the frame |
| Stored text | 1 MiB, measured on the stored form as JSON |
| Decompression | 64 MiB for a stream; 512 MiB produced and 1 GiB allocated for a document |
| Heap of the reader's process | 384 MiB of old space and 16 MiB of semi-space (V8) |
| At once | one extraction, with the handling of its result, in each worker process |

The reader refuses documents that exceed its page, result, decompression or stored-text limits. A timeout or detected
heap exhaustion can lead to another attempt while attempts remain. The text limit is measured on the stored form of
the text (with its page marks and added backslashes, as JSON), not on visible characters: a longer text is refused,
and the file must be split to be read. Each worker process runs one extraction at a time.

**What limits one document.** The reader runs each PDF in its own short-lived process, started with an empty
environment and under the Node.js permission model: through Node.js it may read files in three directories only
(the directory of the package `packages/converter`, the directory of the installed `fflate` and the folder of that one
job), and it cannot start child processes, worker threads or native add-ons; it writes only to the result file that
was opened for it and to its own output streams. A deadline, a heap limit, a result limit and decompression ceilings
are set for every document. They are not a promise that each document that runs long or grows large ends by one of
them: the deadlines are timer targets, and the container's memory is shared. Each worker process runs one extraction,
with the handling of its result, at a time; the steps that follow extraction can read the original once more outside
that bound. The reader extracts text on the spot and contacts nothing itself.

**What this is not.** The permission model is not a boundary against code that takes control of that process: a flaw
in the JavaScript engine or in the PDF library could let a hostile document act as the service's user, with the
service's network and its mounted files. The process shares the container, its memory limit, its network and the
kernel with the workers service; it has no processor limit and no memory limit of its own beyond its JavaScript heap.
The inspection of a PDF for pictures and hidden parts runs in the workers service itself, without an independent
overall time or memory limit, exactly as it does for a file sent to an external converter; so does the handling of
the extracted text.

**The job folder.** When a launch creates a job folder (`pm-pdf-*` in the temporary folder of the workers service),
the reader attempts to remove that same folder when the launch ends, whatever the outcome. In the public install that
temporary folder is the container's own `tmpfs`, which is empty at every start of the container. A removal that fails
is passed over, and a service that is ended during a launch does not reach it, so a folder can be left behind.

**Memory.** On the smallest memory profile of `deploy/compose/setup` the workers container has 512 MiB and the
service's heap 320 MiB; the reader's process at its heap limit, the document copy and the channel file in the
temporary folder all count against the same 512 MiB. What the product gives there is recovery, not survival: if the
container is ended under memory pressure, Compose restarts the service, the queue is in the database and whole, and
the stage of each document is given back by the general mechanism of stages: as pending while attempts are left, so
that a further pass follows, or as failed with the attempts used up. A failed stage gets no new pass while it stays
failed at the unchanged retry limit: the document waits until **Process now** is used on it, in the workplace or
through `memory_process_now`, or an administrator uses **Retry** (a job already queued can still take the stage and
then follows the ordinary rules). Installations that read large PDFs can raise `MEMORY_MEM_WORKERS` (the memory limit
of the workers container) and `MEMORY_HEAP_WORKERS` (the heap of the workers service, in MiB) in
`deploy/compose/.env` and run `setup` again: `setup` and `setup upgrade` add a key to `.env` only when it is missing,
so a value written there stays.

### The built-in CSV reader

**Sending a CSV.** Send the file under its `.csv` name with the type `text/csv`. Sent as plain text (`text/plain`,
`text/markdown`), or in a multipart request as a part without a type header, it is stored as plain text: it can be
found and read, but its values do not stand beside column names and row numbers.

**The encoding.** UTF-8, and UTF-16 with a byte-order mark, are recognised. A file in a single-byte encoding is read in
the code page that `locale.legacy_charset` names at the upload (`windows-1252` by default); when its own code page is a
different one, the text gets wrong letters. When very few letters of such a file are outside ASCII, it is taken for
UTF-8 and loses them, whatever the setting. Save a CSV in any other encoding as UTF-8 before the upload.

**Columns and names.** Columns are separated by commas, semicolons, tabs or vertical bars: the reader takes the
separator that gives the most rows of one width, two columns or more, in the first 20 rows with text. On a tie the
comma gives way to the others, as in a table with semicolons and a decimal comma in each row. With one row, or no two
rows of one width, the CSV is read as one column, separators left in the text. A first line such as `sep=;` names the
separator and is not counted as a row. The names come from the first row of the usual width, even a row of data, when
its cells are all filled, all different, at most 64 characters long as stored (a `|` takes two) and none reads like
`Column 3`; otherwise the columns are called `Column 1`, `Column 2` and so on.

**Rows.** Every row keeps its number in the file: the row of names counts, and so does an empty row, which is not
written. A cell with line breaks inside quotation marks stays in one row. In the stored text each value stands beside
the name of its column, up to and including the row of names beside `Column 1` and so on, under headings such as
`Rows 101-200`; a search result leads to such a group. The words `Rows`, `Row` and `Column` are English in every
installation. A CSV has no pages.

| Limit | Value |
| --- | --- |
| Stored text | 1 MiB, measured on the stored form as JSON |
| Original | 4 MiB |
| Rows and columns | 100 000 rows, empty ones included; 256 columns: a wider table is refused, read as one column, or split wrongly at another sign it holds, such as a decimal comma; with a first line such as `sep=;` it is always refused. Divide such a table by columns into several files |
| One cell | 65 536 UTF-16 code units: most characters take one, an emoji two or more |
| Time | 120 seconds for the reading of one file |
| The reader's process | a heap of 192 MiB of old space and 16 MiB of semi-space (V8); a result of 8 MiB |
| At once | one document in each worker process, a PDF or a CSV |

**How large a CSV can be.** Every value is stored with the name of its column, so the stored text is usually larger
than the file: 1.2 to 5 times in the tables measured. A table with many empty cells can take less, as they are not
stored. In every table measured the limit of the stored text was reached first: a file of 0.2 to 0.8 MiB, by its shape,
can already be too large. The largest tables that were read, in plain Latin letters, with column names of 10
characters:

| Columns | Cells of 5 characters | Cells of 20 characters | Cells of 60 characters |
| --- | --- | --- | --- |
| 3 | 12 169 rows, 214 KiB | 8 005 rows, 493 KiB | 4 178 rows, 747 KiB |
| 10 | 4 639 rows, 272 KiB | 2 789 rows, 572 KiB | 1 352 rows, 806 KiB |
| 30 | 1 675 rows, 295 KiB | 974 rows, 600 KiB | 460 rows, 822 KiB |
| 100 | 516 rows, 303 KiB | 296 rows, 608 KiB | 139 rows, 829 KiB |

Longer names, and letters outside ASCII, leave room for fewer rows. Split a larger table into several files, each with
the row of names.

**When a CSV was not read.** The record's page gives the reason. For an empty table, a table over a limit or a damaged
file, upload a corrected file: it makes a new record. The unchanged file under the same name normally gives the failed
record. After a timeout or a crash the reader tries again while attempts remain; then **Process now** on the record's
page starts it again.

**The open check.** For a CSV the memory read itself, the open check looks at the title, the file name, the prepared
text and the file as it was sent: agents can get the file of a CSV in open data, and it can hold what the prepared
text does not show.

**What limits one file.** Each CSV is read in a short-lived process of its own, under the same restrictions as a PDF;
its job folder is named `pm-office-*`. The decoding of the file, the check of the result and the writing of the stored
text run in the workers service itself. What the section on the PDF reader says under "What limits one document",
"What this is not", "The job folder" and "Memory" holds here with the numbers of this section, apart from what it says
of pictures, hidden parts and decompression.

**After an upgrade.** The reader is new in 0.4.7. Restart agent sessions that were open during the upgrade: a session
that keeps the older tool list can reject an answer with the new route `office_text`. A CSV stored earlier as plain
text stays as it is; to have it read as a table, upload it under another name with the type `text/csv`.

## Meeting accounts

**What it provides.** Each person can connect their own Zoom account or Google account on **My sources**, and the
transcripts of their meetings arrive as meetings in their personal space. Four settings hold the application the
organisation registered at each provider; what to register and what to assess first is in
[Connectors](./connectors.md#meeting-accounts-zoom-and-google_meet).

| Key | Default | Purpose |
| --- | --- | --- |
| `integrations.zoom_client_id` | `""` | Client ID of the Zoom app; not secret: API answers and the audit show the value |
| `integrations.zoom_client_secret` | `null` | Client secret of the Zoom app; secret: a mask in API answers, a fingerprint in the audit |
| `integrations.google_client_id` | `""` | Client ID of the Google OAuth client; not secret |
| `integrations.google_client_secret` | `null` | Client secret of the Google OAuth client; secret |

A kind is available when both its settings and `access.workplace_url` are set and `integrations.connectors_enabled`
is not off. A client ID is a string: an empty string counts as not set, and `null` resets it to `""`. The settings are
on the panel's settings page under **Integrations**. The workplace address is also where the provider sends the
browser back, followed by `/auth/sources/callback`.

Adding these settings changes `contracts/edge/settings-policy.json`: all four are anchored settings. An installation
made with `deploy/compose/setup` has no administrator anchors (see
[Security mode and anchors](#security-mode-and-anchors)), so nothing is to be done there.

On an installation that has administrator anchors, a new anchored key reads as not set until it is pinned.

## Agent tools

`contracts/mcp-tools.json` describes 19 tools. What `tools/list` shows an agent depends on `access.mcp_tools_profile`:

| Value | `tools/list` shows |
| --- | --- |
| `"core"` (default) | `memory_search`, `memory_read`, `memory_list`, `memory_me`, `memory_remember`, and two dispatchers: `memory_manage` runs `upload`, `meeting_upload`, `process_now`, `space_create`, `space_add_member`, `close`, `correct`, `plan` and `project_create` by `action` (`help` describes them); `memory_manage_destructive` runs `space_remove_member`, `promote`, `open`, `delete` and `apply` |
| `"full"` | every tool the key may use, each by its own name, and no dispatcher |

With a personal key of a new installation, `tools/list` therefore shows seven entries. Listing is not permission:
a tool the key may use is also accepted by its own name when it is not listed, and in both profiles a dispatcher
offers only the actions of such tools. `memory_open` is offered only to a cloud agent with a personal key that reads
no closed records, not to a script key and not through the external agent address; a service key gets no tool of the
group `owner` and no `memory_meeting_upload`; the system key has no MCP tools. The setting is read per request; an agent sees a change after it reconnects.

`access.mcp_response_detail` sets how much the structured answers of the tools carry. With `"lean"` (the default of a
new installation) service fields are left out: in `memory_search` the applied filters, and in each hit the ingestion
time, confidence, original link and `score`; a hit also leaves out `space` when its home is the one space named in
`filters.space` (the hit's `path` still names it). With `"full"` every field stays, as REST returns it. The text of
the answers is the same in both. The setting is read per request; restart agent sessions after a change.

## Security mode and anchors

**What it provides.** `security.mode` selects `basic` (the default) or `advanced`. In `advanced`, sensitive changes
need a second administrator's signature, administrators sign in with security keys, and stricter limits apply.
**Administrator anchors** are a file signed by two of three signers (`trust-anchors-inner.json`) that pins
administrator networks and accounts, their security keys and the values of important settings: while it is in force,
an ordinary setting change cannot replace an anchored value, and a secret must match its signed fingerprint.

**`advanced` cannot be switched on in this release.** The database refuses the switch, and an anchors document with an
`advanced` floor, with `roles_not_split`: the mode stays closed until the database can check that every service has its
own database password. Switching back from `advanced` is not affected.

**Administrator anchors are not covered for an installation made with `deploy/compose/setup` in this release.** Its
gateway has no folder for administrator anchors, so they never come into force there. Run such an installation in
`basic`. The panel pages **Security mode** and **Anchors** show the conditions, and `deploy/bin/memory-admin` has
`anchors verify`, `anchors reload` and `anchors draft`, but this release documents no procedure to put anchors in
force on the Compose install.
The anchors of the [external server](./external-server.md#keys) are a different file, which `setup edge-link` makes
and signs itself.

Model configuration has a separate lifecycle from the security mode; use the [models guide](./models.md) for
connections.
To change the embedding model on a filled database, put the next model into the second embedding connection; see
[Changing the embedding model on a filled database](./models.md#changing-the-embedding-model-on-a-filled-database).

**How to check.** Inspect the effective value, pinned state, and response to the proposed change.
Follow the approval or anchor procedure indicated by the response instead of editing the database directly.

## Change a value without the panel

For a standard Compose installation, use an API client that supports Unix sockets. Send
`PUT /api/v1/admin/settings` through `${MEMORY_HOME}/run/admin/api.sock` with an authorized system key as a bearer
token. To set `locale.mcp_language` to English, send this JSON body:

```json
{"items":[{"category":"locale","key":"mcp_language","value":"en"}]}
```

If the admin API is mounted on the gateway's TCP listener, the repository helper can send the same request:

```bash
python3 tools/admin/set_setting.py locale mcp_language '"en"'
```

The helper sends `PUT /api/v1/admin/settings` with a JSON `items` array.
It reads the gateway address from `MEMORY_BASE_URL` and the key from `MEMORY_KEY_SYSTEM` or `MEMORY_KEY_FILE`.
These are inputs to the operator script, outside the application environment allow-list.
Use an existing protected key file; do not paste a key into a command or copy its contents into a report.

The helper prints the HTTP status and exits successfully for any 2xx response.
Check whether the API applied the value or created an approval request: HTTP 202 can mean that nothing was saved yet.
A protected setting can refuse a system key, and the helper grants no additional permissions. While setup mode is
open — for 72 hours after the first administrator is created, or after an administrator opened it in the panel — the
system key may change the protected settings too; see [Unattended setup](./unattended-setup.md).

For a batch, the API accepts objects with `category`, `key`, and `value` inside `items`.
Every item must contain `value`; duplicate keys are rejected, and the settings writer validates the batch before
writing.
Use the panel or an authenticated API client to inspect the resulting value after the request.

## Tools on the server

| Tool | What it does |
| --- | --- |
| `deploy/bin/memory-admin` | The administrator's command line on the server: `health`, `provision apply` (settings, and in the format `prisma-provision/2` also people, services, service keys, connectors, spaces and role grants), `recover set`, `setup-mode status` and `setup-mode close`, `edge on [--check]` (the installer opens the export of open records and sign-in from outside — with writing — in the basic mode, under the readiness gate and the confirmations, and says in plain words what stays closed; [unattended setup](unattended-setup.md#what-always-needs-a-person)); it reaches the gateway through its command-line socket |
| `tools/keys/gen-service-key.mjs` | Makes a service key `mem_s_…` on the host of the service that will use it. It prints the secret and its fingerprint; the administrator enters only the fingerprint in the panel (**Services**, **Key**), so the memory never holds the secret. It needs Node.js only |
| `tools/admin/breakglass-halves.mjs` | Makes the two halves of the emergency access key, shows each once to its holder, and writes the hash file `--out <file>`, which the gateway reads as `breakglass-halves` from its credentials directory (`secrets/gateway` of the home directory on the Compose install). It needs Node.js on the machine that runs it. The tool writes the file with mode 0600, but the gateway runs as `MEMORY_UID:MEMORY_GID` of `deploy/compose/.env`, so give the file that owner (`chown`) before you put it in place, also when root made it. Without the file, emergency access answers `breakglass_not_configured` |

## Optional server-side reporting

Optional server-side reports can appear in the following places. Their format is not a supported integration
interface. Missing or unusable reports do not establish a successful check.

| What | Where it shows | When no usable report is available |
| --- | --- | --- |
| Host reports: who can manage containers, passwordless sudo, a deployment runner, facts about the bridge, certificate dates read on the server | **Alerts**, section "Host facts"; the item `bridge_vm` of **Readiness**; certificate alerts; one line of the daily digest | With no event in the audit log the section says that no host report is available, which is not a check result. A failed read shows a load error. An event can show its time and no displayable facts. Readiness first decides the item by the address and the confirmation; a report at most one day old can then contradict the confirmation, and a missing, unreadable or older report leaves the item as it is. Certificate alerts still cover what the services report themselves. A retained or restored report shows with its time, however old. No job of this repository writes host reports |
| Reports of backup pruning and of nightly backups | The report page, section about backups on the server; the event `backup_pruned` and the alerts `backup_prune_failed`, `backup_stale`, `backup_unencrypted` | When the read succeeds and both reports are unavailable, the section and the contents of the report page say that no report is available. A failed read is shown as a problem. A partial result names the missing report. Backups may exist. The reports do not establish that a backup can be restored. [backup.md](backup.md) describes how to back up an installation |
| The mark "edge prepared" | Affects the authorization checks for changes to alert mail and cancellation of queued mail ([unattended setup](unattended-setup.md#what-always-needs-a-person)) | An installation made from this repository does not produce the events the mark is recorded from. The gateway can record the mark at start from retained or restored history, and while its start check has no outcome it treats the edge as prepared |

## If something goes wrong

Start with [troubleshooting](./troubleshooting.md) and the named failing health check.
See also: [backup and restore](./backup.md) and the [security policy](../SECURITY.md).

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
