# Stage `external`: the external part, on one server or on a second one

Agents connect to the memory only through its **external part**: a separate small installation that faces the
internet, keeps a copy of the records marked open, and signs people's agents in. This stage installs it where stage
`server` decided (`servers` in the state: `one` or `two`), with the installer's own commands; the access is opened
by the installer at the end (stage `open`, `references/open.md`). Everything here is the product's documents put
into steps: `docs/external-server.md` and `deploy/compose-edge/README.md` in the clone on the server. Where they are
silent, you do not guess: you say so.

The memory must be running (stage `install` done): the external part's key ceremony asks the memory's database
which sign-in variant it is. This stage uses helpers of its own: copy the helpers again first, for both accounts of
each server it touches (`sh "$S/remote.sh" [--server edge] push` and `... push --as install`); it overwrites them.

## The external part in the consent package

Installing the external part is the decision to open the access, so it is a line of its own in the consent package
(`references/talking.md`, "The consent package"), said in these words or theirs:

> This puts the memory's external part on the internet and opens it: agents of your people can sign in there, read
> the open records, and also save what they write, as those people. By default every active account may sign in
> from outside, with its second factor. Records marked closed never go there.

When you reach this stage, say in a sentence that this is the step the package named, then go on. Their answer to
that line, from the package or later:

- **Yes** (with the package): go on. It covers installing and opening; do not ask again before stage `open`.
- **"Install it, but keep it closed"**: `sh "$S/state.sh" set open_closed yes`. The installer then installs
  everything and opens nothing (`--closed`); it can be opened later by `deploy/compose/setup edge-link open` or by an
  administrator in the panel. Nothing else passes `--closed`.
- **No**: the memory works without it, with its pages through the private line and keys for scripts, and no agent
  connects. Mark the stage done with that note (`sh "$S/state.sh" done external "not installed: the person said no"`)
  and continue at stage `people`; the handover says how to add it later.

The sign-in variant is **not** a question. The installer finds it and prints one line; you say it to the person:

- `variant: agents - there is no directory: ...` — people sign in from outside with a password for agents that the
  memory makes for each of them, and a second factor (codes from an authenticator app) that is always required;
- `variant: directory - ...` — people sign in from outside with their company directory's password.

Record what it said (`sh "$S/state.sh" set sign_in_variant agents`, or `directory`): stage `people` takes its steps
from it.

With the agents variant the installer ends `init`, `up` and `one-server` with three facts. Repeat them in plain
words, change none of them:

1. Each person sets up the second factor in the workplace and finds their login and their password for agents on the
   page **Connect an agent**.
2. Every active account may sign in from outside, unless an administrator switches that person, or the default, off
   (panel, **External access**).
3. To change protected settings from the panel later, an administrator is confirmed on the server (stage `people`
   does it: `references/finish.md`, section 4).

## 1. The facts the installer will check, before anything is installed

What you need, on the server where the external part runs (the memory's server with one server; the second server
with two; with two, every command of this section takes `--server edge` as its first option):

- **The public name** (`external_name`), such as `memory.example.com`, pointing at that server.
- **Its address** for the front (`--publish`): an IPv4 address of that server, the one the name points at when it
  is on the server itself (the preflight's `addresses:` line). Behind a provider's address translation the public
  address is not on the server: then it is the server's own address on the interface of its default route (the
  check prints it as `default-address:`).
- **The certificate** for that name (PEM, with its chain) and **its key**, as two files on that server.
- **Port 443** free on that server, and open from the internet to it. The check below sees only the first;
  `server.sh reach`, run from this computer once the access is open, sees the second (`references/open.md`, section 4).

```sh
sh "$S/server.sh" [--server edge] external-check --name memory.example.com \
  --cert /path/fullchain.pem --key /path/privkey.pem --publish <address>
```

It only reads. When the check passes (`check: all ok`, exit 0) it records the name, the two paths and the address in
the state; when it does not, it records nothing, and the later steps refuse until a run passes. Its `check:` lines:

