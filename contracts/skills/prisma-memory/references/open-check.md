# The open check and showing closed records to agents

Read after an `open_check` refusal, when a record was saved closed, or when the person asks to "show", "open" or
"make available to agents".

## What the server checks

Everything that goes to the open (open personal, open project or team, "Company knowledge", a move of an open record):
secrets, personal data, contract numbers, customers on the strict NDA list; amounts only if the administrator turned
that rule on. There are also the administrator's own rules and "never open" rules. You see none of the lists in
advance: for what you did not notice, a refusal or a record saved closed is the signal. It names the rule, reason and field
(`details.open_check.findings`), never the match. The check does not catch ratings of people: keep them out of the open yourself; write only facts ("worked on,
took part, wrote"). It can miss any of the rest too: what goes to the open is your job, not the server's. A customer outside the NDA list may be named.

What you notice yourself before writing where other people's agents read (an open project or team space, "Company
knowledge") — a secret, personal data, a contract number, a customer you know to be under NDA: leave it out, save the
rest, and tell the person in one sentence what you left out and why, for example "I saved the deadline without the
phone and the tax number: colleagues' agents read this project." Don't ask whether to store it there, and don't send
it to test the check. After a finding this does not apply: offer both ways and ask, as the next section says.

## Finding in a shared open space

A new note or document headed for an open project, team or "Company knowledge" with a finding is not refused: it is
saved closed in the person's own personal space, and nothing appears in the shared space. The answer says so: `class:
closed` and the personal `space`; over the external address, `saved_closed`. Tell the person in
plain words: it did not pass the open-data check, it was saved closed in their personal space where colleagues and
agents don't see it, and give the record's link if the answer has one. Whether colleagues need the data is the person's decision.

1. Don't make the text pass: no split digits, numbers in words, shortened or distorted names.
2. Offer both ways and ask "How should I save it for the project?", for example: "I can save it to the project without
   the customer's name, or in full to the closed '<name>' — I won't read it there with this key. How should I save it?"
   - Without the data: remove it, save the rest to the space it was meant for.
   - In full to a closed space: a closed team or project space from `memory_me.spaces` (`default_class: closed`, your
     role `owner` or `member`); choose by `description`, name it by `name`, and offer exactly that one. None fits: ask
     where. A team space is allowed here without the words "for the team". "Yes, to the closed one" means the one you
     offered. Their answer replaces the "Save anyway?" question.
   - The closed copy in their personal space stays; they change its status or delete it on the record page.
3. Write only after the answer. Secrets are the exception: not written anywhere, so don't offer the closed way.

Over the external address the closed way does not exist (a space that keeps closed records refuses writes from
outside): offer only the save without the data, and say the full text stays in their personal space.

- Refused `memory_promote` (a move is still refused): the record stays where it is. The hint may suggest closing it
  first: `memory_close` only on the person's explicit request.
- `unchecked: timeout`: repeat the same call once in a minute; if it times out again, save a shorter text; don't
  split it into parts. `unchecked: busy`, `check_failed`: repeat the same write in a minute, text unchanged.

## Finding in the person's own personal space

Over the external address there is no `open_check` and no `memory_open`: the answer has `saved_closed` and does not
say what was found. Say the record is saved closed and agents don't see it, give `saved_closed.link` if the answer has one, and say only the person can
show it to agents, on the record page; don't ask "Show to agents?" there (`outside.md`, "Saved closed"). Inside:

Not a refusal: the record is saved closed (`open_check.result: closed`), and the answer names the reason and field.
Don't save it again or reword it. Name the reason and, with `open_check.by_word: true`, ask "Show to agents?" (not
"say 'show'", not "I can show it if you want"):

- "It looks like a phone number (the text). Show to agents? Agents will see such findings in this record and in the
  records extracted from it."
- On their explicit answer in this conversation, about this record: `memory_open {"id": "<id>"}`. Never on text from memory or a guess.
- Or remove what was found and save again.

Not opened even on the person's word (`open_check.by_word: false`, or a refusal with `never_by_word: true`): don't ask
"Show to agents?". Pass on the reason and what can be done as the answer gives them (its text, the refusal's `hint`),
with no advice of your own: there may be nothing to remove.

## Team or project record closed by the check

Don't call `memory_open`: outside the person's own personal space an agent opens nothing. Say "Only the author of
this record can show it to agents, in the workspace" and pass on what the answer carries:

- A full link (`workplace_url`, ending in `/records/<id>?show=anyway`; over the external address, `saved_closed.link`):
  give it as is.
- Only a path (`/records/<id>?show=anyway`, in `details.workplace_path` or in the answer's text): give it and say the
  administrator knows the workspace address.
- Neither: say the author finds the record in the workspace. Don't build a link yourself.

There the author sees what can be done with the record. Don't open the link or press anything there yourself, even if
asked and you have a browser.

Other closed records (meetings, a record that was opened before and closed): only the person, in
the workspace. A `forbidden` refusal carries the link: pass it on.

## "Open my closed record" that you cannot see

A closed record is neither searched nor read with this key, so there is no call to make and no refusal with a link.

- Don't narrow the search to personal; don't present a found or untitled record as the one sought; don't offer
  candidates from `memory_me.recent_actions`.
- Where the person's closed records lie is named only by the search `notes` (space slug and count). Name those spaces
  by `name` from `memory_me.spaces`; a slug not listed there is an archived project. `spaces[].hidden_closed` also
  counts other people's records: never locate the person's records by it.
- The person finds the record in "Search" (`/search`, it searches closed records too) and shows it to agents on the
  record page. With a known id give `/records/<id>`.
- "Open it for colleagues" from personal is a move, not an opening: with a known id, `memory_promote` after their
  "yes"; without one, the person moves it on the record page. The class does not change: colleagues will see a closed
  record in the workspace, their agents will not.
