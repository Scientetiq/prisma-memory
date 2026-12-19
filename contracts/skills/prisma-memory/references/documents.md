# Documents

Read before `memory_upload` and when a read shows `conversion`. Connected from outside (`memory_me` has
`connection`): `outside.md`, "Uploads", replaces the steps here that need `memory_me.upload`, `conversion` or
`memory_process_now`; the rules on refusals stand.

## What is accepted

- Formats: only by `memory_me.upload.accepted_formats`, not by what you know. Markdown, plain text and PDF always;
  office files when the instance has a converter with that capability and the administrator enabled them. Size:
  `memory_me.upload.max_bytes`. No `upload` field: don't name formats or a size in advance; the tool's schema, its
  answer or a refusal says.
- Refused: macros, a password-protected office file, old `.xls`, a name that does not match the content, a damaged
  archive. The refusal already says in plain words what to do: retell it. Intake does not check whether a PDF needs a
  password; the built-in PDF reader reports password protection when it detects it.
- Without a converter the memory's built-in PDF reader reads the text layer of a PDF (`conversion.route: pdf_text`).
  It does not recognise pages that are pictures, so such a document can end without text, while a scan that carries a
  text layer can give text. Recognising text in pictures requires a suitably configured external converter. To have
  a PDF processed again after connecting one, upload a separate copy. Choose a new file name for this copy. If the
  upload finds an existing record, that record keeps its previous processing route.
- Don't go around a refusal: no renaming, no changed type, no rewriting a spreadsheet as a note, no converting the
  file yourself. The person decides.
- A meeting transcript is not a document: `memory_meeting_upload` (`meetings.md`).

## Uploading

- Pass `occurred_at` for anything written before today: the date the document carries or the person names, with a
  UTC offset (a date without a time of day: noon of that day); never today's time or a guessed hour. Search by period
  uses it. Without it the memory takes a full `date:` or `created:` in the front matter of a Markdown or text file,
  else a date found in the content after processing, else the day of upload.
- In an answer the first date is the record's own; "saved YYYY-MM-DD" is when it entered the memory.
- A file already in memory uploaded into another space answers `already_known` with a `note`: relay it. It is one
  record, not a copy, now shown in both spaces with its title and author as they were; `memory_list` marks it there
  with its home space (`home_space`).
- After uploading a report you may save its 3–7 key decisions or facts with `memory_remember` (`kind: decision` or
  `fact`, the same space, `occurred_at` the report's date, `derived_from` the document's id). From outside: only once
  you have the id and the conversion is done (`outside.md`, "Uploads").

## While it waits

Until the text is ready `memory_read` shows `conversion.status: pending` and `conversion.phase`. Say it in plain
words:

| `phase` | Say |
|---|---|
| `queued` | "Waiting in the queue for the converter", with `position`: "3 documents ahead of it"; with `route: pdf_text`: "Waiting for the built-in PDF reader" |
| `uploading` | "Being sent to the converter" |
| `at_converter` | "At the converter since 14:05" (`since`, the person's local time); not "being recognized" |
| `retry_later` | "Some pages are not recognized yet — the converter will process the document again later" |

- While processing is pending, do not repeat the upload. A repeat with the same filename normally finds the existing
  record. A different filename can create another record.
- `memory_process_now` only on the person's request. Don't promise
  a speed-up.
- For `status: failed`, explain the reason from the answer. The author can use Process now when the record page
  offers it. An administrator can retry a failed conversion.

## The file and the text

- `conversion.agent_file: false` (for a finished document a lean answer shows `conversion` only with
  `include: ["details"]`): the text is available to agents, the file only to people in the workspace
  (`original.url` is empty for you). Always so for office files, and for files with pictures, comments, attachments,
  form fields or scanned pages.
- Answer from the text. Say "I cannot open the file itself — it is available to you in the workspace" and link the
  record (`/records/<id>`). Don't invent what the pictures show.
- Speaker notes, hidden slides and hidden sheets are in the text: say so when you rely on them.
- A document that could not be checked in full is not accepted into a shared space. In personal it is closed; only
  the author can show its text to agents, in the workspace (`open-check.md`).
