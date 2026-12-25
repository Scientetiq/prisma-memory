# The proof, the people, the handover

"Installed" is not the finish. The finish is: the memory proved itself, the external part is installed and open as
the person decided, the person can sign in themselves, an administrator is confirmed where there is no company
directory, their own agent is connected through the external part and checked link by link, setup mode is closed,
and they know what works now, what is not done yet for operation, what to keep, how to upgrade, and what access you
still hold. Do not say "done" before the proof in section 1 has passed, and do not say "it works" of a link that was
not checked (`references/connect.md`, section 7).

Contents: 1 the proof (stage `proof`) · 2 the person sees it · 3 their own sign-in · 4 the personal administrator,
the second factors and their agent · 5 closing setup mode (2 to 5 are stage `people`) · 6 the handover (stage
`handover`)

**Each setting is marked on its own.** Stage `people` is several settings of the person's, and one "done" from them
never counts for two (`references/talking.md`, "The five sign-ins"). Record each when it is proven, with the time:

| Key | Recorded when |
|---|---|
| `people_line` | The person opened the panel through the private line (or the closed network's address) |
| `people_workplace_login` | They signed in to the workplace with their own e-mail and password |
| `people_admin_link` | The panel's administrator login is linked to their person |
| `people_admin_factor` | The panel's own sign-in code is set up for that login |
| `people_agent_signin` | Their login for outside and password for agents are shown to them (or, with a company directory, their directory sign-in is the one) |
| `people_agent_factor` | Their second factor for agents is set up in the workplace |
| `people_setup_closed` | Setup mode is closed (section 5) |

```sh
sh "$S/state.sh" set people_admin_factor "done $(date -u +%Y-%m-%dT%H:%M:%SZ)"
```

(The key for the password for agents is `people_agent_signin`: the state refuses key names that look like a secret's.)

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
`references/connect.md`). So it proves the first two links of the path only, and you say no more than that.

`proof: PASSED` is the proof: an agent's key was accepted, a note was saved and found. Its last line is about
search by meaning. The proof can only say that search by meaning is off; that it is on you learn from the
`embedder` line of `server.sh admin health`, so read that line before you tell the person that their embedding
model answers. Without models, or with the choice "not yet", `is NOT active yet` is expected: keyword search
found the note. With real models connected the same line right after the installation can mean that the note's
vectors are not computed yet: wait a minute, run `mcp-proof` again, and look at `health`; a models or embedder line
that stays not ok points at the address, the model name or the key (`references/models.md`, section 4). The proof
does not exercise the chat model: the probe of stage `models` did (`models_probe`); say that summaries show it at
work on the first record they add. A `FAILED` line names the step: connect (the key or the address), saving, or
search; look at `health` again and at `references/resume.md`.

Record the two links (`references/connect.md`, section 7), each `ok <time>` or `failed <one word>`:

```sh
sh "$S/state.sh" set chain_health "ok $(date -u +%Y-%m-%dT%H:%M:%SZ)"    # or "failed health"
sh "$S/state.sh" set chain_inside "ok $(date -u +%Y-%m-%dT%H:%M:%SZ)"    # or "failed connect|saving|search"
```

`sh "$S/state.sh" done proof`, then stage `external` (`references/external.md`).

## 2. The person sees it

Stage `people` starts here, after stage `open`.

**Through the private line (the main road for the pages).** The pages people work in are not on the internet; the
line brings them to this computer. Set it up and open it:

```sh
sh "$S/tunnel.sh" setup --sudo <kind>
sh "$S/tunnel.sh" start
```

`setup` makes a key of its own for the line and, as root (the same `<kind>` as for the preparation; for `password`
announce `--purpose sudo-password` first, `references/secret-window.md`), an account of its own on the server,
`memory-line`: no password, no shell, no group but its own, no sudo. Its one key line, owned by root, lets the key
forward to the memory's ports and nothing else. The consent package named this account and why: SSH lets any
forwarding key make a socket file on the server that leads back to this computer, and the account is there so that
such a key has nothing to reach. The setup does not take the limits on trust: it tries on the server a command, a
terminal, a window forward, file transfer, another port, the Docker socket and a forward back, and goes on only when
the server refuses each (`self-test: …: refused`); the forward it allows must answer with a page of the memory.
When anything gets through, the key is deleted here and there is no line; when the server's answers prove nothing,
there is no line either and the key stays for another try. Say so, and that this server's SSH service ignores the
limits of a key (`references/branches.md`). Changing only the ports on this computer later needs no root step.

It prints the pages' address on their computer, normally `http://127.0.0.1:8081`. When another program on their
computer already answers on a port the line needs, the line moves to the port 10000 higher on its own (18081, 18080)
and says so; it never opens over a port in use. Use the addresses it prints in everything below. On success it also
puts a file named "Prisma Memory" on their desktop at once and prints `launcher: <path>`: a double click opens the
line again (`tunnel.sh launcher` writes it again if it was deleted). Tell them, because they will need it: "The line
closes when this computer sleeps or restarts. When the memory's page does not answer, double-click 'Prisma Memory'
on your desktop first." Their agent does not use the line: it connects through the external part and works when the
line is closed.

`sh "$S/tunnel.sh" status` answers one of three, always with exit 0:

| Answer | Meaning | What you do |
|---|---|---|
| `tunnel: running (…; the local port answers: yes)` | The line is open and the pages answer here | Nothing |
| `tunnel: running (…; the local port answers: no)` | The line's process lives but nothing answers on the port | `tunnel.sh stop`, then `start`; when it stays `no`, `server.sh admin health` on the server |
| `tunnel: not running (…)` | Closed (sleep, restart) | `tunnel.sh start`, or the person double-clicks the desktop file |
| `tunnel: cannot check (…)` | This program does not let the script see the process (some programs run commands in a box) | Say so; nothing was stopped or started. Ask the person whether the page opens; when it does not, they double-click the desktop file. `stop`, `start` and `setup` refuse in this case (exit 4) and change nothing |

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
e-mail address) and password 1 of the five sign-ins. They land on the panel's home page with the launch list. When
they see it: `sh "$S/state.sh" set people_line "done $(date -u +%Y-%m-%dT%H:%M:%SZ)"`. To put the line on ports of
your choice on this computer: `tunnel.sh setup --web-local <n> --gateway-local <n>`, then `start`. When the pages'
port differs from the one in the setting `access.workplace_url`, write the setting again with the real one
(`references/install.md`, section 6).

