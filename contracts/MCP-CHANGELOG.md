# MCP contract: version history

The version number of the MCP contract `contracts/mcp-tools.json` (the tool catalogue) is `server.version`. The REST
contract `contracts/openapi-ingest.yaml` carries the same number in `info.version`; a version that changes only REST
says so. Tool outputs are strict (`additionalProperties: false`, closed enums). A client caches the tool listing for
up to 300 s, or until a long agent session restarts, and a client holding an older listing rejects a response with
new fields. A version that adds output fields therefore says "restart agent sessions". The note of the current
version is also in `server.protocol.notes` of `contracts/mcp-tools.json`.

## 0.57.0

CSV without a document converter. One new value of an answer field and corrected descriptions; no tool, argument or
answer field of MCP is added or removed. REST has the same new value, three new administrator routes and two new
answer fields.
Tool outputs are strict, so restart agent sessions after the upgrade: a session that holds the older tool listing can
reject an answer that carries the new value. The REST answers named below are closed schemas too: a client that checks
them against an earlier copy of `contracts/openapi-ingest.yaml` needs the new one. Both servers report the version
0.57.0 in `serverInfo.version` of `initialize`.

- `memory_read` can answer the value `office_text` in `metadata.conversion.route`: the memory's built-in CSV reader
  gives the text of the document. The route is fixed when the document is uploaded: a CSV uploaded while no document
  converter is configured keeps the built-in reader after a converter is connected. The value does not say whether any
  text has been obtained: a waiting or a failed document carries it too. A document read by the converter has no
  `route`. In REST the record status (`conversion.route` of `RecordStatus`) and the custodian's two record answers
  (`CustodyRecord.route`, `CustodyRecordText.route`) carry the same value. The server on the external host gives no
  `conversion`, as before.
- Without a document converter `memory_me` and `GET /api/v1/me` list CSV among the accepted formats: `text/csv` in
  `upload.accepted_mime`, `csv` with the kind `excel` in `upload.accepted_formats`. A CSV sent as `text/csv` goes to
  the built-in reader; the text it gives has numbered rows in row groups and no pages. A CSV sent as plain text or
  markdown is stored as text. An upload answered with `already_known: true` leaves the stored record and its route as
  they are, whatever type it declares. With a configured converter CSV is accepted like the office formats: by the
  administrator's list and the converter's fast mode. The external server does not list the accepted formats, as before.
- The descriptions of `conversion` and the help of `memory_read` speak of a built-in reader where they named the PDF
  reader alone. `failed` means that the current processing cycle ended without text, and `error_kind` says why:
  `converter_no_text` is also a CSV whose table is empty, `converter_gave_up` is processing that did not finish in its
  attempts, `open_check` is a check after extraction that found something or could not check the document.
- The descriptions of the field `actors` of `memory_correct`, of `memory_plan` and of its argument `correct` say
  "people" and "a person" where they said "assignees" and "an assignee". An `effect` of `correct_bulk` that shows the
  change of a name reads `Name “…” → “…”` in English.
- A meeting received without a title, over REST, through `memory_meeting_upload` or from a connector, gets the word for
  a meeting and the UTC day it started (in English `Meeting <date>`). The word follows the language stored with the
  meeting when that names one of the five interface languages, otherwise the settings of the installation.
- Texts of tools are corrected: `memory_upload` with its help and its answer fields `already_known`, `placed` and
  `note`, the two links to the original (valid for a limited time; `null` also when the file is not given to this key
  now), `agent_file`, the error code `open_check`; some Russian descriptions say the same in fewer words.
- The external server's tool list carries the corrected texts of the tools it serves. Its action `text_file` covers a
  file declared `text/markdown`, `text/x-markdown` or `text/plain`, its action `document` a file declared with any
  other type.
- The skill section of the server instructions names the usage skill 2.3.3.
- REST, the language of the keyword search: `GET /api/v1/admin/search-language` gives what both records databases
  apply, a rebuild that is accepted, running or stopped, a defect in the stored facts and the last result.
  `POST /api/v1/admin/search-language/rebuild` takes `configs` (one to three names of text search configurations) and
  the optional `check`. It saves the list and, when a records database does not apply it, starts a rebuild; with
  `check: true` it says what a start would do and writes nothing. The answer's `result` is `running` (a rebuild is open
  already, and this call saves nothing), `nothing_to_rebuild` or `rebuild_needed`. A `400` and a `409` with the code
  `conflict` name the reason.
- REST, stale vectors: `GET /api/v1/admin/models/vectors` gives the embedders that are `rebuilding` or `adopted` with
  the counts stored for them, whether a recomputation is requested, and the last stored progress. It writes nothing.
  When the state cannot be read, it answers `503` with the reason `vectors_unavailable`.
- REST, access from outside: each person of `GET /api/v1/admin/external/people` has the required field
  `personal_link`, the state of the person's live personal sign-in link and the number of live connections made
  through it, or `null` when there is none; the link itself is never given. `GET /api/v1/admin/external/team-links`
  has the optional field `limits`: the hourly and the daily threshold that pause a team link, the length of the pause
  in minutes, whether each threshold is counted from the number of people with access from outside, and that number
  (`null` when neither is counted). `limits` is left out when the thresholds cannot be read.
