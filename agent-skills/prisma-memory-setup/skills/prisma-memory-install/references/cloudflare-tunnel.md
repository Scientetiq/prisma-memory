# The agents' address through Cloudflare Tunnel

Part of the network branch (`references/network-access.md`); only with `net_agents_entry tunnel` in the state. The
external part must be installed and open, and the whole path proven on the usual road first (stages `external`,
`open`, `people`). Untested with this release: say so when you start, and again in the handover. With two servers
every `server.sh` command here runs on the second server (`--server edge`), where the front is.

The kind used here is one only: **an account-managed Cloudflare Tunnel**. The connector on the server starts from a
credential file (`--token-file`), and the settings of the public hostname (where requests go, how the front's
certificate is checked) live in the person's Cloudflare account, not in a file on the server.

The order has two phases. **Phase 1 adds the new way beside the old one**: nothing the agents use now is moved, and
the moment agents start arriving through Cloudflare (the switch) comes only after the server side is proven. **Phase 2
closes the old way**: last, only after real agents proved the new one, only on the person's word.

## Before the choice, said plainly

Say these, in the person's language, besides the sentence of `references/network-access.md`:

- **The name's zone must already be in their Cloudflare account** (the domain's DNS kept by Cloudflare). When it is
  not, moving it there moves the nameservers of the whole domain, its mail records included: a decision of its own,
  theirs, outside this branch. You do not advise on it.
- **The agents' name is the zone itself or one label under it** (`memory.example.com` in the zone `example.com`),
  unless the person holds a certificate at Cloudflare that covers a deeper name: Cloudflare's documentation says its
  default certificate covers one label under the zone; this release has not tried it. A deeper name would fail at
  the switch, and step 5 would show it (`reach: FAILED`).
- **The server's address is already known.** The usual road published it under the agents' name; the branch stops
  publishing it only from the switch on, and it stays in old records elsewhere.
- **The front's certificate stays theirs to renew.** The front uses the certificate files of the external part and
  never fetches one itself (no ACME). Once the name points at Cloudflare, a certificate validation that reached the
  server at that name no longer reaches it, so the way they renew now may stop working; the front still needs a valid
  certificate for the name, since the connector checks it.

**Keep the same public name.** The company address and the links the memory gives out are built on it
(`edge.record_link_base`); after the outside was opened that setting is protected, and only an administrator changes
it in person, in the panel (**External access**). If the person wants another name, name that page, say why, and
wait for them; never change it from the server.

Record what holds at every step in `net_tunnel_state` (the values below), so that a new conversation knows where the
work stopped (`references/resume.md`). `tls_ends` stays `front` until the switch is proven (step 5).

## Phase 1: the new way beside the old one