**In a closed network** (`references/branches.md`): people open `http://<the server's address>:8081` directly; ask
the person to open `/admin` there. No line is needed for the pages; `people_line` is recorded the same way. Everything
below works the same.

**How colleagues reach the workplace.** Each colleague opens the workplace once before their agent can connect (their
code for agents is set up and their password for agents is shown on its page "Connect an agent"). Tell the person exactly which
way their layout gives, from the state (`pages_reach`, `server_kind`, `edge_server_kind`, `publish_addr`,
`web_port`, `admit_from`):

| Layout | How colleagues reach the workplace | What you offer |
|---|---|---|
| A closed network, on a server prepared in the full form | `http://<publish_addr>:<web_port>` from inside the network the person named; the Docker guard admits those ports from that network alone (`--admit-from`, or `--admit-source` beside port 443 on one server) | When `admit_from` is empty and `admit_from_anywhere` is not `yes`, the admit step has not run: offer it now (`references/branches.md`, "A team inside a closed network") |
| A closed network, on a server an IT team runs (or prepared otherwise) | The same address; the firewall is theirs: ports 8080 and 8081 (`gateway_port`, `web_port`) from the company network | Give the person the two ports and the address for IT; nothing for you to run |
| No closed network, the usual line (`pages_reach line`, no `net_pages_url`), one server or two | No way on this road: the pages are on the server's loopback and the line is this computer's alone; colleagues need a VPN, a closed network, or a private network of the person's devices | Say it plainly, with what they can do (`references/branches.md`, "A team on a server on the internet"); later, with an HTTPS front, `invite.sh hand --base <its address>` |
| No closed network, the private network of the person's devices (`net_pages_reach tailnet`, `net_pages_url` recorded) | `<net_pages_url>`, the HTTPS address that Serve gives the pages inside that network, from a device of a colleague whom the person added to the network in their account with its provider | Each colleague's sign-in: `sh "$S/invite.sh" hand --login <e-mail> --name "<name>" --base <net_pages_url>`; say that the link opens only from inside that network (`references/tailscale.md`, "Colleagues") |

With two servers nothing changes here: the pages are on the memory's server; the second server serves agents only.

With the simulator, say again that summaries are simulated. With real models, the launch list's model step is
ticked; with none, it is the next thing on their list.