- REST descriptions and examples say what the server answers now: the accepted types and the examples of a refused
  upload (they name CSV), the open check of a document and the move to closed it can order (`open_check_fallback`),
  `placed`, `converter_configured` (address, login and password are all set), the file of a document for agents, the
  due dates of the space overview, the people and the due date of a meeting's decisions, the participants an organizer
  sees as not invited, the report on the open check, what a bulk retry leaves out, and the archived space in
  `details.archived`.

## 0.56.0

REST only: a person connects their own account at a meeting provider on "My sources". No MCP tool, argument,
description or answer field changes: agent sessions need no restart. Both servers report the version 0.56.0 in
`serverInfo.version` of `initialize`.

- The routes of `/api/v1/me/meeting-sources` serve a person in the workspace only, and each acts on the caller's own
  connection of a built-in kind with an OAuth provider. `GET` lists those kinds with whether
  each is available on this installation, the caller's connections with what the grant check finds and the meetings
  their pulls skipped in the last 30 days, the consent text and the limit of five connections. `POST` adds a
  connection as a draft. `oauth/start` gives the provider's sign-in address with a state valid for 10 minutes;
  `oauth/complete` exchanges the provider's code and answers the resulting status. `pause`, `resume`, `reconfirm` and
  `DELETE` act on the connection. When the kind is available, the provider is asked once to revoke the stored refresh
  token, when it can be read, after a removal and after a delivery that finds the owner no longer active makes the
  connection `revoked`. That request is a best effort: the provider may refuse it or not answer, and its outcome does
  not change the answer. A pull's start that finds the owner no longer active makes the connection `revoked` too,
  removes the stored values and asks the provider nothing. A completion asks the provider to revoke nothing, whatever
  its outcome: the tokens it does not store are dropped. A malformed answer of the provider is refused like one
  without a refresh token. The lengths of the bodies are counted in code points, as the schema counts them. A refusal
  of these routes names its cause in `details.reason`, a `400` of a field also the field's pointer in
  `details.problems`; the answers of authentication, of the person-only check, of the rate, of fail-closed and the
  `404` of an id are those of the whole API. Every answer is `no-store`.
- `sources_enabled` of `GET /api/v1/me/nav` is also present while such a kind is available or the caller has a
  connection of such a kind.
- The name a person gives a connection or a webhook source (`POST /api/v1/me/connectors`) is checked as sent and
  stored with the white space around it removed. A name stored before this version is not rewritten: the
  administrator's views give it trimmed, and the first change that sends that name back stores it so.

## 0.55.0

PDF without a document converter. One optional answer field, two new required REST fields and new descriptions; no
tool or argument changes.
Tool outputs are strict, so restart agent sessions after the upgrade: a session that holds the older tool listing
rejects an answer that carries the new field. Both servers report the version 0.55.0 in `serverInfo.version` of
`initialize`.

- `memory_read` answers `route` in `metadata.conversion` for a document whose text is read by the memory's built-in
  PDF reader: the value `pdf_text`. The route is fixed when the document is uploaded: a PDF uploaded while no document
  converter is connected keeps the built-in reader after a converter is connected. A document read by the converter
  has no `route`. The REST record status (`conversion.route` of `RecordStatus`) carries the same field. The server on
  the external host gives no `conversion`, as before.
- `CustodyRecord.route` and `CustodyRecordText.route` are new required fields of the custodian's two record answers
  with text: the route by which the document's text is obtained, chosen when the document is accepted. `pdf_text` is
  the built-in PDF reader (the text layer of the PDF; what it gives is plain page text); `null` is any other record,
  and a closed record before confirmation. The value does not say whether any text has been obtained: a document that
  is waiting or failed carries `pdf_text` too.
- The descriptions of `memory_upload` (and its help), of `upload.accepted_mime` and `upload.accepted_formats` of
  `memory_me`, and the REST section on accepted types say that PDF is always accepted: through the document converter
  when one is configured, otherwise through the built-in reader, which reads the text layer of a PDF and does not
  recognise pages that are pictures. Word, PowerPoint and Excel are accepted only with a configured converter and an
  administrator's choice. Processing is asynchronous and the text may be unavailable; while processing is pending the
  upload is not to be repeated, and a different file name can create another record. The external server's
  description of `memory_upload` carries the statements about the built-in reader, asynchronous processing, text that
  may be unavailable and the repeated upload; it does not list the accepted formats, as before. The meaning of its
  `document` action names PDF.
- The descriptions of `conversion` (`extraction_state`, `phase`, `position`, `profile`, `export_profile`) name the
  built-in reader beside the converter: a document of the built-in reader waits only as `queued`, its `position` is
  `null`, and its `export_profile` is always `DRAFT_UNCERTIFIED`. The Russian
  description of `memory_read` says more briefly that a pending document has no text yet.
- In the descriptions of `open_check`, `empty_text` is a document from which the memory obtained no readable text, and
  `partial_text` a document that could not be checked in full: whether agents can be shown only its extracted and
  checked text, the author sees in the workplace.
- `open_check.via: convert` names the stage: after the document's conversion. The full record of `memory_read` gives
  the whole `open_check` mark in any space. The help of `memory_open` sends the agent to the refusal's `hint`; where
  the author decides, the descriptions say the author sees in the workplace what can be done.
