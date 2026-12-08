# The proof, the people, the handover

"Installed" is not the finish. The finish is: the memory proved itself, the external part is installed and open as
the person decided, the person can sign in themselves, an administrator is confirmed where there is no company
directory, their own agent is connected through the external part, setup mode is closed, and they know what is
open, what is closed and why, what to keep, how to upgrade, and what access you still hold. Do not say "done"
before the proof in section 1 has passed.

Contents: 1 the proof (stage `proof`) · 2 the person sees it · 3 their own sign-in · 4 the personal administrator,
the second factor and their agent · 5 closing setup mode (2 to 5 are stage `people`) · 6 the handover (stage
`handover`)

## 1. The proof

```sh
S="<skill folder>/scripts"
sh "$S/server.sh" admin health
sh "$S/server.sh" admin test-key install-check@prisma-memory.test
sh "$S/server.sh" admin mcp-proof
```

`health` prints the status and every check that is not ok. `test-key` makes a **test person** (marked as a test
account, under the reserved domain `.test`) and a personal key for it that stays in a file on the server for seven
days at most; the product lets an administrator issue keys only to test people, real people make their own.
`mcp-proof` then does what an agent does, on the server itself: it connects to the memory's agent address with that
key, saves a note, and searches for it. The key never leaves the server. This is the installation's own check, not
the way people's agents connect: they come in through the external part (stages `external` and `open`, then
section 4).

`proof: PASSED` is the proof: an agent's key was accepted, a note was saved and found. Its last line is about
search by meaning. The proof can only say that search by meaning is off; that it is on you learn from the
`embedder` line of `server.sh admin health`, so read that line before you tell the person that their embedding
model answers. Without models, or with the choice "not yet", `is NOT active yet` is expected: keyword search
found the note. With real models connected the same line right after the installation can mean that the note's
vectors are not computed yet: wait a minute, run `mcp-proof` again, and look at `health`; a models or embedder line
that stays not ok points at the address, the model name or the key (`references/install.md`, section 5). The proof
does not exercise the chat model: say that summaries will show whether it answers, in the pages, on the first
record they add. A `FAILED` line names the step: connect (the key or the address), saving, or search; look at
`health` again and at `references/resume.md`. `sh "$S/state.sh" done proof`, then stage `external`
(`references/external.md`).

## 2. The person sees it

Stage `people` starts here, after stage `open`.

**Through the private line (the main road for the pages).** The pages people work in are not on the internet; the
line brings them to this computer. Set it up and open it:

```sh
sh "$S/tunnel.sh" setup --sudo <kind>
sh "$S/tunnel.sh" start
sh "$S/tunnel.sh" launcher
```

`setup` makes a key of its own for the line and, as root (the same `<kind>` as for the preparation; for `password`
announce `--purpose sudo-password` first, `references/secret-window.md`), an account of its own on the server,
`memory-line`: no password, no shell, no group but its own, no sudo. Its one key line, owned by root, lets the key
forward to the memory's ports and nothing else. Say before it runs that it makes this one account, and why: SSH
lets any forwarding key make a socket file on the server that leads back to this computer, and the account is
there so that such a key has nothing to reach. The setup does not take the limits on trust: it tries on the server
a command, a terminal, a window forward, file transfer, another port, the Docker socket and a forward back, and
goes on only when the server refuses each (`self-test: …: refused`). When anything gets through, the key is
deleted here and there is no line; when the server's answers prove nothing, there is no line either and the key
stays for another try. Say so, and that this server's SSH service ignores the limits of a key
(`references/branches.md`). Changing only the ports on this computer later needs no root step. It prints the pages'
address on their computer, normally `http://127.0.0.1:8081`. When another program on their computer already answers
on a port the line needs, the line moves to the port 10000 higher on its own (18081, 18080) and says so; it never
opens over a port in use. Use the addresses it prints in everything below. `launcher` puts a file named "Prisma
Memory" on their desktop: a double click opens the line again. Tell them, because they will need it: "The line
closes when this computer sleeps or restarts. When the memory's page does not answer, double-click 'Prisma Memory'
on your desktop first." Their agent does not use the line: it connects through the external part and works when the
line is closed.

