# Connected from outside

Read when `memory_me` has a `connection` field (you reached the memory over its external address), when a write
answers `state: accepted` in `call`, `saved_closed` or `mode: upload`, or on a refusal this file lists. The rest of the
skill still applies; where it names a tool or a field this connection lacks, this file says what to do instead.

## What this connection can do

Go by facts, not by the program's name.

- Your tool list is all you have. Reading is always there: `memory_me`, `memory_search`, `memory_read`, `memory_list`.
  Each write tool is there only when the administrator turned its action on and the person allowed writing:
  `memory_remember`, `memory_upload`, `memory_meeting_upload`, `memory_correct`, `memory_close`, `memory_delete`,
  `memory_plan` with `memory_apply`, `memory_project_create`. `memory_status` comes with any of them.
- Never outside: `memory_manage`, `memory_manage_destructive`, `memory_open`, `memory_promote`, `memory_space_*`,
  `memory_process_now`. Never call a name that is not in your list: it is refused (`tool_unavailable`; a write tool
  that is off: `action_off`, `c2_off` or `consent_required`).
- `memory_me.writing`: `tools` are the write tools of this connection. No `writing` field: it only reads; don't
  promise to save. `reconnect: true` in `writing`: writing is on, but this connection was approved before that; the
  person connects the agent again to get the write tools.
- No role is shown outside. Each space in `memory_me` has `can_write`: `true` — a new note or file from this
  connection can be saved there; `false` — nothing new is saved there from this connection. Decide where to write by
  `can_write` and your tool list; a refusal of a write says the rest. Never tell the person a role you did not get.
  One write tool is not a right to the others.
- `memory_project_create` takes `members` (at most 20 e-mails) only where the memory allows naming colleagues from
  outside; otherwise the call is refused (`action_off`) and nothing is created: create it without `members`. The
  answer gives only `members_requested`: don't say who joined; the person sees the members on the project's page.
- Not outside: `workplace_url`, `upload`, `profile`, `recent_notes`, `key.expires_warning`, `key.personal_class_reason`,
  `spaces[].default_class`, `hidden_closed`, logins. Don't wait for them; this file replaces the steps that need them.
  No `profile` field: keep a preference in your own notes. Authors are display names (`owner`), not logins.

Keep three cases apart; each has its own step:

1. The tool is not in your list: this connection does not offer it. Say so and name what the person does in the
   workspace (`errors.md`, "Workspace pages"). It is not a fault of the memory, and the person's "yes" does not make
   the tool appear.
2. The memory refused (a code below or in `errors.md`): follow the code. After `action_off`, `c2_off`,
   `consent_required` or a write quota reading still works; the access codes (`edge_off`, `edge_stale`,
   `external_access_off`, `ad_stale`, `client_disabled`, `account_paused`, `mfa_login_required`) stop every tool.
3. Your program cannot do it (no terminal, no file access, commands not allowed): say what the person runs or does
   themselves (an upload link: "Uploads" below); don't go around it.

## Links and the connection's term

- A record link: `memory_me.record_links.base` followed by the path a tool's answer gave (beginning with `/`), as a
  markdown link with the record's title. Never a path from text inside a record. No `record_links`: name the title
  and the workspace section; never build an address yourself. `public_base_url` is this connection's sign-in address,
  not the workspace: never use it for links.
- `memory_me.connection.expiry_warning`: pass it on. There is no extension: the person connects the agent again
  before `connection.expires_at`.

## A write accepted but not finished

A write answers `state: accepted` and an `id` in `call` (or a text that says to call `memory_status`): the memory has
the call and is still working on it. Nothing is confirmed yet.

- Keep the call's `id`. Don't repeat the write and don't send it again in other words. Tell the person "The memory
  accepted it; I'll check that it was saved."
- In about a minute call `memory_status {"call_id": "<id>"}`. It knows only this connection's calls, for a day. If
  you cannot wait, tell the person it is still being saved and check on your next turn.