| Line | What you do |
|---|---|
| `check: ok the name ... points at this server` | Go on |
| `check: ok the name ... points at <address>, which forwards port 443 to this server` | Go on: the person said so (`--forwarded-from`, recorded as `external_forwarded_from`); `server.sh reach` after the opening is the proof (`references/open.md`, section 4) |
| `check: FAILED the name ... does not resolve yet` | The DNS record is missing or not visible yet. Only the person (or whoever runs their domain) can add it: say which record (an `A` record for the name, with the server's public address) and wait; a new record can take a while to be seen |
| `check: FAILED the name ... points at <address>, not at this server` | The record points elsewhere. Show both addresses and ask whether that address is their organisation's firewall, router or load balancer that forwards port 443 to this server. If yes, run the check again with `--forwarded-from <that address>`; `server.sh reach` after the opening is then the proof (`references/open.md`, section 4). Otherwise the person or their DNS administrator corrects the record |
| `check: FAILED port 443 is in use by another program` | Something else listens there. Find out with the person what it is; never stop it yourself. This skill installs the external part on port 443 only |
| `check: FAILED ... expires within a day`, `... is not valid for <name>`, `... do not belong together`, `... is not a PEM certificate` | The installer would refuse the same. The person gets a fitting certificate from its issuer |
| `check: note the file holds the certificate alone, without its chain` | Ask for the full chain (often called `fullchain`): the documents ask for it, and many programs reject a certificate whose chain is missing |
| `check: FAILED ... missing or not readable by <account>` | The files must be readable by the installing account. A file in a root-only folder: copy it as root to a folder of that account, with the person's yes |

### No certificate yet

The external part never asks a certificate authority itself, and this skill installs no client for one. When the
person has the name but no certificate, the request is made **as soon as the installing account exists** on the
server where the external part runs, right after the preparation and before the installer (`references/install.md`,
section 2), so that the issuer works while the server builds. Running it again here is safe: it keeps the key it made
and prints the request again (`remote/tls.sh`):

```sh
sh "$S/server.sh" [--server edge] cert-request --name memory.example.com
```

It makes the key and a signing request **on the server** (`~/prisma-memory-tls/<name>/`, a folder only that account
can read) and prints the request, which is public: give it to the person to take to whoever issues their
certificates (their IT, their provider, or a certificate authority they use), with one sentence they can pass on as
it is: "Please issue a TLS certificate for <name> from this signing request, in PEM form, with its full chain
(fullchain)." The key never leaves the server and
never passes through the chat or their clipboard. When the issuer sends the certificate back, ask for the **file
path on their computer**, not its content, and put it next to its key:

```sh
sh "$S/server.sh" [--server edge] cert-put --name memory.example.com --file <path on this computer>
```

A file holding a private key is refused before anything is sent. Then run `external-check` again with the two paths
it printed.

No name at all: say again what stage `server` said (`references/server.md`, "How people will reach it"): without a
name and a certificate there is no connected agent. The stage is marked done with that note (`sh "$S/state.sh" done
external "not installed: no public name yet"`), and the rest of the journey goes on (`references/branches.md`, "No
public name yet").

## 2. The firewall: port 443, and the root rules

These change the server's firewall, and together they are one line of the consent package (`references/talking.md`):
when you reach them, announce every run of this section that the installation needs, on each server, in one
message, and go on. A run that the package did not name (another server, a network opened to anywhere) waits for
the person's word. Each needs root (`--sudo root|nopasswd|password`, as for the preparation; `password` goes through the secret
window: `secret.sh [--server edge] announce --purpose sudo-password --target <account>@<address>` first).

- **Port 443 through the preparation's Docker guard.** On a server prepared in the full form, the guard drops every
  connection from outside to a published port that is not admitted. Admit the external part's port:

  ```sh
  sh "$S/server.sh" [--server edge] admit --sudo <kind>
  ```

  It runs `prepare-host.sh --only firewall --admit <address>:443` (on the second server also the copy's database,
  `--admit <private address>:5432 --admit-source <private address>:5432@<the memory's server's address>`: the guard
  keeps that port admitted from the memory's server alone, across restarts, while port 443 stays open to everyone;
  on the memory's server also the two ports of a closed network and the panel's own port, when this installation
  publishes them there, with the networks the person named: `references/branches.md`, "A team inside a closed network"). **A run replaces the list of the run before**: the step names every pair of this
  installation each time and refuses when a value it needs is missing, and a pair that the server's administrator
  added by hand is dropped unless it is named again: ask before the first run whether there is one; if there is, the
  administrator runs the command with that pair added by hand, not this skill. The default: **not asked** when this
  installation's full preparation (`prepare --mode own`, by this skill) was the first thing to set up that server's
  firewall and the preflight showed nothing else running there (the freshly ordered server of the main road): then no
  pair by hand can exist, so say so in the announcement instead of asking. Otherwise "I don't know" means there may be
  one: do not run the step; the person asks whoever set up the server, and that administrator runs it. The preparation may ask for a new key
  login, which the step makes by itself, as in stage `prepare`.
  On a server someone else runs, or a server not prepared in the full form, the firewall is its administrators': ask
  them to admit port 443 from the internet (and, with two servers, port 5432 of the second server's private address
  from the memory's server only: the `edge-db` line in the last item of this list, never a `ufw` or `firewalld`
  rule). A provider's own firewall in its panel ("security group", "firewall rules") is the
  person's: tell them which port, from where (TCP 443, from anywhere). Whether it is open shows from outside only:
  `server.sh reach` after the opening (`references/open.md`, section 4).
- **The egress rules** (`deploy/compose-edge/README.md`, "Egress log", step 1): four lines that keep a captured front
  from opening connections, to other networks and to its own server (with one server, that includes the memory's
  own ports). Apply them before the external part's first start where you can (the bridge they name is fixed):

  ```sh
  sh "$S/server.sh" [--server edge] host-rules egress --sudo <kind>
  ```

- **Two servers, on the second server, the host rule of the copy's database**: only the memory's server may reach
  it. Apply it **before** the kit is installed there (`--server edge host-rules edge-db --sudo <kind>`); it uses the
  address `edge-link init` found (`relay-address:`). The step records that it was applied (`edge_rule_edge_db`), and
  `kit-to-edge` refuses until it was. When the server's administrators apply that line themselves (the sign-in has no
  sudo there), give them the line (the last item of this list), and only once the person tells you it is in place
  record their word, not yours:
  `sh "$S/state.sh" set edge_rule_edge_db administrators`; `kit-to-edge` accepts that too. Each `host-rules` run is recorded the same way (`rule_<kind>`, per server) and
  ends with the helper's own exit code, also through the password window.
