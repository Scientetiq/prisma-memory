# The pages over a private network of the person's devices (Tailscale Serve)

Part of the network branch (`references/network-access.md`); only with `net_pages_reach tailnet` in the state.
Untested with this release: say so when you start, and again in the handover.

What it gives: the person, and the colleagues they add to their private network, open the workplace and the panel at
an HTTPS address of that network, from any of their devices, without the private line of this computer. What stays
the same: the memory's two ports listen on the server's loopback address only; nothing is published on the
internet; every person still signs in to the memory, and the memory still checks their rights.

## What the person does, and in which order

Everything in this list is the person's act, in their own account and on their own devices. You give the steps in
their language and wait for each "done"; you run none of them.

1. **An account with the provider**, made by the person on the provider's own site. Never ask for its password or
   for a key of it. In that account two switches must be on for Serve over HTTPS: MagicDNS and HTTPS certificates
   (the provider's page on enabling HTTPS). Say what the second one means before they switch it on: the machine names
   of that network are then written into the public certificate ledger, so the server's name there should say
   nothing about them or their company (they choose or change it in the account).
2. **Their own computer and phone in the network**: the provider's app, signed in to that account.
3. **The server in the network.** As root on the server, with the provider's own install instructions for the
   server's system, then `tailscale up --netfilter-mode=nodivert` and the sign-in link it prints, opened by the
   person in their browser (when it is up already: `tailscale set --netfilter-mode=nodivert`). Why that one option:
   by default the program puts a jump to its own chain first in the firewall's `FORWARD` and `INPUT` chains, above
   Docker's `DOCKER-USER`, where the product's Docker guard must come first (`deploy/host/README.md`, "The first rule
   of `FORWARD`"); with `nodivert` its chains exist but nothing jumps to them, so the server's own firewall alone
   decides what arrives from the private network (the provider's page on netfilter modes). No other option: in
   particular no `--ssh`, no `--advertise-routes`, no `--advertise-exit-node`, no `--exit-node`.
4. **Serve passes the workplace port**, as root on the server:

   ```sh
   tailscale serve --bg --https=443 http://127.0.0.1:8081
   ```

   `8081` is the installation's pages port (`web_port` in the state when it is another one). `--bg` is meant to keep
   it across restarts of the server and of the program (the provider's page on Serve; this release has not tried it):
   `sh "$S/server.sh" ready` reads it after the fact, and says `FAILED` when Serve holds no page address or the
   program's daemon (`tailscaled-unit:`) is not enabled and active. Whether Serve can take port 443 of its
   address while the external part's front listens on port 443 of every address of the server (`listen 443:
   0.0.0.0` in the survey), and whether the server's firewall must also admit port 443 on the private network's
   interface in `nodivert` mode, is not confirmed: check 3 below is the proof. When the command is refused or the
   page does not open, stop there and say so; do not try other ports or firewall lines.
5. **The address.** Serve prints the HTTPS address it serves, a name of the private network. The person copies it to
   you; it is not a secret.

Never: Funnel (it puts the pages on the public internet) and the SSH feature of the private network (it claims port 22
of the server's address in that network, so this skill's SSH could not go there). Before step 3 on a server that is
already in that network, run the survey: a `STOP` line for routes or an exit node means the person already uses the
server in that network their own way; this half of the branch ends there, and you do not ask them to change it. A
`FAILED` Funnel line: tell the person, and this half does not go on while it is on.

## What Serve does to a request, and why the memory needs it

Serve ends HTTPS on the server with a certificate for its name, and passes the request on to
`http://127.0.0.1:8081` with the original `Host` and the header `X-Forwarded-Proto: https`. The workplace marks its
session cookies `Secure` from that header (`docs/installation.md`, "Publishing over HTTPS": the same two headers a
TLS proxy of one's own must pass). Serve also adds headers that name the person in the private network; the memory
does not sign anybody in by them.

## Your checks

1. `sh "$S/server.sh" survey`, and read: `tailscale-state: ok`, `tailscaled-unit: ok (enabled, active)`, `tailscale-serve: https:443 ->
   http://127.0.0.1:8081`, `tailscale-funnel: ok (off)`, `tailscale-routes: ok`, `tailscale-exit-node: ok`, and
   `listen 8081: 127.0.0.1` (the pages' port still on loopback only). The firewall's order is
   `forward-first: UNKNOWN (needs root)` on a server prepared in full, since nothing in the survey runs as root: pass
   on the person's root check of `references/network-access.md` ("What only root can read"); its first line must be
   `-A FORWARD -j DOCKER-USER`, and a first line that names `ts-forward` means the program's jump sits above the
   guard (step 3's option is missing): stop until it is fixed. The survey never prints the network's names or anyone's
   account.
2. **The address of the memory.** Set `access.workplace_url` to the address Serve printed, through the settings step
   of `references/install.md` ("The address of the memory"):
   `{ "category": "access", "key": "workplace_url", "value": "https://<the name Serve printed>" }`. Links in answers
   and e-mails then point there; the private line of this computer keeps working beside it.
3. **From another device of the person's**, their phone say, outside the server: they open
   `https://<the name Serve printed>`, see the sign-in page with a valid certificate (no warning), sign in, and see
   the workplace. Their "yes, it opens" is the proof; nothing on the server can prove it.
4. Record it: `sh "$S/state.sh" set net_pages_url https://<the name Serve printed>`.

## Colleagues

Adding a colleague to the private network is the person's act in their account with the provider (an invitation
from there, or sharing the server with them). Then the colleague's sign-in to the memory is made as everywhere,
with the address of the private network: `sh "$S/invite.sh" hand --login <e-mail> --name "<name>" --base
<net_pages_url>` (`references/finish.md`, section 2). A colleague who is not in the private network cannot open the
link: say so when you hand it over.

## Rollback

- Serve off, as root on the server: `tailscale serve --https=443 off` (the same port as when it was turned on).
- `access.workplace_url` back to the address it had (the private line's, `http://127.0.0.1:<tunnel_web_local>`), by
  the same settings step; `sh "$S/state.sh" set net_pages_reach no` and `net_pages_url` empty.
- Removing the program or the server from the network is the person's act in their account. Nothing of the
  memory depends on it: the private line of this computer still opens the pages.