On a server someone else runs, the line's key is a key of ours left on their server: ask the question of section 6
(keep this installation's access, or remove it) first. On such a server the skill makes no account: `tunnel.sh
it-request` prints what its administrators must do (one account with nothing, holding one key line owned by root),
and `tunnel.sh setup --line-user <name>` uses that account once they have made it, after checking that it has no
group but its own and no shell. If their rules say every outside key must go, there is no line: the pages are then
reached the way their administrator decides. If the person does not know the rules, do not decide for them. Send
them what `it-request` prints, with the two sentences they can add ("The installation helper would leave one key on
the server, for an account that has nothing else, that can only forward the memory's two ports to my computer. May
it stay?") and go on with what needs no key of ours left behind; the line waits for the answer.

Ask them to open `http://127.0.0.1:8081/admin` in their browser and sign in with the administrator login (their
e-mail address) and the password they chose. They land on the panel's home page with the launch list. To put the
line on ports of your choice on this computer: `tunnel.sh setup --web-local <n> --gateway-local <n>`, then `start`.
When the pages' port differs from the one in the setting `access.workplace_url`, write the setting again with the
real one (`references/install.md`, section 6).

**In a closed network** (`references/branches.md`): people open `http://<the server's address>:8081` directly; ask
the person to open `/admin` there. No line is needed for the pages. Everything below works the same.

**How colleagues reach the workplace.** Each colleague opens the workplace once before their agent can connect (their
second factor and their password for agents are on its page **Connect an agent**). Tell the person exactly which
way their layout gives, from the state (`pages_reach`, `server_kind`, `edge_server_kind`, `publish_addr`,
`web_port`, `admit_from`):

| Layout | How colleagues reach the workplace | What you offer |
|---|---|---|
| A closed network, on a server prepared in the full form | `http://<publish_addr>:<web_port>` from inside the network the person named; the Docker guard admits those ports from that network alone (`--admit-from`, or `--admit-source` beside port 443 on one server) | When `admit_from` is empty and `admit_from_anywhere` is not `yes`, the admit step has not run: offer it now with its yes (`references/branches.md`, "A team inside a closed network") |
| A closed network, on a server an IT team runs (or prepared otherwise) | The same address; the firewall is theirs: ports 8080 and 8081 (`gateway_port`, `web_port`) from the company network | Give the person the two ports and the address for IT; nothing for you to run |
| No closed network (`pages_reach line`), one server or two | No way: the pages are on the server's loopback and the line is this computer's alone | Say it plainly, with what they can do (`references/branches.md`, "A team on a server on the internet"); later, with an HTTPS front, `invite.sh hand --base <its address>` |

With two servers nothing changes here: the pages are on the memory's server; the second server serves agents only.

With the simulator, say again that summaries are simulated. With real models, the launch list's model step is
ticked; with none, it is the next thing on their list.

## 3. Their own sign-in

The administrator account runs the panel; it is not a person in the memory. People sign in through a company
directory when there is one (`references/branches.md`, "Connecting a company directory"); without one, each person
gets an account with their e-mail and a password, made by the administrator. Make the person's own:

```sh
sh "$S/invite.sh" open --login <their e-mail> --name "<their name>"
```

It creates the person and their account through the administrator API and opens the one-time link in their browser,
on the product's own page, where **they** choose their password (at least 12 characters). Say that the link is
shown to nobody, you included, and works once, for 72 hours. Then they sign in at the pages' address with the
e-mail and that password and see their workplace. `open` is for the person at this computer alone: it opens the link
here, and once it made their account it refuses another login.

**A colleague's account** is never opened here, where the person would choose the colleague's password:

```sh
sh "$S/invite.sh" hand --login <the colleague's e-mail> --name "<the colleague's name>"
```

It makes the account the same way and shows the one-time link on a page in this computer's browser, as text to copy,
with what to do: send it to the colleague over a channel they trust (whoever holds it sets that password); it is not
shown in the chat. The link carries the pages' address the colleague reaches, so `hand` needs one: the closed
network's (from the state), or `--base <the address of an HTTPS front>`. With the pages reached only through this
computer's line it refuses and makes no account (exit 3): say why (the table above). The administrator can do the
same in the panel: **People**, **Local accounts**, "Add and get the link" (it shows the link once, for them to send).
`hand` needs this installation's key and the helpers on the server; the panel needs neither.