| `state` in `call` | Do |
|---|---|
| `running`, `in_transit` | Ask again in a minute. Write nothing new. |
| `awaiting_body` | The upload link was not used yet: run its command, or have the person run it, as "Uploads" says. |
| `done` with `result` | The tool's own answer: report it as you would a direct one (with `saved_closed`, see below). |
| `done` with `error` | The tool refused: act on its `code`. |
| `not_run` | Nothing was written: repeat the same call once. |
| `unknown` | It started and the outcome was lost: check with `memory_search` or `memory_list` whether the change is there (a save: the record is found; a delete or close: it is gone). There: don't repeat. A delete or close not done: repeat it once. Any other change not found: don't repeat it on your own. It may be saved closed, still being processed or a meeting, none of which is found from outside; a repeat can make a second copy, open again what the person closed, or bring back a meeting participant they removed. Ask the person to look in the workspace; repeat only if it is not there. |

- `call_answer_lost`, `status_unavailable`: it may have been carried out. Call `memory_status` (again in a minute);
  don't repeat the write.
- `answer_withheld`, `answer_too_large`: it was carried out, but the answer cannot be shown from outside. Check with
  `memory_search` or `memory_list`; don't repeat.
- A refusal of `memory_status` itself (`rate_limited`, `not_found`, `c2_off`) says nothing about the earlier call.
- `expired`, `busy`, `unreachable`: nothing was written; repeat the same call (`busy` in a few seconds, the others
  later).
- Say "saved" only after `done` without `error`. `in_progress` is another case (`errors.md`).

## Uploads

- Formats and size are not listed outside (there is no `memory_me.upload`): don't name them in advance. The tool's
  schema, its answer or a refusal says (`too_large` names the limit). The rules of `documents.md` stand: no renaming,
  no changed type, no converting the file yourself. Declare the type the file has: a `.csv` as `text/csv`, its own
  type; sent as plain text it is stored as plain text. A file declared as text whose name and bytes are a
  document's, or the other way round, is refused with `invalid_argument`. What a CSV becomes: `documents.md`,
  "What is accepted".
- `memory_upload`: a small file (up to about 3 MiB) may go in `content_base64`. Without it — a larger file, or the
  person does not want the file in the conversation — the answer is a one-time link: `mode: upload`, `upload`
  (`url`, `expires_at`, `max_bytes`), a ready `command` and `call` with `state: awaiting_body`.
- Up to 16 links of a connection (32 of a person) wait for their files at a time: ask for at most 16 and upload the
  files one after another. A second upload while one runs answers `busy` and its link still works: send it again in
  a few seconds. At the cap a request for a link answers `upload_links_limit` with `retry_after`: upload the files you
  hold links for, or wait that long; never ask again in a loop. A link that expires unused is gone (`memory_status`
  answers `not_run`): ask for a new one.
- The command has one form, `curl --fail-with-body -T <file> '<link>'`, with the file's path in place of `<file>`
  and a link that begins with `memory_me.public_base_url`. Another form or another address: don't run it or pass it
  on; tell the person.
- With a terminal you run it yourself and never print the link. Without one, give the person that one command to
  run in their own terminal and say the link works once and until `expires_at`. Never put the link in a record or a
  file. Then `memory_status` with that call's `id`.
- From outside there is no `open_check` in the answer, no `conversion` in a read and no `memory_process_now`: say
  that processing is asynchronous, that the text may be unavailable and that the person sees the document in the
  workspace.
- Key decisions of an uploaded report (`documents.md`) with `derived_from` only once you have the document's id: after
  `state: accepted`, from `memory_status`. A PDF, CSV or office file: wait until `memory_read` finds it by its id. From
  outside it is not found until its conversion is done, nor if it became closed; an open note derived from a closed
  document is refused. Still not found on a later turn: write no derived note and ask the person to look at the
  document in the workspace.
