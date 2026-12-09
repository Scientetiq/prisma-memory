# The network branch: a private network for the pages and SSH, Cloudflare Tunnel for agents

This branch is **optional and offered, never imposed**. The usual road stays the default: the pages through the
private line from this computer, SSH at the server's public address, agents at the public name on port 443 of the
external part. The branch is offered once, in stage `server` (`references/server.md`, "The network branch"), and
only on a server of the person's own without a closed network. On a server that an IT team runs it is not offered:
how that server is reached is theirs (`references/branches.md`).

What this release does in the branch, and what it does not:

- **The skill installs and configures neither program.** Tailscale and Cloudflare Tunnel are services of other
  companies that the person chooses, with accounts of their own; the person installs them, signs in to them and
  decides who may use them. This file and the three after it give the steps, the settings that matter for the
  memory, and the checks.
- **The skill checks, reads and records.** `sh "$S/server.sh" survey` reads the server's side without changing
  anything; `sh "$S/server.sh" ready` says what comes back after a restart; `sh "$S/access.sh" retarget` moves this
  skill's own SSH route only when the server at the new address shows exactly the pinned host keys.
- **Nothing here has been tried on a real server with this release.** Say "untested with this release" for every
  step of the branch, the restart behaviour and the held host rules included, until a run with real accounts has
  shown it.

Name the two programs only inside this branch. Elsewhere the skill says "a private network of your devices" and
"a tunnel service of another company".

## What to say before the choice

Say these sentences, in the person's language, before they choose; they are also lines of the consent package
(`references/talking.md`, "The consent package"). Never shorten the second one away.

> **A private network of your devices (Tailscale).** The pages and SSH are reached only from your devices in that
> network, and are not on the public internet. Who is on that network is decided in your account with its
> provider, not by the memory and not by me. Sign-in and rights are still checked by the memory itself: being on the
> network opens the sign-in page, not the records. One thing does become public: HTTPS in that network needs
> certificates, and with them the server's name in that network is written into the public certificate ledger, so
> choose a name for it that says nothing about you or your company.

> **The agents' address through Cloudflare Tunnel.** HTTPS ends at Cloudflare, the provider of Cloudflare Tunnel:
> it sees everything agents send and receive, the sign-in with passwords for agents and codes, the tokens and the
> answers, and how it logs that is set by Cloudflare and your account there, not by the memory. In return, once the
> old way is closed at the end, no inbound port is open for agents and the agents' name no longer leads to the
> server's address (the usual road published that address before, and that stays known). Without this the external
> part ends HTTPS itself and nobody in between opens it.

Never call Cloudflare Tunnel extra protection without the second sentence. The memory's own protections (the
second factor, the rights, the records marked closed never leaving the memory's server) stay as they are either way.

## The question and the state

Asked once, in stage `server`, after the questions of `references/server.md` and before the requirements and the
consent package. The answers, the two halves recorded apart:

| Answer | State |
|---|---|
| The usual road (the default; "decide for me" is this) | `net_offer declined`, `tls_ends front` |
| Pages and SSH over a private network of their devices | `net_offer accepted`, `net_pages_reach tailnet`, `net_ssh_route public` (until moved), `net_agents_entry direct`, `tls_ends front` |
| The same, and the agents' address through Cloudflare Tunnel | as above, and `net_agents_entry tunnel`; `tls_ends` stays `front` until the switch is proven |
| Only the agents' address through Cloudflare Tunnel | `net_offer accepted`, `net_agents_entry tunnel`, `tls_ends front` until the switch is proven (the pages stay on the private line) |

Before you put the question, run `sh "$S/state.sh" net-offer` and do what it prints: `ask`, `ask again` (the
question was put once and no answer came; this is the last time) or `do not ask`. It writes `net_offer asked`, then
`asked-again`, and on a second run without an answer `declined`: the usual road is the default. A state with
`net_offer declined` or `accepted` is never asked again (`references/resume.md`). The person may change their mind later: then they say so, and
you record the new answer; you never bring it up again yourself.

`tls_ends` is where HTTPS of the agents' address ends: `front` (on the external part, with its certificate) or
`tunnel-provider` (at Cloudflare, recorded with `net_tunnel_state proven` once the switch is proven:
`references/cloudflare-tunnel.md`, step 5). The handover repeats it (`references/finish.md`, section 6).

## When the branch is done

