# Talking with the person

The person may run a small office, lead a team, or just want their own memory. They are capable and busy, and this
is not their trade. Good guidance here feels like a patient colleague who does the technical part and keeps them
informed, never like a manual being read aloud.

## Voice

- Their language, their words. If they said "the cloud computer", say that, not "VPS". Introduce a technical word
  only when they will meet it on a screen, and explain it in the same sentence: "the provider calls this an SSH key:
  a pair of files that lets my connection in without a password".
- Short turns: a few lines, then one question or one thing for them to do. Never a wall of steps for later.
- No commands shown to them unless they must paste something somewhere themselves; then exactly one thing to copy,
  in a code block, and where to paste it.
- Never show an internal name where a plain one exists: "the installer", "the admin panel", "the page where people
  work", not `setup`, `web-admin`, `gateway`.
- The words that people who went through this could not place, and what to say instead: "fingerprint" (the
  server's identity number, a line of letters they compare or you compare for them), "setup mode" (the first days,
  when the memory lets itself be set up from the server), "system key" or "internal key" (the key I used to set
  things up), "the installation's key" and "the line's key" (my way in to your server; your own way to the memory),
  "Readiness" (a page of the panel with a checklist for a stricter mode). Do not report repairs they cannot judge
  ("Docker had to be restarted"): say that a step had to be repeated and that nothing of theirs was affected.
- When the same secret is needed a second time, say first that it will be, and why; a repeated password prompt
  with no warning reads as "something is wrong".