People ask when they use which of the two. Say it once, in their words: the administrator login opens the panel,
the place where the memory is managed (people, settings, health, the external access); their own e-mail and
password open the workplace, the place where they use it every day, and where they connect their agent. The two
logins may well look alike (both are their e-mail), and they are still two accounts with two passwords.

Mention the launch list's step "link your own account to your person": in the panel they connect the administrator
login to the person just made, so that the panel knows who they are. It is a click of theirs, not yours. Say what
it is for: without a company directory, a change that only a person may make from the panel (opening sign-in from
outside, weakening its protections, resetting someone's second factor, issuing a company address) needs three
things together, and this is the first: the administrator login linked to a person, the panel's own sign-in code
for that login (a second step from an authenticator app, set up in the panel), and a confirmation on the server
(section 4). Until then the panel treats the administrator as nobody in particular.

## 4. The personal administrator, the second factor and their agent

Read where things stand first: `sh "$S/state.sh" get sign_in_variant` (`agents` or `directory`, as the installer said
in stage `external`) and `sh "$S/state.sh" get open_state` (the first line stage `open` read: `sign_in=on` means
sign-in from outside is open).

### The personal administrator (only without a directory)

With `sign_in_variant=agents`, the three facts the installer printed at the end of stage `external` hold; say the
third one now, in plain words: to change protected settings from the panel later, an administrator is confirmed on
the server. Look first:

```sh
sh "$S/server.sh" admin personal-admin-list
```

It runs `deploy/bin/memory-admin personal-admin list` on the memory's server and prints the rule (`personal_rule`)
and the confirmed administrators: login, name, when, and how (`cli` or `panel`). When the person's administrator
login is listed, nothing is left to do here.

Otherwise, once the person has done their two steps in the panel (section 3: the login linked to their person, and
the panel's own sign-in code set up for that login), ask for their word, for the login they name. The login here is
the **panel** login, the administrator's (normally their e-mail, `sh "$S/state.sh" get admin_login`), not their
workplace account. "Shall I confirm `<login>` on the server as a personal administrator? It lets that login, signed
in with its own code, make the changes only a person may make from the panel, and it raises a high alert that says
so." With their yes:

```sh
sh "$S/server.sh" admin personal-admin-confirm <login>
```

It runs `deploy/bin/memory-admin personal-admin confirm --login <login>` and prints the gateway's answer as it is:

- `"confirmed": true` — done. The panel session they have, if it was made before this first confirmation, becomes
  personal at its next request: no new sign-in. After a confirmation was ended and made again, though, they sign in
  to the panel again: a session that lived through the ending is never personal again.
- `"confirmed": false` — the login was already confirmed; nothing changed.
- `personal_admin_not_ready` with `missing`: `enabled` (the login is switched off), `linked_person` (not linked to a
  person), `own_code` (no panel code of its own yet). Say which of their steps is missing, wait for it, and run the
  command again; nothing else clears it.
- `directory_present` — a directory is enabled or the mode is advanced: no personal administrator is needed or
  possible. Nothing changed; say so.
- `login_ambiguous` — two accounts share that login. Show the refusal as printed and ask which account they mean.
- Any other refusal: show it as printed. Never work around it.

Say also, once: keep at least two personal administrators, so that a lost phone does not need the server; the first
one confirms the second in the panel (**External access**, **People**). And the two different logins of the
server's commands, for later: `memory-admin personal-admin confirm|end --login` takes a **panel** login;
`memory-admin outside-factor reset --login` (a person lost the phone of their second factor) takes that person's
**workplace** login.

With `sign_in_variant=directory` there is no personal administrator: administrators who sign in through the
directory make those changes. This skill does not lead the directory (`references/branches.md`).

### The second factor and the password for agents

In the workplace (the pages' address, signed in with their own e-mail and password), the page **Connect an agent**
leads them: first the second factor, with an authenticator app on their phone (the page offers nothing else until
it is set up); then, without a directory, their login for outside and their **password for agents**, which the page
shows to them alone. That password is not their workplace password and opens nothing inside. With a directory they
use their directory login and password instead. All of these are theirs: never in the chat, never in a window of
this skill.

### Their agent

Their agent connects through the external part, and only there. That needs the external part installed and sign-in
from outside open (`sign_in=on`). When it is not (the person said "keep it closed", or a reason of stage `open` only
a person can clear is still there), say so plainly, name what is missing and who can change it, and connect nothing:
the page "Connect an agent" shows the steps once it opens, and "say that you want to continue with Prisma Memory"
brings you back.

**Where the company address comes from.** Nobody issues it by hand on a new installation: while sign-in from outside
is on, the product makes one company address for each kind of agent the external part offers (Claude Code and Codex
at once; Claude and ChatGPT only while the second factor is required for everyone, the default), in the same run
that opens sign-in, at each start of the memory and every 15 minutes after (`contracts/edge/links.md`, section 17).
The page "Connect an agent" shows each to every person whose access from outside is on, and the panel lists them
under **External access**, **Company links**, marked as issued by `product:default`. The number on the last
`external:` line (`links=`) counts them. Read it before you send the person to the page (`sh "$S/state.sh" get
open_state`, or `edge-link open --check` again):

- `links=` 1 or more, with `sign_in=on`: the address is there; go on.
- `links=0` with `sign_in=off`: no address can exist yet; this is the "not open" case above.
- `links=0` with `sign_in=on`: the product's pass did not make one (an administrator removed it earlier, or the
  memory cannot read the external part's signed anchors, which the panel's **Company links** then says). Run the
  check again after a few minutes; when it stays 0, only a personal administrator can issue it, in the panel,
  **External access**, **Company links**, "New company link": agent **Claude Code**, "Who uses this address":
  **Every employee, in the workspace**. Neither the system key nor a command of this skill can: the product accepts
  this change only in a personal administrator's session (the confirmation above, then the panel signed in with its
  own code). It is the person's click, not yours.

On the page "Connect an agent", for the program **Claude Code**, the page shows two commands (and a sentence to give
an agent that carries them). The first command holds the **company address**: a secret of the installation. Tell
them **not to paste the commands, the sentence or the address into the chat**: they copy only the first command
(it begins with `claude mcp add`), or the address alone, and tell you when they have it. Then:

```sh
sh "$S/secret.sh" announce --purpose company-address --target "Claude Code"
# tell them the code; then:
sh "$S/secret.sh" give --purpose company-address --target "Claude Code"
```

The window takes the line and hands it to `connect-agent.sh add-link`, which finds the address and the client id in
it and runs the one command that adds the memory to Claude Code on this computer, for this user, under the name
`prisma-memory` (`claude mcp add --transport http --scope user --client-id <id> prisma-memory <address>`): the same
command the page shows. Claude Code keeps the address in its own settings; this skill keeps it nowhere, and what
Claude Code prints comes back with the address replaced by `<the company address>`. You never repeat it: not in
the chat, the state file, the journal, or a note. If they paste it into the chat anyway, follow
`references/secret-window.md` ("Secrets the installation makes").

Then the sign-in. Say first: "A browser window opens on the memory's sign-in page; sign in there with your login,
your password for agents and a code from your authenticator app." Then:

```sh
sh "$S/connect-agent.sh" login
```

It runs `claude mcp login prisma-memory` and waits while they sign in (let it run; it can take a few minutes). It
prints only lines of its own, the name and `login-exit: <code>`, never Claude Code's text (that can carry the company
address); when no browser window opened, or the exit is not 0, they run `claude mcp login prisma-memory` in a
terminal of their own. When the sign-in page never loads, run `sh "$S/server.sh" reach` first: a port 443 closed on
the way is the usual cause (`references/open.md`, section 4). `sh "$S/connect-agent.sh" status` prints three lines of its own, never Claude Code's text and
never the address: `name: prisma-memory`, `registered: yes|no` (whether Claude Code knows the entry) and `get-exit:
<code>` (the exit code of `claude mcp get`). It does not say whether the sign-in worked: `login-exit: 0` of `login`
does, and the memory's tools in a new session prove it. `add-link` run again keeps the registration Claude Code has until the new one is accepted.

