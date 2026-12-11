# Stage `server`: one server or two, and the facts of each

The aim of this stage: the decision "one server or two", the servers that fit, and three facts about each: its
**address**, the **account name**, and **how the person signs in today**. The address you ask is the one this
computer connects to (normally the public IPv4 address the provider shows), one per server. Never ask for a server's
other addresses: the second server's private address (for the copy's database) and the address the public name
points at are read from that server's own check, the `addresses:` line of its preflight and of `external-check`
(`references/access.md`, section 5, "The first look"; `references/external.md`, section 4). First show how
everything is reached (the next section); then find out the situation with
three questions, in this order. When the facts are in, and before stage `access` touches anything, show the
consent package (`references/talking.md`, "The consent package").

1. "Who will use the memory: just you, a small team, or a company?" Record it: `sh "$S/state.sh" set audience
   me|team|company`.
2. "One server or two?" (below: say the explanation before you ask). Record it: `sh "$S/state.sh" set servers
   one|two`.
3. "Is there a server for it already?" No server yet / a server of my own or rented / a server our IT people gave
   me. Record it: `sh "$S/state.sh" set server_kind none|own|managed` (with two servers, ask it for each; the second
   one's answer is `edge_server_kind`).

"I don't know" on the first question means "just me" for now; on the third it means no server yet. When their
opening message already answers a question ("our IT gave me a server", "for our office"), record the answer and do
not ask it. `server_kind` describes whose machine it is: `own` when the person or their organisation administers it,
`managed` when someone else does and you install as a guest. When a person with no server has rented one, set
`server_kind own`.

## How everything is reached: say this first

Before the three questions above, show the person how the finished installation is reached, because the
questions after it (one server or two, a name, a closed network) only make sense against it. Without the picture
people cannot tell whether a third company is in the middle or how safe the connection is. Draw it as text with
arrows, in their language, with only the lines that apply:

```text
1. Managing the server (only from this computer)
   this computer ──SSH, with the installation's key──▶ the server (and the second server)

2. People in a browser: the workplace and the panel (never on the internet)
   this computer ──the private line (SSH)──▶ the memory's server
   inside an office network or a VPN:  a browser ──plain HTTP──▶ the memory's server

3. Agents, from anywhere
   an agent ──HTTPS to memory.example.com, port 443──▶ the external part
                                                        (TLS ends here, with the certificate for that name)
   the memory's server ──sends a copy of the open records──▶ the external part
```

Say with it, in plain words:

- **What is public:** only port 443 of the external part, at the public name. Agents sign in there with a person's
  password for agents and a code from their phone (or the company directory's password). The pages and the memory's
  own ports are never published by the installer, and SSH takes only keys after the full preparation.
- **Where the encryption ends:** HTTPS ends on the external part itself, on the server where it runs, with the
  certificate for the name; nothing in between opens it. The memory's server is never reached by an agent: it sends
  to the external part, never the other way round.
- **What only this computer reaches:** the pages, through the private line that this skill sets up for this
  computer alone. **A limit of the usual road:** on a server on the internet without an office network or a VPN,
  colleagues have no way to the pages, and every person opens the workplace once before their agent can connect.
  A team needs a VPN or a closed network where the memory's server has an address, or an HTTPS front that an
  administrator puts before the pages (this skill does not make one), or, on a server of their own, the network
  branch below, if the person chooses it. "How people will reach it" below asks this.
- **A VPN is theirs.** Whatever VPN their organisation uses, this skill does not set one up; when the memory's
  server is inside it, it is the closed network of `references/branches.md`. A private network of the person's
  devices is never your own initiative either: only the named optional branch below, after the person chose it.

**Cloudflare is three different things; never mix them.** When the person mentions it, or their domain is managed
there, say which one applies:

- **A DNS record set to "DNS only"** (the grey cloud): the name points straight at the server, traffic goes directly
  to the external part, and TLS ends there. This is the supported way, the same as any other DNS provider.
- **Cloudflare's proxying** (the orange cloud): TLS ends at Cloudflare, which opens the traffic and passes it on, and
  the server sees Cloudflare's addresses instead of the agents'. This is **not tested** with this release. The name
  check will most likely say the name points elsewhere; say that it is untested, advise "DNS only" for this name,
  and if they keep the proxy, treat it as a name that points at a forwarder (`references/external.md`, section 1)
  and say again that it is unverified.
- **Cloudflare Tunnel** (or any tunnel service of another company): a connector of another company's service that
  runs on the server and reaches out to it; HTTPS then ends at that company. The installer does not set it up, and
  this skill never brings it up on its own initiative: only as the named optional branch below, after the person
  chose it, and then the person sets it up while the skill explains and checks (`references/cloudflare-tunnel.md`).

Say only what this file and the product's documents say about these; what is not tested, call untested.

## One server or two

The memory has two parts: the memory itself, which holds every record and the pages people work in, and its
**external part**, which faces the internet and is the one way agents connect. The installer asks where the
external part runs; you ask it here, at the start, because it decides how many machines the person needs. Say it
in your own words, with both sides, before you ask:

> The part of the memory that faces the internet can run on a server of its own, or on the same server as the
> memory. **Two servers is what I recommend.** With two, the internet-facing part runs on its own machine and keeps
> only a copy of the records marked open, and it never connects to the memory's server: the memory's server sends
> to it. So someone who breaks into that part does not land on the machine that holds all the records. **With one
> server** both parts run on the same machine: it is cheaper and has fewer steps, and the two are kept apart only
> by the containers they run in and the firewall. One more thing to know now: moving from one server to two later
> is not a command; it means installing the external part again, on the new server. Which would you like: two
> servers, one server, or shall I decide?

"I don't know, decide for me": two when they can run two machines (a team or a company that rents or gets servers
anyway), otherwise one (one person, a trial, a small budget); say which you chose and why in one sentence. With
two, every step of stages `access` to `fetch` is done for the second server too, with its own key and host-key pin
(`references/access.md`, "The second server").

## The network branch: one question, for a server of the person's own

An optional branch, offered **once** and never imposed (`references/network-access.md`). Ask it only when all of
these hold:

- `server_kind own` (a person who rents a server now becomes `own`, and is asked then). It is never offered on a
  server an IT team runs (`server_kind managed`): how that server is reached is theirs.
- No closed network: `pages_reach` is not `closed` (the question of "How people will reach it" below, for a team,
  comes first).
- `sh "$S/state.sh" net-offer` prints `ask` or `ask again`. It records each time the question is put; the second
  time without an answer is the last (`ask again`), and a third run records `net_offer declined` and prints
  `do not ask`. `declined` or `accepted` means it was answered: never ask again.

Ask it after the three questions at the top of this file and the closed-network question, and before the
requirements and the consent package; `state.sh net-offer` is run right before you put it. Before the
choice, say the sentences of `references/network-access.md`, "What to say before the choice": who decides who is on
the private network, and that with Cloudflare Tunnel HTTPS ends at Cloudflare, which sees everything agents send and
receive. Then, in these words or theirs:

> There is one more way to reach the memory, if you want it; the usual road works without it. (a) The usual road:
> the pages through the private line from this computer, SSH and the agents' address on the internet. (b) The pages
> and SSH inside a private network of your devices (Tailscale), so they are not on the public internet. (c) Like
> (b), and the agents' address through Cloudflare Tunnel, so that in the end no port of the server is open for agents. Both are
> services of other companies that you choose, with accounts of your own; I explain and check, you set them up.
> Which would you like, or shall I decide?

"I don't know, decide for me" is (a). Record the answer, the two halves apart (`references/network-access.md`, "The
question and the state"):

- (a): `sh "$S/state.sh" set net_offer declined tls_ends front`
- (b): `sh "$S/state.sh" set net_offer accepted net_pages_reach tailnet net_ssh_route public net_agents_entry direct tls_ends front`
- (c): `sh "$S/state.sh" set net_offer accepted net_pages_reach tailnet net_ssh_route public net_agents_entry tunnel tls_ends front`
- only the agents' address: `sh "$S/state.sh" set net_offer accepted net_pages_reach no net_agents_entry tunnel tls_ends front`

With (c) or the agents' address alone, `tls_ends` becomes `tunnel-provider` only when the switch is proven
(`references/cloudflare-tunnel.md`, step 5).

Nothing of the branch is done now: the usual road is installed and proven first, and the branch follows before the
handover. The consent package names it in one line (`references/talking.md`).

## What the product needs

These come from the installer's own checks and the installation guide; say them as facts.

| | Requirement | Why, in plain words |
|---|---|---|
| System | Ubuntu 22.04, 24.04 or 26.04, or Debian 12 or 13; a 64-bit Intel/AMD or ARM machine | The preparation script and the installer refuse anything else |
| Memory | 7 GiB of RAM and swap together (7168 MiB) | The product is built on the server at install time, and the build is the hungry part. Once running, its services are capped at about 2 GiB together |
| Disk | 20 GiB free where the installation lives | The built images, the database and the stored files |
| Network out | The server must reach Docker Hub, the npm registry, the system's package sources and the product's public repository | It downloads base images and packages while it builds; nothing else is contacted |
| Network in | Remote sign-in (SSH), and **port 443 from the internet** for the external part (on the memory's server with one server, on the second server with two). The memory's own two ports stay on the server's loopback address | See "How people will reach it" below |
| A public name | A DNS name for the external part (such as `memory.example.com`) that points at the server where the external part runs | Agents connect to that name |
| A certificate | A TLS certificate for that name (PEM, with its chain) and its key, as files on that server | The external part serves HTTPS with it; it never asks a certificate authority itself |
| GPU | None | The product does not run models itself; it calls a model service over the network |

The product's documents name no number of processors. Advise two or more, and say that this is advice, not a
documented requirement: the build is slower on fewer.

**The smallest server that works:** 4 GB of RAM and a 40 GB disk. On a server of the person's own, preparing it adds
a 4 GiB swap file when RAM is below 7500 MiB and there is less than about 4 GiB of swap, which brings RAM plus swap
over the 7 GiB the build needs (the swap file itself needs 6 GiB free, and is refused on btrfs and zfs).
**The comfortable one:** 8 GB of RAM (no swap file is needed), four processors, 80 GB of disk. The comfortable size
is this skill's advice, not a figure from the product's documents; say so if asked where it comes from.

**The external part's size.** The product's documents give no figure for it. Say so. With one server, advise the
comfortable size above, since both parts and their images share the machine (this skill's advice). With two, the
memory's server is sized as above. **The second server** must run Linux with Docker Engine 24 or newer and the
Compose plugin, `ssh-keygen`, `openssl`, `flock`, `sha256sum`, `tar`, `ss` and `ip`; the product's preparation
script installs Docker there the same way, and the same systems are supported. Its size is not documented: say that
the small size above is this skill's advice for it. **Two servers also need a private network between them** (most
providers offer one, often called a private network or VLAN), or a second address on the second server that the
internet does not reach: the memory's server connects to the copy's database there, and that database must not sit
on the address the internet uses.

## How people will reach it: say this now, not at the end

Say this before they order a server, in their words:

- **Agents connect only through the external part.** That part needs a **public DNS name**, a **certificate** for
  that name, and **port 443 open from the internet** to the server it runs on. With those, each person's agent signs
  in at the company address from the page "Connect an agent", with their password for agents and a second factor
  (or their company directory's password, where there is one).
- **The pages** (the workplace where people use the memory, and the administrator panel) are not put on the internet
  by the installer: the memory's two ports stay on the server's own loopback address (`docs/installation.md`,
  "Publishing over HTTPS"). The person reaches them through the private line from their own computer, which this
  skill sets up for **this computer only**; a team inside a closed network (an office network or a VPN) can open them
  at the server's address in that network (`references/branches.md`, "A team inside a closed network").
- **Colleagues need the pages too, before their agents work.** Every person opens the workplace once: the page
  **Connect an agent** is where they set up their code for agents and find their login and password for agents
  (`docs/external-server.md`, "The agents variant"); the external part shows nothing of that. So with `audience` `team` or
  `company`, ask now, before a server is ordered and before the first installer run (the installer takes the closed
  network only then): "Do your colleagues work inside one office network or a VPN, where this server can have an
  address of that network?"
  - **Yes**: a closed network. Record it (`sh "$S/state.sh" set pages_reach closed`), and ask for the server's address
    in that network when the server exists; the installer gets `--internal-http <that address>`
    (`references/branches.md`). Colleagues then open the pages at that address from inside the network.
  - **No**, or **"I don't know"** (the default: plain HTTP is never put on the internet): `sh "$S/state.sh" set
    pages_reach line`, and say it plainly: "Then only you, at this computer, reach the pages, through the line I set
    up. Your colleagues cannot open the workplace, so they cannot set up their code for agents or see their password for
    agents, and their agents do not connect, until someone gives them a way to the pages: your organisation's VPN with
    the memory inside it, or an HTTPS front that an administrator puts before the pages. I do neither of these." Name
    the documents (`references/branches.md`, "A team on a server on the internet"). For many people this decides for a
    VPN or an IT team before anything is ordered.
- **Without a name or a certificate** they get the memory, its pages through the private line and keys for scripts,
  but no connected agent, whatever the agent's program: say this now, plainly, not at the end. Where the name and the certificate come from: the name
  from whoever runs their domain; the certificate from whoever issues certificates for them, or from a free
  certificate authority they use themselves. When they have a name but no certificate yet, you make the key on the
  server and a request to take to the issuer as soon as that server is prepared, while it builds
  (`references/install.md`, section 2); the key never leaves the server.

## No server yet

Do not name a hosting company and do not quote prices: both go stale, and the choice depends on where the person
lives and how they can pay. Help them choose from what is available to them:

1. Make the installation's key first (`sh "$S/access.sh" keygen`, see `references/access.md`), so that its public
   half is ready to paste into the order form. Then no password is ever needed.
2. Tell them what to look for, in these words or theirs: "a virtual server (often sold as VPS or cloud server)
   with Ubuntu 24.04, at least 4 GB of memory and 40 GB of disk, with its own public IPv4 address"; with two
   servers, "two such servers in one private network of the provider", and the same key pasted into both order
   forms is fine to start (each server gets a key of its own from this skill later). If they ask
   which provider, ask what they or their company already use or can pay easily, and help them read that provider's
   order page; if you can search the web in this session, search for providers that serve their country and let them
   pick. The decision and the payment are theirs: never sign up, order or pay for them.
3. On the order form, three things matter. **Image:** Ubuntu 24.04 (any system from the table works). **Size:** from
   above. **SSH key:** most forms have a field named "SSH key" or "public key": they paste the one line that
   `access.sh keygen` printed (it is public; pasting it in the chat or a form is safe). If the form has no such
   field, the provider will show or e-mail a password for the account `root`; that works too, through the secret
   window.
4. Ask them to copy back exactly: the server's **IP address**; the **account name** the provider states (often
   `root`); and whether they pasted the key or got a password. The password itself they keep to themselves: ask
   them **not to paste the provider's welcome e-mail or page into the chat**, because it often contains the
   password. If it lands in the chat anyway, do not use it and say that it should be changed: most providers have
   "reset root password" in the server's page. It can wait until the installation is finished (after the full
   preparation the password no longer signs in remotely anyway; the provider's own console still accepts it).

Then `sh "$S/access.sh" target --host <address> --user <account>` and go to `references/access.md`.

## A server of their own, or rented earlier

Ask for the address, the account name and how they sign in (a password, or a key they already use). Ask one more
thing, because it changes how carefully you step: **"Is anything else running on this server that matters to you?"**
If yes, the first look in the next stage decides whether to go on; the preparation script changes the firewall and
the sign-in of the whole machine, and `references/branches.md` ("A server that already runs something") applies.

## A server from an IT team

The server belongs to the IT team: you install on it, you do not administer it. Record `server_kind managed`.

If the person already has the address and an account, connect and look first (`references/access.md`): the
preflight shows exactly what is missing, and the request to IT can then name only that. Adding this installation's
key to their own account there is something IT should know about; say so in the request. If nothing is handed over
yet, ask for all of it at once. Either way, write the request for the person in their language, short, from this
list (attach the public key line from `access.sh keygen`):

- a Linux server from the table above, with 7 GiB of RAM and swap together and 20 GiB free;
- Docker Engine 24 or newer (not rootless) with the Compose plugin 2.40.3 or newer, or permission to run the
  product's preparation script once as root in its "managed" form, which installs Docker and touches nothing else;
- an account for the installation that may use Docker (membership of the group `docker`; they should know that this
  equals administrator rights on that machine), with the attached public key allowed to sign in over SSH from the
  person's computer;
- the tools `git`, `curl`, `openssl`, `flock`, `ss`, `cmp`, `free` and `mktemp` (standard packages);
- outbound access to Docker Hub, the npm registry and the product's repository, or the word that the server has
  none (then see `references/branches.md`, "A server without internet");
- if colleagues should open the memory from the company network (`pages_reach closed`; without it only the person at
  this computer reaches the pages, through the line): the server's address in that network, and that the two ports
  8080 and 8081 may be reached from it (their firewall is theirs to open);
- for the external part that agents connect to: a public DNS name for it, a TLS certificate for that name (PEM,
  with its chain) and its key as files on the server where it runs, readable by the installing account, and port
  443 of that server reachable from the internet;
- with two servers, the same for the second server (its own account and key, Docker, the tools `ssh-keygen`,
  `openssl`, `flock`, `sha256sum`, `tar`, `ss` and `ip`), the two servers in one private network, and port 5432 of
  the second server's private address reachable from the memory's server only. This needs a rule in Docker's chain
  `DOCKER-USER`, because `ufw` or `firewalld` do not apply to ports Docker publishes:
  `iptables -I DOCKER-USER -o pm-edge-link -p tcp --dport 5432 ! -s <the memory's server's address>/32 -j DROP`,
  applied as root before the memory's server first connects to it and kept across restarts
  (`deploy/compose-edge/README.md`, "Two hosts", step 1);
- the root firewall rules of the external part that this skill otherwise applies itself, applied by them as root and
  kept across restarts: on the server where the external part runs, the four lines of
  `deploy/compose-edge/README.md`, "Egress log", step 1, before its first start; with two servers, on the memory's
  server, the three lines that the installer prints after `edge-link up` (`docs/external-server.md`, "Two hosts: the
  host rule"). Say that you send these lines, and the database rule, with the addresses filled in when the
  installation gets there (`references/external.md`, section 2).

Ask them to answer with the address, the account name, and confirmation of each point. Tell the person to pass
passwords, if any, separately and never paste the IT team's whole answer into the chat if it contains one.

Tell them one more thing for IT: once the first administrator is created, the installation can be configured from
the server for 72 hours ("setup mode"); if IT wants company sign-in or their own addresses set up, that window is
the easy time for it.

While they wait for IT, nothing else can be done; say so, mark the stage (`sh "$S/state.sh" done server`) only when
the three facts are in, and tell the person to come back to this conversation or start a new one: the state file
remembers.