- The skill section of the server instructions names the usage skill 2.3.2.
- REST: the examples of a refused upload give the messages the gateway answers now ("This file type is not accepted.
  Accepted formats: PDF, text and markdown." and the advice for an older Excel spreadsheet), and the accepted types of
  a server without a converter include `application/pdf`. `upload.accepted_mime` and `upload.accepted_formats` of
  `GET /api/v1/me`, the file field of a document upload and the stage `converted` name PDF. "Check now" of the
  conversion queue, its count of waiting documents (`include_waiting`) and the converter's waiting group concern
  documents of external conversion only: a document of the built-in reader does not wait for the converter. Routes,
  arguments and codes are unchanged.

## 0.54.0

Quotation marks, descriptions and examples. No tool, argument or answer field changes: agent sessions need no
restart. One REST schema is corrected: numeric values in `facts` in the response to
`GET /api/v1/admin/alerts/host-facts` can include fractions. Strings and Booleans remain valid. Both servers report
the version 0.54.0 in `serverInfo.version` of `initialize`.

- The server instructions (sections `project` and `data`), the rule of the data markers and the descriptions of
  `memory_search.current_space`, of `instruction_like` of a `memory_search` hit, of `memory_read.content` and of
  `memory_list.readme` quote the lines they name with straight double quotes. The marker strings, project line and
  instruction prefix retain their literal values. The server on the external host quotes the same way in its
  instructions and in its descriptions of `memory_search.current_space`, `memory_read.content` and
  `memory_list.readme`, and its refusal of a reversed date range reads `The date “to” is earlier than “from”`. Both
  servers use this English refusal.
- The gateway quotes participant names in the response language in both ambiguous-participant refusals for
  `memory_meeting_upload` and REST meeting intake. The machine-readable signal is `details.participants_ambiguous`.
- The plan details for a person name the target space by its title in the quotation marks of the reader's language;
  `memory_plan` still gives the slug.
- Three REST descriptions quote names with curly double quotes, and so do six catalogue texts of the external access
  codes (`contracts/edge/error-codes.json`).
- The language note of the MCP contract and the REST descriptions of the language of answers (the document
  description, the `Accept-Language` parameter, the `Content-Language` header and the error schema) describe the
  language selection: for translated gateway messages, web application sessions use a language offered by the
  installation and selected through `Accept-Language`, with `locale.language` as fallback, on REST and `/mcp`. Agent
  keys use `locale.mcp_language` for translated gateway messages and MCP catalogue text. A preview key follows the web
  application rule on REST and the agent rule on `/mcp`. The system key, administrator command-line sessions and
  requests before authentication use the installation language; on the administrator health route, verified
  administrator session tokens, tool sessions included, use the reader-language rule for health details; the
  command-line provisioning run uses English. On `/mcp` the MCP catalogue, renderer labels and data markers follow
  `locale.mcp_language`. The external MCP server uses English. Codes, reasons and detail keys are
  language-independent. The `Content-Language` and `Vary` headers are not sent; the language values of
  `Content-Language` are unchanged.
- The descriptions of `POST /api/v1/admin/test-sessions`, `PUT /api/v1/admin/llm-gate/lease`,
  `POST /api/v1/admin/maintenance/search-outcomes`, `POST /api/v1/admin/org-review/digest`,
  `POST /api/v1/admin/org-review/{id}/expire`, the `NotImplemented` answer and the `is_agent` field of a
  transcript segment state what the route, answer or field does; the test-sessions description says that enabling
  `access.test_sessions` makes the `test_hooks` check fail and health is `degraded` unless a hard failure makes it
  `fail_closed`; the description of
  `details.participants_ambiguous` names the refusal it signals, and the description of the response of
  `PATCH /api/v1/admin/services/{id}` says that it lists every allowed property itself. The routes and their answers
  are unchanged.
- Further REST descriptions of routes, parameters and fields and the `$comment` of `server.response_detail` describe
  the present behaviour. The message of `400 system_key_removed` reads "This route does not issue system keys; for
  maintenance use an administrator session or the server command line (memory-admin), which issues and rotates the
  system key in basic mode". The routes, fields and codes are unchanged.
- The description of `key.client_kind` of `memory_me` says that `null` is a personal or extended key issued without a
  program, and that the program of a connection is the kind of its client in the signed edge anchors (a kind outside
  the list reads as `cloud_other`). The field and its values are unchanged.
- The open_check examples of `memory_remember` and `memory_space_create` use the phone number +1 202 555 0123, with
  the findings the open check gives for these texts. Examples are not in the tool listing. The REST example of
  `POST /api/v1/admin/open-check/test` gives the phone finding at 24, where the number starts.
- The Russian texts of the contract (`contracts/locales/ru/mcp-tools.json`): the `$comment` field is English contract
  metadata and is not served to agents. Its note says that every translated string corresponds to the current
  English source fingerprint.
- The REST contract describes optional host and backup reports, their missing results and the age of host evidence
  used by readiness. The host-facts schema declares numeric values as numbers, including fractions. The model gate
  description identifies the arbiter as a separate client and documents its service key in both modes. The
  descriptions of enabling `advanced` state the readiness requirement. `ClaimedClientKind` identifies
  `memory-acceptance` as reserved. The recheck and anchors draft descriptions give the available commands. Routes,
  field names and codes are unchanged.

## 0.53.0

REST only: the size of a request to the sign-in routes. No MCP tool, argument, description or answer field changes:
agent sessions need no restart.

- A request under `/api/v1/auth/` carries at most 64 KiB and is read whole before its route runs, before the Origin
  gate and the key check. A `GET` or `HEAD` without a body passes unread. A declared `Content-Length` over the limit,
  or a body that grows past it while it is read, is answered `413 too_large`. A `Content-Length` that is not a plain
  run of digits, a byte count other than the declared one, or a body that breaks off is answered `400
  invalid_argument`. In both cases the route does not run. Every other route under `/api/v1/*` keeps its limit.
- In `contracts/mcp-tools.json` the output of the example "A manager creates a team space" of `memory_space_create`
  names the space `crm-rollout-project`. Tool examples are not part of the tool listing an agent receives, so this
  changes nothing for agents.

## 0.52.0

The time of an event; what the page "Connect an agent" tells a person about the code for agents, and the name of a new
company link. The tools gain optional output fields and new descriptions: restart agent sessions.

- The descriptions of `memory_remember.occurred_at`, `memory_upload.occurred_at` and
  `memory_meeting_upload.started_at`, and the server instructions, say to send no time for
  what happens now and only an earlier moment the person named, as ISO 8601 with their UTC offset, never a guessed
  time of day; for both `occurred_at`, a day alone means its noon. What the memory does with the value does not change.
- `memory_me` answers `now`, the memory's current time in UTC, and `timezone`, its time zone as an IANA name
  (`locale.timezone`), with one text line. Through the edge both come the same way; an edge whose inner server does
  not export the zone gives no `timezone`. REST `GET /api/v1/me` answers the same two fields.
- `memory_remember` answers `occurred_at`, the event time stored for the record in UTC: the time passed, else the
  moment of saving, and for a record already in memory its own time. When the agent passed a time, the text has one
  more line naming the stored one.
- `GET /api/v1/me/external/factor` answers `issuer`: the name a new line of the code for agents gets in the
  authenticator app — `edge.mfa_issuer_label` as typed, or while it is empty the name of the system followed by
  "(agents)". A line set up earlier keeps its name.
- The refusal `factor_fresh_login_required` of `POST /api/v1/me/external/factor/enroll`, `/replace` and
  `/recovery-codes` carries `details.fresh_login_min`, how recent the workplace sign-in must be, in minutes, beside
  `details.login_path`.
- `POST /api/v1/admin/external/team-links` takes `name` as optional: absent, null, empty or only spaces, the link is
  named after the system (`locale.product_name`, else the software's name). A given name is kept as typed, and one
  that is not 1…100 characters of one line is refused with `link_name`. Existing links keep their names.

## 0.51.0

REST only: the code from an authenticator app at the workplace sign-in by e-mail and password, and a document saved
as a meeting by its owner. No MCP tool, argument, description or answer changes: agent sessions need no restart.

- `POST /api/v1/auth/local` takes `otp`, a code of the second factor (six digits or a recovery code). It answers
  `401` with `reason: otp_required` when the code is needed and `reason: bad_code` with `server_time` when it is wrong
  or used, and `403` with `reason: totp_setup_required`, a `setup_ticket` and `expires_at` when the password is right
  but a second factor must be set up first. `POST /api/v1/auth/local/factor/start` begins that setup with the ticket,
  and `POST /api/v1/auth/local/factor/confirm` confirms it with the first code, returns the ten recovery codes once and
  signs the person in.
- A person's own factor, in a workplace session of an e-mail-and-password account: `GET /api/v1/me/local-factor`, and
  `POST` on `/setup`, `/replace`, `/confirm`, `/recovery-codes` and `/disable` under the same path.
- `GET /api/v1/admin/local-accounts` gives each account `factor` (`state` `active` or `setup_required`, `since`) when
  there is one to show; `POST /api/v1/admin/local-accounts/{id}/factor/reset` resets it, ends every session of the
  person and keeps the password.
- `GET /api/v1/records/{id}/as-meeting` answers the owner of a document that reads like the record of a meeting with
  the offer and the state of its conversion, and the reader of a meeting made from a document with its source
  document; `POST` on the same path saves the document as a meeting, and `POST /api/v1/records/{id}/not-a-meeting`
  dismisses the offer for this version of the document. `GET /api/v1/records/status` takes `with=meeting` for the
  offer on the rows of the records list. Only a person's workplace session calls them.

## 0.50.0

REST only: the people import and the name a card takes from the company directory. No MCP tool, field or text served to
agents changes: agent sessions need no restart.

- `PUT /api/v1/admin/people` stores `attrs.name_source: people_import` on every card it writes. The name and the
  department of such a card are the import's: a later sign-in does not take them from the directory. On a card a
  sign-in created and the import never wrote, a sign-in through the directory, or through the identity provider while
  the directory is connected, takes the full name and an empty department from the directory entry, with the audit
  event `admin`, `op: person_name_changed` (the changed fields, without their values).

## 0.49.0

`memory_project_create` takes `members`, the colleagues' e-mails: a person with an account joins at once, a person of
the company directory joins at the first sign-in, other addresses are skipped; the answer gives `members_requested`,
`members_added`, `members_invited` and `members_unknown`. Outside, `members` takes at most 20 addresses and needs the
action `project_members` besides `project_create`, and the answer gives `members_requested` only.
`memory_meeting_upload` takes `project`, a project of the uploader to mark the meeting with (the warning
`project_not_marked` when it is not theirs; the answer of a marked meeting ends with who hands its decisions to the
project), and `check_only`, which checks the named participants and saves nothing (mode `checked`). Outside, its
answer gives the meeting's `id` and `path`, and each participant keeps `status` while `edge.meeting_statuses` is on,
up to 300 participants a person a day (over that the warning `participant_statuses_limit`). `memory_upload`: the
`occurred_at` text asks for the document's own date and says which date is taken without it (a full `date:` or
`created:` in the front matter of a Markdown or text file, else a date found in the content after processing, else the
day of upload); a file uploaded again into another space answers with a `note` naming its home path and space and saying it
is one record now shown in both. `memory_list` lists records placed into a space with their home path and the new
entry field `home_space`, and its text line adds "placed here from <slug>". A hit of `memory_search` has
`summary_line`, the document's one-line description; the texts of `memory_search` and `memory_read` show "saved
YYYY-MM-DD" after the record's own date when the days differ. Outside, up to 16 upload links of a connection and 32 of
a person wait for their files at a time; a request for a link over a cap is refused with the new code
`upload_links_limit` (`details.limit`, `retry_after`), and an upload that meets another file of the person being
written answers `busy` and keeps its link. `skills/get` carries the `ttlMs` and `cacheScope` of `skills/list`; the
external part serves the signed skill through resources and the skills extension once every file of its archive is
verified at start. The memory skill 2.3.0; the skill section of the instructions names it and tells a program that
lists this server's skill to skip it and offer no copy. New answer fields and inputs: restart agent sessions.

## 0.48.0

The memory skill 2.2.0: its rules now hold for an agent connected over the external address as well — what a tool
missing from the list means, a write answered `call.state: accepted` and `memory_status`, a record saved closed
(`saved_closed`), uploads with a one-time link, search, links to records (`record_links.base`) and the
refusals of the external part. The skill section of the instructions names 2.2.0. Outside, the instructions now name
the version of the skill the external part serves, say that its reference files are in the archive, ask an agent
whose program keeps skills in files to offer it once, and give the archive in the line `Skill archive: <address>`, as
inside. Outside, the description of `memory_me` names the fields of its answer there, the description of
`memory_upload` says that the formats and the size limit are not listed in advance, the description of
`memory_search` says that `hybrid` and `semantic` there are carried out with the memory's inner server and that, when it
cannot answer, the search runs as `keyword` and `notes` says why, and the description of `memory_list` says that there
is no `/people/<login>`. Outside, the answer's `mode` of `memory_search` may be `hybrid` and `semantic`, as inside.
Outside, `memory_me` gives each space `can_write` — whether this connection can save a new note or file there — and
marks each space line of its text `can write` or `read only from outside`; it shows no role of the person in a space.
Inside, no MCP tool, field, value, code or route changes: agent sessions need no restart; an agent session connected
over the external address starts again to read the new answer schemas of `memory_search` and `memory_me`.

## 0.47.0

Wording only: nine Russian field descriptions in the output schemas of five tools
(`contracts/locales/ru/mcp-tools.json`) are reworded, and the REST description of
`BackupsReport.last.consistent` says "older backups" for backups without `manifest.txt`. No MCP tool, field, value,
code or route changes: agent sessions need no restart.

## 0.46.0

The gateway's own agent sign-ins are removed (the built-in sign-in server and the sign-in through the identity
provider inside); agents connect through the external part. No MCP tool or field changes: agent sessions need no
restart; a new session reads the new skill section. Personal and service keys on `/mcp` are as at 0.44.0.

