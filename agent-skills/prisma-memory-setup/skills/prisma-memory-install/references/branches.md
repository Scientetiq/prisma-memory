# Off the main road

The main road is: the default security mode; the memory on one Linux server, or on two with the external part on a
second one; the memory's pages reached through the private line from the person's computer; the external part on
the internet, at a public name with a certificate, where agents connect. Each section below is a situation that
leaves it. For each one this file says whether the skill **leads** it, **leads part of it**, or **does not do it**,
and what you tell the person. "Does not do it" is a full answer: say it plainly, name the document (paths are in the
product's copy on the server, `~/prisma-memory/`, and in its repository), and offer to carry on with what the skill
does do.

| Situation | The skill |
|---|---|
| A server an IT team runs | leads |
| A server that already runs something | leads part (the careful form), or stops |
| A team inside a closed network (office network, VPN) | leads part |
| A team on a server on the internet | leads the agents' way in; the pages stay behind the private line of this computer, so colleagues need a way to them: a closed network, an HTTPS front of their own, or, on a server of their own, the network branch the person chose |
| The network branch: a private network of the person's devices for the pages and SSH, Cloudflare Tunnel for agents | leads part, only when the person chose it: explains, checks and records; installs and configures neither program |
| The external part, on one server or on a second one | leads |
| No public name yet | leads part: says what is needed, installs the memory, waits for the name |
| No certificate yet | leads: makes the key and a signing request on the server |
| One server now, two servers later | does not do it (no such command) |
| Sign-in from outside without a company directory | leads |
| Connecting a company directory | does not do it |
| HTTPS for the pages people work in | does not do it |
| Claude (the app and claude.ai) and ChatGPT | nothing to lead: the installer signs them in, their company addresses come by themselves |
| The strict security mode (`advanced`) | does not do it |
| A server without internet | does not do it |
| A GPU, models on their own hardware | does not do it |
| The admin panel on its own port | leads on request |
| A second installation on the same server, the site folder | does not do it |
| Upgrade, backup, restore | does not do it (the handover names the commands) |
| Trying it on the person's own laptop | does not do it |

## A server an IT team runs

Led. The differences from the main road, all of them because the server is not the person's:

- Ask for everything at once (`references/server.md` has the list for the letter), for each server of the
  installation: with two servers, the second one is asked for in the same letter.
- Preparation: when Docker is there and the account may use it, nothing is prepared (`prepare --mode none`).
  Otherwise the Docker-only form, which touches nothing else. If the account has no administrator rights, IT runs
  that one command themselves, or installs Docker their own way: `sudo bash deploy/host/prepare-host.sh --managed`
  from a copy of the product.
- The server's identity key: ask IT for its fingerprint in the same request.
- Their rules about keys of outsiders: ask early. This installation's key and the line's key are both such keys;
  `references/finish.md`, section 6, says what follows when they must go.
- Never change the firewall, the sign-in rules, accounts, time or updates on such a server, and never add an
  account to the group `docker` without IT's word: that group equals administrator rights on the machine. The
  external part needs port 443 open to the internet and, with two servers, the database port between the two
  machines, and root firewall rules: on such a server these are IT's to apply; `references/external.md`, section 2
  ("On a server someone else runs"), gives the exact lines to send.
- Memory short of 7 GiB with swap: the swap file is IT's to add.
- How colleagues reach the pages is the next section; their agents connect through the external part.

## A team inside a closed network

Led in part. The installer can publish the two ports as plain HTTP on the server's address inside a closed network
(an office network or a VPN), for people who are inside it. Decide this **before the first installer run** where
you can: the profile is written into the installation's settings file `deploy/compose/.env`, and on an existing
installation the installer refuses the option and says to edit that file, which is an administrator's change, not
a step of this skill. The data and the settings of an installation are not lost by that change.

- Ask for the server's IPv4 address in that network. Then: `sh "$S/server.sh" install --internal-http <address>`.
  The address must be one of the closed network. Never give the installer a public address: it would publish
  plain HTTP on the internet.
- On a server prepared in the full form, the product's own guard still blocks the two ports from outside. The
  installer's summary prints a `Firewall:` line with the command that admits them (`... prepare-host.sh --only
  firewall --admit <address>:8080,<address>:8081`, and the panel's own port with `--admit-admin` when it has one;
  `--admit-from <network>` narrows them). It needs root. First ask, in plain words: "Which network may open the
  memory's pages and its administration panel: only your office network (or VPN), or anywhere that can reach this
  address?" Name the panel whenever the summary printed a panel port (`admin_port` in the state): the same answer
  covers the panel's port too, so "anywhere" opens the administration panel to anywhere as well. The default for "I
  don't know" is the office network: ask for it as they know it (an address range such as `192.0.2.0/24`, or their
  IT's answer). Then tell the person what it opens, get a yes, and run it right after the install, without the
  external part (the step names the workplace pairs alone until there is one):
  `sh "$S/server.sh" admit --sudo <kind> --admit-from <network>`. Only when the person says plainly that the pages
  may be reached from anywhere: `--from-anywhere` instead. Without one of the two the step refuses on a closed
  network. The answer is recorded and named again on every later run.
- **A run replaces the list of the run before.** Every pair the guard admits must be named in each run: the step
  names every pair of this installation (the workplace ports, the panel's port, port 443 of the external part on
  one server) and refuses when a value it needs is missing. A pair that the server's administrator added by hand with
  `prepare-host.sh` is not known to this skill and is dropped by the next run: ask whether there is one before the
  first run; if there is, this skill does not run the step, and the administrator runs the command with that pair
  added by hand. The default for that question is in `references/external.md`, section 2 (not asked after this
  installation's own full preparation of a server running nothing else).
- One server with the external part on a closed-network installation: port 443 stays open to the internet, and the
  network the person named narrows the workplace ports and the panel's port alone (the step gives each of those pairs
  its own networks, `--admit-source` and `--admit-admin-from`, instead of `--admit-from`, which would narrow port 443
  too).
- Set the address of the memory to `http://<address>:8081` (`references/install.md`, section 6). People open that.
- It is plain HTTP. That is acceptable only inside a network the organisation controls. Say so.
- Agents connect through the external part here too, and nowhere else: it needs a name that colleagues' computers
  find, a certificate their programs trust, and port 443 reachable from where those computers are. Stage `external`
  checks the name and the certificate the same way; a name that only the company network knows is fine when the
  agents are inside it. When there is no such name, the memory works for people through its pages and no agent
  connects until there is one.

## A team on a server on the internet

The agents' way in is led: every person's agent connects through the external part, at its public name, with the
company address, the person's own password for agents (or their directory password) and a second factor. But each
person first opens the workplace once: the page **Connect an agent** is where the code for agents (the second factor) is set up and the
password for agents is shown (`docs/external-server.md`, "The agents variant"); the external part serves only the
agents' sign-in and a page to end one's own connections, never the workplace. And the pages are a different matter:
the installer keeps their ports on the server's loopback address, and plain HTTP must not be published on the
internet (`docs/installation.md`, "Publishing over HTTPS"). The private line this skill makes (`tunnel.sh`) is for
**this computer only**: it has one key, and no command of this skill makes a line for another person's computer.

So, for colleagues, one of these, and say which before they order anything (`references/server.md` asks it):

- **The team works inside an office network or a VPN** where the memory's server has an address: the closed network
  (the section above), decided before the first installer run. Colleagues open the pages at that address.
- **An administrator puts an HTTPS front before the pages** (`docs/installation.md`, "Publishing over HTTPS": a TLS
  proxy of their own before the pages' port; the front of `deploy/front/README.md` is not this one, it serves the
  gateway's port only and never the pages). Not done by this skill; once it stands, colleagues' links use its
  address (`invite.sh hand --base <its address>`).
- **A private network of the person's devices** (the network branch, `references/network-access.md`): on a server
  of their own, and only when the person chose it in stage `server`. Each person's devices join that network in the
  person's account with its provider; the pages are passed there over HTTPS from the server's loopback address, and
  colleagues' links use its address (`invite.sh hand --base <net_pages_url>`). The skill explains and checks it; the
  person sets it up.
- **Neither**: only the person at this computer reaches the pages, through the line, and finishes connecting an
  agent. Say it plainly, as a fact of this layout, not as a step that comes later: "your colleagues' agents cannot
  connect until your organisation gives them a way to the pages (a VPN with the memory in it, or an HTTPS front);
  the external part is ready for them the day they can". An installation made without the closed network gets it
  later only by an administrator's change of `deploy/compose/.env` (the closed-network section).

Never publish the pages' ports on the public address, and never give colleagues the installation's key or the
line's key. A private network or a tunnel service of another company is never your own initiative: only the named
optional branch, offered once in stage `server` and taken only after the person chose it
(`references/network-access.md`).

## The network branch

Led in part, and only when the person chose it (`references/server.md`, "The network branch"; then
`references/network-access.md`). On a server of their own without a closed network the skill offers once: the pages
and SSH over a private network of the person's devices (Tailscale), the agents' address through Cloudflare Tunnel, or
both. It is never offered on a server an IT team runs. The skill says what each changes, gives the steps, checks the
server with `sh "$S/server.sh" survey`, moves its own SSH route only to the same machine
(`sh "$S/access.sh" retarget`), proves the front's origin and has it believe the observed connector address before
the person switches the agents' name (`sh "$S/server.sh" tunnel-origin`, `tunnel-believe`), and records the answers;
the person installs, signs in to and configures both programs, and closes any old way last. On a server the person
already uses in that private network with routes or an exit node, the private-network half stops. Untested with
this release.

## The external part, on one server or on a second one

Led (`references/server.md` asks one or two; `references/external.md` installs it; `references/open.md` opens it).
On one server the installer does it in one command; on two, the second server gets its own key and pin, its own
preparation, and the kit the memory's server makes. Opening anything to the internet is done only by the installer's
own command, through the product's own readiness gate, and only with the person's yes to installing it.

## No public name yet

Led in part. The external part needs a public DNS name pointing at the server where it runs (the memory's server
with one server, the second one with two), a certificate for that name, and port 443 reachable from the internet;
`references/server.md` says so at the start, before a server is ordered or prepared, never first at the end. Without
a name: install the memory and prove it; at stage `external` say what is missing in one sentence: "a name such as
memory.example.com that points at <the server's public address>; whoever manages your domain adds it". Install
nothing of the external part, and mark the stage with what is true (`sh "$S/state.sh" done external "not installed:
no public name yet"`), so that their own sign-in, closing setup mode and the handover go on; stage `open` and the
agent's connection wait for the name, and the handover says so. When the name exists and they come back, run stage
`external` again from its start (every step of it can run again), then stage `open` and the agent's part,
`references/connect.md`. Never use a raw address instead of a name, and never a name of a third-party
service on your own initiative: only the name the person chose (with Cloudflare Tunnel, their own name in their
account, `references/cloudflare-tunnel.md`).

## No certificate yet

Led. Stage `external` makes the certificate's key and a signing request on the server where the external part runs
(`sh "$S/server.sh" [--server edge] cert-request --name <name>`); the key never leaves that server. The person takes
the request, which is public, to whoever issues their certificates, and brings back the certificate file; `sh
"$S/server.sh" [--server edge] cert-put --name <name> --file <path on this computer>` puts it next to its key and
refuses anything that holds a private key. A certificate they already have is
used where it lies: the installer reads the two files by their paths and checks that they match the name and each
other. This skill does not get certificates from a public authority by itself: the product has no such client.

## One server now, two servers later

Not done. There is no command that moves an installation's external part from one server to a second one: one server
stays one. Moving later means installing the external part anew on the second server, with its own key ceremony
(`docs/external-server.md`), which is work for an administrator with those documents. Say this when they choose
(`references/server.md` does), and again at the handover.

## Sign-in from outside without a company directory

Led. Without a directory, the installer makes the link for the password for agents: each person sets up a second
factor in the workplace and finds their login and their password for agents on the page "Connect an agent". The
variant is found by the installer and said, never asked (`references/external.md`). Changing protected settings from
the panel then needs a personal administrator, confirmed on the server (`references/finish.md`, section 4).

## Connecting a company directory

Not done. People can sign in through LDAP or OpenID Connect; those settings decide who gets in, are "protected",
and are set from the server with provisioning files that contain the directory's own secret
(`docs/installation.md`, "Protected settings" and "Sign-in through OpenID Connect"; the template
`deploy/compose/provision/oidc.example.json`). That is work for the organisation's administrator together with
whoever runs the directory. Two things you do: tell them that it is easiest **while setup mode is still open**
(the 72 hours after the first administrator was created), so do not close setup mode in stage `people` before
asking whether they plan this; and give each person an account with e-mail and password meanwhile
(`references/finish.md`, section 3), which works without a directory in the default security mode. A link of the
external part keeps the variant it was made with: a link made without a directory goes on using the password for
agents after a directory is connected, and changing that is a new key ceremony (`docs/external-server.md`).

## HTTPS for the pages people work in

Not done. The external part's HTTPS is for agents only. For the pages, an administrator can put their own HTTPS
proxy in front of the pages' port; it must pass the original `Host` and the header `X-Forwarded-Proto: https`
(`docs/installation.md`, "Publishing over HTTPS"). Offer to finish the installation without it: the private line
gives each person the pages from their own computer. The one exception is the network branch, when the person chose
it: Serve of their private network ends HTTPS for the pages inside that network (`references/tailscale.md`).

## Claude (the app and claude.ai) and ChatGPT

Nothing to ask and nothing to run. A new installation's external part signs in Claude (the app and claude.ai) and
ChatGPT next to Claude Code and Codex. While a second factor is required for everyone (the default), the product makes
one company address for each of them by itself as soon as sign-in from outside is open; the panel lists them under
page "External access" (`/admin/external`), tab "Company links", and each person adds the address in the assistant's own settings. If the
second factor was lowered to optional or off before they exist, these two addresses wait, and the panel's list says
so; they come once it is required again. Once they exist, lowering it is refused while they are live. Do not ask whether the team uses them, and do not issue their addresses by hand. Asked, say:
"They are already prepared: their company addresses appear by themselves while the second factor is required for
everyone." An installation made before this version gets them with the two steps of `docs/external-server.md`
("Claude and ChatGPT"); that is an upgrade, which this skill does not lead. This skill connects the agent's program
on this computer when it is Claude Code or Codex, and leads the person through the page for others
(`references/connect.md`); every other program on people's computers connects from the page "Connect an agent".

## The strict security mode (`advanced`)

Not done. The installation starts in the mode `basic`. `advanced` adds a second signature for sensitive changes,
security keys for administrators and stricter limits; this release refuses to switch it on (`roles_not_split`).
This skill's unattended steps (the first administrator by API, provisioning, accounts with e-mail and password, the
installer opening the external part) are steps of the mode `basic`.
Say: "I install it in the standard mode. The strict mode cannot be switched on in this release;
`docs/configuration.md` (Security mode and anchors) says why." Do not try to prepare or switch it.

## A server without internet

Not done. The installer can install from an **offline kit** (`deploy/compose/setup --offline KIT`), which is made
with `tools/release/offline-kit.sh` on another machine that has Docker and internet, from the same commit, and
copied to the server together with the clone. The server also needs Docker already. Making and moving the kit is
outside this skill; name `docs/installation.md` (the options table and "Requirements") and the head of
`tools/release/offline-kit.sh`. If the server reaches the internet through a proxy, that is a question for its
administrator, not something to configure by guessing. Agents from the internet need the external part, which needs
the internet by its nature.

## A GPU, models on their own hardware

Not done, and nothing to do in the installation: the product needs no GPU and does not run models. If the person
wants records never to leave their hardware, they run a model service of their own somewhere and give the memory
its address; that service is theirs to install. What the memory needs then is in `docs/models.md` (an
OpenAI-compatible embeddings endpoint can be self-hosted; such an endpoint may be listed in `models.allow_closed`),
and a service on the same server needs the network steps of `docs/installation.md`, "A model endpoint on the same
server". Until then, "not yet" is the right models answer.

## A server that already runs something

Look at the preflight with the person and decide together:

- **Other containers or services, and the person needs them (or does not know):** not the full form. It closes
  every incoming port except the remote sign-in and changes how people sign in to the whole machine, which is not
  ours to do on a machine with other duties. Use "nothing to prepare" when Docker is usable, else the Docker-only
  form; when memory is short as well, the swap-only form on top, with their yes. Ports in use: choose other ports
  (`references/install.md`, "Ports"). Port 443 already in use: the external part cannot run on that machine; say so,
  and a second server is the way.
- **Other services that the person is sure nobody needs** (a forgotten web server from an earlier try): the full
  form is possible; say that those services stay installed and stop being reachable from outside.
- **A Docker the script will not touch** (a distribution's Docker without the Compose plugin, conflicting
  packages, a rootless Docker, a version below 24): stop. The installer needs Docker Engine 24 or newer with
  Compose 2.40.3 or newer, not rootless. Replacing Docker on a machine in use is the owner's decision and work.
- **firewalld active:** the full preparation refuses to run beside it. Managed form, or stop.
- **An existing Prisma Memory:** never install over it. A second installation beside it needs its own name, home
  and ports (`deploy/compose/README.md`, "A second install on one server"); this skill does not do that.

## The admin panel on its own port

Led on request, usually an IT team's: `sh "$S/server.sh" install --admin-port <port>` runs the panel alone on its
own port, so that it can be opened to a narrower network than the pages. Decide before the first run where
possible; switching later signs everybody out. The private line then forwards that port too. Details:
`docs/installation.md`, "The admin panel on its own port".

## A second installation, the site folder

Not done. `--instance`, `--home` and `--site` exist for organisations that run several installations or their own
additions (`deploy/compose/README.md`, `docs/site-folder.md`).

## Upgrade, backup, restore

Not done by this skill. With the external part installed, **it is stopped first**, on the server where it runs
(`docker compose -p prisma-edge stop`), before an upgrade, a rollback or a restore: otherwise what was closed after the
copy of the database was made can go outside again. Then the documents lead: `docs/external-server.md`, "Upgrading",
"Rolling back" and "After restoring the internal database"; `docs/installation.md`, "Upgrade and backup"; and
`docs/backup.md`. The handover names the commands of an upgrade (`references/finish.md`, section 6). The connection
this skill set up can serve for them later, with the person present.

## Trying it on the person's own laptop

Not done. The installer supports Linux servers (the list in `references/server.md`); a Mac or Windows laptop is
not one of them. The smallest honest way to try it is a small rented server and the model simulator.