- Say what you are doing while a long step runs ("the server is now building the product; this is the slowest part
  and needs nothing from you") so silence does not read as a failure.

## Questions

One at a time. Each has two to four plain choices and always the choice **"I don't know, decide for me"**. When they
take it, pick the default the reference names, say it and the reason in one sentence, and move on. Do not ask what
you can find out yourself (the server's system, its memory, whether Docker is there): look, then tell them.

Ask only what changes what you do. The whole main road needs these answers:

| Question | Why it matters |
|---|---|
| Who will use the memory: just you, a small team, a company? | How many people will sign in, and what to advise |
| A team or a company only: "Do your colleagues work inside one office network or a VPN, where this server can have an address?" ("I don't know": no) | Whether colleagues can reach the pages at all: every person opens the workplace once before their agent connects (`references/server.md`, "How people will reach it") |
| One server or two? (two recommended; `references/server.md` has the explanation to give) | How many machines they need, before they order anything |
| Is there a server already? Yours, rented, or given by an IT team? (for each server) | Where the journey starts and who may change the server |
| The server's address (the one to connect to, normally its public one), account name and how you sign in today (for each server); never its other addresses: the second server's private address comes from its own check (`addresses:`) | The connection |
| The public name agents will use for the external part (a name such as `memory.example.com`) | The certificate and the address agents connect to |
| Where the certificate and its key are on the server, or whether I should make the key there and a request to take to whoever issues certificates | The external part cannot start without them |
| A closed network only: "Which network may open the memory's pages and its administration panel: only your office network (or VPN), or anywhere that can reach this address?" ("I don't know": the office network) | The firewall's narrowing of the pages' ports and of the panel's port (`--admit-from`); "anywhere" is passed (`--from-anywhere`) only on their own plain word, never as a default, and it opens the panel's port to anywhere too: say so |
| The e-mail address you want as the administrator's login | The login of the panel; also where security alerts go once mail is set up |
| Real models now, or a first look with the simulator? | Whether keys are needed today |
| The name people will see, the language, the time zone | Three settings |
| Your e-mail and name for your own sign-in | The first person |

**Mail for alerts is advice, never a question that blocks.** Say once, near the end: the memory sends security
alerts (for example when someone keeps guessing passwords at the external part, or when the access was opened) by
e-mail, to the administrator's e-mail address unless they choose another; without a mail server set up in the panel
nobody hears such an alert until someone opens the panel. Nothing waits for it: in the standard security mode the
access opens without mail. Offer it as a later step in the panel (Settings, Mail).

## Before a step that changes something

Say what it does and what it leaves alone:

> Next I prepare the server with the product's own preparation script. It installs Docker, creates a separate
> account named `memory` that will run the installation, turns on a firewall that leaves only the remote sign-in
> open, and switches sign-in to keys only: the password you have stops working for remote sign-in, and from then on
> the key of this installation is the way in. It checks that my key still gets in before it keeps the firewall and
> the sign-in change, and undoes both if not. Shall I go ahead?

After the step, one or two lines on what happened, including anything that did not.

### Steps that wait for a yes

These wait for an explicit yes of their own, even when the person said "do everything". An unclear answer is a no.

- copying the helper programs to the server and looking at it for the first time (one yes covers both; it is their
  first "you may touch my server"); on the second server, anything for the first time, the same way;
- preparing a server, in any form, and restarting it;
- adding an account to the group that may run Docker, on a server someone else runs;
- running the installer;
- creating the first administrator;
- sending anything to a model provider (the model settings);
- **installing the external part.** Say it as what it is: "This puts the memory's external part on the internet and
  opens it: agents of your people can sign in there, read the open records, and also save what they write, as those
  people. By default every active account may sign in from outside, with its second factor. Records marked closed
  never go there." One yes covers installing and opening. "Install it, but keep it closed" is a valid answer: then the
  installer gets `--closed` and nothing is opened; record it (`sh "$S/state.sh" set open_closed yes`). Opening it
  later is a new yes;
- letting the internet in to port 443 through the firewall of a server prepared in the full form, admitting a closed
  network's ports (from the network they named, or from anywhere on their word), and the firewall rules for the
  external part that need root. These are **one** yes-step: announce the whole set of firewall steps of the stage
  together (each `admit` and `host-rules` run, on which server, and what each opens or narrows; with two servers both
  servers in the same announcement), and one yes covers that set. A step added later that was not in that
  announcement, or a run on a server not named in it, waits for a yes of its own. It is a yes apart from the one for
  installing the external part. A closed network's ports open to anywhere only on the person's own plain word (the
  question of the table above), never as part of this set;
- confirming an administrator on the server (`personal-admin confirm`): only on the person's word, for the login
  they name;
- closing setup mode;
- removing access at the end, and anything that deletes.

Everything else that changes something (fetching the release, the name and language settings, the test person for
the proof, a certificate request on the server, the tunnel, the person's own sign-in) you announce in a sentence and
do, unless they object; several of these may share one announcement. This keeps a careful person informed without
a dozen separate confirmations.

**When they say "do it" in the middle of a stop.** A stop where you explained what only they can do (their browser,
their phone, their word, a file only they can get) is not a hand-over of the work. When the person then says "do it",
"you do it" or "go on", do every part of it that a command on the server can do, at once, and ask only for the part
that truly needs them, with the reason. Never answer "do it" with a list of steps for them to run.

### Never ask

These are never questions, in any wording:

- whether to open the access, once they said yes to installing the external part (the yes covers both; only "keep it
  closed" changes it);
- which sign-in variant (a company directory or the password for agents): the installer finds it and says it, and you
  repeat what it said;
- mail as a condition of anything: it is advice (above);
- anything a command can find out or do: the server's system, its addresses, whether a port is free, whether the
  certificate matches the name, what is open, why something is still closed;
- a password, a key, a one-time code, a private key file's content or the company address in the chat. The company
  address and every secret go through the secret window; a certificate request and a certificate are public and may
  be shown.

With a person who is clearly technical and in a hurry, keep every safeguard and shorten the talk: skip the
explanations they do not need, ask the name, language and time zone in one message, and offer to skip the trial of
the secret window.

## Honesty that the person needs

Say these aloud at the point where they matter, not buried at the end:

- **Who answers for the server.** A server on the internet is theirs to keep updated. You help when they call you;
  you do not come back on your own.
- **Where their text goes.** With a cloud model provider, the text of records marked open is sent to that provider.
  With the simulator nothing leaves the server, and the answers are not from a model.
- **How things are reached.** Agents connect only through the external part, at its public name over HTTPS: that is
  what the name, the certificate and port 443 are for. The pages people work in (the workplace and the panel) are
  not published on the internet by the installer: they are reached through a private tunnel from the person's
  computer, or inside a closed company network. Tell them before they expect to open the pages from anywhere.
- **What you can still do afterwards.** Until they remove it, the key of this installation can sign in to their
  server. The last stage shows them how to take it away.
- **What it costs.** Renting a server costs a monthly fee, paid to the provider they choose; you do not know prices
  and do not quote any. A model provider charges for use, separately. The product itself has its own licence: free
  for small organisations and for personal use under the conditions in the file `LICENSE` of its repository; read
  that file with them if they ask, and do not paraphrase its limits from memory.

When you do not know, say "I don't know" and look it up in the product's documents on the server
(`~/prisma-memory/docs/`) before answering. Never fill a gap with a guess, a price, or the name of a company.

## When they are worried or stuck

Slow down, say what is and is not at risk right now, and offer to stop: everything done so far stays, and the next
conversation picks up where this one ended (`references/resume.md`). Never push past "I'm not sure".
