# Moving a way in: add the new one, prove it, and only then the person closes the old one

Part of the network branch (`references/network-access.md`). Every move of the branch goes in three steps, never in
another order, and each step has its way back:

1. **Add the new way** beside the old one. The old one keeps working.
2. **Prove the new way from the person's computer**, with the real client: their browser for the pages, this
   skill's SSH for SSH, their agent's program for the agents' address. A check on the server proves what the server
   sees, not what the person meets.
3. **Close the old way: last, and by the person.** Only after the proof, and only when they want it closed at all.
   The skill closes no port, removes no DNS record and changes no firewall of a provider. It names the step and
   records what the person says they did (`net_public_closed`).

Untested with this release, every step: say so.

## The moves

| Move | 1. Add | 2. Prove | 3. Close (the person) | Back |
|---|---|---|---|---|
| The pages over the private network | Serve passes the pages port (`references/tailscale.md`) | Another device of theirs opens the HTTPS address and signs in | Nothing to close: the pages were never public; the private line of this computer stays | `tailscale serve --https=443 off`; `access.workplace_url` back |
| SSH over the private network | The server joined the network; its own SSH answers at its address there | `sh "$S/access.sh" retarget --host <address in the network>`: the same host keys, a sign-in | The public SSH port, in the provider's firewall (IPv4 and IPv6) | `sh "$S/access.sh" retarget --back` |
| The agents' address through Cloudflare Tunnel | The connector; the origin proven where the front listens now; the front believes the observed peer; the person saves the public hostname (`references/cloudflare-tunnel.md`, phase 1) | `server.sh reach`, `server.sh tunnel-seen` (the front sees the caller's own address), the agent's sign-in, tools, a write and a search | Port 443 of the public address, in the provider's firewall (IPv4 and IPv6); then, if they want it, the front on loopback (phase 2) | Phase 1: the route deleted and the address record back (the person), `server.sh tunnel-believe --back`; phase 2: `server.sh tunnel-front --back`, the port reopened (the person) |

## SSH over the private network, step by step

1. The server is in the person's private network (`references/tailscale.md`, steps 1 to 3); its address there is
   in the provider's app or in `tailscale ip -4` on the server. That address is not a secret. Two things must hold
   before the move, and the person sees to both:
   - the SSH feature of the private network is off: `tailscale-ssh: ok (off)` in `sh "$S/server.sh" survey`. A
     `STOP` line (it is on) or an `UNKNOWN` line is a stop: the SSH route stays where it is;
   - the server's own firewall admits the SSH port on the private network's interface (`tailscale0`). In `nodivert`
     mode the program adds no accept rule of its own, so the host's firewall decides (`ufw` as the product's
     preparation leaves it admits the SSH port on every interface; a narrower rule of the person's own may not).
     When `retarget` gets no answer, this is the first thing to look at, by the person.
2. This computer must be in the private network too (the person's app, signed in).
3. `sh "$S/access.sh" retarget --host <the server's address in the network>` (`--port N` when SSH listens on
   another port). It reads the host keys at the new address and goes on only when they are exactly the pinned ones:
   - `retarget: done — ...`: the pin holds the keys under the new address, a sign-in with the installation's key
     was proven there, the earlier route is kept (`host_previous`, `port_previous`), and the private line's starter
     now goes the new way (`tunnel.sh starter`; a line that is open keeps the old route until it is closed and
     opened again).
   - `retarget: REFUSED — ...` (exit 4): the machine at that address shows other keys. Nothing changed. Stop and tell
     the person: it may be another machine. Never trust it instead, never `access.sh trust` around it.
   - `retarget: not done — ...` or `retarget: no answer ...` (exit 1): no answer, or the sign-in failed there; the
     route stays as it was.
   - Whatever ends it before the `done` line (an error, Ctrl-C, a closed terminal), the pin and the route are put
     back as they were and nothing is left in the state folder's `run/`.
4. `sh "$S/state.sh" set net_ssh_route tailnet`. With two servers, the second server's route moves on its own:
   `sh "$S/access.sh" --server edge retarget --host <its address in the network>`.
5. Only then, and only if the person wants it: they close the public SSH port in their provider's firewall, for
   IPv4 and IPv6, and say so. Then `sh "$S/access.sh" check` once more, which goes the new way.

`access.sh target` and `state.sh set` keep refusing another address for the server: `retarget` is the one way to
move the route, and only to the same machine.

## When the SSH connection is lost

- **After a retarget, the new route stopped answering** (the private network's program stopped, this computer left
  the network): while the public SSH port is still open, `sh "$S/access.sh" retarget --back` returns to the public
  address by the same checks.
- **The public port is closed and the private network does not answer:** the provider's web console of the server
  (every provider has one, with the account's password, not SSH) is the way in. There the person, as root, starts
  the private network's program again, or opens the public SSH port again in the provider's firewall. Then
  `sh "$S/access.sh" retarget --back` or `sh "$S/access.sh" check`.
- **Never** take another host key to get back in. A key that differs is a stop, whatever the route.

## The agents' address and the pages: the same rule

The agents' address answers at its public name through most of the move: the front stays where it listens until the
old way is closed, and the switch is the moment the person saves the public hostname, after the origin is proven and
its peer believed (`references/cloudflare-tunnel.md`). It does not answer, or not as before, at these moments, each
said beforehand: each time the front is recreated (when it starts believing the peer, when it goes back to the list
of before, and when it moves to loopback in the second phase or back), a break of seconds to under a minute; and at
the switch, when the name's record is replaced, agents whose resolvers follow arrive through Cloudflare, and if the
settings typed in the account are wrong they get no answer until the person goes back (step 5 of that reference
shows it). The
pages never leave the server's loopback address. If a proof fails, go back by the table above before anything is
closed, and tell the person what failed in one sentence.