## 3. Their own sign-in

The administrator account runs the panel; it is not a person in the memory. People sign in through a company
directory when there is one (`references/branches.md`, "Connecting a company directory"); without one, each person
gets an account with their e-mail and a password, made by the administrator. Remind them of the table of the five
sign-ins (`references/talking.md`): this is number 2. Make the person's own:

```sh
sh "$S/invite.sh" open --login <their e-mail> --name "<their name>"
```

It creates the person and their account through the administrator API and opens the one-time link in their browser,
on the product's own page, where **they** choose their password (at least 12 characters). Say that the link is
shown to nobody, you included, and works once, for 72 hours. Then they sign in at the pages' address with the
e-mail and that password and see their workplace; when they do, record `people_workplace_login`. `open` is for the
person at this computer alone: it opens the link here, and once it made their account it refuses another login.

**A colleague's account** is never opened here, where the person would choose the colleague's password:

```sh
sh "$S/invite.sh" hand --login <the colleague's e-mail> --name "<the colleague's name>"
```

It makes the account the same way and shows the one-time link on a page in this computer's browser, as text to copy,
with what to do: send it to the colleague over a channel they trust (whoever holds it sets that password); it is not
shown in the chat. The link carries the pages' address the colleague reaches, so `hand` needs one: the closed
network's (from the state), or `--base <the address of an HTTPS front>`. With the pages reached only through this
computer's line it refuses and makes no account (exit 3): say why (the table above). The administrator can do the
same in the panel: page "People" (`/admin/people`), tab "Local accounts", button "Add and get the link" (it shows the
link once, for them to send). `hand` needs this installation's key and the helpers on the server; the panel needs
neither.

People ask when they use which of the two. Say it once, in their words: the administrator login opens the panel,
the place where the memory is managed (people, settings, health, the external access); their own e-mail and
password open the workplace, the place where they use it every day, and where they connect their agent. The two
logins may well look alike (both are their e-mail), and they are still two accounts with two passwords.

**Linking the administrator login to their person**, and the panel's own code. The launch list on the panel's home
shows the step "Link your account". It is a click of theirs, not yours; give the way in one message, in the words
their screen shows (`references/talking.md`, "Names on the screen"): page "Administrator access"
(`http://127.0.0.1:8081/admin/operator`, or the closed network's address), field "Person": the person just made,
button "Link". Record `people_admin_link` when they say it is linked. Then the panel's own sign-in code (number 4 of
the five sign-ins): page "Two-step sign-in" (`/admin/factor-local`), button "Set up the second factor"; ask them to
rename the new entry in their authenticator app right away to "<the installation's name> — Admin". Record
`people_admin_factor` when they signed in to the panel with the code once.

