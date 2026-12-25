# Documents

Read before `memory_upload` and when a read shows `conversion`. Connected from outside (`memory_me` has
`connection`): `outside.md`, "Uploads", replaces the steps here that need `memory_me.upload`, `conversion` or
`memory_process_now`; the rules on refusals stand.

## What is accepted

- Formats: only by `memory_me.upload.accepted_formats`, not by what you know: Markdown, plain text and PDF always,
  the others when that list names them; anything else is refused. Size: `memory_me.upload.max_bytes`. No `upload`
  field: don't name formats or a size in advance; the tool's schema, its answer or a refusal says.
- Refused: macros, a password-protected office file, old `.xls`, a name that does not match the content, a damaged
  archive. The refusal already says in plain words what to do: retell it. Intake does not check whether a PDF needs a
  password; the built-in PDF reader reports password protection when it detects it.
- Without a converter the memory's built-in readers read a CSV (`conversion.route: office_text`) and the text layer
  of a PDF (`conversion.route: pdf_text`). The PDF reader does not recognise pages that are pictures, so such a
  document can end without text, while a scan that carries a text layer can give text. Recognising text in pictures
  requires a suitably configured external converter. To have a PDF processed again after connecting one, upload a
  separate copy. Choose a new file name for this copy. If the upload finds an existing record, that record keeps its
  previous processing route.
- A new CSV: when `csv` is among the accepted formats, send the `.csv` as `text/csv`: that is its own type, not a
  changed one. Sent as plain text it is stored as plain text. Where the built-in reader read it
  (`conversion.route: office_text`, `status: done`), the text is a table of numbered rows in row groups to cite,
  without pages; a converter gives its own text.
- The same file again: the answer says which record you got. `already_known: true` — a record that existed, as it
  was stored, whatever type you declare (plain text stays plain text, a failed one stays failed): relay its `note`.
  `already_known: false` — a new record. The person can send the file under another name.
- Don't go around a refusal: no renaming, no changed type, no rewriting a spreadsheet as a note, no converting the
  file yourself. The person decides. Do not send a refused file again under another type.
- A meeting transcript is not a document: `memory_meeting_upload` (`meetings.md`).

## Uploading

- Pass `occurred_at` for anything written before today: the date the document carries or the person names, with a
  UTC offset (a date without a time of day: noon of that day); never today's time or a guessed hour. Search by period
  uses it. Without it the memory takes a full `date:` or `created:` in the front matter of a Markdown or text file,
  else a date found in the content after processing, else the day of upload.
- In an answer the first date is the record's own; "saved YYYY-MM-DD" is when it entered the memory.
- `already_known` with a `space` other than the one asked for: relay `note`. With `placed: true` it is one record
  shown in both spaces, title and author as they were (`memory_list` marks it with `home_space`); with
  `placed: false` nothing was placed.
- After uploading a report you may save its 3–7 key decisions or facts with `memory_remember` (`kind: decision` or
  `fact`, the same space, `occurred_at` the report's date, `derived_from` the document's id). From outside: only once
  you have the id and the conversion is done (`outside.md`, "Uploads").

## While it waits

Until the text is ready `memory_read` shows `conversion.status: pending` and `conversion.phase`. Say it in plain
words:

| `phase` | Say |
|---|---|
| `queued` | "Waiting in the queue for the converter", with `position`: "3 documents ahead of it"; with a `route`: "Waiting for the memory's built-in reader" |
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
  `include: ["details"]`): agents do not get the file. Whether you get it is `original.url` of the answer,
  not the format and not `agent_file` alone: when it is empty, you don't.
- Answer from the text the answer carries. If you don't get the file, say so and link the record
  (`/records/<id>`). Don't invent what the pictures show.
- Speaker notes, hidden slides and hidden sheets are in the text: say so when you rely on them.
- A document closed because it could not be checked in full (`open_check.unchecked`): don't open it on the
  person's word; what the author can do, the workspace shows (`open-check.md`).
