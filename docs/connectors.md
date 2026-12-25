# Connectors

Use this guide to bring documents, meetings, notes and entity names into **Prisma Memory** from other systems.
It covers the built-in connectors of this release, the automation templates, a person's own sources, the meeting
accounts a person connects (Zoom and Google Meet), a meeting transcription service, and writing a connector with the
SDK.
See also: [configuration](./configuration.md),
[meeting upload](../contracts/skills/prisma-memory/references/meetings.md#upload), and
[connector development](../CONTRIBUTING.md#connectors-and-integrations).

## The essentials in one minute

| Integration | Required | Where to configure | How to check |
| --- | --- | --- | --- |
| Connector instance | Only for a connected source | **Connectors** in the administrator panel | Test, then inspect a run and its items |
| Incoming webhook | Only for push sources | A `webhook` connector and `integrations.webhooks_enabled` | Send a signed synthetic item and check its delivery status |
| Entity lookup | Optional | An `mcp_source` connector | Test a lookup with a synthetic name |
| A person's own source | Optional | **My sources** in the workspace, while `integrations.webhooks_enabled` is on | The source card shows when it last received something |
| A person's meeting account (Zoom, Google Meet) | Optional | The organisation's application at the provider, its client settings and `access.workplace_url`; each person connects on **My sources** | The card shows the last run and the meetings skipped in the last 30 days |
| Meeting transcription service | Optional | A service in the panel (**Connect a transcriber**) and a service key | A test transcript from the service; the key's last request on the **Keys** tab |

**A connector brings data in.** It normalizes documents, meetings, notes or entities into the items of the
connectors contract (`contracts/connectors/`). Connector code is compiled into the product; there is no runtime
loading of plugin files. An external automation can use the webhook API without adding code to the product.

**Where the routes answer.** The incoming routes of this page, `/api/v1/hooks/…` and `/api/v1/ingest/…`, are REST
routes. In the default profile `internet` every caller of the gateway's port counts as external, and the external
channel answers `404` to them (see [Installation](./installation.md#publishing-over-https)). They answer callers that
count as internal, which needs an installation with `--profile internal-http` inside a closed network.

## Built-in connectors

This release has four connector kinds.

| Connector | What it brings | Settings | How to check |
| --- | --- | --- | --- |
| `webhook` | Documents, meetings, notes and entities sent by scripts, automation tools or any system that can sign an HTTP request; at most 50 items per request | Signing secret (made by the panel, rotated with an overlap); `language`, `human_authored`, `system` (only for entities); `integrations.webhooks_enabled` | Sign a synthetic item, then read its item state |
| `mcp_source` | Entity lookup (a company, a deal or another kind by name) through any MCP server that offers a search tool | `url`, `auth` (`none`, `bearer` or `header`), the `token` secret, `system`, a `lookup` entry per entity kind | Look up a known synthetic entity through the configured tool |
| `zoom` | The transcripts of the cloud recordings of a person's own Zoom account, as meetings in that person's personal space | `integrations.zoom_client_id`, `integrations.zoom_client_secret`, `access.workplace_url`; the connection's `language` | Each person connects on **My sources** |
| `google_meet` | The transcripts of the Google Meet meetings a person organised, as meetings in that person's personal space | `integrations.google_client_id`, `integrations.google_client_secret`, `access.workplace_url`; the connection's `language` | Each person connects on **My sources** |

**CRM is optional.** Entities can be sent as `entity` items through a `webhook` connector (with its `system` code)
for name linking without a live CRM connection. Use `mcp_source` when a live lookup is needed: tool names, argument
names and where the hits lie in the answer are configuration. The MCP source looks up only; it does not pull or
synchronize, and its configuration refuses a `sync` key. It is checked against a mock MCP server, not a live CRM.

The setting `integrations.connectors_packs` selects optional preset packs; this build has no pack, so its default
`[]` is the only useful value.

## Automation templates

`packages/connectors/templates/` holds templates for n8n, Zapier and Make that send signed items to a `webhook`
connector: a mail message or a form submission becomes a note. Each folder has a `README.md` with the setup steps and
a `sign.js` with the signing code. The signing code follows the gateway's webhook contract; import and execution in
n8n, Zapier and Make are unverified against live accounts. The templates are published under the
Apache License 2.0 (see `NOTICE`).

## Registry and lifecycle

**What it provides.** The registry maps connector kinds to compiled modules. A manifest declares the kind, SDK
version, outputs, configuration schema, secrets, capabilities, outbound hosts and limits. Each configured connector
is an instance of one registered kind; a kind with an invalid manifest fails at start-up.

Create a connector, choose its target and run-as person, supply credentials, and request a test before activation.
Tests run in the workers, where outbound network access is available; a test writes no memory records. The panel
shows runs, item outcomes, counters, the run-as person and the resulting data class.

The kinds `zoom` and `google_meet` are not created in the panel: each person connects their own account on **My
sources**, and the administrator API refuses to create them with `connector_kind_personal` ("This kind is connected by
each person on My sources."). On such a connection an administrator changes the name, the schedule
(`policy.schedule_sec`) and the daily limits (`policy.daily_items`, `policy.daily_mb`); a change of any other field,
the language among them, is refused with the same code. The panel's form counts a name in UTF-16 units (a character
outside the basic plane is two), so a name of more than 200 units set on **My sources** must be shortened in that form
before it saves any change of the connection. Pause, resume, reconfirm, a test run, a run and a delete work on it as on
any connector; it has no secret to set. A test run of these kinds checks the stored authorisation and makes no request
to the provider.

Failures back off; repeated failures (`integrations.connectors_max_failures`, 8 by default) or unusable credentials
stop the connector with the status `error` until the configuration is corrected and the connector is resumed.
Pausing stops new runs; a changed team target or data class requires an explicit resume.

Record items are staged in closed object storage, then delivered by the gateway through the normal write functions.
Entity items take a separate batch path into the registry; they do not create memory records or directory people.
The item key combines connector, type and external ID. An unchanged canonical content hash avoids another write.

**Acceptance is asynchronous.** A webhook HTTP `202` acknowledges durable acceptance; the same `webhook-id` again
answers `200`. Inspect the item outcome afterward: an item can be `delivered`, `held` or `failed`, and a successful
HTTP response alone does not prove delivery. The state route is
`GET /api/v1/hooks/{connector_id}/items/{external_id}?type=<type>`, signed like a delivery over an empty body.

## Settings and credentials

**Which data goes where:**

- Credentials belong in the encrypted connector secret store, separate from ordinary configuration.
- Staged files and transcripts go to the closed bucket, including while delivery is held.
- An `mcp_source` connector receives names from records. When the chat model names a company, a deal, a document or
  another entity in a meeting or a document, the entity is of a kind the connector is set up to look up, and the
  worker's copy of the entity registry has no entity of the same kind whose name or alias matches that name, the worker
  sends the name to the connector's search tool: one line of at most 200 characters and the number of hits wanted,
  nothing else of the record. It does so for open and for closed records alike. Names are compared after the worker's
  normalization, which sets aside letter case, straight and double quotation marks and, in many cases, a legal form
  such as LLC or GmbH; some short forms, such as AG, are set aside only in their usual capitals, so `Example ag` does
  not match a registry entry `Example AG` and can be sent. The worker trusts its copy for a minute after it last
  checked it against the registry and keeps it for a whole run of a record's entities stage, so an entity added
  meanwhile can still be looked up. Names the model marks as a person or a project are matched inside the
  installation and are not sent.
- The setting `processing.entity_linking` governs these requests. The worker tries to read its settings again every
  minute and checks `external_lookup` before each name; a change takes effect once such a reading has succeeded. Set
  to `false`, it stops the names not yet sent. A name whose lookup has begun goes to the matching connectors one after
  another, with up to 20 seconds for each request, and can still reach the next ones; a connector that fails ends the
  lookup of that name, and the connectors after it are not asked. `max_lookups_per_record`, 10 by default, caps the
  names looked up in one run of a record's entities stage; one name can go to more than one connector, and a run that
  is retried counts from zero again. The connector's own test sends only the fixed query `connection test`.
- Requests of an `mcp_source` lookup use the manifest host policy and the core egress client; they go only to that
  connector's configured URL.
- Logs and audit events contain identifiers, codes and counters; they exclude content and credentials.

Held and failed staged bodies expire after seven days and then need redelivery from the source.
Bucket backups can retain staged content for the backup retention period.

**Settings:**

| Key | Default | Purpose |
| --- | --- | --- |
| `integrations.connectors_enabled` | `true` | Connectors run: scheduled runs, webhook items and their delivery |
| `integrations.webhooks_enabled` | `false` | Incoming hook routes; off, they answer `404` |
| `integrations.webhooks_shared_secret_enabled` | `false` | Also accept a bearer push token instead of a signature |
| `integrations.webhooks_max_body_mb` | `8` | Largest body of one webhook request, MiB |
| `integrations.webhooks_tolerance_sec` | `300` | Allowed clock difference of a signed delivery, seconds |
| `integrations.connectors_private_networks` | `[]` | Private networks that connectors may reach |
| `integrations.connectors_daily_items` | `1000` | Default item quota per connector per day |
| `integrations.connectors_daily_mb` | `1024` | Default byte quota in MiB per connector per day |
| `integrations.connectors_max_failures` | `8` | Failed runs in a row before a connector stops |
| `integrations.connectors_packs` | `[]` | Optional preset packs (this build has none) |

**How to check.** Keep the webhook disabled until its authentication and intended exposure have been checked.
Use Standard Webhooks signatures for the generic hook: signed ID, timestamp and body, plus replay protection.
Bearer mode does not prove body authenticity.

Public destinations require HTTPS. Private destinations need an explicitly allowed network; loopback, link-local and
cloud metadata addresses remain refused. Do not solve an egress refusal by adding direct network calls to a connector.

## Access and data class

**The source does not choose access.** Record delivery checks the run-as person's current rights and the target space.
A deactivated person, an archived space or a lost write permission holds delivery.
Meetings and personal-space connectors must be created and acknowledged by the person whose records they produce.
A team connector may use an active person with write access; the selected person is recorded in the audit trail.

The default `data_class` is `closed`: delivery is held if the target would produce an open record.
The value `space` follows the target space and applies the normal open check. Meetings remain closed.
Participant names grant no access. The default meeting policy `participants` is `owner_only`; `attended_emails` uses
only confirmed attendance with an e-mail address. Meeting delivery also requires current consent.

Source deletion keeps the record by default (`on_delete` `keep`); `trash` moves it to the run-as person's trash and
skips records that the connector did not create alone. Changed documents become a new version (`on_change`
`version`); where versions cannot be kept the item is held with `versions_unavailable`, and `new_record` makes a new
record instead. Changed notes create new notes instead of overwriting the previous text.

## A person's own sources (“My sources”)

An employee can connect a tool of their own, such as a meeting recorder, without an administrator. The workspace page
**My sources** appears in the menu while the installation takes deliveries (`integrations.webhooks_enabled` on and
`integrations.connectors_enabled` not off), while a meeting account kind is available, and for a person who has a
meeting account connection ([Meeting accounts](#meeting-accounts-zoom-and-google_meet)). This section describes the
sources that send to an address. There the person names the source and confirms the meeting consent text
that the administrator set (`meetings.consent_text`); the page then shows a receiving address and a signing secret,
once, to enter in the tool. The address is built from `access.public_base_url`. The tool sends signed items of the
generic `webhook` kind to that address, so it must be able to reach the hook routes (see
[Where the routes answer](#the-essentials-in-one-minute)).

What such a source delivers goes to the person's personal space as closed records: agents do not read them, and the
people named in a meeting get no access from it. A person sees and manages only their own sources: pause, resume,
change the secret (the previous one keeps working for a while), confirm a changed consent text again, or remove the
source; records already received stay. A person has at most 20 such sources. Administrators see these sources among
all connectors in the panel. The routes are `/api/v1/me/connectors…` of the REST contract
(`contracts/openapi-ingest.yaml`).

## Meeting accounts (`zoom` and `google_meet`)

A person connects their own Zoom account or Google account on **My sources**. From then on the installation polls the
provider with that person's authorisation, and the person's meetings that have a transcript made by the provider
arrive as meeting records: closed, in the person's personal space, by the road every delivered meeting takes, within
the limits that [what arrives](#what-arrives-and-what-does-not) names. No
administrator connects an account for somebody else, and no connection covers a whole Zoom or Google account. The
routes are `/api/v1/me/meeting-sources…` of the REST contract (`contracts/openapi-ingest.yaml`).

### Before you turn a kind on

The organisation that runs the installation registers its own application at the provider and is the party to the
provider's API terms. Accepting those terms and keeping to them, for Zoom and for Google alike, is the responsibility
of the organisation that registers the application and turns the kind on; the publisher of the product is no party to
the agreement that organisation makes with the provider, registers no application for an installation and gives no
assurance that a given use keeps to the provider's terms. The product checks none of the following; the organisation
assesses each for its own case before a kind is turned on:

| What the organisation assesses | Where the provider speaks of it |
| --- | --- |
| whether it may be a party at all, and from where: eligibility, territory, the representation of 3.7 | Zoom 2.7.6.3, 3.7; Google 2b |
| internal use; use of an application that is not published; whether anyone outside the organisation uses the application, which needs Zoom's approval or publication | Zoom 6.1; Google's User Data Policy |
| the right to collect transcripts, store them permanently, index and retain them; its duties to delete and to export | Zoom 2.7.12; Google 5d, 5e.1 |
| the authorisation of its users, and the permissions of a meeting's participants | Zoom 2.7.14 |
| confidentiality and security of what is stored; the least permission | Zoom 2.7.13; Google 4b.1 |
| restrictions on training models with the content and on passing it on, among them no access for a "covered person" or "country of concern" to the bulk data that 3.7 names | Zoom 2.8, 3.5.5, 3.7; Google Workspace user data and developer policy, "Limited use of user data" |
| the agreement it accepts when it creates an application in Zoom's developer area | Zoom's Marketplace Developer Agreement |

Zoom's numbers are sections of its API License and Terms of Use, Google's those of the Google APIs Terms of Service,
both as they stood in December 2026; a provider may change or renumber its terms, and the organisation reads the text in
force. The product ships no credentials of a provider and reaches a provider only with the organisation's; it asks for
one permission at each provider.

### What the organisation registers

- **Zoom.** A "General app", "User-managed", in the organisation's own Zoom account, with the scope
  `cloud_recording:read:list_user_recordings`. Its redirect URL and its allow list entry are the workplace address
  followed by `/auth/sources/callback`, for example `https://memory.example.com/auth/sources/callback`. The app is not
  published: people of the same Zoom account add it through its authorisation address, and a person of another Zoom
  account cannot be promised. The settings take the app's "Development" client ID and client secret.
- **Google.** An OAuth client of type "Web application" in a Google Cloud project of the organisation, user type
  "Internal" (only accounts of that organisation can connect), with the Google Meet REST
  API enabled, the scope `https://www.googleapis.com/auth/meetings.space.readonly` and the same redirect address.
  Google's rules for a redirect address ask for https, a host name and a top-level domain of the public suffix list:
  an installation whose workplace address is an IP address or a name like `memory.internal` cannot use this kind.

The workplace address is `access.workplace_url`. The sign-in uses PKCE with both providers.

### Settings of the meeting accounts

| Key | Default | Purpose |
| --- | --- | --- |
| `integrations.zoom_client_id` | `""` | Client ID of the Zoom app; not secret: API answers and the audit show it |
| `integrations.zoom_client_secret` | `null` | Client secret of the Zoom app; stored encrypted, a mask in API answers and a fingerprint in the audit |
| `integrations.google_client_id` | `""` | Client ID of the Google OAuth client; not secret |
| `integrations.google_client_secret` | `null` | Client secret of the Google OAuth client; stored encrypted, like the Zoom secret |

A kind is available when both its settings and `access.workplace_url` are set and `integrations.connectors_enabled`
is not off; an empty string counts as not set. The four are on the panel's settings page under **Integrations**. They
are anchored settings: on an installation that has administrator anchors, a new anchored key reads as not set until
it is pinned ([configuration](./configuration.md#meeting-accounts)). A connection's refresh token is stored encrypted
with the settings keyring, apart from the connector secrets; the access token is kept only in the memory of the
process that uses it. No route returns a token.

### Network hosts

A closed network must allow outbound HTTPS, direct, from the gateway and the workers to these hosts. An outbound proxy
is not supported, and no route of the installation is called by a provider: the installation only polls.

| Kind | `egress.hosts` | `egress.suffixes` | Why |
| --- | --- | --- | --- |
| `zoom` | `api.zoom.us`, `zoom.us` | `zoom.us` | API; token and revocation; downloads and their redirects |
| `google_meet` | `meet.googleapis.com`, `oauth2.googleapis.com` | - | API; token and revocation |

The person's browser reaches `zoom.us` (Zoom may send the browser on to other Zoom names) or `accounts.google.com`
for the sign-in, and then the workplace address. The installation itself does not reach `accounts.google.com`.

### What a person does

On **My sources**, under the sources that send to an address, a second part, "Sources you connect with your
account", is shown when a kind is available or the person has a connection of these kinds. Its form offers the kinds
that are available; the cards are shown whenever the person has a connection, whatever the settings are, with all
their actions.

1. **Add.** The form asks for the provider, a name of 1 to 200 characters, the meeting language and the confirmation
   of the consent text. The language is a code such as `en` or `en-US`, used when the provider does not state a
   meeting's language; left empty, it is the installation's language (`locale.language`). The new source is "Not
   started".
2. **Connect.** "Connect account" on its card opens the provider's sign-in. The person signs in there, allows the
   access and comes back to **My sources** through `/auth/sources/callback`. A notice then says "The account is
   connected." or, when the source cannot receive yet, "The account is connected, but the source does not receive yet.
   Its card says why."; a refusal shows its reason instead
   ([trouble with meeting accounts](#trouble-with-meeting-accounts)).
3. **Use the card.** It shows the provider, the name, the state, the time of the last run and the meetings skipped in
   the last 30 days with their reasons.

Connecting and reconnecting need a browser that runs the page's scripts: the move to the provider's sign-in is made
by the page's script after the start. The person starts from the workspace's main address, the one of
`access.workplace_url`: a start from another address shows "Open the workspace at its main address and start again
from there." The sign-in is finished in the same browser within 10 minutes of the start. A newer start on the same
source replaces the attempt that was waiting: the replaced attempt can no longer connect the account, and its return
shows one of the refusals of [the table](#trouble-with-meeting-accounts). The return sends nobody
to the workspace sign-in: a person whose workspace session ended signs in on **My sources** and starts again.

| State on the card | Actions |
| --- | --- |
| Not started (`draft`) | Connect account, Remove |
| Receiving (`active`) | Pause, Reconnect, Remove |
| Paused (`paused`) | Resume, Reconnect, Remove |
| Stopped after errors (`error`) | Pause, Reconnect, Remove |
| Waiting for your confirmation (`needs_reconfirm`) | Confirm the current text, Reconnect, Remove |
| Closed (`revoked`) | Remove |

"Confirm the current text" is also offered beside the action of the state when the consent version the person
confirmed is no longer the current one (`meetings.consent_version`); a closed source offers none.

- **Pause** stops the runs of a receiving source or of one stopped after errors.
- **Resume** makes a paused source receive when its authorisation is complete, with every permission the kind needs,
  and the stored consent is current; otherwise it is refused with the reason and the state stays. A card that
  stopped after errors offers "Pause" and "Reconnect", so a resume there is a pause followed by a resume.
- **Confirm the current text** stores the consent in every state but closed and releases the meetings held for an
  outdated consent ([consent](#consent-of-a-meeting-account)). A source that was waiting for the confirmation receives again
  when its authorisation passes the check and stops after an error otherwise; a paused source stays paused and needs
  "Resume" after it. An error of an outdated consent recorded before the confirmation is cleared with it, so the card
  no longer asks for one.
- **Connect account** and **Reconnect** start a sign-in at the provider ([reconnecting](#reconnecting)).
- **Remove** works in every state ([removing a connection](#removing-a-meeting-account)).

Where the kind is not available, its cards say "Connecting this kind of account is not set up here, or the provider
refuses the application." and a start is refused with the same text.

### What arrives and what does not

A meeting of the person's that has a transcript the provider made arrives as a closed meeting record in the person's
personal space when its transcript was read within the limits of one meeting and delivery accepted the record. The
sections below say what can keep a meeting from arriving. The record has the meeting's start and the speakers' names
where they were obtained. Its title is the Zoom meeting's topic when Zoom gave one, or for Google Meet "Google Meet"
followed by the start in UTC (`YYYY-MM-DD HH:MM`); it has the duration when the provider gave it, and a language: for
Zoom the connection's, for Google Meet that of the transcript's first entry when it is usable, else the connection's.
A Google Meet record also lists the participants' names as attended when the provider's lookup of them gave them, at
most 200; the people named get no access from it (the meeting policy `participants` stays `owner_only`). The texts are
cleaned on the way: a run of more than 30 combining marks keeps its first 30, control characters and line breaks
become spaces, runs of spaces become one, the ends are trimmed. Lengths are counted in UTF-16 units: a title is cut to
300 and a speaker's name to 40, and the text of a record's segments holds at most 1,000,000. The white space of the
provider's text is therefore not kept as the provider wrote it.

What does not arrive:

- a meeting without a transcript of the provider's: the installation does not transcribe recordings itself;
- a Zoom meeting that has a transcript and no cloud recording, and anything of a recording but its transcript files;
- the transcript file that Google Meet writes to Google Docs, Calendar data, and participant e-mail addresses;
- anything a provider would send by itself: there is no webhook from a provider.

A recording or transcript removed at the provider does not remove the meeting from memory.

**Whose meetings arrive.** Zoom: the cloud recordings of the person's own Zoom account, the account that was
connected. Google Meet: the meetings the person organised. Two people who connect one provider account each get a
record of their own.

### Consent of a meeting account

The person confirms the installation's consent text (`meetings.consent_text`) when adding the source, and the
connection stores the consent version of that moment (`meetings.consent_version`). A pull that starts makes no request
to the provider when the person is no longer active or the stored version is not the current one: such a start
closes the connection and removes its tokens, or leaves it waiting for the person's confirmation. A pull that had
started before the change may run to its end; what it collects meets delivery's own check, which holds a meeting
under an outdated consent as it does for every connector, and which compares versions with a view of the settings
reloaded once a minute. Completing a sign-in and the request to revoke manage the access: they are not collection and
do not depend on the consent. A change of the consent text alone, with the same version, changes nothing for a
connection that exists.

Confirming again releases the meetings held for an outdated consent: they go back to delivery, which applies its usual
checks and takes the meetings of a receiving source only, so a paused source, or one stopped after an error, keeps
them waiting. The stored content of a held meeting can be removed seven days after the meeting was collected, not
after it was held: a meeting collected more than seven days before the confirmation may no longer be delivered.

### How far a connection reads

A connection reads by days of UTC, oldest first. Its first reading starts 30 days before the day the account was
connected. A day stays open until 24 hours after its end. A meeting goes through four steps, each on its own
condition:

1. **Listed**, by a run that reads the meeting's day. After the day closes, it is read until a run gets through all
   of it, and then no more: a Zoom recording that enters the provider's list after that is not seen.
2. **Examined**, in such a run, when memory has not yet collected or skipped the meeting and the run does not end
   first. While its day is open, a meeting that is not ready waits: it is still running, or a transcript is not
   finished, also when another one is. When the day closes, the wait ends.
3. **Staged**, when the examination gives a record, neither the run's item cap nor the daily item quota ends the run
   first, and the content differs from what the platform already holds for the connection.
4. **Accepted**: delivery's own outcome, separate from the three before: accepted, held or refused, as for every
   connector.

A transcript the provider finishes after memory collected or skipped the meeting, or left the meeting's day, may not
be collected: a limit of this release. Google Meet keeps conference records and transcript entries for 30 days, so a
connection that stood paused or broken longer loses what expired there.

### Reconnecting

Reconnecting is a new sign-in on the same source. Its completion starts a new reading: the next pull is a first
reading again, from 30 days before the new sign-in, on whichever provider account was authorised this time. A pull
that starts while a sign-in waits to be completed (at most 10 minutes) makes no request for meetings: its run ends
with `oauth_attempt_pending`, unless a check of the person or of the consent ends it first. A pull already running
stops by itself soon after the completion. The completion makes the source receive, a paused one too, only when the
authorisation passes its check and the stored consent is current, and leaves it stopped after an error or waiting for
the confirmation otherwise.

A reconnect has skipped meetings examined again, as far as its first reading reaches. When the completion itself makes
the source receive, the meetings the connection was holding go back to delivery. A delivered meeting is not written
twice while a current record of that person and meeting exists; a changed transcript adds a version of the same
meeting.

### Skipped meetings

A meeting that memory skips is counted by reason. The card shows the counts of the last 30 days: the skips that runs
recorded. A run abandoned before it recorded its details adds nothing; a run that failed after it recorded some adds
those; a meeting examined again is counted again; one run's count has an upper bound; no count names a meeting.

| Reason | Meaning | What to do |
| --- | --- | --- |
| `no_transcript` | no finished transcript when the day was left | turn on transcripts at the provider |
| `transcript_unreadable` | the transcript had no usable text or form | nothing; report it if frequent |
| `transcript_too_large` | above a limit of one meeting or of one record | nothing |
| `download_host_unlisted` | a download address that the product's rule for such addresses refused (Zoom only) | report it |
| `download_refused` | the provider refused this meeting's data | check at the provider who may download |
| `provider_gone` | the provider no longer has the data | nothing |
| `provider_unavailable` | this meeting could not be read by the time its day was left | reconnect to read it again |
| `field_invalid` | the meeting's id, start or record cannot be used | report it |

**The limits of one meeting.** Reading one meeting is given 20 seconds, 120 requests (redirects and pages included)
and 2 MiB of transcript, from at most 8 transcripts. A meeting whose transcripts cannot be read within them may be
skipped; reading it again by a reconnect may end the same way. One record holds at most 10,000 segments and 1,000,000
UTF-16 units of their text. Names missing from a Google Meet meeting are no skip: the meeting arrives without them.

### When runs succeed and meetings are missing

Two limits of progress, and how each shows to the administrator:

- A day whose reading meets the run's deadline (30 minutes) again and again before memory collects or skips a new
  meeting of it stays where it is. This shows as failed runs with the reason `deadline`.
- A daily item quota spent before every waiting meeting was staged leaves the rest for a later day. This shows as
  successful runs; the remedy is a larger quota.

To tell whether a connection spent its item quota on a day, add the `staged` counts of its runs that started since
midnight in the installation's time zone ([language and time zone](./configuration.md#language-and-time-zone)), the
day the runner counts by, leaving test runs out: a sum equal to the daily item quota the runner applies shows that the
quota was spent that day. That quota is the connection's own `daily_items` when it is a whole number from 1 to
100,000, else the installation's default
`integrations.connectors_daily_items` (the administrator API stores a larger number, and the runner then falls back to
the default). On a day whose midnight the time zone's clock skips, the platform's reckoning of that midnight can lie
an hour off: a known limit, not repaired. The panel's own counter covers the last 24 hours and is not that sum.
Whether the daily quota of megabytes was spent cannot be told from the runs API
(`GET /api/v1/admin/connectors/{id}/runs`) or the panel; the remedy is a larger quota.

Beside the connection's quota stands the person's daily upload limit (`limits.upload_daily`), shared with their own
uploads: delivery writes a meeting as its owner. When that limit is spent, the connection's staged meetings wait for
the next day (the connection's `last_error` is `upload_daily`). One meeting larger than the whole limit of megabytes
is held (`over_daily_budget`) when the refusal it meets is the one for volume; where the person's daily count of files
is spent first, that meeting waits like the others. A wait for a daily limit is not a promise of delivery: delivery
applies its usual checks when the meeting's turn comes. A first reading of 30 days spends that limit together with
the person's own uploads.

### Limits of this release

- A person has at most five connections of these kinds, in any state, those not started included; the limit of the
  sources that send to an address is separate.
- The connection's language is set at creation and cannot be changed afterwards: remove the source and add it again
  to change it.
- A Zoom meeting longer than a day can be missed.
- A reading of a day whose listing ends in `listing_too_large` (too many meetings, or too many pages) collects
  nothing; what earlier readings collected of that day stays, and the connection stops there. Pausing and resuming it
  tries the same day again and goes on when the listing then fits, while a reconnect begins a new first day, which
  lies after that day only when the day is more than 30 days old.
- What remains after a connection is deleted: see [removing a meeting account](#removing-a-meeting-account).

### Removing a meeting account

Removing the source on **My sources** (or deleting the connection in the panel) keeps the meetings already delivered:
they stay in memory as records of the person's space. The connection, its authorisation and tokens, its history of
runs and all its item rows, those of delivered meetings too, are removed with it; the stored bodies of its items go
later with the existing cleanup. The provider is asked once to revoke the access, and only when it can be: when the
stored refresh token can still be read and the kind is still available. A later connection of the same person to the
same provider account does not write an unchanged meeting a second time while a current record of that person and
meeting exists.

A person can also end the access at the provider at any time, which is the sure way: at Zoom by removing the app from
the apps added to their Zoom account, at Google by removing the application from the third-party apps that have
access to their Google Account. The organisation's administrator at the provider can remove the application itself,
which ends every connection made with it. The pulls of a source whose access ended this way fail; see
[trouble with meeting accounts](#trouble-with-meeting-accounts).

### Schedule and renewals

A connection pulls by its schedule, `policy.schedule_sec` (every 15 minutes by default, the shortest the kinds
allow); an administrator sets it in the panel. A pull that reaches the provider tries once to renew the access
token there. A pull that fails is recorded with its code. A connection can stop in `error` after a failure: at once
for some codes, for others when the counted failures reach `integrations.connectors_max_failures`.

When a connection has stopped, the person reconnects, or pauses and resumes.

### Trouble with meeting accounts

After a sign-in at the provider, or after the start of one, the page shows one of these texts:

| Reason | What the page says |
| --- | --- |
| `oauth_session_lost` | The sign-in at the provider was not finished in this browser. Sign in and start again. |
| `oauth_denied` | The provider did not give access. Start again and allow it. |
| `oauth_state_mismatch`, `oauth_pending_absent` | This sign-in is no longer valid. Start again. |
| `oauth_exchange_refused` | The provider did not complete the sign-in. Start again. |
| `oauth_provider_unavailable` | The provider gave no usable answer. Try again later. |
| `oauth_other_address` | Open the workspace at its main address and start again from there. |
| `oauth_app_missing` | Connecting this kind of account is not set up here, or the provider refuses the application. |
| `oauth_scope_missing` | The provider did not grant a permission this source needs. Reconnect and allow it. |
| `consent_outdated` | The consent text has changed. Read the current text on this page and confirm it. |
| `oauth_failed`, `status_conflict` | The account could not be connected. |

The return route gives any other refusal of the gateway as `oauth_failed`.

The codes of runs and of a connection's `last_error`, as the panel shows them:

| Code | Meaning | What to do |
| --- | --- | --- |
| `oauth_refused` | the authorisation at the provider can no longer be used; also when the stored authorisation or token is missing or cannot be read | the person reconnects, or pauses and resumes; if it comes back, check the application at the provider: the API is enabled and the permission is allowed |
| `oauth_app_missing` | connecting is not set up here, or the provider refuses the application | check that connectors are on, that `access.workplace_url` is set and that the client ID and secret are in the settings |
| `oauth_scope_missing` | the provider did not grant a permission the kind needs | the person reconnects and allows it |
| `listing_too_large` | the provider's list of one day's meetings is longer than a connection can follow | pause and resume to try that day again ([limits](#limits-of-this-release)) |
| `oauth_attempt_pending` | the account was being connected, so this run did not start collecting | none |
| `oauth_owner_inactive` | the person is not active: the connection was closed and its tokens were removed | none |
| `consent_outdated` | the consent version changed since the person confirmed it | the person confirms the current text |
| `rate_limited`, `vendor_unavailable` | the provider asked to slow down, or its answer reported a failure on its side | none while the connection is active: a later pull tries again |
| `vendor_refused` | the provider's answer was not the expected one, for example a refused listing filter | report it if it repeats |
| `deadline` | the run took longer than 30 minutes | none; see [when runs succeed and meetings are missing](#when-runs-succeed-and-meetings-are-missing) |
| `upload_daily`, `connector_daily` | the person's daily upload limit, or the connection's own daily quota, holds delivery | none: delivery tries again the next day |

The first four of these are configuration codes: a pull that ends with one can stop the connection in `error`, and the
card of a stopped connection offers "Pause" and "Reconnect". Two existing advices of the panel do not fit these kinds.
After `owner_inactive`, which delivery records when it closes a connection whose person is not active, there is no
other person to choose: the connection belongs to its person. After `config_invalid` raised for a cursor (the reading
position) that cannot be used, only a reconnect helps; for a configuration that fails its validation the panel's
advice stands. After `connector_not_active` the advice to resume needs the steps of the source's state first, such as
the person's confirmation of the current text.

The most likely way out for a person is "Reconnect" on the card. A source that keeps stopping after a reconnect
needs the administrator: the application at the provider, its permission and the four settings.

## A meeting transcription service

Any transcription service can deliver meetings to the memory through the REST API, as a service acting on behalf of
the meeting's organiser. The routes are in `contracts/openapi-ingest.yaml`; the item format is
`contracts/meetings/ingest-v1-base.schema.json`.

| Operation | Route | Purpose |
| --- | --- | --- |
| `meetingConsent` | `GET /api/v1/meetings/consent` | The current consent text and its version, which every meeting must carry |
| `checkMeetingParticipants` | `POST /api/v1/ingest/participants/check` | Shows, before sending, where the meeting will go and which participants the memory knows; writes nothing |
| `ingestTranscript` | `POST /api/v1/ingest/transcripts` | Takes one meeting: a closed record in the organiser's personal space |
| `reconcileTranscripts` | `GET /api/v1/ingest/transcripts` | Lists the meetings of a date that this service delivered, for a nightly comparison |
| `setIngestAccess` | `PUT /api/v1/ingest/access` | Changes the readers of a meeting the service delivered |

The service calls with a **service key** (`mem_s_…`) whose operations include `ingest_transcripts`, and names the
organiser in the header `X-On-Behalf-Of` (a login); `initiator` in the body must match it. Such a key can be issued
only while `access.obo_service_keys` is on (off by default; keys already issued keep working when it is turned off
again), and only with an address binding: the service's own address in the key's allowed addresses. The panel's
**Services** page has a **Connect a transcriber** block that creates such a service, for production (meetings go to
their owners' personal spaces) or for a test environment (meetings go to one team space only).

The routes are REST routes: on a default `internet` installation they answer `404`. They answer a service whose
address counts as internal, on an installation with `--profile internal-http` (see
[Where the routes answer](#the-essentials-in-one-minute)).

## Write your own connector

There are two ways to build a source of your own. A separate program that sends signed items to a `webhook`
connector needs no change of the product. This section describes the other way, a connector kind compiled into the
product's build.

Connectors are written against the SDK in `packages/connectors/src/sdk/`: the types, the manifest, configuration and
item checks, the errors, the log events, the webhook signatures and the conformance kit. The SDK is published under
the Apache License 2.0 (see `NOTICE`). It imports only its own files, Node.js built-ins, Ajv and ajv-formats. The
only files it reads at run time are the schemas of the connector contract, `contracts/connectors/schemas/*.schema.json`,
which are published under the Apache License 2.0 as well. `MEMORY_CONTRACTS_DIR` moves them: it names the parent
`contracts` folder, not `contracts/connectors/`, and the SDK then reads
`$MEMORY_CONTRACTS_DIR/connectors/schemas/*.schema.json`.

The files under `packages/connectors/src/` outside `sdk/` are part of the product and come under the product licence
(`LICENSE`): the registry of built-in kinds, the built-in connectors, the core egress client, the secret store, the
diagnostics writer and the other modules that run connectors. The integration templates in
`packages/connectors/templates/` are a separate module under the Apache License 2.0 (see `NOTICE`).

A connector is added to the product's own build: it is registered in `packages/connectors/src/registry.ts` and
compiled in. It imports the SDK of that build, by the package path (`@memory/connectors`, `@memory/connectors/testkit`)
or by a relative path into `packages/connectors/src/sdk/`, never from a copy bundled with the connector. The core
recognises a `ConnectorError` by the SDK instance that built it, so an error from a second copy of the SDK reaches the
core as `internal`, without its code or its Retry-After.

1. Define a stable kind and source IDs; keep the same ID when the same source item is delivered again.
2. Declare configuration, required secret names, outputs, outbound hosts and limits in the manifest.
3. Implement `test` and the capabilities you declare, such as `pull` or `parseWebhook`.
4. Use `ctx.http`, `ctx.secret` and `ctx.signal`; save small cursors through `ctx.state` (at most 16 KiB of JSON).
5. Run the conformance kit (`runConformance` of `@memory/connectors/testkit`) with synthetic fixtures, then register
   the module and test delivery through the gateway.

This illustrative pull connector emits one synthetic note and a cursor, with no credentials or external requests.

```ts
import type { Connector } from "@memory/connectors";

type Config = { text: string };

export const helloConnector: Connector<Config> = {
  manifest: {
    kind: "hello_note", sdk: 1, version: "1.0.0",
    title: "Hello note", description: "Emit one synthetic note",
    verified: "mock_only", scopes: ["instance"], produces: ["note"],
    capabilities: { pull: true },
    config: {
      type: "object", properties: { text: { type: "string" } },
      required: ["text"], additionalProperties: false,
    },
    secrets: [], egress: { hosts: [] },
    limits: { minIntervalSec: 60, maxItemsPerRun: 1, maxBytesPerItem: 4096 },
  },
  async test() {
    return { ok: true, code: "ok" };
  },
  async *pull(ctx, cursor) {
    if (cursor === "complete" || ctx.signal.aborted) return;
    yield { item: {
      type: "note", external_id: "hello-1", occurred_at: "2026-01-01T00:00:00Z",
      title: "Synthetic connector check", text: ctx.config.text,
    } };
    yield { cursor: "complete" };
  },
};
```

Keep fixture text synthetic and bounded by the declared limits. Do not change `occurred_at` on every retry in a real
source adapter: use the source timestamp so that unchanged deliveries can retain the same canonical hash.
Check unchanged delivery, cursor restart, cancellation, invalid configuration and refused network destinations.

The context provides no database handle or memory read API. Keep payloads out of logs and cursor state.
Outbound actions are not supported; the registry refuses a manifest that declares `capabilities.actions`.

**Host suffixes, an OAuth provider and skip reasons are for built-in kinds.** Beside `hosts`, a manifest's `egress`
may name at most two `suffixes`: lower-case public host names of at least two labels, with no address, no port and no
local name such as `localhost`. A request
host matches a suffix when it equals it or ends with a dot followed by it, so `us02web.zoom.us` matches `zoom.us` and
`notzoom.us` does not. A suffix must be a domain that one provider alone controls, never one under which others can
get names, such as a hosting or a shared domain. The code cannot check this: whoever reviews a kind checks it. The
registry accepts `egress.suffixes`, `oauth` and `skipReasons` only from a connector that is itself one of the
built-in connectors, so a pack cannot bring them. `skipReasons` are at most 16 distinct names of lower-case letters,
digits and `_`, starting with a letter, of at most 40 characters. A pull's `{ skipped: { reason } }` event says that
one meeting was skipped and gives no item; a reason outside the kind's list fails the run as `internal`.

## If something goes wrong

| Symptom or code | Where to look | What to do |
| --- | --- | --- |
| Hook returns `404` | Webhook setting, connector status, installation profile | Check the route ID, `integrations.webhooks_enabled`, the active state, and that the caller counts as internal |
| Hook returns `401` | Signature configuration | Check the exact raw body, the signed timestamp and the clock |
| `held: class_gate` | Target class and `data_class` | Choose a closed target or deliberately configure space-following delivery |
| `held: space_denied` | Space and run-as person | Restore legitimate write access or choose an authorized target |
| Connector status `needs_reconfirm`, `held: consent_outdated` | Current meeting consent | Have the owner acknowledge the current consent text |
| `egress_blocked:…` | Destination and network policy | Correct the host or explicitly allow the intended private network |
| `versions_unavailable` | Document version support | Keep the item held until versions can be kept, or deliberately choose `new_record` |
| `upload_daily` | Run-as person's upload budget | Wait until the budget resets; connector uploads share that person's budget |
| A Zoom or Google Meet source on **My sources** | The source's card; the run codes in the panel | See [trouble with meeting accounts](#trouble-with-meeting-accounts) |

Use a synthetic item when reproducing a failure, and record the connector ID, run ID and outcome code.
See also: [troubleshooting](./troubleshooting.md) and [configuration](./configuration.md).

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
