# Glossary

This glossary explains the product terms and implementation terms used in **Prisma Memory** documentation.
Use the product terms when explaining access and records to people; use the technical names when investigating a
failure.
See also: [configuration](./configuration.md), [installation](./installation.md), and [models](./models.md).

## The essentials in one minute

- A record is stored content; a space groups records and their membership.
- A data class controls which database stores a record; membership still determines who can read it.
- An agent key identifies the caller; it does not grant access to every space.
- Processing prepares records for search and extracted results.

## Product terms

| Term | Meaning |
| --- | --- |
| Instance | One installation identity, used to scope settings, people, and spaces |
| Record | A stored item with an identifier, content, type, owner, space, and version |
| Space | A named collection of records with an owner and membership rules |
| Personal space | A person's own space; the schema permits one per person |
| Project space | A space of kind `project`, with its own owner and members |
| Organization space | A space of kind `org`; the schema permits one per instance |
| Slug | A space's unique short identifier, used instead of its display name in paths and tool arguments |
| Data class | The `open` or `closed` classification that selects the record database |
| Open record | A record in the open database; readable only when the caller also has the required access |
| Closed record | A record in the closed database; the closed class does not by itself grant anyone access |
| Owner | The person associated with a record or space as its owner |
| Member | A person assigned to a space, with an owner or member role |
| Agent key | A credential used to authenticate an agent; the key's scope and caller's visibility limit what it can read |
| Personal key | An API key associated with a person, represented by the `mem_p_…` prefix |
| System key | An API key for system operations; it is distinct from a personal agent key |
| Current version | The record version selected by `is_current`; deleted versions are excluded from `records_live` |
| Processing stage | A tracked step for a record, with a status, attempt count, and possible retry time |
| Open check | Checks applied before content can be written as an open record; a failed checker can refuse the write |
| Setting | A category/key pair with a JSON value, a default, and metadata describing secrets and required values |
| Retired setting | A setting kept only for its stored value: nothing reads it and a change is refused (`retired: true` in the settings list); the `agent_auth.*` and `oauth.*` keys of the removed agent sign-in inside the network ([configuration](./configuration.md)) |
| Agent connection | An agent program a person signed in through the external server (technically `key.kind: connection`, origin `edge`); it acts as that person with a personal key's reach. Connections of the removed sign-ins inside the network (origins `keycloak` and `builtin`) are revoked by the upgrade and stay only in the history |
| Approval | A second-signature request that can hold a protected change until its approval requirements are met |
| Workplace | The web interface for employees: their spaces, records, keys and programs; the interface itself calls it the workspace |
| Admin panel | The web interface for administrators: settings, people, keys, the audit log and the health of the installation |
| Work profile | A person's own description of their role, current work, what they know well and how to work with them, kept in their personal space for their agents; off by default (`access.profile_enabled`) |
| Tier | The reach of a key or service: `T0` (the internal environment) reads open and closed records; `T1` (a trusted external provider, admitted by the administrator) and `T2` (every personal key) read open records only |
| Security mode | `security.mode`: `basic` (the default) or `advanced`; this release refuses to switch to `advanced` ([configuration](./configuration.md#security-mode-and-anchors)) |
| Administrator anchors | A file signed by two of three signers (`trust-anchors-inner.json`) that pins administrator networks, keys and setting values on the internal server; not in force on a Compose install in this release |
| Setup mode | A window of at most 72 hours, opened when the first administrator is created, in which the system key and provisioning files may make changes that otherwise need a person in the panel ([unattended setup](./unattended-setup.md)) |
| Provisioning file | A JSON file applied with `memory-admin provision apply`: settings (`prisma-provision/1`), and objects such as people, services, spaces and grants as well (`prisma-provision/2`) |
| `memory-admin edge on` | The installer's command on the server that opens the export of open records and sign-in from outside (with writing) in the basic mode, under the readiness gate and the confirmations; the only way to open the external perimeter without a person's own session ([unattended setup](./unattended-setup.md#what-always-needs-a-person)) |
| Site folder | A directory outside the clone with an organisation's own additions — site services, trusted roots, settings files, hooks — named with `setup --site DIR` ([site folder](./site-folder.md)) |

## External server terms

| Term | Meaning |
| --- | --- |
| External server | A second installation, normally on a host of its own, that holds a copy of the open records only and lets agents on the internet reach them ([external server](./external-server.md)) |
| Link | The services on the internal server that talk to the external server (`memory-relay`, exporter, intake, reconciler, authcheck, `memory-callexec`, and `link-egress` on two hosts); the internal server always opens the connection |
| Kit | The signed folder that `setup edge-link kit` writes from one commit; the external host is installed and upgraded from it |
| Anchors (of the link) | The trust anchors of the link, signed by two of three signers: the keys, certificates, agent clients and front that both sides trust. A different file from the administrator anchors |
| Sign-in link | A hidden address, not public, under which every route of the external server lives; the host root answers only "not found". Alone it opens nothing without an account's password and, as the mode says, the second factor; the address of an organisation connector is kept as secret as a password |
| Company link | A sign-in link, `https://NAME/t/<code>/mcp` (technically a team link), that an administrator issues in the panel section **Company links** for one kind of agent; employees sign in through it with their work login, password and second factor. Two forms: an organisation connector, or one every employee sees in the workplace |
| Organisation connector | A company link shown once to the administrator and stored nowhere, pasted with a `client_id` into the organisation settings of a hosted assistant (Claude Team, a ChatGPT workspace); members press Connect and sign in |
| Company link employees see | A company link marked `staff_visible`: its code is kept inside sealed with the settings keyring, and the workplace page **Connect an agent** shows it to every employee whose outside access is on: for Claude Code, Codex, Cursor and VS Code as a sentence to send to their agent, with the address and the client ID in it (and the commands or the settings entry under **Set it up by hand**), for a hosted assistant as the address and the client ID in its steps; at most one per kind of agent. Not public, not secret: a reissue is the cure for a leak |
| Default link | A company link employees see that the product itself makes while sign-in from outside is on: one per kind of agent whose program finds sign-in under the link, once per installation, shown in the panel with the issuer `product:default`. An administrator blocks, reissues or removes it as any other; a removed one does not come back |
| Personal link | A person's own sign-in link, `https://NAME/k/<code>/mcp`; an option of the installation, off by default (`edge.personal_links`); while it is on, taken on the workplace page **Connect an agent** |
| Team link | The technical name of a company link (`kind = team` in the link table and on the edge) |
| Password for agents | Without a directory (the signed edge anchors say `password_source: agents`): the only password of the sign-in from outside — 20 symbols made by the product, shown to its owner on the workplace page **Connect an agent** after a fresh sign-in and renewed there. Never the workplace password; always used with the second factor; a renewal ends every outside session and connection of the person |
| Code for agents | The workplace's name for the second factor of the sign-in from outside: six digits from an authenticator app, asked each time a person connects an agent (`edge.mfa_mode`). Set up in the card at the top of the workplace page **Connect an agent**; its line in the app is named by `edge.mfa_issuer_label`, by default the name of the system followed by "(agents)". It is separate from a code a person may use at the workplace sign-in. The panel and the operator documents call it the second factor |
| Personal administrator | Without a directory and in the basic security mode: a local panel login linked to an active card that the server's command line (`memory-admin personal-admin confirm --login <login>`) or another personal administrator confirmed. Signed in with its own code, outside an emergency window, its session counts as personal — as an identity-provider session does with a directory — for opening sign-in from outside, weakening its core and resetting a factor. The confirmation ends by itself when the login's password, link, code or state changes or a directory is enabled |
| Canaries | Bait records that must never reach the external copy; the reconciler looks for their markers there, and a marker found means a leak |
| Writing from outside | Calls of agents connected through the external server that save or change records, carried out by the internal server as the person; opened once, with the default actions (new records, corrections of one's own, proposals for others'), by the save that opens sign-in from outside while nobody has decided about writing yet, when every condition of writing holds; otherwise off until an administrator opens it |

## Developer terms

| Term | Meaning |
| --- | --- |
| Gateway | The service exposing the REST routes and MCP interface |
| Worker | The process that claims and runs queued record processing work |
| Contract | A checked interface definition, such as an SQL schema, MCP tool schema, or API schema |
| Control database | Database holding settings, identities, spaces, and record locations |
| Record database | A database dedicated to one data class, guarded against writes of the other class |
| Locator | A `record_locations` row identifying a record's class, space, and owner |
| Live record view | `records_live`, which filters out deleted and non-current record versions |
| Chunk | A text part associated with a record, with section, page, or time information for retrieval |
| Embedding | A vector stored for a chunk and an embedder identifier |
| Embedder | A registered vector-preparation version, with an identifier and an active flag |
| Full-text search | Text matching through the chunk's indexed `tsv` field |
| Signed anchor | A signed configuration input that pins values or secret fingerprints and can impose a security floor |
| Effective setting | The value a reader receives after defaults, pins, and security-mode rules have been applied |
| Encryption key identifier | The `enc_kid` stored with an encrypted setting, selecting the decryption key |
| Health check | A named diagnostic result with `ok`, optional detail, and an optional severity level |
| `fail_closed` | A health state that makes the health endpoint return HTTP 503 and blocks normal requests |
| `degraded` | A health state reported with HTTP 200, indicating a failing check without the global fail-closed response |
| `not_found` | The response used by record reads when the requested record is absent or unavailable to the caller |

## If something goes wrong

Use [troubleshooting](./troubleshooting.md) to connect a symptom with its diagnostic check and next action.

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