Say what this is for: without a company directory, a change that only a person may make from the panel (opening
sign-in from outside, weakening its protections, resetting someone's second factor, issuing a company address) needs
three things together: the administrator login linked to a person, the panel's own sign-in code for that login, and
a confirmation on the server (section 4). Until then the panel treats the administrator as nobody in particular.

## 4. The personal administrator, the second factors and their agent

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
workplace account. This confirmation is on the short list of what still waits for the person's own word: it raises
a protection's alert and makes a person able to weaken protections. "Shall I confirm `<login>` on the server as a
personal administrator? It lets that login, signed in with its own code, make the changes only a person may make
from the panel, and it raises a high alert that says so." With their yes:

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
  command again; nothing else clears it. A `missing` that names a step you recorded as done means that record was
  wrong: clear it by saying so, and record the step again when it is really done.
- `directory_present` — a directory is enabled or the mode is advanced: no personal administrator is needed or
  possible. Nothing changed; say so.
- `login_ambiguous` — two accounts share that login. Show the refusal as printed and ask which account they mean.
- Any other refusal: show it as printed. Never work around it.

Say also, once: keep at least two personal administrators, so that a lost phone does not need the server; the first
one confirms the second in the panel (page "External access", page "People"). And the two different logins of the
server's commands, for later: `memory-admin personal-admin confirm|end --login` takes a **panel** login;
`memory-admin outside-factor reset --login` (a person lost the phone of their second factor) takes that person's
**workplace** login.

With `sign_in_variant=directory` there is no personal administrator: administrators who sign in through the
directory make those changes. This skill does not lead the directory (`references/branches.md`).

### The code for agents and the password for agents

In the workplace (the pages' address, signed in with their own e-mail and password), the page "Connect an agent"
(`/connect`) leads them. It opens with the card "First set up the code for agents" (number 5 of the five sign-ins):
the button "Set up the code for agents" opens three numbered steps right there in the card (open the authenticator
app on their phone, scan the QR code, type the six digits). Then the card shows the recovery codes once, under
"Save your recovery codes", and keeps them on the screen until they tick "I have saved the codes" and press "Done";
ask them to keep the codes somewhere safe, not in the chat. Until the code is set up, the ways to connect below the
card are a muted preview and nothing in them can be pressed. The new line in their app is already called
"<the installation's name> (agents)" (while `edge.mfa_issuer_label` is empty, the default), so it is told apart from
the panel's at a glance; only where that setting was given a value of its own that does not tell the two apart, ask
them to rename the new entry right away to "<the installation's name> — Agents". Moving the code to a new phone and
new recovery codes are on the page "Code for agents" (`/external/factor`), linked from the card. Record
`people_agent_factor` when the page "Connect an agent" shows the steps for agents. Then, without a directory, "Your sign-in for agents": their login for outside and their
"Password for agents" (number 3), which the page shows to them alone behind the button "Show". That password is not
their workplace password and opens nothing inside. With a directory they use their directory login and password
instead. Record `people_agent_signin` when they have it (or, with a directory, when the page shows the steps). All
of these are theirs: never in the chat, never in a window of this skill.

### Their agent

`references/connect.md`: the program, the page's sentence given to you in the chat or through the window, the
command that adds the memory to the program, the sign-in, the skill for using the memory, and the check of the whole
path link by link, with the honest break at the new session. The company address in the sentence is not public and
you never repeat it; it is not a secret like a password either, and the person may give it to you either way
(`SKILL.md`, promise 2).

## 5. Closing setup mode

Setup mode let the installation be configured from the server. It closes by itself after 72 hours. Close it now,
and replace the system key in the same step so that every earlier copy stops working, unless the organisation is
about to configure sign-in through its directory, in which case leave it open, say until when, and say who closes
it (`deploy/bin/memory-admin setup-mode close` on the server, or "Finish setup" in the panel). "I don't know" means
close: a protected setting that was never set can still be set once from the server afterwards with a provisioning
file. Closing waits for the person's own word even after a "do everything", because it cannot be undone
(`references/talking.md`, "What still waits for the person's own word"): ask it in one sentence, with "close it" as
the default.

```sh
sh "$S/server.sh" admin close-setup
sh "$S/server.sh" admin setup-mode       # must say it is closed
sh "$S/server.sh" admin readiness
```

When `setup-mode` says it is closed: `sh "$S/state.sh" set people_setup_closed "done $(date -u
+%Y-%m-%dT%H:%M:%SZ)"`.

`readiness` is the product's list of checks before its strict mode (`advanced`). In `basic` mode it prints the
open lines that concern this installation and only counts the ones that the advanced mode alone needs: a `fail`
there does not mean that something is broken today. Do not read the list out. Say in the person's words the two
or three lines that matter to them (the usual one: alert e-mail is not sent because no mail server is set) and that
the rest belongs to a stricter mode for organisations, described on the panel's page "Readiness"
(`/admin/readiness`). A line about setup mode must be gone. `local_admin_factor` counts exactly the panel's own
sign-in code of section 3: the authenticator app of each enabled administrator login of the panel, set up on the
panel's page "Two-step sign-in" (`/admin/factor-local`). Once every such login has one, the line is ok and not
printed; after section 4 it is gone. When it is printed (`warn — Local administrator without a second factor: N of
M`), that many panel logins still sign in with a password alone: say so, name that page, and that it is theirs to
do; with a confirmed personal administrator at least that login has its code, so another panel login is the one
without. For what works today, `server.sh admin health` is the list to read: models, search, storage. After closing,
the settings that decide who may sign in are changed only by an administrator in the panel, or from the server with
the product's recovery commands.

`sh "$S/state.sh" done people` once the agent's links up to the sign-in are recorded (`references/connect.md`) and
setup mode is closed. The last three links and the skill for using the memory may still wait for the new session;
the handover says where the path stopped.

## 6. The handover

**With `net_offer accepted`, the network branch comes first** (`references/network-access.md`): each half the person
chose is added, proven from their computer, and recorded, or the person says it waits; then `sh "$S/server.sh"
ready`. The handover then names it with the rest.

Say these in the chat, briefly, and offer to write them into a note file in their documents folder (no secret in
it: no company address, no password, no key).

**First, two answers, never merged.** Read the state (`sh "$S/state.sh" show`) and say both, in this order, at the
top of the summary, not after it:

1. **Works now**: what was proven, link by link (`chain_*`, `references/connect.md`, section 7), in plain words: "the
   memory answers; a note saved and found inside; your name answers over HTTPS; your <program> signed in; in a new
   session it sees the memory's tools, knows you, and saved and found a note". Name the last link that passed and,
   when one failed or was not reached, that one with its word, and what brings it on. The skill for using the memory:
   installed, declined, or not supported by their program (`usage_skill`).
2. **Not yet ready for operation**: what must still be done so that it survives a restart and a failure. In this
   release two things always belong here, said as unfinished in the summary itself, never as a footnote:
   - **Backups: not set up.** Nothing is backed up automatically, and this release has no backup command; a failed
     disk loses everything since the installation. What the person does: the steps of `~/prisma-memory/docs/backup.md`
     (below), or their administrator's backup of the server.
   - **The firewall lines this skill added hold until that server restarts.** After a restart the narrowing they give
     is missing until they are put back, or until the server's administrator made them permanent with the product's
     own command, once as root (below, "What to keep"). This skill does not save all of the server's firewall rules
     blindly to make them last.
   - **What comes back after a restart**, from `sh "$S/server.sh" ready` (and `--server edge ready` with two servers),
     run now: the link's services and the external part's sign-in processes restart only after a failure, so after a
     reboot or a restart of Docker they wait for their boot command unless the boot unit runs it (below, "What to
     keep"). Say what `ready` said, with the command it named.

   Then record it:

   ```sh
   sh "$S/state.sh" set ops_backups not-set-up          # person-owns once they say their own backup covers it
   sh "$S/state.sh" set ops_rules_persist until-restart # saved once their administrator made the lines last
   sh "$S/state.sh" set handover_state works-now        # ready-for-operation only when both above are done
   ```

   Say "ready for operation" only when the person tells you that both are taken care of (`ops_backups person-owns`,
   `ops_rules_persist saved`); never on your own guess.

**What is installed, what is open, what is closed and why.**
- The memory, on `<server>`; the external part on the same server, or on the second server `<second server>`, at
  the public name `<name>`.
- What is open now, from the last check (`sh "$S/server.sh" edge-link open --check` again if time has passed): the
  export of the open records, sign-in from outside, and writing from outside, each on or off. For each one still
  closed, the reason as the installer printed it and who can change it (`references/open.md`). Records marked closed
  never leave the memory's server.
- The sign-in variant (a company directory, or the password for agents), and whether a personal administrator is
  confirmed.
- The pages: through the private line (or the closed network, or the private network of the person's devices at
  `net_pages_url`); never on the internet unless an administrator puts an HTTPS front before them. With colleagues,
  how they reach the workplace in this layout, from the table in section 2, in one or two sentences; where they
  cannot, say so here again, with what the person can do.
- **Where HTTPS of the agents' address ends** (`tls_ends`): `front`, on the external part with the certificate for
  the name; or `tunnel-provider`: at Cloudflare, the provider of Cloudflare Tunnel, which sees everything agents send
  and receive. Say it again in that sentence when it is `tunnel-provider`. With the network branch, also how SSH goes
  now (`net_ssh_route`, with `host_previous` as the way back), what the person closed (`net_public_closed`), where
  the agents' half stands (`net_tunnel_state`) and that the front's certificate stays theirs to renew, and that the
  branch is untested with this release (`references/network-access.md`).

**What to keep.**
- The administrator login and the password they chose: only they have it. Their own e-mail and password for the
  workplace, their password for agents and the phone with their two authenticator entries ("— Admin" and
  "(agents)").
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
  until that server restarts. The product's own command makes the same rules permanent: block `hostrules` of the
  preparation script, run once as root by the server's administrator with the value the installer printed after
  its own rules (a line that begins `to apply them and keep them across restarts of Docker and of the host, run once
  as root` and ends with the command; for one rule of the external part's setup it begins `to apply it and keep it`,
  ends `run once as root, with deploy/host/prepare-host.sh of the release:`, and the command stands on the next line):
  `bash ~/prisma-memory/deploy/host/prepare-host.sh --only hostrules --hold front-egress` for the external part on
  one server, `--hold edge-db=<the memory's server's address>` on the second server, `--hold
  link-egress=pmle-<id>@<address>:<port>` on the memory's server with two servers (`deploy/host/README.md`, "Host
  rules of the product's bridges"). It loads them after the Docker guard and before Docker, at every start of either.
  Its `--check` says the held rules are in force only when the first rule of `FORWARD` is the jump to `DOCKER-USER`
  and Docker is not on the nftables backend; otherwise they are loaded but not consulted, and the survey says so too
  (`sh "$S/server.sh" survey`: `host-rules:`, `forward-first:`, `docker-firewall:`). Not yet tried on a real server
  with this release: say so. Record `ops_rules_persist saved` only on the person's word that it ran and the check
  said in force. Say this plainly: after a restart, until those lines are back or held, the narrowing they give is
  missing. With two servers, name the one that matters most: on the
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
- **The link's services after a restart.** The core of the memory restarts with Docker. The link's services
  (`deploy/compose/setup edge-link up`) and, on the server of the external part, its edge-mcp, edge-auth and
  edge-logpump restart only after a failure: after a reboot or a restart of Docker they stay stopped, and agents get
  no answer, until their boot command runs. As the installing account: `cd ~/prisma-memory &&
  deploy/compose/setup edge-link boot` on the memory's server, and the external part's own `setup boot --home
  ~/prisma-memory-edge` (with the setup of the kit in use) where it runs. Each starts every service named here that
  has a container and does not run, whatever stopped it, and only while the core (or the external part's database and
  front) runs. On the memory's server it starts nothing after `edge-link down`, and it can stop and start one link
  service to free the relay's address (`~/prisma-memory/docs/external-server.md`, "When the relay does not run after a
  restart"). To have that done at every start of Docker, the boot unit, once as root (not yet tried on a real server
  with this release):
  `bash ~/prisma-memory/deploy/host/prepare-host.sh --only boot --boot-user <installing account> --boot-inner <its home>/prisma-memory/deploy/compose`
  (and `--boot-edge <its home>/prisma-memory-edge` where the external part runs on the same server).
  `sh "$S/server.sh" ready` prints these commands with the real values whenever such services exist and the boot unit
  has no entry for them, running or not, and then ends `ready: NOT ready after a restart`; it ends `ready: ok` only
  when every line it relies on was read and holds (`ready: NOT confirmed` when some need root to read).
- With two servers, on the **memory's server** the link's way to the second server passes the Docker guard after a
  restart, a restart of Docker or a later `admit` there: a Docker guard of the full form lets the link's own bridge
  (`pmle-…`) pass on to the lines below it. The link's three lines (where the link may connect) are the narrowing
  that is gone after a restart; `sh "$S/server.sh" host-rules link-egress --sudo <kind>` puts them back the same
  way, and `--hold link-egress=...` above keeps them.
- After a lighter preparation (Docker only, swap only, or none) on a server that the internet can reach, say what
  was **not** done, because nobody else will: the server signs in as before (a password that worked still works),
  no firewall was added, automatic security updates were not turned on, and with "Docker only" under root the
  installation runs as root. These are theirs, or their administrator's, to decide. Do not promise to add them
  later with this skill: the full preparation is meant for a fresh server, before the installation.

**Backups.** Nothing is backed up automatically (said above, in "not yet ready for operation"). A backup is a copy of
the home folder (with the external part's key folder in it) and of the settings files `deploy/compose/.env` and, with
the external part, `deploy/compose/.env.edge-link`. It is made while the installation is stopped and kept encrypted on
another machine; the steps are in `~/prisma-memory/docs/backup.md` (also in the repository). Offer to walk through it
another day; this skill does not automate it.

**Upgrades.** Both parts move to a new version together, in one window, by
`~/prisma-memory/docs/external-server.md`, "Upgrading": read it with the person before the first command. **The
external part is stopped first**, on the server where it runs: `docker compose -p prisma-edge stop`. Until its own
upgrade starts it again, agents can neither read nor write, and nobody signs in from outside. If the memory's upgrade
rolled back by itself, leave it stopped and follow "When the upgrade went back by itself" of the same document. The
way back to an earlier version is its section "Rolling back", never `setup upgrade --rollback` alone. After
an upgrade that was cut off hard, first look for the file `<home>/upgrade/current` on the memory's server: if it is not
there, do not roll back, run `setup upgrade` again.

After the stop, get the new release in the product's folder on the memory's server; then, on one server, two commands
there:

```sh
git fetch --tags && git checkout <tag of the new release>
deploy/compose/setup upgrade
deploy/compose/setup edge-link one-server-upgrade
```

If they say `nothing to upgrade` and `up to date`, they changed nothing and did not start the external part. Look
whether the new tag is checked out: if not, check it out and run both again; if it is, or to stay on the old version,
start the external part with `compose-edge/setup restart --home ~/prisma-memory-edge` of its installed kit.

`setup upgrade` copies the database and rolls back by itself if the new version does not start; `one-server-upgrade`
brings the external part to the same version and opens or closes nothing. On two servers the steps are those of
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
| **The line's key** (one line ending in `prisma-memory-tunnel`, in the account `memory-line`, or the one the server's administrators made) | Forwards the memory's two ports to this computer, nothing else: no shell, no commands. **The person's own way to the pages** | `sh "$S/tunnel.sh" remove --sudo <kind>` deletes the key here and the account `memory-line` there; without `--sudo` only the key here, which is enough to end the line. They lose their way to the pages with it; their agent keeps working. When it says the line cannot be checked, it signalled nothing: the line may still run until this computer sleeps or restarts; say so |
| The skill's helper programs, `~/.prisma-memory-install` on each server | Nothing by themselves | after the person's yes: `sh "$S/remote.sh" remove --yes`, and `--as install` when the two accounts differ; `sh "$S/remote.sh" --server edge remove --yes` on the second server |
| The copy of the product in the sign-in account's home, when the installing account is another one, and the copy on the second server | Nothing; they were used to prepare the servers | theirs to delete, or `sh "$S/ssh-run.sh" -- 'rm -r ~/prisma-memory'` (with `--server edge` for the second) after their yes |
| The test person and its key | A key file on the memory's server; the key itself ends by itself within seven days | `sh "$S/server.sh" admin forget-test-key` deletes the file; the key can be revoked in the panel |
| The system key file, `~/prisma-memory-admin/system-key.json` | The administrator API, for whoever can read the file on the server | keep it while people are added with `invite.sh`; otherwise it can be deleted, and a new key issued on the server later |
| The entry `prisma-memory` in their agent's program on this computer (Claude Code or Codex, when this skill added it) | The person's agent, signed in as the person through the external part | theirs: it is their agent. `sh "$S/connect-agent.sh" remove --yes` (with `--program codex` for Codex) takes it away when they ask, never without their yes. In Cursor and other programs the person added it, and removes it there |
| The skill for using the memory in their program's folder of skills, when installed | Rules for their agent; nothing by itself | theirs; it stays useful as long as the agent is connected |
| From an earlier version of this skill: `agent-key` and `mcp-headers.sh` in the state folder | A personal key of the person's, which Claude Code sent through the private line; this skill does not set that up, because agents connect through the external part | once the new connection works, and after the person's yes: `sh "$S/connect-agent.sh" remove --yes` deletes both files (and the entry of that name, which `add-link` already replaced); the key itself is revoked by the person in the workplace, page "Keys and agents" |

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
   With the network branch, revoking removes this computer's key from the server whichever route SSH takes; the
   private network itself, and Cloudflare Tunnel, stay the person's, in their accounts.
3. **Remove everything:** as 2, but `tunnel.sh remove --sudo <kind>` before the revoke. The memory keeps running on
   the servers and agents keep connecting through the external part; nobody reaches the pages until an administrator
   makes a new way in. Make sure that is what they mean.

Removing access is on the short list of what waits for the person's own word: the choice is theirs, even after a
"do everything". When a person says only "remove it", say the three choices in one sentence each and ask which; for
a person who uses the memory alone through the line, 2 is what they almost always mean. On a server someone else runs
whose rules ban outside keys, it is 3 for the keys.

`sh "$S/state.sh" done handover`. Close with the two answers again in two lines ("works now: …; not yet ready for
operation: backups and the firewall lines after a restart"), what is theirs to do next (from the reasons still
closed, the readiness lines and the launch list), and how to call you back: "say that you want to continue with
Prisma Memory", or for the line alone, the desktop file.