The memory's tools appear in a **new** Claude Code session. In that session the memory offers its own short rules
for agents (the memory skill); the agent asks before installing them, and "yes" is the right answer. A first thing
to try there: "Remember that our installation was finished today", then "What do you remember about the
installation?". It works wherever they are, without the private line.

When `add-link` says the `claude` command is not on this computer (exit 3), this skill is running in another
program: the page "Connect an agent" shows the steps for that program; the person follows them there, and nothing of
the address comes into the chat. Each colleague connects their own agent from the same page; this skill connects
Claude Code on this computer only. Claude (the app and claude.ai) and ChatGPT: `references/branches.md`.

## 5. Closing setup mode

Setup mode let the installation be configured from the server. It closes by itself after 72 hours. Close it now,
and replace the system key in the same step so that every earlier copy stops working, unless the organisation is
about to configure sign-in through its directory, in which case leave it open, say until when, and say who closes
it (`deploy/bin/memory-admin setup-mode close` on the server, or "Finish setup" in the panel). "I don't know" means
close: a protected setting that was never set can still be set once from the server afterwards with a provisioning
file. Closing waits for their yes (`references/talking.md`).

```sh
sh "$S/server.sh" admin close-setup
sh "$S/server.sh" admin setup-mode       # must say it is closed
sh "$S/server.sh" admin readiness
```

