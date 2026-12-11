# Their own agent: connecting it, checking the whole path, the skill for using the memory

Part of stage `people`, after the person's own sign-in and their second factor for agents
(`references/finish.md`, sections 3 and 4). Never send the person to a terminal for what a command of this skill
does; accept the page's sentence when they paste it; say "it works" only of a link their own agent has used. This
file is the road: the page's sentence given to you, a command of this skill that adds the memory to the program, the
sign-in in the browser, and a check of every link up to a note saved and found through that program.

Contents: 1 before you start · 2 what the page shows · 3 which way, by program · 4 Claude Code and Codex: adding it ·
5 the sign-in · 6 the skill for using the memory · 7 the whole path, link by link · 8 colleagues and other programs

## 1. Before you start

Their agent connects through the external part, and only there. That needs the external part installed and sign-in
from outside open (`sign_in=on` in `open_state`). When it is not (the person said "keep it closed", or a reason of
stage `open` only a person can clear is still there), say so plainly, name what is missing and who can change it, and
connect nothing: the page "Connect an agent" shows the steps once it opens, and "say that you want to continue with
Prisma Memory" brings you back.

**Where the company address comes from.** Nobody issues it by hand on a new installation: while sign-in from outside
is on, the product makes one company address for each kind of agent the external part offers (Claude Code and Codex
at once; Claude and ChatGPT only while the second factor is required for everyone, the default), in the same run
that opens sign-in, at each start of the memory and every 15 minutes after (`contracts/edge/links.md`, section 17).
The page "Connect an agent" shows each to every person whose access from outside is on, and the panel lists them on
the page "External access" (`/admin/external`), tab "Company links", marked as issued by `product:default`. The
number on the last `external:` line (`links=`) counts them. Read it before you send the person to the page
(`sh "$S/state.sh" get open_state`, or `edge-link open --check` again):

- `links=` 1 or more, with `sign_in=on`: the address is there; go on.
- `links=0` with `sign_in=off`: no address can exist yet; this is the "not open" case above.
- `links=0` with `sign_in=on`: the product's pass did not make one (an administrator removed it earlier, or the
  memory cannot read the external part's signed anchors, which the tab "Company links" then says). Run the check
  again after a few minutes; when it stays 0, only a personal administrator can issue it, in the panel: page
  "External access", tab "Company links", button "New company link", the agent of their program, the name the form
  already holds (the name of the system; it may stay), and for who uses it "Every employee, in the workspace". Neither the system key nor a command of this skill can: the product accepts
  this change only in a personal administrator's session (`references/finish.md`, section 4). It is the person's
  click, not yours; give the names as their screen shows them (`references/talking.md`, "Names on the screen").

