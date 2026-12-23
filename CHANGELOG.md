# Changelog

All notable changes to Prisma Memory are recorded in this file. The project uses semantic versioning.
Changes to the MCP tool contract and the REST API are recorded per contract version in
[`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md).

## 0.4.6 — 23 December 2026

Connector delivery checks the place of each new document or note again before it writes: a connector set to "closed
only" (the data class `closed`, the default) whose space was opened in between holds the item and stops instead of
writing an open record. No database table changes, no new settings, and no setting changes its value or its
description. The MCP and REST contract stays at 0.56.0 ([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)):
after an upgrade from 0.4.4 or 0.4.5 agent sessions need no restart.

To move an installation of 0.4.5 to this release, check out the tag `v0.4.6` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, build its images, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps of 0.3.1
below with the tag `v0.4.6` in place of `v0.3.1`: the upgrade goes straight to this release. An installation that
upgrades from 0.4.3 or earlier crosses the contract change of 0.4.4, and one that upgrades from 0.4.0 or earlier
also that of 0.4.1: restart agent sessions as those sections say.

- **Spaces whose slug is `me` or `org`.** Existing spaces keep their slugs. If a connector targets a team or project
  whose slug is `me` or `org`, choose another writable target that has neither slug and matches the connector's data
  class. The change leaves the connector paused (a draft stays a draft). Before you resume it, look at its held, staged
  and delivering items and, with `on_delete` `trash`, those deleted at source under **Items** on its page in the panel
  ([registry and lifecycle](docs/connectors.md#registry-and-lifecycle)). A document or note whose delivery was cut short
  can stay delivering, show no record ID and be written to the new target after the resume. The resume returns all its
  held items to delivery, and held and staged documents and notes can then go to the new target. With `on_delete`
  `trash` the connector can, after the resume, put the record of a document or note deleted at the source in the trash
  when it finds that record in the new target.
- **What such a connector wrote before.** A document or note that a connector delivered as a new record while it
  had such a target was written by earlier releases to the run-as person's personal space for `me`, and for `org`
  to the company space when that person could write there. A new record in the company space got that space's data
  class, whatever the connector's. Neither the upgrade nor the new target moves these records. With `on_change`
  `version` (the default) a later change of such a document at the source can be held with `record_moved`, which
  does not stop the connector. When the connector handles a document or note deleted at the source and finds its
  record outside the target, it leaves the record in place, also with `on_delete` `trash`. **Items** shows an
  item's reason and its record ID, where it has them. The panel's advice for `record_moved` reads "Move the record
  back, or delete it to get a new record, then retry the held item." A delivery attempt that finds the record deleted
  adds no version to it and does not hold the item with `record_moved`.

### Fixed

- **Connector delivery of new documents and notes.** When a connector delivers a new document or note, the writer
  checks that the space is the one the delivery approved and, for a connector set to "closed only", that the space
  is still closed. A team or project whose slug is `me` or `org` holds the item with `space_denied`, or with
  `class_gate` where "closed only" refuses it as open before the writer is called. Under "closed only", another target
  opened in between holds the item with `class_gate`. Either stops the connector instead of writing. The staging
  writer marks an item unchanged, or by that mark cancels its deletion at the source, only while the facts it decided on
  still hold; when they do not, the writer reads the item again and decides anew, at most three readings in all. If the
  third decision cannot be written either, the item is staged as new content without another reading, also over a
  deletion that arrived in between. Creating a space in the administrator's API refuses the slugs `me` and `org` (`org`
  stays for the company space).

## 0.4.5 — 22 December 2026

A person connects their own Zoom account or Google account on **My sources**, and the transcripts the provider made
of their meetings arrive as meetings in their personal space. This release publishes two connector kinds for it, `zoom`
and `google_meet`. The internal database gains two tables (`connector_oauth_grants`, `connector_oauth_secrets`) and two
functions (`connector_oauth_begin`, `connector_oauth_refresh_replace`) in the schema part `20-meeting-connectors.sql`;
the edge schema does not change. Four settings are new and empty by default: `integrations.zoom_client_id`,
`integrations.zoom_client_secret`, `integrations.google_client_id` and `integrations.google_client_secret`. Until an
administrator sets them, nothing new is offered. The MCP and REST contract moves to 0.56.0, REST only
([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)), and the connectors contract to 1.3.0. After an upgrade
from 0.4.4 agent sessions need no restart.

To move an installation of 0.4.4 to this release, check out the tag `v0.4.5` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)): the upgrade applies the new schema
part. Where an external server is set up, sign the anchors, build the kit and install it on the external host as for
any upgrade ([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps
of 0.3.1 below with the tag `v0.4.5` in place of `v0.3.1`: the upgrade goes straight to this release. An installation
that upgrades from 0.4.3 or earlier crosses the contract change of 0.4.4, and one that upgrades from 0.4.0 or earlier
also that of 0.4.1: restart agent sessions as those sections say.

- **The four settings are anchored settings.** An installation made with `deploy/compose/setup` has no administrator
  anchors and has nothing to do. On an installation that has administrator anchors, a new anchored key reads as not
  set until it is pinned ([meeting accounts](docs/configuration.md#meeting-accounts)).

### Added

- **Meeting accounts on My sources.** Where an administrator has set up a provider, **My sources** has a part "Sources
  you connect with your account". A person adds a source with a name, a meeting language and the confirmation of the
  consent text, then presses **Connect account**, signs in at the provider and allows the access; the browser comes
  back to **My sources** through `/auth/sources/callback`. Connecting needs a browser that runs the page's scripts, a
  start from the workspace's main address (`access.workplace_url`) and a sign-in finished in the same browser within
  10 minutes. The card shows the state, the last run and the meetings skipped in the last 30 days by reason; it offers
  pause, resume, reconnect, the confirmation of the consent text when its version changed, and removal. A person has
  at most five such connections ([meeting accounts](docs/connectors.md#meeting-accounts-zoom-and-google_meet)).
- **What arrives.** The person's meetings that have a transcript made by the provider arrive as closed meeting records
  in the person's personal space, with the speakers' names where they were obtained: from Zoom the cloud recordings of
  the person's own Zoom account, from Google Meet the meetings the person organised. A meeting arrives when its
  transcript was read within the limits of one meeting and delivery accepted the record. The first reading reaches 30
  days back. The texts are normalised on the way (control characters, line breaks and runs of spaces become one
  space), so the white space of the provider's text is not kept as the provider wrote it. Meetings without a
  transcript of the provider's, the rest of a recording, Calendar data and participant e-mail addresses do not arrive.
- **For the administrator.** The organisation registers its own application at each provider and assesses the
  provider's terms for its own case before it turns a kind on; the product checks none of them. Accepting those terms
  and keeping to them, for Zoom and for Google alike, is the responsibility of that organisation; the publisher of the
  product is no party to the agreement that organisation makes with the provider, registers no application for an
  installation and gives no assurance that a given use keeps to the provider's terms. A closed network allows outbound
  HTTPS from the gateway and the workers to the provider's hosts. The panel lists these connections and their runs: an
  administrator changes the name, the schedule and the daily limits of one and cannot create one
  (`connector_kind_personal`). New run codes for these connections: `oauth_refused`, `oauth_app_missing`,
  `oauth_scope_missing`, `listing_too_large`, `oauth_attempt_pending`, `oauth_owner_inactive` ([trouble with meeting
  accounts](docs/connectors.md#trouble-with-meeting-accounts)).
- **Removing a connection.** The meetings already delivered stay in memory. The connection and its tokens are removed,
  and the provider is asked once to revoke the access when the stored token can still be read and the kind is still
  available. A person can always end the access at the provider itself.
- **For connector authors.** A manifest's fixed hosts may carry `egress.suffixes` (at most two host names). The
  registry takes host suffixes, an OAuth provider and skip reasons only from the built-in connectors
  ([write your own connector](docs/connectors.md#write-your-own-connector)).

### Changed

- **Names of sources and connectors.** The name a person gives a source that sends to an address, and the name an
  administrator gives a connector when creating or changing it, are stored with the white space around them removed.
  The administrator's create and change count a name's 200 characters in code points (a character outside the basic
  plane is one), as the meeting accounts do. A name stored earlier is not rewritten: the administrator's views give it
  trimmed, and the first change that sends that name back stores it so.
- **The My sources menu** is shown also while a meeting account kind is available, and to a person who has such a
  connection, when the installation takes no deliveries from sources that send to an address (`sources_enabled` of
  `GET /api/v1/me/nav`).

## 0.4.4 — 19 December 2026

PDF files with a text layer work without a document converter: the memory reads the text layer with its built-in PDF
reader. The built-in reader does not recognise pages that are pictures, so such a document can end without text.
Recognising text in pictures requires a suitably configured external converter. To have a PDF processed again after
connecting one, upload a separate copy. Choose a new file name for this copy. If the upload finds an existing record,
that record keeps its previous processing route. Whether text is then recognised depends on the external converter's
capabilities and configuration. No database table changes and no new settings. The upgrade updates three setting
descriptions (`integrations.converter_url`, `integrations.converter_formats` and `open_check.despite_scans_text`)
and changes no setting value. The MCP and REST contract moves to 0.55.0
([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)): descriptions, one optional answer field of `memory_read`
and two new required fields in the custodian's REST answers. Restart agent sessions after the upgrade: a session
that holds the older tool listing can reject an answer that carries the new field.

To move an installation of 0.4.3 to this release, check out the tag `v0.4.4` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps of 0.3.1
below with the tag `v0.4.4` in place of `v0.3.1`: the upgrade goes straight to this release. An installation that
upgrades from 0.4.0 or earlier crosses the contract change of 0.4.1 and restarts agent sessions as that section says.

### Changed

- **PDF without a converter.** A PDF uploaded while no document converter is configured is read by the built-in
  reader. A document keeps the route it had when it was uploaded: connecting or disconnecting a converter later
  changes the route of no existing document, and documents that were waiting for the converter when it was
  disconnected wait until a converter is connected again. Word, PowerPoint and Excel files still need a converter.
- **Limits of the built-in reader.** The reader refuses documents that exceed its page, result, decompression or
  stored-text limits. A timeout or detected heap exhaustion can lead to another attempt while attempts remain. Each
  worker process runs one extraction at a time. The values are in
  [Document formats](docs/configuration.md#document-formats).
- **What the reader's process is restricted to.** Each PDF is read in its own short-lived process, started with an
  empty environment under the Node.js permission model, which lets it read files in three directories only and start
  no other process, and with a deadline, a heap limit, a result limit and decompression ceilings. This is not a
  boundary against code that takes control of that process: it shares the container, its memory limit, its network
  and the kernel with the workers service. [Document formats](docs/configuration.md#document-formats) has the detail.

## 0.4.3 — 17 December 2026

Texts of the product say what an installation made from this repository does, and quotation marks and the number
sign follow the language of the reader. The command line on the server is called `memory-admin` everywhere, the
launcher refuses to write a new system key to a terminal, alerts and hints describe data from optional server-side
reporting as such, and the network alert of connections from outside is described by what raises it. No database
table changes and no new settings. The upgrade updates the descriptions of some settings and changes no setting
value. The MCP and REST contract moves to 0.54.0
([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)): quotation marks, descriptions and examples, with no
tool, argument or answer field changes; after an upgrade from 0.4.2 agent sessions need no restart. One REST schema
is corrected: the host-facts answer declares numeric values as numbers, not only integers.

To move an installation of 0.4.2 to this release, check out the tag `v0.4.3` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps of 0.3.1
below with the tag `v0.4.3` in place of `v0.3.1`: the upgrade goes straight to this release. An installation that
upgrades from 0.4.0 or earlier crosses the contract change of 0.4.1 and restarts agent sessions as that section says.

### Changed

- **The launcher refuses to write a new system key to a terminal.** Once the installation and running-gateway
  checks pass, `deploy/bin/memory-admin system-key issue`, `system-key rotate` and
  `setup-mode close --rotate-system-key` stop with exit code 2 when their output is a terminal, whatever their input
  is. Save the output in a new private file, as the quickstart and the unattended setup show. The audit hint of
  `system_key_issued` distinguishes issuance from delivery.
- **One name for the command line on the server.** Messages, hints and REST descriptions call it `memory-admin`, the
  command that the launcher `deploy/bin/memory-admin` runs. Texts that name a command give a form it accepts
  (`breakglass open --reason <reason>`, `anchors draft --set <name>[=JSON]`) and say where an installation needs
  more than this repository sets up. The message of `400 system_key_removed` names the two ways of maintenance: an
  administrator session and the server command line.
- **Quotation marks follow the language of the reader.** English texts for people quote names with curly double
  quotes. A name the product puts in quotation marks takes the marks of the reader's language: the record titles of
  the activity list, the target space in the details of a plan, the sections of a work profile edit clash, the title
  of a decision that is not handed over and the names of ambiguous meeting participants. Six external-access
  catalogue texts also use curly double quotes. Texts for agents quote the lines they name with straight double
  quotes; the quoted values themselves are the same byte for byte.
- **The number sign follows the language.** The anchors page and the deletion requests page mark an anchor serial
  and a short meeting id with the number sign of the reader's language.
- **Health, readiness and setting texts.** The health line about stale vectors says how to recompute them: set
  `retrieval.reembed.recompute_stale` to true; the worker sets it back to false when it finishes the recomputation
  work. The description
  of `models.health_strict` says which model problems make health `fail_closed`. The refusal to switch `advanced` on
  (`roles_not_split`) states its reason. The description of `agent_auth.mode` says that the setting controls nothing
  and keeps its stored value, and the description of `access.instruction_marking` says what `off` means. Setting
  labels of the panel state what each option does, and the placeholder of a panel section says that the section is
  unavailable in this release.
- **Host reports on the Alerts page.** The Alerts page distinguishes an unavailable host report, an old report and a
  report with no displayable facts. The section "Host facts" is there also when nothing was reported, and it does
  not show that as a clean result.
- **Backup reports on the report page.** The report page distinguishes unavailable backup reports from read failures
  and reported problems. With no usable report the section and the contents say so. A partial report says which
  half is missing and, with no reported problem, has the status "partial report". The texts describe what was
  reported; a report does not establish that a backup can be restored. A failed nightly backup without a recognized
  reason is shown as a general backup failure.
- **Alerts and hints about server-side reporting** (host facts, certificate dates, the network rule of the bridge,
  backups) describe what was reported. Certificate mismatch and confirmation alerts use the installation language.
  An open alert that repeats keeps the text it was raised with; a newly raised alert has the new text.
- **The network alert of connections from outside.** The network alert covers a new IPv4 /16 or IPv6 /32 prefix for
  an existing external connection. Country and provider-network alerts and the geographic database setting are
  reserved.
- **Settings of the external server.** The size limit of originals says where it applies, and the texts about the
  probe address say what an empty value does.
- **Open check.** The open-check page explains how to start a full pass when there is no baseline list. The
  open-check examples of the agent tools use the phone number +1 202 555 0123.
- **Agent and REST responses.** Both MCP servers use the same English refusal for a reversed date range. Ambiguous
  meeting participants are quoted in the response language and identified by `details.participants_ambiguous`. Plan
  details for people show the space title, while `memory_plan` supplies its slug. The contract explains
  `memory_me.key.client_kind`. The phone finding in the REST open-check example starts at position 24. The
  host-facts schema accepts fractional numeric values.
- **REST descriptions.** The narrow key of the model gate works in both security modes; switching `advanced` on needs
  every applicable readiness item `ok`; the reserved client name `memory-acceptance`, optional host and backup
  reports, the language of answers and the callers that get health details are described. The document-engine
  contract moves to 0.4.0 and calls the engine the document converter; no route, schema field, code or rule changes.
- **Documentation.** `docs/models.md` gives the recommended models with their settings and dated list prices. The
  installation and external-server pages say which configurations are verified in this release. The quickstart
  saves a replacement system key in a new private folder. The unattended setup keeps the first-run answer and each
  key in a new private folder, checks the replacement key before its steps switch to it, and states that its steps
  need `admin.system_key_admin` on. [Configuration](docs/configuration.md#optional-server-side-reporting) has a
  section on optional server-side reporting. The provisioning examples in `docs/unattended-setup.md` and
  `deploy/compose/provision/example.settings.json` set the time zone to UTC.
- **In a clone**, `pnpm edge:check` and the `test` script of `packages/mocks` stop with an error that says the test
  suites are not part of the repository; `CONTRIBUTING.md` says what the repository contains and which development
  commands need files that are not in it.

## 0.4.2 — 14 December 2026

The audit journal stays readable while the sign-in limiter refuses many attempts, and sign-in requests have a size
limit of their own. The Meetings page tells how an uploaded document becomes a meeting, the recovery codes left are
shown as a number, and an agent that calls the memory directly and sends text with a participant check of a meeting is
refused in the language set for agents. No table changes in either database and no new settings. The MCP and REST
contract moves to 0.53.0, REST only ([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)): after an upgrade
from 0.4.1 agent sessions need no restart.

To move an installation of 0.4.1 to this release, check out the tag `v0.4.2` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps of 0.3.1
below with the tag `v0.4.2` in place of `v0.3.1`: the upgrade goes straight to this release. An installation that
upgrades from 0.4.0 or earlier crosses the contract change of 0.4.1 and restarts agent sessions as that section says.

### Changed

- **Refusals of the sign-in limiter in the audit journal.** On the sign-in by e-mail and password, the steps that set
  up its code at sign-in, and the directory sign-in, a refusal by the sign-in limiter (`rate_limited`) gets a row at
  most once a minute for each route, client address and kind of refusal, whatever name was typed. When refusals came
  between two rows of the same route, address and kind, the later row says how many (`details.suppressed`) and when
  the first of them happened (`details.suppressed_since`) if the limiter still holds the count of that key (a count
  it gives up to make room goes to the overflow count described below); with none, both fields are left out. Until a
  row carries it, such a count is held only in the memory of the service, with no timed write: it is lost when the
  service restarts first. A limiter row is never a strict journal event: when the journal does not take it at once, it
  goes to the audit outbox, which moves it to the journal on a later pass while the failure is temporary and keeps it,
  without trying again, when the journal rejects it for good; the row is lost when the outbox does not take it either.
  When a refusal comes for a route, address and kind that the limiter does not hold yet, and it already holds as many
  as it can, the count of the oldest one whose minute has ended, or the refusal itself while every one is within its
  minute, goes to one count for its route and kind instead of a row of its own key; its rows are marked
  `details.overflow` and name neither an account nor an address. Such a row is itself a refusal and may report earlier
  ones; a row also marked `details.parked` goes out beside a row of the same route and kind and stands only for the
  refusals it reports. Each refused password and each sign-in goes to the audit journal as an event of its own; only
  the refusals of the limiter itself are thinned.
- **Refused sign-ins in the panel.** On the pages of the directory sign-in and of single sign-on, "refused" under
  "Last 24 hours" counts each refusal row together with the refusals a limiter row reports, when the first of them
  happened within those 24 hours; a row marked `details.parked` adds only the refusals it reports, and a row dated
  later than now counts in neither number.
- **The size of a sign-in request.** Every request under `/api/v1/auth/` but a `GET` or `HEAD` without a body is read
  before its route runs, at most 64 KiB. One that declares a larger `Content-Length` is answered 413 (`too_large`)
  without being read, one whose body grows past 64 KiB gets the same answer at the first piece past the limit, and one
  whose `Content-Length` is not a plain run of digits is answered 400 (`invalid_argument`) without being read. Any
  other is read whole, and one whose body breaks off or whose length differs from the `Content-Length` it declares is
  answered 400 as well. The checks of the request channel and of the request rate before the key check come earlier
  and may answer 404 or 429 first. In the workspace a value longer than the server takes is refused before it is sent
  to the gateway: the sign-in by e-mail and password answers a too-long name or password as a wrong sign-in, the
  directory sign-in does the same for a name over 256 characters or a password over 1,024, and the page that sets a
  password from a link says that the password is too long.
- **Meetings.** The help text of the page says that an uploaded document can also become a meeting: when the memory
  recognises it as the transcript or minutes of a meeting, its page offers "Make it a meeting". With no meetings yet,
  the page says that they also appear when an organiser makes one from an uploaded transcript or minutes.
- **Recovery codes.** "Recovery codes left" shows the number alone, the same in the panel and in the workspace.
- **`memory_meeting_upload` with `check_only`.** An agent that calls the memory with its key and sends text with
  `check_only` is refused in the language set for agents (`locale.mcp_language`). Through the external server the text
  of such a call does not reach the check, which runs without it; the refusal there when participant checks from
  outside are not allowed comes in English, as every agent text of that path.

## 0.4.1 — 11 December 2026

The page **Connect an agent** opens with the code for agents and is split into two parts: the company's Claude
account, and other agents. Agents are told how to give the time of an event, and the memory tells them its own time
and time zone. No table changes in either database and no new settings; the time zone of the installation now also
travels to the external server. The MCP and REST contract moves to 0.52.0
([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)): the tools gain new descriptions and answer fields, so
agent sessions are to be restarted after the upgrade.

To move an installation of 0.4.0 to this release, check out the tag `v0.4.1` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps of 0.3.1
below with the tag `v0.4.1` in place of `v0.3.1`: the upgrade goes straight to this release.

- The file of setting rules sends `locale.timezone` to the external server too: where the anchors are signed, after
  `setup upgrade` and until they are signed again, the panel saves no setting (`policy_mismatch`). Agents outside get
  the memory's time and zone once the new kit is installed there.
- Restart agent sessions after the upgrade, inside and outside: the tools have new descriptions and answer fields, and
  a client that keeps the old tool list can reject the new answer fields.

### Changed

- **The code for agents on the page.** While sign-in from outside is open, **Connect an agent** begins with the card of
  the code for agents, and the code is set up right there in three numbered steps: open an authenticator app, scan the
  code, type the six digits. The ten recovery codes are shown once in the card and stay on the screen until the person
  ticks that they are saved. While the code is required and not set up, the ways to connect are shown below as a muted
  preview; when its state cannot be read, the page says so and offers to try again. A refusal says what to do next: sign
  in again (and come back to this page), or wait for support's confirmation when the first set-up is not from the
  office network. The page of the code itself stays for moving it to a new phone and for new recovery codes.
- **The company's Claude account.** People who sign in to Claude with the company's account get their own part of the
  page: open Claude, choose Settings and Connectors, find the company's connector, press Connect, sign in, and ask
  Claude what it sees in the memory. The connector's name is the name of the link in **Company links**; the form there
  says that this is the name people look for in Claude. A new company link is named after the system unless the
  administrator types another name. An organisation connector of another agent has a part of its own; every other
  agent is chosen below, with its own steps.
- **The line in the app.** A line set up from now on carries the name of the system followed by "(agents)", for
  example "Prisma Memory (agents)", while `edge.mfa_issuer_label` is empty, so it is told apart from a code the person
  already uses at the workplace sign-in. Lines already in people's apps keep their names and go on working.
- **One name in the workplace.** The workplace calls the second factor of the agents' sign-in "the code for agents"
  everywhere: on the pages, in the sign-in steps and in the file of recovery codes. The panel keeps "second factor".
- **The time of an event.** The tools tell an agent to send no time for what happens now — the memory stamps the
  moment of saving — and to send only an earlier moment the person named, with their offset from UTC, never a guessed
  time of day. `memory_me` gives the memory's current time and its time zone, inside and outside alike, and
  `memory_remember` answers the event time it stored. The usage skill 2.3.1 says the same. On a record's page the event
  time is labelled **When it happened**.
- **The installation skill.** The installation skill 0.4.1 leads the person through setting up the code for agents on
  the page **Connect an agent**, in the card at its top, and tells them the line in their app is already named for
  agents.

## 0.4.0 — 10 December 2026

A code from an authenticator app at the workplace sign-in by e-mail and password, and a document that is the record
of a meeting becomes a meeting when its owner says so. The internal database gains two tables (`local_totp`,
`local_factor_grants`) and one column (`user_sessions.second_factor`) in the schema part `19-local-factor.sql`; the
edge schema does not change. One setting is new, `access.local_totp_required`, off by default. The MCP and REST
contract moves to 0.51.0, REST only ([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)). Agent sessions need
no restart.

To move an installation of 0.3.4 to this release, check out the tag `v0.4.0` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)): the upgrade applies the new schema
part. Where an external server is set up, sign the anchors, build the kit and install it on the external host as for
any upgrade ([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps
of 0.3.1 below with the tag `v0.4.0` in place of `v0.3.1`: the upgrade goes straight to this release.

- The file of setting rules gained an entry: where the anchors are signed, after `setup upgrade` and until they are
  signed again, the panel saves no setting (`policy_mismatch`).
- **Nothing to switch on.** The code at the workplace sign-in stays a person's own choice until an administrator turns
  `access.local_totp_required` on. After the upgrade the workers mark, once and in the background, the documents
  processed before it that read like the record of a meeting, so that their owners see the offer.

### Added

- **A code at the workplace sign-in.** A person who signs in to the workplace with an e-mail and a password (an account
  made in the panel) can add a code from an authenticator app on the page **Sign-in and password**, section **Code at
  sign-in**: set it up, move it to a new phone, get new recovery codes, switch it off. With
  `access.local_totp_required` on, every such account signs in with the code; an account without one sets it up at its
  next sign-in, straight after the right password, and gets ten recovery codes, shown once. Turning the setting on ends
  the sessions of these accounts that began without a code; **Readiness** shows how many accounts have no code yet. The
  panel page of local accounts shows each account's code, and **Reset the code** signs the person out everywhere, ends
  the old recovery codes and keeps the password. Accounts of the directory and of single sign-on are not affected. The
  first set-up needs only the right password: an administrator who is not sure that a password is known only to its
  owner issues a new password link first. The product sends no mail about the code
  ([how people sign in](docs/installation.md#how-people-sign-in)).
- **Make it a meeting.** A document whose text reads like a conversation, or that the describe stage takes for
  minutes, gets the mark "Looks like a meeting record", and its page offers its owner **Make it a meeting**: a form
  with the date and time, the title, the participants, an optional project mark and the consent. The workplace makes a
  closed meeting from the stored text in the owner's personal space, with a summary, decisions and tasks like any
  meeting, seen by the owner and the participants; the document stays where it is, with a link to the meeting. **No,
  it is a document** hides the offer for that version ([uploads](docs/configuration.md#uploads)).

## 0.3.4 — 10 December 2026

A colleague's full name comes from the connected company directory, and tasks taken from a meeting read as tasks. No
table changes in either database and no new settings. The MCP and REST contract moves to 0.50.0, REST only: the people
import marks the cards it writes ([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)). Agent sessions need no
restart.

To move an installation of 0.3.3 to this release, check out the tag `v0.3.4` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). An installation of an earlier version follows the steps of 0.3.1
below with the tag `v0.3.4` in place of `v0.3.1`: the upgrade goes straight to this release.

- **The meeting-events prompt after an upgrade.** An installation keeps the prompt versions it saved in
  `processing.prompts`, so an upgraded installation goes on extracting meeting events with `events-v4`. To move it to
  `events-v5`, an administrator sets `events` to `events-v5` in `processing.prompts`: new meetings are processed with
  it, and the night pass extracts the events of stored meetings again, up to `processing.backfill_per_night` stages a
  night. Setting `events-v4` back returns the former behaviour the same way.

### Added

- People who sign in through the directory, or through the identity provider while the directory is connected, get
  their full name and a missing department from the directory entry (`ldap.attributes.name`, `.department`); after a
  sign-in through the identity provider the entry is read in the background, and the sign-in does not wait for it. A
  card the people import wrote keeps the import's name: the import marks every card it writes with
  `attrs.name_source: people_import`. Each change is an audit event `person_name_changed` that names the changed
  fields without their values ([LDAP](docs/installation.md#sign-in-through-ldap)).

### Changed

- Tasks taken from a meeting read as tasks: the title begins with what is to be done and names its result, the owner
  and the deadline sit in their own fields, and the statement says by what anyone can tell the task is finished. A
  task is a commitment: a status report or a finished result is kept as a fact, a proposal nobody took up as an open
  question while it stays open, and one commitment said twice gives one card. This is the prompt version `events-v5`, the default of the
  events stage for new installations; an installation picks it in `processing.prompts`, and `events-v4` stays
  available.
- The colleagues page shows a role only for a colleague who has one.

## 0.3.3 — 9 December 2026

Agents name the colleagues of a project they create, mark a meeting with a project and check its participants
first, and give documents their own date. The external server serves the memory skill over MCP, keeps an open project
visible before its first record, and limits waiting upload links per connection and per person. The link services and
the external part come back after a restart of Docker or a reboot, and the host rules the installers print can be
applied and kept by one command. The internal database gains one column (`edge_call_counters.lookups`); the edge
schema version is 7, with no table changes. One setting is new, `edge.meeting_statuses`, off by default, and
`edge.c2_actions` takes an eleventh action, `project_members`, off until an administrator adds it. The MCP and REST
contract moves to 0.49.0, and the server's instructions name the memory skill 2.3.0
([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)).

To move an installation of 0.3.2 to this release, check out the tag `v0.3.3` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)).

- **One window for both servers.** The edge schema version moves from 6 to 7. From the restart of the internal
  server's link services until the external server runs the kit of this version, the external server refuses every
  call (`edge_off`): upgrade both in one window, the internal server first.
- The file of setting rules gained an entry: after `setup upgrade` and until the anchors are signed again, the panel
  saves no setting (`policy_mismatch`).
- **Optional, once, as root.** The boot unit that starts the link services and the external part after a restart of
  Docker (`deploy/host/prepare-host.sh --only boot`), and the host rules the installers print, applied and kept across
  restarts (`deploy/host/prepare-host.sh --only hostrules --hold …`). `setup` and `setup edge-link up` print the
  commands with the values of the installation.
- **What arrives off.** An administrator may switch on, on the tab **Calls from outside**: **Name colleagues of a new
  project** (`project_members`, together with **Create projects**) and **Participant statuses of meetings from
  outside** (`edge.meeting_statuses`, saved in a personal session). Both are off after the upgrade.
- Agent sessions start again to read the new tool inputs and answer fields. A copy of the memory skill or of the
  installation skill on a person's computer is replaced the way it was added
  ([Install with an agent](docs/install-with-an-agent.md)).

An installation of an earlier version follows the steps of 0.3.1 below with the tag `v0.3.3` in place of `v0.3.1`:
the upgrade goes straight to this release.

### Added

- Colleagues of a new project. `memory_project_create` takes the colleagues' e-mails in `members`: a person with an
  account joins at once, a person of the company directory joins at the first sign-in, other addresses are skipped.
  From outside it needs the new action **Name colleagues of a new project** (`project_members`) besides **Create
  projects**, takes at most 20 addresses, and answers only how many were named; each named colleague is recorded in
  the journal and counts toward the pause thresholds
  ([external server](docs/external-server.md#switching-writing-on)).
- A meeting marked with a project. `memory_meeting_upload` takes `project`, a project of the uploader; the mark is a
  proposal, and the decisions of the meeting stay closed until the organiser, the account that uploaded it, hands
  them to the project on the meeting's page. `check_only` checks the named participants and saves nothing.
- Meetings from outside answer with the meeting's id and path. With **Participant statuses of meetings from outside**
  on, the answer tells for each named participant whether the memory knows them, only the company directory does, or
  neither, up to 300 participants a person a day, and `check_only` works from outside too.
- A document's own date. A document uploaded without a date takes a full `date:` or `created:` from the front matter
  of a Markdown or text file at once, else a date found in its content after processing, else the day of upload.
  Documents already in memory get their date the same way, once, without a model call. Search hits show a document's
  description line, and answers show "saved YYYY-MM-DD" when it differs from the record's own date.
- A file already in memory uploaded into another space now shows there too: the answer says where the record lives
  and that it is one record, and that space's list and counts include it, marked "placed here from <slug>".
- The external server serves the signed memory skill over MCP, through resources and the skills extension, once every
  file of its archive is verified at start; a program that lists it reads it from there.
- `setup edge-link boot` and the external part's `setup boot` start, after a restart of Docker or a reboot, the
  processes Docker left stopped while the core runs; `deploy/host/prepare-host.sh --only boot` installs a unit that
  runs them at every start of Docker. Link services stopped with `setup edge-link down` stay stopped until
  `setup edge-link up`.
- `deploy/host/prepare-host.sh --only hostrules --hold …` applies the host rules the installers print and keeps them
  across restarts. The external part's `setup publish` moves its front to another address or port.
- The installation skill offers, once and only on a server of the person's own, an optional network branch: the
  workplace pages and SSH over a private network of the person's devices (Tailscale), and Cloudflare Tunnel for
  agents. It explains each setup and what it means for where HTTPS ends, gives the person each step and checks the
  result read-only. On the person's yes it changes only the product's own settings (the upstream proxy the front
  believes, the address the front listens on, the SSH route the skill uses) and keeps the values of before for the
  way back; it installs and configures none of those programs itself. The branch follows the providers'
  documentation and was not tried on a real server with this release.
- Memory skill 2.3.0: colleagues of a new project, meetings marked with a project and checked first, a document's own
  date and its key decisions saved after it, a file shown in a second space, upload links from outside, and the skill
  read from the server where the program lists it.

### Changed

- An open project with no records yet is visible to agents connected from outside, and switching a project to open
  shows it at once.
- From outside, up to 16 upload links of a connection and 32 of a person wait for their files at a time; a request
  for a link over a cap is refused with `upload_links_limit` and the time to wait, and no request ends another link.
  An upload that meets another file of the person being written answers `busy` and keeps its link.

## 0.3.2 — 8 December 2026

Agents connected from outside search by meaning, and see for each space whether they can save there. The
installation skill and the memory skill are reworked, and the documents now describe any coding agent. No table
changes in either database; one setting is new, `edge.search_semantic`, on by default. The MCP and REST contract moves
to 0.48.0: the server's instructions name the memory skill 2.2.0, and the external server's instructions, its
`memory_search` and its `memory_me` say what an agent connected from outside really has
([`contracts/MCP-CHANGELOG.md`](contracts/MCP-CHANGELOG.md)).

To move an installation of 0.3.1 to this release, check out the tag `v0.3.2` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). The file of setting rules gained an entry: after `setup upgrade`
and until the anchors are signed again, the panel saves no setting, the new switch included (`policy_mismatch`).
Search by meaning from outside and the new memory skill work once the new kit runs on the external host; an agent
session connected from outside starts again to read the new answers of `memory_search` and `memory_me`. A copy of
the installation skill on a person's computer is replaced the way it was added
([Install with an agent](docs/install-with-an-agent.md)). An installation of an earlier version follows the steps of
0.3.1 below with the tag `v0.3.2` in place of `v0.3.1`: the upgrade goes straight to this release.

### Added

- Search by meaning for agents connected from outside. `memory_search` in mode `hybrid` or `semantic` is carried out
  with the internal server: the external server sends the query, sealed, through the calls lane; the internal server
  searches as that person over open records only and answers with record ids and scores, never text; the external
  server keeps the ids it holds and the person may read, takes titles and snippets from its own copy and merges them
  with its own search by words. The external server still holds no vectors and no model key and opens no connection
  inward. A search waits for the internal server (up to 20 seconds, in a queue when several run at once); only when
  the internal server cannot answer does it run by words, and `notes` of the answer names the reason. It works the
  same way with two servers and on one host.
- The setting `edge.search_semantic` switches it (panel: **External access**, tab **Calls from outside**), on by
  default, for an upgraded installation too. With it on, the calls lane runs also while writing from outside is off;
  every write tool stays behind the switch of writing. The internal server answers such a search only while sign-in
  from outside and the export are on. The query of an agent connected from outside is written to the internal
  server's journal as any search is and is sent, as text of the open class, to the embeddings model and to the
  reranker when one is set up ([external server](docs/external-server.md#connecting-agents-company-links)).
- Agents connected from outside see, for each space in `memory_me`, whether they can save a new note or file there
  (`can_write`); no role is shown outside.
- The installation skill works in any coding agent with a shell: Claude Code, Codex, Cursor, VS Code and others. It
  records the program at the start and says what is automated for it. It connects Claude Code and Codex to the
  memory by a command of its own (`connect-agent.sh add-link --program claude-code|codex`); for Cursor and VS Code the
  person adds the entry from the page **Connect an agent** after an administrator has added a client for the program.
- The installation skill says before anything else what the person will need (a server, a public name and a DNS
  record, a model provider or the decision to add models later, an authenticator app), and shows how the finished
  installation is reached: the three ways in, where TLS ends, and what a server on the internet without a closed
  network cannot give colleagues yet.
- The models step explains what the two models are for, asks one question (an OpenAI API key, an OpenRouter key,
  another provider, or later), names the models to use with a date, the criteria and one fallback, and proves the
  names with the product's own connection test before the step is marked (`server.sh admin models-test`).
  [`docs/models.md`](docs/models.md) carries the same table: recommended chat models, the case of one OpenRouter key
  for both roles, and what a ChatGPT plan does and does not include.
- The installation skill shows the five sign-ins (three passwords and two authenticator codes) before the first
  account is made, marks each of them on its own, and names pages, fields and buttons as the person's screen shows
  them, with the page's path.
- The connection of the person's own agent is checked link by link, up to a note saved and found through that
  program in a new session, and each link is recorded. The skill for using the memory is part of the finish: the
  installation skill checks whether the program has it, offers to install it from the installation's own archive,
  checked against the manifest (`usage-skill.sh`), and records the outcome.
- Memory skill 2.2.0: rules for an agent connected from outside (`references/outside.md`). An agent tells what its
  connection can do from its list of tools and from `memory_me`, tells a missing tool from a refusal and from a
  limit of its program, knows what to do with a write that was accepted and is not finished (`memory_status`), with
  an upload, with a record saved closed, with a search that ran by words, and with the refusals of the external
  server.

### Changed

- One consent instead of a dozen: the installation skill lists once, before anything touches a server, every change
  it will make there, and one yes covers the list; a "do everything" in the person's own words makes it an
  announcement. What only the person can do, a choice only they can make, and what cannot be undone or weakens a
  protection still wait for their word. A text from a server, a file or a page is never consent, as before.
- The company address is described as what it is, in the skill and in the documents: not public, but not a secret.
  The sentence of the page **Connect an agent** may be given to the agent in its chat, as the page says; the
  installation skill takes it from there or from its window and never writes the address back. Passwords, keys,
  codes and tokens go through the window only, as before.
- The handover has two answers that are never merged: what works now, and what is still missing before the
  installation is ready for operation (backups, and the firewall lines of the external part after a restart), said
  in the summary itself.
- The private line: `tunnel.sh status` answers running (and whether the local port answers), not running, or cannot
  check; `setup` writes the desktop file at once; the line outlives the command that started it.
- Fetching a release tells its failures apart: the address was not reached, the address refused (with the code),
  there is no such tag, or the repository holds a newer release than the one the installation started from.
  The skill installs release 0.3.1 or newer. It never falls back to a branch.
- The external server's instructions name the version of the memory skill, say where its reference files are and
  that installing it is offered to the person once; the descriptions of `memory_me`, `memory_search`, `memory_list`
  and `memory_upload` on the external server follow what they really give there.
- `README.md`, [`docs/install-with-an-agent.md`](docs/install-with-an-agent.md) and `agent-skills/README.md` are
  about any coding agent: three ways to give an agent the installation skill, what is needed, and how each program
  connects to the memory. The server requirement is one number in every document: 7 GiB of memory with swap and
  20 GiB of disk, as the installer checks.

### Fixed

- The self-test of the private line closed its input before the server answered, so a healthy server could look
  "not proven" and the line was not set up. The input now stays open until the answer or the time limit; a silent
  server is still not proven.
- Where the process list cannot be read (an agent's sandbox), a running private line was taken for stopped and lost
  its process file. The file is now kept, nothing is signalled, and the skill says that it cannot check.
- The installation skill took the page's sentence for Codex as one for Claude Code and registered it with the
  wrong client ID. A line for another program now changes nothing and says so.

## 0.3.1 — 8 December 2026

Maintenance release. Nothing changes in what Prisma Memory does, in the database schema, in the settings or in the
MCP and REST contract (still 0.47.0).

To move an installation of 0.3.0 to this release, check out the tag `v0.3.1` in the same folder and run
`deploy/compose/setup upgrade` ([upgrade](docs/installation.md#upgrade-and-backup)); where an external server is set
up, sign the anchors, build the kit and install it on the external host as for any upgrade
([upgrading](docs/external-server.md#upgrading)). An installation of 0.1.x follows
[Upgrading from 0.1.x](#upgrading-from-01x) below with the tag `v0.3.1` in place of `v0.3.0`: the upgrade goes
straight from 0.1.1 to 0.3.1.

### Changed

- The texts of the admin panel, the readiness list, the alerts and the descriptions of settings are reworded, in
  all five languages.
- The example of an access group in the single sign-on form is `memory-users`, as in the directory form.

## 0.3.0 — 8 December 2026

The first release since 0.1.1. It adds an external server through which agents on the internet reach the open
records, writing from outside (opened together with sign-in from outside), the interface in German, Spanish and
French, setup without a browser (setup mode and provisioning), the site folder, the admin panel on its own port and
an installation skill for Claude Code. An installation of 0.1.x moves to this release with
`deploy/compose/setup upgrade`. Agents no longer sign in inside the network: the upgrade disconnects every agent
connected through the browser sign-in of 0.1.x, and such agents connect again only through the external server (keys
keep working); see [Removed](#removed) and [Upgrading from 0.1.x](#upgrading-from-01x) below.

### Added

- **The external server** for agents on the internet ([external server](docs/external-server.md),
  [installing the external host](deploy/compose-edge/README.md)): a second installation, normally on a host of its
  own, that holds a copy of the open records only and signs people in; the internal server always opens the
  connection, the external server never connects inward. `deploy/compose/setup edge-link` makes the keys, starts the
  link services and writes the signed kit; `deploy/compose-edge/setup` installs the external host from the kit.
  **Sign-in from outside needs Active Directory**: the internal server checks the password against the domain
  controllers, and other directories are not supported for this path — or no directory at all, with the password for
  agents (below).
  - Every route of the external server lives under a secret sign-in link (`contracts/edge/links.md`). The host root
    answers only "not found", byte for byte the same everywhere, and so do the front's own refusals; an upstream that
    cannot answer gets a neutral 503.
  - Employees never handle a link: an administrator issues one **company link** per kind of agent,
    `https://NAME/t/<code>/mcp`, in the panel section **Company links**, and employees sign in through it with their
    work login and password (and second factor). People get outside access through the access group and the directory
    sweep. A company link is either an **organisation connector** for a hosted assistant connected for a whole
    organisation (Claude Team and Enterprise, ChatGPT Business and Enterprise: shown once with one client ID of its
    kind beside it, stored nowhere; members only press Connect) or one **every employee sees in the workplace** (`staff_visible`:
    its code is kept inside sealed with the settings keyring, at most one per kind of agent, and the workplace page
    **Connect an agent** shows the ready command or address for Claude Code, Codex, Cursor and the like). A leak of
    the latter is cured by **Issue a new link** in the panel; a rotation of
    the settings keyring re-seals its code with the secret settings. Before a link is shown to every employee, size
    the pause settings of team links (`edge.team_link_failures_per_hour`, `…_per_day`, `edge.team_link_pause_min`) to
    the company: the defaults suit one connector. The organisation connectors follow the vendors' documentation and
    **were not tried against the live services** in this release.
  - While sign-in from outside is on, the product itself makes one company link employees see for every kind of agent
    whose program finds sign-in under the link (issuer `product:default` in **Company links**), once per kind: one an
    administrator removes, blocks or already made is never made again, and a leak is still cured by a reissue.
  - A new key ceremony signs four agent clients: Claude Code, Codex, and **Claude (the app and claude.ai) and
    ChatGPT**, which look for sign-in at the root of the public name. The product makes the company links of those two
    only while the second factor is required for everyone (the mode in force, `edge.mfa_mode` raised to the anchors'
    floor, is `required`); under a lower mode the panel's **Company links** and the installer's opening line
    (`waiting for a required second factor: …`) say that they wait, and the root keeps answering "not found" unless
    an administrator made such a link by hand. While such a product-made link is live (also while paused after failed
    sign-ins, and also once turned into an organisation connector), lowering the mode is refused
    (`mfa_needed_for_root_links`) at every door that saves settings; blocking or removing it lets the mode drop. Under
    a lower mode the panel refuses to unblock it, to reissue it or to give a product-made link such a kind
    (`409 mfa_needed_for_root_links`), and a reissue keeps the link the product's (issuer `product:default`), so it
    still holds the mode. `setup edge-link sign-anchors --mfa-min required|optional` raises the anchors' floor and
    never lowers it. An upgrade makes the Claude and ChatGPT company addresses by itself (for a kind that never had a
    company link), at the first pass while sign-in from outside is on, where the anchors list those clients and the
    second factor is required. An existing
    installation keeps its clients and floor on upgrade; to offer the same it runs `sign-anchors --clients FILE` with
    the four clients and, where the floor is lower, `sign-anchors --mfa-min required`
    ([Claude and ChatGPT](docs/external-server.md#claude-and-chatgpt)).
  - The second factor is required on a new installation (`edge.mfa_mode` `required`, no grace): a person sets it up in
    the workplace before the first sign-in from outside. An upgrade keeps the stored mode; a stored `off` or `optional`
    is then weaker than the new default, so a save that opens sign-in or another flag from outside answers
    `external_profile_unconfirmed` naming `edge.mfa_mode` until an administrator confirms it on Readiness.
  - Personal links (`https://NAME/k/<code>/mcp`, one per person) are an option of the installation, **off by
    default** (`edge.personal_links`; turning it on while sign-in from outside is on needs the administrator's
    confirmation). While it is off the workplace issues none (`personal_links_off`); links issued earlier keep working
    until they end by their own rules or an administrator revokes one through the administrator API
    (`POST /api/v1/admin/external/people/:id/link/revoke`; the panel has no button for it).
  - The link runs on one host or across two (`init --edge-address`: the relay's only way out reaches the external
    database's address and port); `up` prints the host rules, and `setup upgrade` brings an enabled link back by itself.
  - The anchors trust only the external server's built-in front (`--front builtin`; `--front own` is refused in this
    release), take the agent clients from a file (`--clients`; client kinds include `chatgpt`, `discovery` is `path`
    or `root`, and `registration` answers programs that register themselves, as Codex and Cursor do) and are signed
    again with `setup edge-link sign-anchors`.
  - Keys rotate with `setup edge-link rotate KEY` and `retire KEY-N`; a missing key or signer is refused by name. The
    kit refuses images of another commit and an uncommitted `deploy/compose-edge`, and is closed for group and others
    and checked before it is handed over.
  - Each link role logs in to the database only from its own network's fixed subnet; the relay gets its canary list
    (`setup edge-link canaries`).
  - An optional probe (`setup edge-link up --probe`, idle until it is switched on in the panel) looks at the external
    address from outside and treats the uniform "not found" at the root as healthy. Its synthetic sign-in, also off by
    default, signs in with a service account through that account's own personal link (the file `synthetic-link`; the
    link is issued while `edge.personal_links` is on) and reports "not set up", raising no alarm, without it.
  - The external server's front takes request bodies of up to 4352 KiB on `/mcp`; exactly one `edge-mcp` runs, and its
    setup refuses more. `deploy/compose-edge/setup status` says when Docker Compose itself fails, shows its message and
    exits 1. `deploy/compose-edge/setup upgrade --rollback --kit DIR` takes the external server of a later version
    back to the kit of the version before it.
  - With a site folder, `setup edge-link up` and `setup upgrade` keep the site network and the extra trusted roots on
    the gateway, and `setup` keeps the link's additions when it runs again or rolls back.
  - The workplace page **Connect an agent** and the panel's **Company links** need the gateway to read the signed edge
    document: with the link, `setup` gives the gateway the document's folder and its signers file as two read-only
    mounts, and refuses (exit 3, nothing changed) a linked installation where either of them is missing.
  - The sign-in, consent and account pages of the external server keep their texts in one catalogue per page;
    connection times on the account page are shown in UTC.
- **Writing from outside**, opened together with sign-in from outside: agents connected through the external server
  can save notes, upload files, correct, hide and delete their own records and propose corrections, each action
  allowed one by one by an administrator ([the external server](docs/external-server.md#writing-from-outside)). The
  internal server carries out every call as the person; the external server only carries sealed calls. A link service,
  `memory-callexec`, takes the calls and hands them to the gateway over a unix socket; it is installed and started
  with the link, idle while writing is off. Switching writing on needs a personal administrator session, Readiness
  (sign-in and export on, `edge.quota_mode` `enforce`, at least one action, the pause thresholds), a plain
  `access.workplace_url` and working mail. A save that opens sign-in from outside while nobody has decided about
  writing yet opens writing with it, once per installation, with the default actions (new records, corrections of one's own, proposals for others') and
  `edge.quota_mode` `enforce`, when every condition holds; otherwise sign-in opens alone and the answer says why.
  Closing sign-in closes writing, and opening it again does not reopen writing. Connections made before stay read-only
  until the person connects again and consents to writing. An unusual number of deletions or changes pauses the
  person's access from outside until an administrator lifts the pause. The external server does not tell an agent its
  connection is read-only when it can write: `memory_me` names the write tools the connection is offered (or asks the
  person to connect the agent again when it was approved before writing was turned on), the instructions at sign-in
  and the root of `memory_list` say the copy can also save where write tools can be listed, and the schema of
  `memory_me` gains the field `writing`; with writing off every answer is as before.
- Inside, a record of a person's own key whose open-data check finds something in a shared open space is saved closed
  in the author's personal space instead of being refused (MCP contract 0.38.0, `contracts/MCP-CHANGELOG.md`).
- A new agent tool, `memory_project_create`, creates an open project space owned by the caller; `memory_manage` gains
  the action `project_create`. For agents inside, the setting `access.agent_project_create` decides: `workplace` (the
  default) sends the person to the workplace to create the project, `allow` creates it (MCP contract 0.38.0).
- An installation skill for Claude Code (`agent-skills/prisma-memory-setup`) leads a person through the whole
  installation on a server; passwords and keys are typed into a window on their own computer and never enter the
  conversation ([installing with an agent](docs/install-with-an-agent.md)).
- The interface speaks German, Spanish and French besides English and Russian. The new setting `locale.languages`
  chooses which languages the switch offers ([configuration](docs/configuration.md#language-and-time-zone)).
- Server texts (e-mail, settings descriptions, sign-in messages, alert and error code texts) can be translated into any
  registered language through one overlay file per table or catalogue and language; untranslated texts are English.
- A person's own interface language, kept with the person and used for e-mail addressed to them
  (`GET`/`PUT /api/v1/me/language`).
- Translator tools in `tools/i18n/`: wire a language's catalogues into the web interface, check every translation
  against English key by key, and report coverage per language ([tools/i18n/README.md](tools/i18n/README.md)).
- `tools/i18n/check-sources.mjs`, part of `pnpm i18n:check`: fails when new English text for people appears outside
  the language mechanisms, and lists every text still waiting for a translator; `pnpm i18n:check:release` makes that
  list an error. It also fails on a setting that has no description entry.
- Workplace page **My sources**: a person connects their own meeting or file tool, which sends signed items to their
  personal space as closed records ([connectors](docs/connectors.md#a-persons-own-sources-my-sources)).
- Due dates written in words are also read in German, Spanish and French, in the language of the meeting or document
  they come from; see [Language and time zone](docs/configuration.md#language-and-time-zone).
- Company names drop the usual German, Spanish, French and international legal forms (GmbH, S.L., SARL, B.V. …) when
  they are matched to records; the people import reads German, Spanish and French column names; search snippets skip
  German, Spanish and French function words; the due-date hint reads their month names.
- Documented the keyword search languages, `search.fts_configs`, with a German example; see
  [Keyword search languages](docs/configuration.md#keyword-search-languages).
- The admin panel on its own port: `deploy/compose/setup --admin-port PORT` runs the panel alone in a second web
  process, and the workplace port answers `404` to every panel page ([installation](docs/installation.md#the-admin-panel-on-its-own-port)).
  The workplace process then gets no admin socket, and shows the way into the panel only to a signed-in administrator.
  `deploy/host/prepare-host.sh --admit-admin ADDR:PORT --admit-admin-from NET` admits the panel's port from the
  administrator network alone.
- The Docker guard of `deploy/host/prepare-host.sh` lets the product's own bridges through (`pmle-*`, `pmad-*`,
  `pm-edge-public`, `pm-edge-link`), so the link to the second server keeps working after a restart, and
  `--admit-source ADDR:PORT@NET[,NET...]` admits one pair of `--admit` from networks of its own (for example the
  second server's database from the memory's server alone, while port 443 stays open to everyone).
- **Setup mode.** Creating the first administrator opens it for 72 hours: the system key and provisioning files may
  then set every setting and grant the administrator roles; afterwards only a person can reopen it, in the panel. See
  [Unattended setup](docs/unattended-setup.md).
- **Provisioning of objects** (file format `prisma-provision/2`): people, services, service keys by fingerprint,
  connectors, spaces and role grants, created once and never modified.
- `deploy/bin/memory-admin setup-mode status|close [--rotate-system-key]` (close and replace the system key in one
  step), and the admin API routes `GET /api/v1/admin/setup-mode`, `POST …/close` (optionally revoking every system
  key), `POST …/open`.
- The site folder: `deploy/compose/setup --site DIR` takes an organisation's own additions from a directory outside
  the clone — site services, extra trusted root certificates, settings files and hooks ([site folder](docs/site-folder.md)).
  A site service loads `site.env` and no other env file, on every Compose version; `setup` refuses names without a
  value, and in `site.env` substitution, backslashes and CR line ends.
- **The name of the system.** The new setting `locale.product_name` gives the system the name people see: the web
  app's title, header and consent screen, e-mail subjects, texts and sender, the mail journal, the labels of
  administrators' security keys and authenticator app, the subjects of the external access notices and security
  e-mails, and the label of the external second factor; empty keeps "Prisma Memory"
  ([configuration](docs/configuration.md#the-name-of-the-system)). What agents see over MCP keeps the software's name.
  A name that would make an external access e-mail's subject read as a link or an address gives "Prisma Memory" there.
- **Sign-in through the identity provider only.** The new setting `ldap.password_login` (on by default) switched off
  closes the directory password on the workspace sign-in page while sign-in through the identity provider is on, for
  an identity provider that asks for a second factor; the directory stays in use for people search, groups and the
  sign-in from outside ([configuration](docs/configuration.md#settings-and-defaults)).
- **One server or two for the external server.** `deploy/compose/setup --servers one|two` records where it runs
  (`MEMORY_SERVERS` in `.env`); without the option, `setup install` asks once in a terminal, and Enter alone decides
  later. Two servers stay recommended; one server is supported and set up by one command on the internal server,
  `deploy/compose/setup edge-link one-server`, which makes the link network, the images, the keys, the link services
  and a kit in a temporary folder, installs the external part from it and removes the folder. On one server the
  external host's setup prints the egress rules that close the front's way to this host; its install refuses a front
  port that is already in use, on one server or two ([external server](docs/external-server.md#what-you-lose-on-one-server)).
- **The installer opens the external access itself, as far as the product allows.** `deploy/compose/setup edge-link
  open` asks the gateway, through its own command and the same readiness gate as the panel, to switch on the export of
  the open records and sign-in from outside (and writing with it), in the basic mode only; what the gate refuses stays
  closed, and the command names each missing condition in plain words, waits up to three minutes for the services to
  report after a start, writes the canary list after the first export and states what is open by its exit code.
  `one-server` runs it as its last step (`--closed` skips it); on two servers it is the last step on the internal
  server, which the kit, `up`, the summary and the external host's setup name. On one server,
  `deploy/compose/setup edge-link one-server-upgrade` brings the external part to the new version after `setup upgrade`
  in one command and opens or closes nothing ([external server](docs/external-server.md#what-is-still-closed-and-why)).
- **Sign-in from outside without a directory.** An installation without Active Directory chooses, at the key ceremony of
  the link, that the outside password is checked inside without a directory (`password_source: agents` in the signed
  edge anchors; nothing changes for anchors without the field) (`contracts/edge/login-check.md`, section "Without a
  directory"):
  - each person gets a **password for agents** — 20 symbols made by the product, shown only to its owner on the
    workplace page **Connect an agent** after a fresh sign-in and renewed there (a renewal ends every outside session
    and connection of the person); the workplace password never works outside, and the password for agents never works
    in the workplace; inside only a verifier and a sealed copy are kept, and one person's verifier is read per request,
    only after the code ticket, the pause, the limits and the budget;
  - the second factor is always required in this variant, and the code is asked before the password, so a leaked
    company address gives no password attempt without a person's code; the factor is set up in the workplace after a
    fresh sign-in, with an audit event, an e-mail and an alert instead of the office-network rule;
  - every active account is admitted from outside by default (`edge.agents_admit_default`, on); the local sweep of the
    sign-in check admits and confirms accounts, and `edge.agents_idle_days` (off by default) rests the outside access of
    a person who has not signed in to the workplace for that long. An administrator switches people off, allows them
    again or admits one while the default is off; the people list shows how each was admitted, whether a password for
    agents and a second factor exist, and the last workplace sign-in;
  - without a directory, in basic, a **personal administrator** — a local panel login linked to a person's card,
    signed in with its own code and confirmed on the server (`memory-admin personal-admin confirm --login <login>`) or
    by another personal administrator in the panel — makes the changes only a person may make;
    `memory-admin outside-factor reset --login <login>` resets a
    person's outside factor from the server when the only administrator lost the phone;
  - the panel's gates and readiness name only the conditions of the variant in force; the sign-in check's heartbeat
    carries the variant, and a disagreement between it, the anchors the gateway verified and the applied anchors row is
    "not ready" with the high alert `password_source_mismatch`;
  - the installer finds the variant by itself: `deploy/compose/setup edge-link init` reads whether a company directory
    is switched on (`ldap.enabled`) and signs the answer into the anchors (`--password-source` overrides; `agents` over
    a switched-on directory is refused). Without a directory the link gives the sign-in check no settings key and no
    network with a way out (`deploy/compose/compose.edge-link-agents.yaml`), and the installer ends with what people do
    next and the server command that confirms a personal administrator. The link refuses to start when its file and
    its signed anchors name different variants, or when the installed Docker Compose would leave the sign-in check on
    the directory's network;
  - the workplace page **Connect an agent** shows "Your sign-in for agents": the login and, on the person's own click,
    the password for agents. The panel's **External access** shows the variant in plain words, admission by default
    and the idle rule, how each colleague was first admitted, each colleague's second factor, **Admit**, and the
    personal administrators (the list, the server command for the first one, confirming and ending another); **Local
    accounts** show each account's outside access;
  - switching the directory off (`ldap.enabled` from on to off) raises the high alert `directory_switched_off`: from
    then on, in basic, a personal administrator is confirmed on the server.
- The sign-in pages of the external server have a language switch at the bottom: English, Russian, German, Spanish
  and French, each named in its own language. It works without a script, keeps the sign-in in progress (the same step comes back
  in the chosen language) and is remembered on that host for a year (`__Host-mll`). Without a choice a page follows the
  browser's languages, else English; the installation's language does not reach the external server yet
  (`contracts/edge/links.md` 5.4).

### Removed

- **The agent sign-in inside the network.** Agents connect only through the external part of an installation: the
  memory no longer signs agents in itself — neither through the company identity provider nor through its own
  built-in sign-in. Personal keys, extended keys and service keys work as before.
  - **Before you upgrade:** this upgrade disconnects every agent that was connected inside the network — through the
    company sign-in or through the memory's built-in sign-in — and such an agent cannot connect that way again. Each
    person connects it again on the page **Connect an agent**, through the company address and the second factor.
    Keys of scripts and services keep working. Nothing is deleted from the database.
  - The gateway: the protected-resource and authorization-server metadata, every `/oauth/*` address, the consent and
    connection-settings routes of the workplace and the panel's agent sign-in routes answer "not found"; a token of the
    removed sign-ins gets `401`, and the program reports that it must be connected again. At every start the gateway
    marks each remaining connection of the removed sign-ins revoked (an audit event for each, one alert
    `inside_signin_retired` with the count); no row is deleted.
  - The 17 settings `agent_auth.*` and `oauth.*` are retired ([configuration](docs/configuration.md)): their stored
    values are kept and shown as retired, nothing reads them, and a change is refused through the panel, a
    provisioning file, `memory-admin recover set` and the anchors draft; a provisioning file that repeats the stored
    value still applies. The health row of the former agent sign-in always reads "off".
  - The workplace and the panel: the step-by-step connect wizard on **Connect an agent**, the consent page
    `/connect/authorize` (with `decide` and `signout`) and the panel page **Agent sign-in** with its menu entry are
    gone. On an installation without the external part, **Connect an agent** shows only "Connecting agents is not set
    up yet" and a line to ask the administrator (administrators also see how to install the external part); no key,
    command or address. Installations with the external part see the page as before. A connection made by the removed
    sign-ins is shown in **Keys and agents** as disconnected by the upgrade, with a line to connect the agent again on
    **Connect an agent**. The panel's settings page no longer shows or saves the retired settings.
  - The installation skill no longer connects the person's agent with a personal key through the private line:
    `connect-agent.sh register`, the `agent-key` purpose, `secret.sh store` and `mcp-headers.sh` are removed (a state
    of the earlier version is resumed and its files are removed by `connect-agent.sh remove`).
  - The REST and MCP contract 0.47.0 lists the removed routes and the retired settings under its version 0.46.0 (no
    MCP tool or field changes; agent sessions need no restart) ([MCP changelog](contracts/MCP-CHANGELOG.md)).

### Changed

- The installation skill leads the whole installation, the external part included: one server or two (asked at the
  start, two recommended), the external part installed with the installer's own commands (`edge-link one-server`, or
  `images`/`init`/`up`/`kit` and the kit's setup on a second server with its own SSH key and host-key pin), the access
  opened by the installer (`edge-link open`) with every remaining reason explained, the personal administrator
  confirmed on the server without a directory, and the person's Claude Code connected through the company address.
  The first administrator's login is the person's e-mail (`admin@local` only when they give none). The company
  address is typed into the secret window and goes to `claude mcp add` only; it is never kept by the skill, in its
  state, journal or output. Without a public name or a certificate the memory is
  installed and proved, the person is told at the start that no agent connects until both exist, and the skill can
  make the certificate's key and request on the server (the key never leaves it).
- Documents: `install-with-an-agent`, `installation`, `quickstart`, `external-server`, `unattended-setup`,
  `troubleshooting`, the README, the configuration reference and the glossary describe agents connecting only through
  the external part.
- `memory-admin edge on [--check]` on the server opens the export of open records and sign-in from outside — and with
  sign-in, writing from outside and the default company links — in the basic mode, without a person's own session but
  under the same readiness gate and confirmations as the panel. Writing whose own conditions were not met yet opens
  on a later run, as long as nobody has decided about it. It says in plain words what stays closed and why, and
  exits 0 only when both are on. Each run is logged (`edge_open`); an opening raises the high alert
  `edge_opened_by_installer`. The system key, provisioning and `recover set` still cannot open the perimeter;
  `edge off` is not built yet.
- An empty `smtp.from_name` means the name of the system (`locale.product_name`, else "Prisma Memory"), and so does an
  empty `edge.mfa_issuer_label`. New installations seed both empty; an upgraded installation keeps the values it has
  stored. The mail journal's common subjects name the system and follow the reader's language; "{product}" no longer
  shows unfilled there, and the hand-over subject reads "…: keeping a former employee’s records".
- The panel's home page starts with a launch list of ten steps, one status line replaces the stacked banners, and the
  **AI providers** page uses the panel's form styles ([installation](docs/installation.md#what-you-see-after-the-first-sign-in)).
- The lean answer of `memory_search` is shorter: hits leave out `score`, and `space` when the search named that one
  space in `filters.space` (MCP contract 0.36.0).
- Unknown `/api/` paths of the web app answer a plain-text `404` in every setup, one port included (it was the HTML
  "not found" page).
- The "not found" page for a signed-in person no longer shows the workplace menu: it is a short card with the missing
  page's text and links.
- The web app's answers follow the language of the person reading them: the gateway answers a request made through
  the workplace or the panel in that person's interface language when the installation offers it.
- Agents and programs with a personal, service or extended key or an agent connection read the agent language,
  `locale.mcp_language` (English by default), in every server answer and refusal, over `/mcp` and the REST API alike,
  whatever `Accept-Language` they send. Before, some of these texts followed the installation language: on an
  installation in Russian an agent could get, for example, the daily upload limit or the note on a text saved without
  its original file in Russian. The system key, provisioning and the command-line tools keep the installation
  language ([configuration](docs/configuration.md#language-and-time-zone)). A "View as" preview key reads the
  panel reader's language over the REST API (before: the installation language) and the agent language over `/mcp`.
- The answer of a provisioning run (`memory-admin provision`) is English as a whole, setting problems and object
  reports included, like the rest of the installer's output.
- In the panel, the readiness checks, the security-mode conditions, the details of the overview's health lines (in
  every state: sign-in, disk, storage and isolation, search index, models, alert mail), the readiness gate's warnings,
  failures and profile values, the summaries of every alert, the description of every setting and the names of the
  built-in open-check rules (rules an administrator wrote stay as written) now go through the server's language
  tables; so do the morning note, the space export page, document versions and "What my agent sees" in the workplace.
  The English is unchanged; texts other than English that are not translated yet show in English.
- The notes the worker stores for the health answer — why search is keyword-only (the registration of embedding
  models and its probe), why the re-embedding stopped (with the disk gate of a rebuild) and why the full-text language
  was not applied — are written in the installation's language, as stored alerts are; their log lines stay English.
  A reader whose language differs from the installation's reads these notes in the installation's language. A note
  stored before the upgrade is shown as stored, in English, until the worker writes it again; the plain "no embedding
  model configured" state is now stored with a code, and its English note from before the upgrade is still recognised.
- The code catalogues `contracts/edge/audit-codes.json` and `contracts/edge/error-codes.json` carry English only;
  their formats are now `memory-edge-audit-codes/2` (without `title_ru` and `hint_ru`) and `memory-edge-error-codes/3`
  (without `text_ru`). The Russian titles, hints and refusal texts moved, unchanged, into
  `contracts/locales/ru/audit-codes.json` and `contracts/locales/ru/error-codes.json`, beside German, Spanish and
  French.
- **First-run is one-time.** Once an installation's first administrator was created (`admin@local` or a person
  through `first-admin.mjs`), `POST /api/v1/first-run` answers `403` for good, also when no administrator is left
  later; the upgrade marks every installation that already has one. An installation that lost its administrators is
  recovered on the server with `recover grant`.
- **The last memory administrator stays.** Revoking the last `memory_admin` grant, or deactivating that person's card
  in the people import (a row with `active: false` or `deactivate_missing`), is refused with `last_admin_role` when no
  local administrator account exists — for every caller, people included. The rest of an import goes on.
- **Alert letters.** The system key and provisioning can no longer cancel a queued alert letter; a person still can.
- **Roles.** A new installation gets only the memory's own roles and `company_management`; the roles of other systems
  that 0.1.x seeded, which have no effect in the memory, are no longer created. An upgraded installation keeps every
  role and grant it has.
- The panel's **Connect a transcriber** block describes any meeting transcription service: it delivers transcripts
  over the REST API with a service key that acts on behalf of people (`POST /api/v1/ingest/transcripts`,
  `X-On-Behalf-Of`) ([connectors](docs/connectors.md#a-meeting-transcription-service)).
- The two demo documents of the role showcase have file names in the reader's language. Memory recognises "the same
  file" by its name too, so creating the showcase again on an upgraded demo installation from a panel in English,
  German, Spanish or French adds the two demo documents a second time.
- Dependencies: `cross-spawn` 7.1.2 (GHSA-ghv9-86vm-4v8m, Windows only) and `fast-xml-parser` 5.12.1
  (GHSA-7cfw-w2rf-f3jc), through pnpm overrides.
- **Connect an agent.** The workplace has one page for it, and the page shows the way this installation connects
  agents. While sign-in from outside is open: the company connector and the address for each kind of program, after
  the person has set up their second factor (the page leads through that first). While it is not open yet: a notice
  that says so. Without an external part: only a notice that connecting agents is not set up yet, with no key, command
  or address. The choice "where does your agent work" is gone, `/external` leads to `/connect`, and the menu has one
  entry. The commands for Codex no longer pass
  `--oauth-resource`. For Claude Code, Codex, Cursor and VS Code the first step is one sentence to give the agent, in
  the language of the interface, with the company address and the client ID; the commands and the settings entry are
  folded under **Set it up by hand**. The steps for Claude say that **Your own OAuth client** is required and draw the
  filled-in form with the client ID of the installation. A person's connections stand above the ways to connect, and
  the kinds of agent with nothing set up yet are named in one line.
- The panel shows a step-by-step guide for the owner of a Claude organisation beside its organisation link, marks the
  company links the product made itself as created automatically and says that one blocked or removed is not made
  again. A settings save lists what else it saved and, when writing from outside stayed closed, why.
- Opening sign-in and writing from outside waits for less: the hostile bridge confirmation (`e5_hostile_bridge`) is no
  condition in either mode (it is still recorded and shown in **Readiness**), and in the basic mode alert e-mail that
  does not work (mail off, no recipient, no high alert delivered in 7 days) is the yellow warning `alert_mail` instead
  of a red reason; the advanced mode keeps the three mail conditions. The first administrator's e-mail becomes the
  alert recipient when the list is empty; mail itself is not switched on.

### Fixed

- `setup --demo` named its three demo models only in the name list `models.t0_aliases`, which does not admit a model:
  the data policy refused them (the health check `models` said `not_allowed`) and no record reached the simulator. The
  demo profile now also writes their pairs into `models.allow_closed`.
- The refusal of a new version of a document shown to agents names the button **Hide from agents** (it said "Close",
  a button that does not exist).

### Upgrading from 0.1.x

Where this section names the tag `v0.3.0` or the version 0.3.0, use the tag and the version of the newest release.
The steps are the same.

Check out the tag `v0.3.0` in the folder of the installation and run `deploy/compose/setup upgrade` there, as the user
who installed it, with the options of the installation (`--home`, `--instance`, `--offline KIT`)
([upgrade](docs/installation.md#upgrade-and-backup)). It builds the images of 0.3.0 while the installation still
runs, stops every service, copies `data/pg` and `.env` into `<home>/upgrade/`, starts 0.3.0 (the schema job `migrate`
brings the database to the new version) and checks the storage isolation. On an installation made with `--demo` it
also builds and starts the new model simulator and applies the demo model settings again, which writes the
simulator's pairs into `models.allow_closed`; its report lists what it wrote. The home needs free space for a copy
of `data/pg` plus 1 GiB, and the installation is down from the stop until 0.3.0 reports healthy, for as long as the
copy of `data/pg` and the start take.

The upgrade goes straight from 0.1.1 to 0.3.0: no intermediate version is needed. The schema step brings the database
to the schema of a new 0.3.0 installation and adds every new setting with its default; people, records, roles and
role grants stay, and agent keys issued before the upgrade keep working. Nothing new is switched on: the external
server is not set up, and writing from outside is off. Agents connected through the browser sign-in of 0.1.x are
disconnected by the upgrade and cannot connect that way again: until the external server is set up, only agents and
scripts with a key reach the memory.

When anything fails after the copy, the upgrade rolls back on its own and starts 0.1.x again;
`deploy/compose/setup upgrade --rollback` goes back on demand. Either way the database returns to the copy made when
the upgrade began, so whatever was written on 0.3.0 since then is gone. The folder keeps the 0.3.0 tree checked out:
`setup` there refuses an installation of another version, so check out the commit that the rollback names before you
run `setup` of 0.1.x again, or run `setup upgrade` to upgrade again.

By hand, after the upgrade:

- Restart agent sessions. The tool contract goes from 0.35.0 to 0.47.0 (`contracts/MCP-CHANGELOG.md`), and the tools
  and their answers changed on the way: a client that keeps the old tool list can reject the new answer fields.
- `smtp.from_name` and `edge.mfa_issuer_label` keep "Prisma Memory" on an upgraded installation, while a new one
  leaves them empty. To have mail and the authenticator label follow `locale.product_name`, set both to an empty value.
- Setup mode starts closed on an installation that already has an administrator, and the first run is closed for good.
  For the steps that need setup mode (provisioning of objects, settings that otherwise need a person), a memory
  administrator signed in through the identity provider opens it again in the panel
  ([unattended setup](docs/unattended-setup.md#opening-it-again)).
- On an installation made with `--demo` where an administrator changed any of the seven demo model settings, the
  upgrade keeps all seven as they are and writes no pairs into `models.allow_closed`. If that installation still uses
  the model simulator, add its three pairs there on the panel page **Models**.
- The settings policy file (`contracts/edge/settings-policy.json`) of 0.3.0 differs from that of 0.1.x. An installation
  that keeps signed administrator anchors (`MEMORY_ANCHORS_DIR`) must draft its anchors again
  for the new file (`memory-admin anchors draft`) and have two of the three signers sign them before
  settings can be saved: until then every save is refused with `policy_mismatch`. An installation made with
  `deploy/compose/setup` has no administrator anchors and needs nothing.
- `edge.quota_mode` starts as `enforce`: a call from outside over its daily quota is refused. An installation that
  stores a value keeps it across the upgrade (only the default moves); a value that was reset to follow the default
  (stored empty) follows `enforce` after the upgrade, inside and on the external server, so searches and reads over
  their quota are refused from then on. To keep only counting, set `edge.quota_mode` to `observe` in the panel.
- Once 0.3.0 has proved itself, remove the saved folder in `<home>/upgrade/`: it holds a full copy of the database.

The external server is new in 0.3.0; 0.1.x had none, so there is nothing to upgrade on that side. To set one up, see
[the external server](docs/external-server.md).

### Known limitations

- Sign-in from outside, through the external server, checks the password against Active Directory, or — in an
  installation without a directory — the password for agents; another directory is not supported for that path.
  Sign-in inside works with LDAP, OpenID Connect or local accounts ([how people sign in](docs/installation.md#how-people-sign-in)).
- The connectors of hosted assistants (Claude Team and Enterprise, ChatGPT Business and Enterprise) were not tried
  against the live services. Writing from outside was exercised end to end on a one-host installation, not across two
  hosts ([what is proven](docs/external-server.md#what-is-proven-in-this-release)).
- Markdown and plain text work out of the box. PDF and office files need a document converter service, and none is
  publicly available in this release: while no converter is set, such files are refused, and setup completes without
  one ([document formats](docs/configuration.md#document-formats)).
- The direct upgrade from 0.1.1 was verified on a demo installation, with a rollback and a second upgrade; an
  installation of 0.1.0, one with a directory, real models or a large database was not part of that check
  ([upgrading from 0.1.x](#upgrading-from-01x)).
- The security mode `advanced` cannot be switched on in this release (the database refuses with `roles_not_split`),
  and an installation made with `deploy/compose/setup` has no administrator anchors: run it in `basic`
  ([security mode and anchors](docs/configuration.md#security-mode-and-anchors)).
- `pnpm audit` still reports `decode-uri-component` 0.2.2 and `stream-json` 1.9.1, both pulled by the storage client
  `minio` 8.0.7, its newest release. Prisma Memory does not call the affected code (see 0.1.1).
- By default the installer keeps the workplace and the panel on `127.0.0.1`. People reach them through an SSH tunnel,
  inside a closed network (`--profile internal-http`), or through a TLS proxy of your own before the workplace port
  ([publishing over HTTPS](docs/installation.md#publishing-over-https); the `deploy/front` kit serves only the
  gateway's port, never the workplace). Every person opens the workplace once before
  their agent connects, so on a server on the internet without one of these only the person with the tunnel connects
  an agent.
- Instruction-line marking and the work-profile privacy check recognise English and Russian text.
- From 0.1.0, still: preparing the server requires root; a meeting uploaded by an agent stays out of agent search
  until someone opens it in the workplace; backups are manual and need the installation stopped, the copy that
  `setup upgrade` keeps is not a backup, and a restore needs the same version and paths as the backup
  ([backup and restore](docs/backup.md)); the repository holds the product, not its test suites
  ([CONTRIBUTING.md](CONTRIBUTING.md)).

## 0.1.1 — 25 November 2026

Maintenance release: dependency updates that clear the known advisories, and a smaller admin panel image. Nothing
changes in how Prisma Memory is used or configured.

An installation of 0.1.0 moves to the newest release as [Upgrading from 0.1.x](#upgrading-from-01x) describes (that
path was verified from 0.1.1 only).

### Changed

- The admin panel image is built in two stages and holds only the packages the panel needs to run; the test tooling
  is no longer in the image.
- `@hono/node-server` 2.1.11, with the MCP SDK 2.4.0 and `@modelcontextprotocol/node` 2.1.2 that it requires.
- Development tooling: `vitest` 4.1.12 and `vite` 7.3.8; the `esbuild` copy under the database tooling is 0.25.12.

### Known limitations

- Two packages under the storage client `minio` 8.0.7 (its newest release) still carry advisories: `stream-json`
  1.9.1 and `decode-uri-component` 0.2.2. `minio` cannot load their fixed versions. Prisma Memory does not call the
  affected code: it never listens to bucket notifications, and `minio` only builds query strings with these packages,
  it does not parse them.
- The limitations listed under 0.1.0 still apply.

## 0.1.0 — 24 November 2026

First public release of a self-hosted memory server for AI agents. Agents look up stored documents, meetings and
decisions with the access rights of the person they act for.

### Included

- Connect AI agents over MCP with a personal key or browser sign-in, and let them save notes and decisions. The
  connection commands that the workplace and the panel show name the server `prisma-memory`.
- Browse spaces and records in the web workplace.
- Manage settings, people and keys, and view the audit log and installation health in the admin panel.
- Upload documents and meeting transcripts, up to 20 MiB per file; their originals and versions are kept in their
  spaces.
- Search by keyword, or connect an embedding model to also search by meaning. Results quote the source and show where
  each quote comes from.
- Choose chat and embedding models and set which models may receive open or closed records. With a chat model
  configured, background processing writes summaries and extracts events and decisions.
- Create the first administrator with a one-time install code. People sign in through LDAP or OpenID Connect, or with
  an e-mail and a password on an account that an administrator makes in the panel.
- Defaults are international: English, the time zone UTC, times in notices as `YYYY-MM-DD HH:MM UTC`, and
  `windows-1252` for legacy text that is not UTF-8. The administrator can change the language, the time zone and the
  code page.
- Install the server on Linux with Docker Compose.
- Back up and restore an installation by the documented procedure.
- Upgrade an installation to a newer release with `deploy/compose/setup upgrade`: it copies the database first, rolls
  back on its own when the new version fails to start, and `setup upgrade --rollback` goes back on demand.

### Known limitations

- Preparing the server requires root. The installer's preflight check covers Docker, memory, disk space and the
  required tools.
- Access from the internet is a preview. HTTPS needs separate setup.
- PDF processing needs an external document converter.
- A meeting uploaded by an agent stays out of agent search until someone opens it in the workplace.
- Most messages that the server writes itself, such as API errors, tool answers and notices, are in English only. The
  sign-in and local-account messages of the gateway, the admin panel, the workplace, e-mails and the MCP tool
  descriptions also have a Russian version.
- Backups are manual and need the installation stopped; the copy that `setup upgrade` keeps is on the same disk and is
  not a backup. A restore needs the same version and paths as the backup.
- The repository holds the product, not its test suites; see [CONTRIBUTING.md](CONTRIBUTING.md).