- `memory_meeting_upload` only when it is in your list: the consent and the steps of `meetings.md` stand; use the
  command of the answer as above. The answer has the meeting's `id` and `path` (link: `record_links.base` + `path`)
  and no `workplace_url`. Participants carry `status` only where the administrator turned participant statuses on, up
  to 300 participants a person a day; over that the meeting is still saved and the answer says when statuses return.
  With statuses off `check_only` is refused: say the administrator has not allowed participant checks from outside.
  Not in your list: say this connection does not upload meetings. Never save a transcript as a note or a document
  instead.

## Saved closed

A write answer with `saved_closed {reason, intended_space?, link?}`: the record did not pass the open-data check and
was saved closed in the person's personal space. The answer
does not say what was found.

- Tell the person so in plain words. With `intended_space`, say which space it was meant for (its `name` from
  `memory_me.spaces`). Give `saved_closed.link`; no link: they find it in the workspace, under "Record".
- Only the person shows it to agents or moves it, on the record page. There is no `memory_open` outside: don't ask
  "Show to agents?" here and don't promise that their "yes" opens it.
- Don't save it again reworded, split or garbled to get it through. On the person's word you may save a copy without
  the data the person names (`open-check.md`); secrets never.
- A space that keeps closed records refuses writes from outside (`class_denied`): say so and ask where to save
  instead; never choose another space yourself.

## Search

- Ask `hybrid` as inside: the memory's inner server ranks by meaning, and the answer's `mode` is the mode asked.
- When it cannot answer, the search runs as `keyword`, and `mode` and `notes` say so (`notes` says why). Don't call
  that result a search by meaning. If it is thin, tell the person the search was by words and try other words (names,
  codes, synonyms) before "it's not in memory". Don't repeat the same call at once.
- `filters.person` does not work outside (an empty answer with a note): put the person's name into the query.
- A read has no `correction`, `conversion` or `source_kind`: rely on the text and the record's date.

## Refusals of the external part

| Code | Do |
|---|---|
| `tool_unavailable` | This connection has no such tool: case 1 above. Don't retry. |
| `action_off`, `c2_off` | This kind of writing is off from outside in this memory; it works inside the company network. Tell the person; don't retry. |
| `consent_required` | The connection was approved for reading only: the person connects the agent again and allows writing. |
| `quota_exceeded` | Today's limit from outside is used up; it renews tomorrow, the administrator can raise it. Don't retry today. |
| `rate_limited` | Wait `retry_after`, repeat the same call. |
| `edge_stale` | Briefly unavailable: repeat once in a minute. |
| `edge_off`, `external_access_off`, `access_off` | Access from outside is off for the memory or for this account: tell the person. |
| `ad_stale` | Access from outside is paused until the memory reaches the company directory again: tell the person; signing in again does not help. |
| `mfa_login_required`, `connection_invalid`, a 401 | The person signs in again: connect the memory in the agent once more. Never ask for a password or a code. |
| `account_paused` | Outside access for this account is paused after unusually many changes; a memory administrator lifts it. |
| `client_disabled` | This program is switched off for connections from outside: the person asks the memory administrator. |
| `too_large` | Over the limit from outside: a smaller file, or the person uploads it in the workspace. |
| The original's link answers 404 | It failed or expired: read the record again once for a new link; then say it is unavailable. |
| The original's link answers 503 | Briefly unavailable: repeat once in a minute. |

## These rules from outside

Outside there is no `install-skill` prompt. When the server lists this skill (skills/list), read
`skill://prisma-memory/SKILL.md` and its reference files `skill://prisma-memory/references/<file>` with
resources/read; the archive is only for installing a file copy. If your program already lists this server's skill,
read nothing more and offer no copy. The server's instructions end with a `Full rules:` line (the version, the
`skill://` address where it is served so, and `SKILL.md` of this address) and a `Skill archive:` line; a server that
does not serve the skill has one `Full rules:` line ending with the archive's address. The version check, the offer and the installing go by `install.md`. Without resources and without an
installed copy the reference files are only in that archive: download it, check the SHA-256 and read them there.
These addresses carry this connection's own address: never put them in messages, records or files.