1. **The person prepares, and saves no public hostname yet.** Each item is theirs, in Cloudflare's own pages and on
   the server in their own SSH session; you give the steps, wait for each "done", and run none of them:
   - Cloudflare Tunnel made in their account;
   - cloudflared installed on the server, by the provider's own instructions for the server's system;
   - the connector's credential, **never through the chat**: Cloudflare shows it when Cloudflare Tunnel is made
     (often inside a ready command line). It is never pasted into this conversation, never typed into the secret
     window, and never written into a command line or a unit's `ExecStart`, where every account of the server can
     read it. As root, the person writes it into a file only root reads, with an editor in their own session:

     ```sh
     install -d -m 0755 /etc/cloudflared
     install -m 0600 -o root -g root /dev/null /etc/cloudflared/tunnel-token
     # then put the credential into /etc/cloudflared/tunnel-token with an editor, as root
     ```

   - a unit of its own that starts the connector from that file (`/etc/systemd/system/cloudflared.service`), then
     `systemctl daemon-reload && systemctl enable --now cloudflared`:

     ```ini
     [Unit]
     Description=cloudflared
     After=network-online.target
     Wants=network-online.target

     [Service]
     ExecStart=/usr/bin/cloudflared --no-autoupdate tunnel run --token-file /etc/cloudflared/tunnel-token
     Restart=on-failure
     RestartSec=5s

     [Install]
     WantedBy=multi-user.target
     ```

     `--token-file` needs a recent cloudflared (from the provider's documentation; this release has not tried it):
     the survey below is the proof that the unit runs (`cloudflared-service: ok (active)`); a cloudflared that
     refuses the option leaves the unit failed, and is updated first. The credential never goes into the arguments
     instead. The provider's own unit may carry more lines; this one is the least that keeps the credential out of
     sight.

   Then `sh "$S/server.sh" survey`: `cloudflared-service: ok (active), 1 of 1 enabled`, `cloudflared-credential: ok`,
   `cloudflared-origin: UNKNOWN (set in the account ...)`, and no `cloudflared-process: FAILED` line. Record:
   `sh "$S/state.sh" set net_tunnel_state prepared`.

2. **The origin, proven where the front listens now.** `sh "$S/server.sh" tunnel-origin` (with `--ca <file on the
   server>` only when the front's certificate comes from an authority of the person's own). It reads the external
   part's own settings (the name, the address and port the front is published on), sends three requests from the
   server to the front at that address under the external name with the certificate checked (no proxy, no curl
   settings file), and reads the front's access log:
   - `origin-address: <O:port>`: loopback (`127.0.0.1`) when the front listens on every address, otherwise the
     address it listens on. This is where the connector will send requests; the front does not move.
   - `origin: ok (...)`: the front answers there, and its certificate verifies for the name.
   - `peer: <P>`: the address under which the front saw those requests. The requests use a method made fresh for this
     run, which no client sends and nobody can guess; the address counts only when exactly three lines of the log
     carry that method, all with one address. The connector runs on the same server and should be seen as `P` too;
     step 5 checks it (`tunnel-seen`).
   - `outside: ...`: three requests from this computer to the agents' name, the way a stranger sends them (public
     DNS, the certificate checked), with a method of their own; the server then says under which address the front
     logged them. `outside: ok (seen as its own address)`: callers from outside do not arrive as `P`.
     `outside: none reaches the front from this computer` and `outside: UNKNOWN (no vantage outside the server)`: the
     check could not see it; the question of step 3 takes its place. `outside: FAILED (callers from outside already
     arrive as <P> ...)`: a forwarder on that server, or Docker without its packet rules, hands outside callers to
     the front under `P`; believing `P` would let any caller name its own client address. Any other `UNKNOWN`: the
     same stop.
   - `tunnel-origin: recorded — ...`: the state now holds the origin, the peer, what the outside check saw, and once,
     for the way back, the upstream proxies the front believed before and the address it listened on
     (`net_tunnel_state origin-proven`).

   `peer: UNKNOWN (...)`, `outside: FAILED`, `outside: UNKNOWN` (other than no vantage) or a `FAILED` line is a stop:
   nothing is recorded, and the branch stops here until a later run of `tunnel-origin` records them. Tell the person
   what the line says (a front that does not answer at that address, a certificate that does not verify for the name,
   a log Docker does not keep for reading, a forwarder that hands outside callers to the front). The survey's
   `edge-public-bridge:` line is information only; it is never the address to believe.