`readiness` is the product's list of checks before its strict mode (`advanced`). In `basic` mode it prints the
open lines that concern this installation and only counts the ones that the advanced mode alone needs: a `fail`
there does not mean that something is broken today. Do not read the list out. Say in the person's words the two
or three lines that matter to them (the usual one: alert e-mail is not sent because no mail server is set) and that
the rest belongs to a stricter mode for organisations, described on the panel's page "Readiness". A line about setup
mode must be gone. `local_admin_factor` counts exactly the panel's own sign-in code of section 3: the authenticator
app of each enabled administrator login of the panel, set up on the panel's page "Two-step sign-in"
(`/admin/factor-local`). Once every such login has one, the line is ok and not printed; after section 4 it is gone.
When it is printed (`warn — Local administrator without a second factor: N of M`), that many panel logins still sign
in with a password alone: say so, name that page, and that it is theirs to do; with a confirmed personal
administrator at least that login has its code, so another panel login is the one without.
For what works today, `server.sh admin health` is the list to read: models, search, storage. After closing, the
settings that decide who may sign in are changed only by an administrator in the panel, or from the server with the
product's recovery commands.

`sh "$S/state.sh" done people`.

## 6. The handover

Say these in the chat, briefly, and offer to write them into a note file in their documents folder (no secret in
it: no company address, no password, no key).

**What is installed, what is open, what is closed and why.**
- The memory, on `<server>`; the external part on the same server, or on the second server `<second server>`, at
  the public name `<name>`.
- What is open now, from the last check (`sh "$S/server.sh" edge-link open --check` again if time has passed): the
  export of the open records, sign-in from outside, and writing from outside, each on or off. For each one still
  closed, the reason as the installer printed it and who can change it (`references/open.md`). Records marked closed
  never leave the memory's server.
- The sign-in variant (a company directory, or the password for agents), and whether a personal administrator is
  confirmed.
- The pages: through the private line (or the closed network); never on the internet unless an administrator puts
  an HTTPS front before them. With colleagues, how they reach the workplace in this layout, from the table in
  section 2, in one or two sentences; where they cannot, say so here again, with what the person can do.

**What to keep.**
- The administrator login and the password they chose: only they have it. Their own e-mail and password for the
  workplace, their password for agents and the phone with their second factor.
- On the memory's server: the installation's data and secrets live in the folder the installer named (`Home:`,
  normally `~/prisma-memory-home` of the installing account). The `secrets` folder inside it must be part of every
  backup. The system key of the administrator API is in `~/prisma-memory-admin/system-key.json`.
- **The key folder of the external part**, `secrets/edge-link` in that home folder: the signers, the link's keys and
  certificates. Copy it to a safe place now if it was not copied right after `init` (`references/external.md`), and
  keep it in every backup. Never delete it to start again: after the first start a new key ceremony without a
  directory is refused, and only the copy brings the link back.