- The skill section of the instructions names the skill `prisma-memory` 2.1.2: outside, every space shows the role
  `reader`, which is not a limit on writing there (`memory_me.writing` and the tool list say whether the connection
  writes).
- `GET /api/v1/admin/external/team-links` gains `waiting`: the client kinds whose company address the product makes
  only once the second-factor mode in force is `required` (`contracts/edge/links.md`, section 17).
- A settings save that would take the second-factor mode in force below `required` while a live company address of
  such a kind made by the product exists is refused (`400 invalid_argument`, problem code `mfa_needed_for_root_links`
  on `edge.mfa_mode`, naming those addresses).
- Under a lower mode the panel refuses to unblock or reissue such an address, or to give an address made by the product
  such a kind (`PATCH`, `…/reissue`, `…/unfreeze` of `/api/v1/admin/external/team-links/{id}`:
  `409 mfa_needed_for_root_links`); a reissue keeps the address the product's.
- These answer the unknown-path `404`: the protected-resource metadata (both paths), the authorization-server
  metadata, `/oauth/authorize`, `/oauth/authorize/continue`, `/oauth/token`, `/oauth/revoke`, `/oauth/register`,
  `GET /api/v1/me/oauth/tx/{id}`, `POST /api/v1/me/oauth/consent`, `GET /api/v1/me/connections/config` and the three
  routes under `/api/v1/admin/agent-auth`. Their schemas and the error codes `oauth_tx_gone`, `oauth_tx_decided`,
  `oauth_fresh_login`, `oauth_csrf`, `oauth_person_inactive` and `oauth_session_ended` are gone.