The usual road is installed and proven first: stages `access` to `people` go as everywhere, over the public SSH
address, the private line and the public name. **Then**, before stage `handover`, each half the person chose. Copy
the helpers again first, for the installing account of each server (`sh "$S/remote.sh" push --as install`, and
`sh "$S/remote.sh" --server edge push --as install` with two servers): the survey is one of them.

1. **The pages over the private network** (`references/tailscale.md`): the person joins the server and their own
   devices; Serve passes the workplace port over HTTPS; you check with `sh "$S/server.sh" survey`, set
   `access.workplace_url`, and the person opens the pages from another device of theirs. Then
   `sh "$S/state.sh" set net_pages_url https://<the name Serve printed>` and the colleagues' invitations take that
   address (`references/finish.md`, section 2).
2. **SSH over the private network**, when they want SSH there too: `sh "$S/access.sh" retarget --host <the server's
   address in that network>` (`references/network-migration.md`), then `sh "$S/state.sh" set net_ssh_route
   tailnet`. Closing the public SSH port is the person's own step, last.
3. **The agents' address through Cloudflare Tunnel** (`references/cloudflare-tunnel.md`), in two phases. First the
   new way is added beside the old one: the person prepares the account and the connector; you prove that the front
   answers where it listens now, observe the address under which it sees a caller from the server, and check that a
   caller from outside does not already arrive under it; the front believes that address; the person saves the public
   hostname, which is the switch; real agents prove the path, and the front is seen taking the caller's own address.
   Then, last and on the person's word, the old way closes: the provider's port, and only if they want it, the front
   on the loopback address.

Each half follows `references/network-migration.md`: add the new way, prove it from the person's computer, only then
the person closes the old one. Record what the person closed, on their word: `sh "$S/state.sh" set
net_public_closed none|ssh|front|ssh-front`.

Before stage `handover`, run `sh "$S/server.sh" ready` (and `sh "$S/server.sh" --server edge ready` with two
servers): it says whether what runs now comes back after a restart, and names the command for what would not. It
ends `ready: ok` only when every line it relies on was read and holds: the Docker guard's unit enabled and active on
a server prepared in full (absent or not active: `FAILED`, with the skill's `admit` step that puts it in place), the
connector of Cloudflare Tunnel running and enabled where the agents' address leads through it, and the private
network's daemon enabled and connected, with Serve holding the pages' address, where the pages are reached through
it. `NOT ready after a restart` names the root command of what would not start again; `NOT confirmed` names the
lines this account cannot read.

**What only root can read.** The survey runs as the installing account and nothing in it runs as root, so the
firewall's order, the held host rules and this skill's own firewall lines are `UNKNOWN (needs root)` on a server
prepared in full. Pass on the person's read-only checks, run as root in their own session, and the line to expect:

- `bash ~/prisma-memory/deploy/host/prepare-host.sh --check` (of the installing account's clone): in the blocks
  `firewall`, `hostrules` and `boot` every line reads `OK` or `SKIP`. In check mode a part that is not in place reads
  `TODO` (the guard's rules not loaded, its unit not enabled, the held rules not loaded, the boot unit missing),
  `UNKNOWN` or `FAIL`: each of those is a gap to tell the person;
- `iptables -w -S FORWARD | grep '^-A' | head -n 1`: it prints `-A FORWARD -j DOCKER-USER`. Any other first line means
  a program put its own rule above the Docker guard: stop, and tell the person which (`deploy/host/README.md`, "The
  first rule of `FORWARD`").

## What you never do in this branch

- Install, sign in to, or configure Tailscale or cloudflared yourself; take a sign-in, a key of those services or a
  credential of Cloudflare Tunnel through the chat or the secret window. The person types them into the programs'
  own prompts or pages.
- Turn on Funnel, the SSH feature of the private network, routes or an exit node; set `noTLSVerify`; put
  Cloudflare Access or any other gate in front of the agents' address on your own (it would break the agents'
  sign-in, which has its own second factor).
- Close a port, change a DNS record other than the one name the person agreed, or move the front off its address
  before the new way is proven and the old one closed.
- Ask the person to change their own use of the private network. A server that already advertises routes or offers
  or uses an exit node there (`STOP` lines of the survey) keeps it, and the private-network half of the branch ends
  there; with that network's SSH on, only the SSH route stays where it is. Say so plainly.
- Publish the memory's own ports (8080, 8081) on any address: Serve reaches them on the server's loopback address.