- The certificate's key of the public name stays where it was made, on the server where the external part runs
  (`~/prisma-memory-tls/<name>`, or the paths they gave). The certificate has an end date: say it (stage `external`
  read it). A new certificate for the same key goes in with `cert-put`; how the running external part takes it up is
  for the product's documents (`deploy/compose-edge/README.md`) and an administrator, not a step of this skill.
- On this computer: the state folder (`sh "$S/state.sh" path`) with the keys that reach the servers: this
  installation's key and pin for the memory's server, and, with two servers, the second server's own key and pin
  (`edge_id_ed25519`, `edge_known_hosts`). After the full preparation, password sign-in to a server is off: these keys
  and the provider's own console are the ways in. Losing this computer means going through the provider's console.
- The firewall lines for the external part that this skill added as root (`references/external.md`, section 2) hold
  until that server restarts. Keeping them across a restart is the server's administrator's step; the product's
  documents name the usual package for it (`iptables-persistent`). Say this plainly: after a restart, until those
  lines are back, the narrowing they give is missing. With two servers, name the one that matters most: on the
  **second server**, port **5432** (the copy's database, on its private address). Say it for the branch it is:
  - the second server was prepared in the full form, `--server edge admit` ran there, and no full preparation ran
    after that admit: the Docker guard keeps admitting that port from the memory's server alone after a restart too
    (its rules are restored at every start); the host line is a second layer, which also stops the server's other
    containers, and it is gone after a restart. (A full preparation after that admit left a guard that admits no
    pair: the port is closed to the memory's server too, and the link cut, until `--server edge admit` runs again.);
  - the second server was prepared otherwise (Docker only, swap only, none, or its administrators keep the
    firewall): there is no guard of this skill there. After a restart, until the host line is back (or the
    administrators' own rule stands), that port answers every host that reaches the private address; only the
    database's own access rules (the relay's roles, from the memory's server, with a client certificate and a
    password) stand between them and the copy.
  The one command that puts the host line back: `sh "$S/server.sh" --server edge host-rules edge-db --sudo <kind>`.
- With two servers, on the **memory's server** the link to the second server keeps working after a restart, a restart
  of Docker or a later `admit` there: a Docker guard of the full form lets the link's own bridge (`pmle-…`) pass on
  to the lines below it. The link's three lines (where the link may connect) are the narrowing that is gone after a
  restart; `sh "$S/server.sh" host-rules link-egress --sudo <kind>` puts them back the same way.
- After a lighter preparation (Docker only, swap only, or none) on a server that the internet can reach, say what
  was **not** done, because nobody else will: the server signs in as before (a password that worked still works),
  no firewall was added, automatic security updates were not turned on, and with "Docker only" under root the
  installation runs as root. These are theirs, or their administrator's, to decide. Do not promise to add them
  later with this skill: the full preparation is meant for a fresh server, before the installation.

**Backups.** Nothing is backed up automatically. A backup is a copy of the home folder (with the external part's key
folder in it) and one small settings file, made while the installation is stopped, kept encrypted on another
machine; the steps are in `~/prisma-memory/docs/backup.md` (also in the repository). Offer to walk through it
another day; this skill does not automate it.

**Upgrades.** Both parts move to a new version together, in one window: between the memory's upgrade and the
external part's, agents can neither read nor sign in. On one server, two commands in the product's folder on the
memory's server:

```sh
deploy/compose/setup upgrade
deploy/compose/setup edge-link one-server-upgrade
```

The first copies the database and rolls back by itself if the new version does not start; the second brings the
external part to the same version and opens or closes nothing. On two servers the steps are those of
`~/prisma-memory/docs/external-server.md`, "Upgrading": `setup upgrade`, `setup edge-link images`, `setup edge-link
sign-anchors`, `setup edge-link kit --out <folder>`, then on the second server the **new** kit's own
`compose-edge/setup upgrade --kit <folder>`. One server stays one: there is no command that moves the external part
to a second server later; that is a new installation of it (`references/branches.md`). Updating the servers' own
systems is theirs too: the full preparation turned on automatic security updates; a server someone else runs is
theirs to update.

**What access remains, and how to take it away.** Be exact; `sh "$S/access.sh" forget` prints the list with the
real names (and `sh "$S/access.sh" --server edge forget` for the second server). There are different keys, and the
difference is the point:

| What remains | What it can do | How to remove it |
|---|---|---|
| **This installation's key** (lines ending in `prisma-memory-install` in `~/.ssh/authorized_keys` of the sign-in account and the installing account; the private half in the state folder) | A full sign-in to the memory's server: this is your access | `sh "$S/access.sh" revoke --yes`: removes the lines and deletes the private half once the server confirmed each removal and refuses the key |
| **The second server's key** (lines ending in `prisma-memory-install-edge` there; the private half `edge_id_ed25519` in the state folder), with two servers | A full sign-in to the second server | `sh "$S/access.sh" --server edge revoke --yes`, the same way |
| **The line's key** (one line ending in `prisma-memory-tunnel`, in the account `memory-line`, or the one the server's administrators made) | Forwards the memory's two ports to this computer, nothing else: no shell, no commands. **The person's own way to the pages** | `sh "$S/tunnel.sh" remove --sudo <kind>` deletes the key here and the account `memory-line` there; without `--sudo` only the key here, which is enough to end the line. They lose their way to the pages with it; their agent keeps working |
| The skill's helper programs, `~/.prisma-memory-install` on each server | Nothing by themselves | after the person's yes: `sh "$S/remote.sh" remove --yes`, and `--as install` when the two accounts differ; `sh "$S/remote.sh" --server edge remove --yes` on the second server |
| The copy of the product in the sign-in account's home, when the installing account is another one, and the copy on the second server | Nothing; they were used to prepare the servers | theirs to delete, or `sh "$S/ssh-run.sh" -- 'rm -r ~/prisma-memory'` (with `--server edge` for the second) after their yes |
| The test person and its key | A key file on the memory's server; the key itself ends by itself within seven days | `sh "$S/server.sh" admin forget-test-key` deletes the file; the key can be revoked in the panel |
| The system key file, `~/prisma-memory-admin/system-key.json` | The administrator API, for whoever can read the file on the server | keep it while people are added with `invite.sh`; otherwise it can be deleted, and a new key issued on the server later |
| Claude Code's entry `prisma-memory` on this computer | The person's agent, signed in as the person through the external part | theirs: it is their agent. `sh "$S/connect-agent.sh" remove --yes` takes it away when they ask, never without their yes |
| From an earlier version of this skill: `agent-key` and `mcp-headers.sh` in the state folder | A personal key of the person's, which Claude Code sent through the private line; this skill no longer sets that up, because agents connect through the external part | once the new connection works, and after the person's yes: `sh "$S/connect-agent.sh" remove --yes` deletes both files (and the entry of that name, which `add-link` already replaced); the key itself is revoked by the person in the workplace, page "Keys and agents" |

Ask what they want, with three plain choices:

1. **Keep it** (the default for "decide for me"): you can help with updates and problems later without setting the
   connection up again, and add colleagues where they reach the pages (a closed network, or once an HTTPS front
   stands). Remove only the test key file.
2. **Remove your access, keep theirs:** `access.sh revoke --yes` (and `--server edge` for the second server) after
   everything else (the helpers and the test key file first, since removing them needs the key). The line and their
   agent keep working, because the line has its own key and the agent comes in through the external part. Say what
   this means: after it nobody can sign in to the servers over SSH with a key from this computer except to forward
   the two ports; administering the servers goes through the provider's console, or through a key they add
   themselves. When it ends with `NOT complete` (the server could not be reached, or still takes the key), nothing
   was deleted here and their access is not gone: say so, and run it again once the server answers; never tell them
   it is done before it says `revoke: done`.
3. **Remove everything:** as 2, but `tunnel.sh remove --sudo <kind>` before the revoke. The memory keeps running on
   the servers and agents keep connecting through the external part; nobody reaches the pages until an administrator
   makes a new way in. Make sure that is what they mean.

When a person says only "remove it", say the three choices in one sentence each and ask which; for a person who
uses the memory alone through the line, 2 is what they almost always mean. On a server someone else runs whose
rules ban outside keys, it is 3 for the keys.

`sh "$S/state.sh" done handover`. Close with what works now in two lines, what is theirs to do next (from the
reasons still closed, the readiness lines and the launch list), and how to call you back: "say that you want to
continue with Prisma Memory", or for the line alone, the desktop file.