- A `mem_oat_` token or a JSON Web Token gets `401` on every route; the `401` of `/mcp` carries a bare `Bearer`
  challenge.
- The `agent_auth.*` and `oauth.*` settings are retired: each item of `GET /api/v1/admin/settings` for one carries
  `retired: true`; a write that would change one is refused through every door (`400 invalid_argument`), a write that
  repeats the stored value passes.
- `GET /api/v1/me/nav`: `oauth_enabled` is always `false`. `PUT /api/v1/admin/settings`: `oauth_connections_revoked`
  is always `0`. The health check `oauth` is always `ok`.
- Connections of the origins `keycloak` and `builtin` are revoked once by the upgrade and stay in the history.
- `server.auth` of the MCP contract names API keys only.

## 0.45.0

No tool in `contracts/mcp-tools.json` changes. Two changes:

- REST: the answer of a settings save (`PUT /api/v1/admin/settings`) gains `advice` — in the basic mode, the reasons
  of the advice kind present when the save went through (`code`, `title` in the caller's language, `keys`). The audit
  record `settings_update` carries the same codes and keys. In advanced these reasons refuse the save as before.
- The external server: where an administrator sets `edge.record_link_base`, `memory_me` gains `record_links` (`base`,
  the address of the workplace) and the instructions gain one line on showing records as links. Without the setting
  every answer is as at 0.44.0. An agent connected from outside sees the new field after its session restarts.

## 0.44.0

REST only: sign-in from outside without a directory. No MCP tool, field or text served to agents changes: agent
sessions need no restart. Where the signed edge anchors say `password_source: directory` (or say nothing), every
answer below is as at 0.43.0 apart from the new fields.

- `POST /api/v1/me/external/agent-password/reveal` and `POST /api/v1/me/external/agent-password/renew`: the person's
  password for agents — made at the first show, renewed on request (a renewal ends the person's outside sessions,
  grants and connections). Only where the anchors say `password_source: agents`; elsewhere `404`. The value is only in
  the answer (`Cache-Control: no-store`).
- `GET /api/v1/me/external` gains `password_source` (`directory` or `agents`) and, in agents, `agent_password`
  (`exists`, `created_at`, `login`; never the value). `notices[].kind` may be `agent_password_renewed`.
- `GET /api/v1/admin/external/people`: each item gains `admitted_by`, `agent_password`, `inside_seen_at` and `factor`
  (`set` or `none`). Without a directory, `…/{id}/disable` leaves an off row for a person without a row, and
  `…/{id}/enable` admits a person (`first_confirm = admin`) and confirms the account state at once.
- `GET /api/v1/admin/local-accounts` gains `password_source` and per item `outside`; without a directory, switching an
  account off switches its access from outside off too.
- `GET /api/v1/admin/external/status` gains `password_source`, `admit_default`, `idle_days`, `personal_rule` (`sso` or
  `local`) and, while the rule is `local`, `personal_admins` and `personal_you`.
- `POST /api/v1/admin/personal-admins` and `DELETE /api/v1/admin/personal-admins/{login}` (admin listener): confirm or
  end a personal administrator while the directory is not enabled and the mode is basic.
- `Error.code` may be `personal_admin_self`, `personal_admin_not_ready` or `directory_present`.

## 0.43.0

REST only: the gate of sign-in and writing from outside waits for less. No MCP tool, field or text served to agents
changes: agent sessions need no restart.

- `GET /api/v1/admin/readiness`, `gate[].failed`: no flag gives `setting_e5_hostile_bridge` in either mode; the
  confirmation `e5_hostile_bridge` is still accepted by `POST /api/v1/admin/security-attestations` and listed. In
  basic, `setting_alerts_mail`, `setting_alert_recipients` and `alert_mail_stale` are no longer given; advanced gives
  them as before.
- `gate[].warnings[].id` may be `alert_mail` (basic, sign-in and writing): alert e-mail does not work, so alerts are
  shown only in the panel. A reader with a closed list of ids treats an unknown id as a warning.
- `POST /api/v1/first-run`: when the first administrator is written and `admin.alert_recipients` is empty, a login that
  is a deliverable address becomes the list, with a `setting_change` event of the key (`by: product`).

## 0.42.0

REST only: sign-in from outside opens with its defaults. No MCP tool, field or text served to agents changes: agent
sessions need no restart.

- `GET /api/v1/me/external` gains `external` — `on` while sign-in from outside is open, `off` while it is not and the
  installation is linked to an external part, `none` otherwise; the same for every caller — and `writing`, true while
  sign-in is open and writing from outside is switched on with at least one action. A reader that meets neither field
  reads `external` from `login_enabled` and `writing` as false.
- The Codex command in `programs[]` no longer passes `--oauth-resource`.
- `PUT /api/v1/admin/settings` may answer `also_changed` — the settings the product saved together with the batch (a
  batch that opens sign-in from outside also opens writing from outside, once per installation) — and
  `writing_not_opened` — `[{ code, title }]`, why writing could not be opened with it.
- `GET /api/v1/admin/external/team-links`: a company link the product made while sign-in from outside is on has
  `issued_by` equal to `product:default`; no new field.

## 0.41.0

REST only: company links. No MCP tool, field or text served to agents changes: agent sessions need no restart.

A team link can be a company link that employees see (`staff_visible`): the workplace shows every employee whose
access from outside is on the ready address of that kind of agent.

- New route `GET /api/v1/me/external/agent-addresses`: `{ items: [{ kind, client_id, url }] }`, the clear MCP address
  of the company link of each kind, with `Cache-Control: no-store`; `403 external_not_allowed` with `details.reasons`
  while the person's access from outside is not on.
- `GET /api/v1/me/external` gains `personal_links` (the new setting `edge.personal_links`, default off) and `agents`
  (the kinds of agent the person may connect, the names of organisation connectors, whether a company link gives an
  address — never the address itself). `has_address` is true only when the addresses route really gives that kind an
  address: the sealed code opens with the keys the gateway holds and the address can be built.
- `POST /api/v1/me/external/link` and `POST /api/v1/me/external/link/reissue` refuse with `403 personal_links_off`
  while personal links are off; links issued earlier keep working.
- Panel team links: `staff_visible` in the body of create, change and reissue (a reissue without it keeps the link's
  value) and in every row and answer; `client_ids` in each client kind; `409 team_link_staff_exists` for a second
  live company link of a kind; `409 link_state` with `details.reissue_required: true` for a change that turns
  `staff_visible` on. In the list, a company link also carries `address_available` (false — its sealed code does not
  open with the keys the gateway holds, so employees get no address until it is reissued). A reissue into an
  organisation connector sends no sealed code to the database.
- A client listed in `edge.disabled_clients` is offered to nobody: not in `agents`, not in the addresses (a kind takes
  its next enabled client) and not in the panel's `client_kinds`; a kind with none left is not offered and is
  `400 link_client_kind` in the panel. `programs[]` is unchanged.

## 0.40.0

REST only, and only descriptions. `GET /api/v1/me/external/notices` never lists the notice kind `optin_enabled` ("you
turned on access from outside"), stored rows of it included: access from outside is on by the group rule, so it says
nothing new; the count of new banners in `GET /api/v1/me/external` counts only what that list shows.
`POST /api/v1/me/external/enable` still queues that notice with its e-mail, and its description now says so. No route,
parameter, field, schema or MCP tool changes. Outside these files, texts served to agents say "agent" where they said
"program" or "app", with the same code, status and meaning: the refusals `external_access_off`, `client_disabled`,
`mfa_login_required`, `consent_required` and `connection_invalid` (`contracts/edge/error-codes.json`), and the
`error_description` of the built-in sign-in for `invalid_client`, `invalid_redirect_uri`, `invalid_client_metadata` and
for `temporarily_unavailable` of dynamic registration over the limits `per_day_net`, `per_day_trusted`, `per_day` and
`max_clients`. Agent sessions need no restart.

## 0.39.0

REST only. No MCP tool or text served to agents changes: agent sessions need no restart.

The workspace sign-in can close the directory password: the new setting `ldap.password_login` (default `true`) set to
`false` while sign-in through the identity provider is on leaves only the identity provider's button on the page.
`GET /api/v1/auth/methods` then answers `ldap.enabled: false` with empty `domains` (the shape is unchanged, so an older
sign-in page reads it safely), and `POST /api/v1/auth/ldap` refuses with `403` and the new code
`ldap_password_login_off` before the directory is contacted: no failure is counted and no session is issued. The sign-in
from outside keeps checking the directory password as before.

Descriptions only: the header `X-On-Behalf-Of`, the property `system` of a person's identities and `basis_source` of a
role assignment now say what their values are: identifiers of the systems an installation may record identities (or the
basis of an assignment) from, none of which an installation needs; `other` is any other system. No value is added,
renamed or removed. The description of `GET /api/v1/admin/audit/archive/{partition}/{part}` now says where the title
and hint of the alert `audit_archive_download_mismatch` come from in a language other than English:
`contracts/locales/<lang>/audit-codes.json`, Russian included; the code catalogue `contracts/edge/audit-codes.json`
holds English only.

## 0.38.0

A finding of the open-data check in a shared open space no longer refuses a new record (contract
`contracts/edge/calls.md`, 11). A note or document of a person's own key headed for an open team, project or `org`
that the check finds something in is saved closed in the author's personal space (`class: closed`, `space` — the
personal one, `open_check.result: closed`), with the intended space kept on the record as a mark; nothing appears in
the shared space. A document through the converter whose text fails after conversion is moved there, the original to
the closed storage. "Not checked" (the check busy, out of time or failed) stays the refusal, nothing saved. Moves
(`memory_promote`), connectors, services, new versions and meeting hand-overs keep the refusal. The texts of
`memory_remember`, `memory_upload` and the `open_check` error say so; the skill `prisma-memory` is 2.1.0 (its
`references/open-check.md`). **Restart agent sessions** after the deployment.

A new tool `memory_project_create` (contract `contracts/edge/calls.md`, 9.8) creates a project space of the open class
owned by the caller, without other members: the person adds colleagues in the workplace. The name, the description and
the slug pass the open-data check as for `memory_space_create`, and `limits.projects_per_person` applies. For agents
inside the setting `access.agent_project_create` decides: `workplace` (the default) refuses the call with
`human_confirmation_required` and the workplace section where the person creates the project, `allow` creates it.
`memory_manage` gains the action `project_create`. From outside the slug always gets a random suffix, taken or not, so
the answer never tells whether a slug is in use.

REST, for the administrators: the pause of calls from outside (contract `contracts/edge/calls.md`, 13.2).
`GET /api/v1/admin/external/paused` lists the people whose calls from outside are paused (newest first, at most 200),
and `POST /api/v1/admin/external/people/{id}/resume` lifts the pause: the connections work again, the counters start
from zero and the person gets a mail. The workplace answer `GET /api/v1/records/{id}/readers` gains the field
`written_from_outside`: `{program}` when a call from outside wrote the record (the program's title, `null` when no
longer known), `null` otherwise, and `intended_space`: `{slug, name}` of the shared space the open-data check kept the
record out of (to its author only), `null` otherwise.

## 0.37.0

REST only. Sign-in links (`contracts/edge/links.md`): a person in the workspace reads, issues and reissues their own
link (`GET` and `POST /api/v1/me/external/link`, `POST /api/v1/me/external/link/reissue`); an administrator in a
personal session manages team links on the administrator listener (`/api/v1/admin/external/team-links`: list with the
client kinds of the anchors, create, change, reissue, freeze, unfreeze, remove) and revokes a person's own link
(`POST /api/v1/admin/external/people/{id}/link/revoke`). The clear link is answered once, by the
call that draws it. No MCP tool, output schema or text changes: agent sessions need no restart.

## 0.36.0

A shorter `memory_search` answer for agents. With `access.mcp_response_detail` = `lean` (the default), the
structured answer no longer carries:

- `score` in any hit: the order of the hits is the ranking;
- `space` in a hit whose home space is the one space named in `filters.space` (`me` and `org` included): the field
  would repeat the request. Without `filters.space`, and on a hit placed in that space from another one, `space` stays.
  The home space is also the second segment of the hit's `path`.

The full answer (`full`), REST and the workplace keep both fields. The canonical output schema is unchanged; the
served lean schema no longer requires `score` and `space`, and their descriptions say when they are present.

Interface languages. No MCP tool or text changes for them: tools and instructions stay English, with the Russian copy
for `locale.mcp_language` = `ru`. The REST answers of the sign-in methods (`/api/v1/auth/methods` and
`/api/v1/admin-auth/methods`) carry the `locale` object (`UiLocale`): `language` (`locale.language`), `timezone` and
`supported` (`locale.languages`, the interface languages the installation offers). The interface language codes are
en, ru, de, es and fr.

The name of the system (REST). With the setting `locale.product_name` set, the `locale` object of both sign-in
methods answers carries `product_name`, a field `UiLocale` already declared; with the setting empty both answers stay
as they were. The common subjects of the mail journal (`GET /api/v1/admin/mail`) carry that name and are in the
language of the reader of the journal. No MCP tool, field or text changes for this part: agents keep the software's
name.

“My sources” in the workspace (REST): `GET` and `POST /api/v1/me/connectors`, `DELETE /api/v1/me/connectors/{id}`,
and `POST /api/v1/me/connectors/{id}/webhook-secret/rotate`, `…/pause`, `…/resume`, `…/reconfirm`. A person in the
workspace manages their own signed webhook sources, whose items go to their personal space as closed records.
`GET /api/v1/me/nav` has the field `sources_enabled` while the installation takes deliveries from sources.

Setup mode (REST, admin plane): `GET /api/v1/admin/setup-mode` (the state), `POST /api/v1/admin/setup-mode/close`
(optional `revoke_system_keys`; the answer adds `closed` and `system_keys_revoked`) and `POST /api/v1/admin/setup-mode/open`
(1 to 72 hours, an administrator in a personal session only). `POST /api/v1/first-run` answers `setup_mode` when it
opened it. New error codes `setup_mode_advanced`, `setup_mode_extend_refused`, `setup_mode_closed` and `last_admin_role`
(`DELETE /api/v1/admin/grants/{id}`, and the reason of a people import row). No MCP tool, field or text changes for this
part.

`contracts/openapi-ingest.yaml` shares the version number. Restart agent sessions so that clients fetch the new tool
listing and output schemas.

## 0.35.0

The first public version.

- Server id: `prisma-memory`. MCP clients choose their own connection names.
- Outputs are strict. A client that connected before the deployment must restart agent sessions so that it fetches
  the current tool listing.
- Texts are English by default: tool titles and descriptions, schema descriptions, instructions, resources and
  prompts. With the setting `locale.mcp_language` = `ru`, the gateway serves the Russian texts of
  `contracts/locales/ru/mcp-tools.json` over the same schemas; names, schemas, codes and limits are shared.
- The REST contract is `contracts/openapi-ingest.yaml`, titled "Prisma Memory · Gateway REST API". It is served on
  `/api/v1/…` by the same gateway that serves MCP on `/mcp`.
- The project line of the instructions reads «Project memory: space <slug>».
- Audit actor labels are English display labels, for example "me".
- Examples use reserved domains (`corp.test`, `example.com`) and made-up names.