3. **The front believes the peer**, on the person's yes at that moment. Say first:
   - the front is recreated (a break of the agents' address of a few seconds);
   - what the client address is used for: the attempt limits per address at sign-in and at the sign-in service's own
     addresses, the networks a team link may be used from, and the address prefix written with sign-in and
     connection events;
   - what believing `P` allows: every program and container of that server can then name any client address to the
     front; callers from outside cannot, as long as none of them reaches the front through a program on that server
     (the outside check of step 2 saw that where it could).

   When the outside line was `none` or `UNKNOWN (no vantage ...)`, ask the person one question before the yes: does
   any program on that server pass callers from outside to the front (a reverse proxy, a port forwarder)? Yes is a
   stop: the branch does not go on. Then `sh "$S/server.sh" tunnel-believe`. It runs the kit's `setup upstream` with
   the peer beside the upstream proxies the front believed before, and prints the kit's own line,
   `setup: upstream proxies: header (<list>); the front was recreated`, then `tunnel-believe: done — ...`
   (`net_tunnel_state proxy-believed`). When the front already believes `P` it prints `tunnel-believe: already
   believed; nothing changed` and recreates nothing. A front that believes proxies by the PROXY protocol stops here:
   the connector names the client by `X-Forwarded-For`, and both cannot be believed.

4. **The switch: the person saves the public hostname** in their account, on Cloudflare Tunnel's routes: the
   hostname is the agents' name (`external_name`), the service is `https://<origin-address>` as `tunnel-origin`
   printed it, and in the additional settings of that hostname the origin server name and the HTTP host header are
   both the agents' name. TLS verification stays on: never `noTLSVerify`. A CA file only when the front's
   certificate comes from an authority of the person's own; a publicly trusted certificate needs none. Say the truth
   about the record before they save it: from Cloudflare's documentation (this release has not tried it), such a
   route is saved only when no other record of that name exists, so the address record of the name (both `A` and
   `AAAA`) is deleted and replaced by Cloudflare's. **The name's record is replaced at the switch**, after the server
   side is proven and before agents have tried the new way; the public port closes last (step 6). From that moment
   agents arrive through Cloudflare; resolvers that still hold the old address keep sending agents the old way for a
   while, which still answers. Whether the settings typed in the account are right shows only in step 5: if `reach`
   or `tunnel-seen` fails there, go back at once (delete the hostname, restore the record; "Back from phase 1").
   Record: `sh "$S/state.sh" set net_tunnel_state route-saved`.

5. **The proofs, with real clients from the person's computer.** Nothing on the server proves this path: only
   clients outside, through Cloudflare, do. In this order:
   1. `sh "$S/server.sh" reach`: `reach: ok` (the certificate is now Cloudflare's, which this computer trusts).
   2. `sh "$S/server.sh" tunnel-seen`: one call from this computer through the agents' name, then the front's log
      since just before it. `tunnel-seen: ok — ...`: the front logged the call under the caller's public address, not
      the connector's. `tunnel-seen: STOP — ...`: the front logged it under `P`, under a private or shared address, or
      not at all: the front does not take the caller's address from the connector (it is not seen as `P`, or sends no
      forwarded address), so every agent would share one address and its limits. Go back at once ("Back from phase
      1"). `tunnel-seen: not checked: the answer did not come through Cloudflare ...`: this computer still resolves
      the old address; try again later.
   3. The agent's sign-in, its tools, a write and a search, as links 4 to 7 of `references/connect.md` ("The path,
      link by link"): `sh "$S/connect-agent.sh" login`, then in a new session `memory_me`, `memory_remember`,
      `memory_search`. Record each link as there.
   4. Record: `sh "$S/state.sh" set net_tunnel_state proven tls_ends tunnel-provider`.

### Back from phase 1

Each step named, in this order: the person deletes the public hostname in the account and puts the address record of
the name back (`A`, and `AAAA` if it had one); say that resolvers take a while to follow, from minutes to the record's
lifetime. Then `sh "$S/server.sh" tunnel-believe --back`: the front believes the proxies of before again (recreated
once more), and the branch's values of this attempt are cleared (`net_tunnel_state`, the peer, the origin, the
outside check and the values of before), so a later attempt records fresh ones. It refuses while the state says
`front-moved` or `port-closed`: phase 2 is undone first. The connector stopped and the credential file deleted
(`systemctl disable --now cloudflared`; Cloudflare Tunnel deleted in the account): the person. Then
`sh "$S/state.sh" set net_agents_entry direct tls_ends front`.

## Phase 2: close the old way, last

Only after the proofs, only on the person's word, each step on its own.

6. **The provider's port.** The person closes port 443 of the public address in their provider's firewall (IPv4 and
   IPv6) and says so. Record on their word: `sh "$S/state.sh" set net_public_closed front` (or `ssh-front`, see
   `references/network-access.md`) and `sh "$S/state.sh" set net_tunnel_state port-closed`. Then
   `sh "$S/server.sh" reach` once more: the name still answers, through Cloudflare.

7. **The front on loopback, optional.** It adds something only when the front listens on a specific address of the
   server (`origin-address` was not `127.0.0.1`); when it listens on every address, it only narrows the listener.
   Say first: a break of the agents' address of under a minute. When the origin address changes, the person changes
   the service of the public hostname to `https://127.0.0.1:<port>` in the account at the same moment. Then
   `sh "$S/server.sh" tunnel-front`. It runs the kit's `setup publish --publish 127.0.0.1`, which prints
   `setup: front: https://<name> on 127.0.0.1:<port> (was <address>:<port>); only the front was recreated` and puts
   the previous address back by itself if the front does not come up; then it records `external_publish 127.0.0.1`,
   observes the peer again and believes it again when it changed (`net_tunnel_state front-moved`). Then `reach` and
   `tunnel-seen` from this computer once more.

   What the Docker guard admits for the front follows `external_publish` at the next `admit`: on one server, the pair
   of port 443 is no longer named, and when nothing else is left to admit there (no closed-network ports) `admit`
   ends with "there is nothing to admit on the memory's server", which is right: the guard's rules of before stay as
   they are until a run replaces them. On the second server a later `--server edge admit` names only the copy's
   database. Nothing needs a new `admit` for the move itself.

### Back from phase 2

1. `sh "$S/server.sh" tunnel-front --back` (only from `front-moved`; from any other state it refuses and changes
   nothing): the front on the address it had before the branch (recorded at step 2), and `external_publish` as it
   was; the state says `port-closed`, since the provider's port is still closed.
2. The person changes the hostname's service back in the account if they changed it, and reopens port 443 in the
   provider's firewall when `net_public_closed` says it was closed; then `sh "$S/state.sh" set net_public_closed
   none` (or `ssh`).
3. Where the Docker guard admitted the front's pair before the branch, `sh "$S/server.sh" admit --sudo <kind>` (on
   the second server with `--server edge`) names it again, from the restored `external_publish`.
4. `sh "$S/server.sh" reach`; when it passes, record the person's word that the old way is open again:
   `sh "$S/state.sh" set net_tunnel_state proven`.

Then phase 1's way back, if they want the usual road again.