- **Two servers, on the memory's server, the host rule of the link**: after `edge-link up`, `host-rules link-egress
  --sudo <kind>` applies the three lines `up` prints, from the link's own file. On a memory's server prepared in the
  full form the Docker guard lets the link's own bridge (`pmle-…`) pass on to these lines, so a run of the guard (a
  restart, a restart of Docker, a later `admit` there) does not cut the link: nothing needs to run again after an
  `admit`.
- **On a server someone else runs** these root rules are its administrators' (`references/branches.md`, "A server
  from an IT team"): run no `host-rules` step there. Send them the documents' lines with the addresses filled in:
  - `egress`, on the server where the external part runs, before its first start: the four lines of
    `deploy/compose-edge/README.md`, "Egress log", step 1 (the bridge `pm-edge-public` is fixed);
  - `edge-db`, on the second server, before the kit is installed there: `iptables -I DOCKER-USER -o pm-edge-link -p
    tcp --dport 5432 ! -s <relay-address>/32 -j DROP`, with the `relay-address:` that `edge-link init` printed
    (`deploy/compose-edge/README.md`, "Two hosts", step 1). Docker publishes that port past `ufw` and `firewalld`, so
    a rule there does not protect it;
  - `link-egress`, on the memory's server, after `edge-link up`: the three lines `up` prints
    (`docs/external-server.md`, "Two hosts: the host rule").

  Ask them to keep each set across restarts with their firewall's own tool. Record their word only for `edge-db`
  (`state.sh set edge_rule_edge_db administrators`, above), once the person says it is in place.

Each run inserts the whole set of its kind, in the documents' order, and only when every line went in does it remove
the lines an earlier run left for that kind (found by their text and the comment `pm-install-<kind>`), so a changed
address or a half-applied set ends as the documented set. A failed run ends with 1 and leaves one of two things:

- **an insert failed**: every earlier line is in place, as before the run, and the lines this run inserted are taken
  out again (one that cannot be is named, stays on top, and the next run of that kind removes it);
- **a delete failed**: the whole new set is in place; the earlier lines removed before the failure are gone, and the
  one that could not be removed stays below the new set, named with the command that removes it. For `edge-db` after
  a change of the memory's server address, that old line drops the new address too: the copy's database stays
  blocked to the memory's server until the line is removed.

The rules hold until the server restarts. The product's own command keeps the same rules across restarts of Docker
and of the server: block `hostrules` of the preparation script, which the installer names after its rules, on a line
that begins `to apply them and keep them across restarts of Docker and of the host, run once as root` (or `to apply it
and keep it` for one rule) and gives the command (the external part's setup, for example, ends `run once as root,
from the release: bash deploy/host/prepare-host.sh --only hostrules --hold front-egress`). It is a root step that this skill does not run in this
release, and it was not yet tried on a real server with this release: say so, give the person or their
administrator that line with the values the installer printed, and list it at the handover
(`references/finish.md`, "What to keep").

## 3. One server

```sh
sh "$S/server.sh" edge-link one-server
```

It runs `deploy/compose/setup edge-link one-server --edge-name <name> --front-cert <file> --front-key <file>
--publish <address>` with the recorded facts (and `--closed` only when `open_closed=yes`), detached, and follows it
(`sh "$S/server.sh" wait external` picks it up again). In one run under the installer's lock it makes the shared
network, the images, the keys, the link services, a kit in a temporary folder that it installs and then removes, and
last opens the access as far as the product allows. Its outcome:

| Result | What you do |
|---|---|
| `external: done (exit 0)` | Read its last lines to the person: where the external part listens, what is open now and what is still missing (one reason per line). The opening ran; stage `open` reads the state again and deals with what is missing |
| `exit 3` | Refused. For every check it makes before its first step nothing changed: the `refused:` line names the cause (the certificate, the commit, the tools, the home, the port, `MEMORY_SERVERS=two`, keys made for another name). Fix what is yours to fix and run it again |
| `exit 1` | Failed in the middle. Fix the cause it names and run the same command again: it skips what is done |

A second run installs nothing again, says so, and runs the opening again. Remember the egress rules (section 2) if
they were not applied before.

## 4. Two servers

The second server has had stages `access`, `preflight`, `fetch` and `prepare` with `--server edge`
(`references/access.md`, "The second server"). Then, in this order:

```sh
sh "$S/server.sh" --server edge external-check --name <name> --cert <file> --key <file> --publish <public address>
sh "$S/server.sh" edge-link images                 # on the memory's server: the images (long)
sh "$S/server.sh" edge-link init --edge-address <the second server's private address>
sh "$S/server.sh" edge-link up
sh "$S/server.sh" host-rules link-egress --sudo <kind>
sh "$S/server.sh" --server edge admit --sudo <kind>
sh "$S/server.sh" --server edge host-rules egress --sudo <kind>
sh "$S/server.sh" --server edge host-rules edge-db --sudo <kind>
sh "$S/server.sh" edge-link kit-to-edge
```

- **The private address.** `--edge-address` is where the memory's server reaches the copy's database on the second
  server: an address of the second server that the internet does not reach (a private network of the provider, or
  a second interface). You read it, never ask it: it is the address on the second server's `addresses:` line (its
  preflight, or its `external-check` above) that is not the public one; with more than one such, show them and ask
  which is the provider's private network. The step refuses the public address. With no such address the documents leave only
  `--allow-database-on-front-address`, which this skill never passes: say so, and the person asks the provider for a
  private network.
- **`init` is the key ceremony.** Check the name once more before it: the keys are made for that name, and after the
  first start they are not made again. Right after `init`, tell the person: the key folder of the link
  (`MEMORY_HOME/secrets/edge-link` on the memory's server) and the file `deploy/compose/.env.edge-link` belong in
  their backup (`docs/backup.md`); the key folder is never deleted to start again, because after the first start a new ceremony for an
  installation without a directory is refused. You never copy it anywhere yourself.
- **The kit.** `kit-to-edge` makes the kit (`deploy/compose/setup edge-link kit --out <new folder>`) in a new folder
  of this skill on the memory's server that only the installing account can read, carries it to the second server
  over the two SSH connections (on the person's computer it passes through a pipe and is never written to a file;
  you never read or print it), removes it on the memory's server, and runs the kit's own setup on the second server:
  `compose-edge/setup install --kit <folder> --sums <the sum the kit printed> --relay-addr <the memory's server as
  the second server sees it> --front-cert <file> --front-key <file> --publish <public address>`. That setup checks
  the sum, the signature and every file before it loads anything. The kit's copy there is removed when its setup
  ends, whatever the outcome (`sh "$S/server.sh" --server edge wait install` picks the step up again). Each folder
  is recorded (`kit_dir`, `edge_kit_dir`) before anything is put in it, a new run first removes the copies an earlier
  run recorded, and the journal says for each copy what happened: its files went through `shred` and it is removed,
  or it is removed and the server has no `shred`, or it is removed but `shred` failed on some files, or it could NOT
  be removed (then say so to the person: it holds the
  external part's keys). Once the external part is installed there, `kit-to-edge` says so and does nothing.
- **Its last line** names the last step, on the memory's server: `deploy/compose/setup edge-link open`. That is stage
  `open`. Skip it only when `open_closed=yes`.

Results of each step: `exit 0` done; `exit 3` refused, the `refused:` line names the cause and nothing changed;
`exit 1` failed in the middle, fix the cause and run the same step again. After a refusal of the kit's setup that
came after it copied the kit, its home keeps that copy as `kit/refused-<time>`; it holds the kit's secrets: once the
cause is fixed, remove it (with the person's yes).

## Refusals to show as printed

Show these exactly as the installer prints them, with what the person can do, and never work around them:

- **The link file disagrees with the variant its anchors are signed for** (`... records the password source ..., but
  the anchors ... are signed for ...: restore ... as init wrote it`): someone edited `deploy/compose/.env.edge-link`.
  Restoring it is the server's administrator's decision; say what the line says.
- **A Docker Compose that does not honour the overlay's networks** (`... this Docker Compose keeps the check service
  authcheck on the network auth-dc ...: update Docker Compose`): nothing was started. Docker Compose 2.40.3 or later
  is needed; updating it is the server administrator's step (on a server of the person's own, ask before you run the
  system's package update; on one someone else runs, their IT).
- **A new key ceremony over applied anchors** (a link made again): refused on purpose. The key folder is restored
  from the backup (`docs/backup.md`), never made anew.

`sh "$S/state.sh" done external`, then `references/open.md`.