**The program.** `sh "$S/state.sh" get program` (recorded at the start; `SKILL.md`, "Which program you are running
in"). `sh "$S/connect-agent.sh" programs` says which of the commands this skill drives are on this computer:
`claude-code: found|missing`, `codex: found|missing`.

## 2. What the page shows

In the workplace (the pages' address, signed in with their own e-mail and password), the page "Connect an agent"
(`/connect`) shows, once their code for agents is set up in the card at its top, a tile for each kind of agent that has an address,
each with three steps:

1. "Say this to your agent": one sentence, in the language of their screen, with a button "Copy the sentence". In
   English it reads: `Connect this MCP server with sign-in in the browser (OAuth): https://<name>/t/<code>/mcp —
   client ID: <client id>, no client secret.` The client ID differs by program: `memory-claude-code`,
   `memory-codex`.
2. "Approve and sign in": the agent may ask to add the server; then a browser window opens.
3. "Ask the agent: what do you see in the memory?"

Below them, folded, "Set it up by hand": the two commands of that program, or the entry for a settings file
(Cursor, VS Code). That block is for people who prefer it; **you never send a person there or to a terminal** for
something a command of this skill does.

## 3. Which way, by program

| `program` | What you do |
|---|---|
| `claude-code`, `codex` | Section 4: they give you the page's sentence (pasted here, or through the window), and a command of this skill adds the memory to the program; then section 5 |
| `cursor` | There is no command of this skill for it. A new installation signs in Claude Code, Codex, the Claude app and ChatGPT; **for Cursor (and VS Code) an administrator first adds and signs a sign-in client of that program** (`docs/external-server.md`, "Agent clients"), which this skill does not lead; until then the page "Connect an agent" offers no steps for it, or says that it is not set up yet and to ask the administrator. Say so plainly. When `programs` shows Claude Code or Codex on this computer, offer to connect that one now. Once the client exists, the person follows the page's tile for Cursor in their program (the sentence to its agent, or the folded settings entry) and tells you when the sign-in worked; then section 6 and 7 |
| `other` | The same as Cursor: the page's steps for that kind of agent, by the person, in their program; the product signs in only the programs it has clients for |

Each case ends at the same checks (section 7).

## 4. Claude Code and Codex: adding it

**Why the sentence may come into the chat.** The page tells people to send the sentence to their agent in its chat,
and the product treats the address in it as "not public", not as a secret: it opens nothing without the person's
password for agents and their code, a leak is cured by a new address, and it is the same for every colleague
(`docs/external-server.md`, "Connecting agents: company links"). So a sentence pasted here is the product's own way, not a mistake: take
it, do not ask for a new address, and do not send them to a window or a terminal. What stays true is that you never
write the address back (`SKILL.md`, promise 2).

Say once, in a sentence, that both ways are fine: "Copy the sentence on the page (button 'Copy the sentence') and
paste it here; or, if you would rather not have the address in our conversation's history, I open my window for it."

**(a) They paste it here.** Pass the line on to the script on its standard input, exactly as they pasted it, with a
quoted here-document so that the shell changes nothing in it and it is never an argument of a running program:

```sh
sh "$S/connect-agent.sh" add-link --program codex <<'LINE'
<the line exactly as the person pasted it>
LINE
```

(`--program claude-code` for Claude Code.) That command is the one place you write it; never in a message, the
state, the journal or a note.

**(b) Through the window.** When they choose it: they copy the sentence first (an announcement is good for 15
minutes), then

```sh
sh "$S/secret.sh" announce --purpose company-address --target "Codex"
# tell them the code; then:
sh "$S/secret.sh" give --purpose company-address --target "Codex"
```

(`--target "Claude Code"` for Claude Code.) The window hands the line to the same `connect-agent.sh add-link`.

**What it takes and does.** The page's sentence in any of the five languages of the pages, the first command of "Set
it up by hand" for this program, or the address alone. It finds the address and the client ID and runs the one
command that adds the memory to the program on this computer, for this user, under the name `prisma-memory`
(Claude Code: `claude mcp add --transport http --scope user --client-id <id> prisma-memory <address>`; Codex:
`codex mcp add prisma-memory --url <address> --oauth-client-id <id>`): the same command the page's folded block
shows. The program keeps the address in its own settings; this skill keeps it nowhere, and the program's output
comes back with the address replaced by `<the company address>`. Run again, it keeps the registration the program
has until the new one is accepted.

| Exit | Meaning | What you do |
|---|---|---|
| 0, `added: prisma-memory` | Added | Section 5 |
| 1 | The program refused; a registration it had is kept unchanged, or the new one is kept under another name, as the line says | Show the line as printed; do not work around it |
| 2, `connect-agent: that line is for …` | The line is for another program (its client ID or its command), or nothing usable arrived | Say that each program has its own tile on the page with its own sentence; ask for the one of their program. Nothing was changed |
| 3 | The program's command is not on this computer's command path | `sh "$S/connect-agent.sh" programs`. When their program has no command here (an app without its command line), the way is the page's own: they paste the sentence into a new chat of that program, whose agent adds it; then section 5's sign-in happens there, and you continue at section 7 when they come back |

When they paste the address into the chat of another program than yours, or a colleague's sentence, it is still not
yours to repeat; the same rules hold.

## 5. The sign-in

Say first what the page that opens will ask, in the order the page "Connect an agent" says for their installation:
without a company directory, their login for outside in the e-mail field, then the code from the app on their phone
(code 5 of `references/talking.md`, "The five sign-ins"), then the password for agents; with a directory, their work
e-mail, the code, and their directory password. Then:

```sh
sh "$S/connect-agent.sh" login --program codex      # or claude-code
```

It runs the program's own sign-in (`claude mcp login prisma-memory`, `codex mcp login prisma-memory`) and waits
while they sign in in the browser; let it run, it can take a few minutes. It prints lines of its own only (`name:`,
`login-exit:`, `program:`, a `note:`), never the program's text, which can carry the address.

- `login-exit: 0`: signed in. `sh "$S/state.sh" set chain_signin "ok $(date -u +%Y-%m-%dT%H:%M:%SZ)"`.
- The sign-in page never loads: `sh "$S/server.sh" reach` first; a port 443 closed on the way is the usual cause
  (`references/open.md`, section 4).
- Any other exit, or no browser window opened: run `login` once more. When the window cannot open from here (some
  programs run commands in a box without a browser), say so; the sign-in then happens in the program's next session,
  where its agent asks to sign in to `prisma-memory` and opens the window itself, as the page's step 2 says. Record
  `chain_signin "failed <one word>"` (`no-window`, `refused`, `unreachable`) and do not send them to a terminal.

`sh "$S/connect-agent.sh" status --program <program>` prints `name:`, `registered: yes|no` and `get-exit:`. It does
not say whether the sign-in worked: `login-exit: 0` does, and the memory's tools in a new session prove it.

## 6. The skill for using the memory

The memory has its own short rules for agents: what to save, where, what never to save, how to answer with the
source. A connected agent works without them, but worse. So check it here, after the sign-in and before the new
session, so that the new session starts with it:

```sh
sh "$S/usage-skill.sh" status --program <program>
```

- `installed <version>`: say so. `status` records nothing: when `sh "$S/state.sh" get usage_skill` is empty,
  record `sh "$S/state.sh" set usage_skill "installed <version>"`.
- `not installed`: offer it in one sentence ("the memory's own rules for agents, from your installation itself,
  checked against its list of sums, into your program's folder of skills"). On their yes:
  `sh "$S/usage-skill.sh" install --yes --program <program>`; it prints `installed <version>` and records it. A
  refusal names its reason and keeps what was there. The line "the helper programs on the memory's server are of an
  older version: run remote.sh push --as install, then this step again" means what it says:
  `sh "$S/remote.sh" push --as install`, then the `install` above again. When they say no:
  `sh "$S/state.sh" set usage_skill declined`, and say that it can be added later by asking you.
- `unsupported` (a program without a folder of skills): `sh "$S/state.sh" set usage_skill unsupported`; say that
  their agent uses the memory without these rules.

One of the three outcomes is always recorded before the handover.

## 7. The whole path, link by link

"It works" is said only of what was proven, and each link is proven on its own, because a check on the server says
nothing about the agent on their computer. Seven links, each recorded as `ok <time>` or `failed <one word>`:

| Link | Key | Proven by | When |
|---|---|---|---|
| 1. The memory answers | `chain_health` | `server.sh admin health` without a failing check | Stage `proof` (`references/finish.md`, section 1) |
| 2. Inside: a note saved and found | `chain_inside` | `server.sh admin mcp-proof` says `proof: PASSED` | Stage `proof` |
| 3. The name answers over HTTPS from this computer | `chain_https` | `server.sh reach` says `reach: ok` | Stage `open` (`references/open.md`, section 4) |
| 4. Their program signed in | `chain_signin` | `connect-agent.sh login` says `login-exit: 0`; for Cursor and others, the person's word that the browser sign-in ended without an error | Section 5 |
| 5. The memory's tools are there | `chain_tools` | In a **new** session of their program, your tool list holds the memory's tools (`memory_me`, `memory_search`, `memory_remember` and others of the server `prisma-memory`) | After the new session |
| 6. Who am I and what can I do | `chain_identity` | `memory_me` answers with the person's own name or login, not the test person's | After the new session |
| 7. A note there and back | `chain_roundtrip` | Through their program: `memory_remember` saves a short note ("The installation of the memory was finished on <date>"), and `memory_search` with a word of it finds it. Search with a word of the note itself: that finds it whether the search ran by meaning or by words (`notes` of the answer says which); when a write answers that it was accepted and is still running, check it as the tool's description says, never write it twice | After the new session |

**The break, said honestly.** A program loads the memory's tools only when a session starts, so links 5 to 7 cannot
be proven in this conversation. After links 1 to 4 and the skill for using the memory, say it plainly: "The
connection is made and signed in; whether your agent can really use it shows only in a new session. Please start a
new session of <program> (a new conversation), and say there: 'continue with Prisma Memory'. I will check the last
three links there and then give you the handover." Close setup mode first if it is still open, on their word (`references/finish.md`,
section 5), so that the new session only checks and hands over. `references/resume.md` picks up at the first link that
is not `ok`.

In the new session, when the tools are not there: the program did not load the server (`connect-agent.sh status
--program <program>` says whether it is registered), or the sign-in did not finish (section 5 again). When `memory_me`
answers for someone else, stop and say so: the program signed in as another person. A link that fails is said with
its one word, and the handover's "works now" names the last link that passed.

## 8. Colleagues and other programs

Each colleague connects their own agent from the same page, in their own program, with their own sign-in; this skill
connects the program on this computer only. Claude (the app and claude.ai) and ChatGPT: `references/branches.md`.
