# Interruptions: a new conversation, a lost connection, a failed step

An installation takes long enough that something will interrupt it: the laptop sleeps, the connection drops, the
person closes the window and returns tomorrow, a new conversation starts with no memory of this one. Nothing is lost,
because the facts live in files, not in the conversation:

- **On the person's computer**, the state folder (`sh "$S/state.sh" path`): `state` (answers and finished stages),
  `journal` (one line per step that changed something), the key pair, the pinned host key. Never a secret typed by
  the person.
- **On the server**, long steps run detached and keep their own log and exit code; the installer and the
  preparation script are built to be run again.

## Picking up

1. `sh "$S/state.sh" show`, then `sh "$S/state.sh" journal`. Read them; do not ask the person what they already
   answered (`audience`, `servers`, `server_kind`, `lang`, `host`, `login_user`, `install_user`, `prepare_mode`,
   `tag`, `commit`, `admin_login`, `models_choice`, `setup_mode`, `external_name`, `external_cert`,
   `external_key_file`, `external_publish`, `external_forwarded_from`, `external_db_address`, `open_closed`, the
   second server's `edge_host`,
   `edge_login_user`, `edge_install_user`, `edge_prepare_mode`, and a `stage_<name>=done ...` line per finished
   stage). A stage that did not apply is
   marked done with a note saying so (`sh "$S/state.sh" done prepare "nothing to prepare"`).
   Not asked again either, once recorded:
   - `program`: the program you run in. When this conversation runs in another program than the one recorded (the
     person moved from Claude Code to Codex, say), say so, record the new one, and the agent's part
     (`references/connect.md`) is for the new program; what was done on the servers stays;
   - `consent_package`: their yes to the package stands for the steps it named. Ask again only for a step the
     package did not name, and for what waits for the person's own word (`references/talking.md`);
   - `models_choice` and `models_probe`; a probe that `failed` is run again, not asked about;
   - each `people_*` key that says `done`: that setting is not done again, and the person is not asked whether it
     is. One that is missing is the next of theirs;
   - each `chain_*` key that says `ok`, and `usage_skill`;
   - `net_offer`, the network branch's question (`references/network-access.md`): `declined` or `accepted` is the
     answer, and it is never asked again, a refusal least of all; `asked` or `asked-again` means it was put and the
     answer did not come: `sh "$S/state.sh" net-offer` says whether to put it once more (after the second time it
     records `declined`). With `accepted`, the halves are `net_pages_reach`, `net_ssh_route`, `net_agents_entry` and
     `tls_ends`; a half with its proof recorded (`net_pages_url`, `net_ssh_route tailnet`, `net_tunnel_state
     proven` or later) is not done again, and the next one waits before stage `handover`.
   - `net_tunnel_state`, where the agents' address through Cloudflare Tunnel stopped
     (`references/cloudflare-tunnel.md`), and the next act:

     | Value | What holds | Next |
     |---|---|---|
     | (empty) | Nothing of this half recorded, or a way back from phase 1 cleared it | Step 1, or nothing when the person went back |
     | `prepared` | The connector runs from its credential file; no public hostname saved | `sh "$S/server.sh" tunnel-origin` (step 2) |
     | `origin-proven` | The front answers where it listens; the peer and the outside check (`net_tunnel_outside`) are recorded; nothing changed on the server | When `net_tunnel_outside` is `none` or `no-vantage`, the question of step 3 first; on the person's yes: `sh "$S/server.sh" tunnel-believe` (step 3) |
     | `proxy-believed` | The front believes the peer beside its earlier proxies; agents still come the old way | The person saves the public hostname (step 4): ask whether they did |
     | `route-saved` | Agents come through Cloudflare; not yet proven | The proofs (step 5): `reach`, `tunnel-seen`, the agent's links |
     | `proven` | Real agents proved the path; the old way is open (or open again after the way back from phase 2) | Phase 2, only on the person's word |
     | `port-closed` | The provider's port 443 is closed (`net_public_closed`); the front is on its address of before (never moved, or moved back) | Optional: `sh "$S/server.sh" tunnel-front` (step 7); otherwise done. Going back: reopen the port ("Back from phase 2", steps 2 to 4) |
     | `front-moved` | The front was moved to loopback (`external_publish` says `127.0.0.1`); a cut may have come before the peer was observed and believed again | `sh "$S/server.sh" tunnel-origin` once more; `sh "$S/server.sh" tunnel-believe` when it names another peer (it says `already believed` otherwise); then `reach` and `tunnel-seen` |

     The values of before (`net_tunnel_upstream_before`, `net_tunnel_publish_before`, `net_tunnel_external_before`)
     are the way back; they are written once per attempt, by `tunnel-origin`, never by hand, and cleared with the
     rest of the attempt by `tunnel-believe --back`.
2. Greet them with where things stand in one or two lines and what comes next: "Welcome back. The server is
   prepared and the product was being built when we stopped; I am checking how far it got."
3. `sh "$S/access.sh" check` (and `--as install` once that account exists; for the second server the same with
   `--server edge`). `access: ok`: continue. A failure: see the table below. After `access.sh retarget` the check
   goes the new route (`host`), and `host_previous` is the way back (`references/network-migration.md`).
4. Continue with the stage `state.sh show` names on its last line, `next-stage:`: the first stage that is not marked
   done, in the order `start server access preflight prepare fetch install admin models settings proof external
   open people handover`.

**Back after the new session.** The agent's last three links can only be proven in a new session of the person's
program (`references/connect.md`, section 7), so a person often returns here with "continue with Prisma Memory"
right after the break. Then, before anything else: find the first `chain_*` key, in the order `chain_health
chain_inside chain_https chain_signin chain_tools chain_identity chain_roundtrip`, that is not `ok`, and continue
there; the earlier ones are not proven again. When `chain_signin` is `ok` and the memory's tools are in your list,
this is the new session: check links 5 to 7 now. When they are not in your list, say so in one sentence (the program
did not load the server, or this is not a new session), and follow `references/connect.md`, section 7. When
`usage_skill` is empty, its question comes before the handover. A link recorded `failed <word>` is run again first;
the word says what to look at.

**A state of an earlier version of this skill.** It may hold `stage_connect=done ...`: that stage registered a
personal key for the person's agent through the private line. It is gone, because agents now connect only through
the external part. `state.sh show` then prints a `note:` line and names `external` as the next stage even when
`handover` is marked done. Say it to the person in one or two sentences: "Since we last spoke, the memory changed
how agents connect: they now come in through its external part. I will set that part up now; what we installed
stays as it is." The agent key file of that earlier connection (`agent-key` in the state folder) and its
registration in Claude Code are listed at the handover with how to remove them. A state without `program`,
`consent_package`, `people_*` or `chain_*` keys comes from an earlier version too: record the program you run in
(`SKILL.md`, "Which program you are running in"; you know it, it is not a question), take the stages already marked
as done, and for what is left say the consent package for the remaining steps only.

A step that was running when the connection dropped is probably still running, or has finished, on the server:
`sh "$S/server.sh" wait NAME` shows what happened since, with the name of that step: `prepare` or `install`, and in
stage `external` `admit`, `external`, `link-images`, `link-init` or `link-up`; on the second server
`sh "$S/server.sh" --server edge wait prepare|admit|install` (there `install` is the kit's setup); in stage `open`
`open`.

A secret is asked again when its step runs again; that is by design, since none was kept. Announce again.

## Every stage can be run again

| Stage | Running it again |
|---|---|
| Key, host key, target | `keygen` keeps the existing key; `scan` compares with the pinned host key; `target` refuses another server for the same state folder |
| Key onto the server | `install-key` adds the line only when it is not there |
| Helpers, preflight | Overwrites the helpers; the preflight only reads |
| Fetch | An existing clone is checked, not replaced; a clone that fails the check is never used |
| Prepare | The preparation script changes only what differs and prints `OK` for the rest |
| Installer | Continues after a failure; makes no secret twice; keeps data and settings. `--servers one|two` again with the same answer changes nothing; another answer than the one recorded in `.env` is refused |
| First administrator | `already-exists` when done; the login actually used is kept in the state (`admin_login`) and an existing administrator is never touched. The password cannot be read back: if the person has lost it before ever signing in, that is a recovery case (`docs/installation.md`, "Recovery from the server"), not a re-run |
| Models, settings | Provisioning writes a setting only where nobody changed it, and corrects its own earlier values while setup mode is open; a key is simply stored again |
| Proof | Makes the test person once; a new key replaces the key file |
| Checks of the name and the certificate | They only read |
| A certificate request | The key made on the server is kept; the same request is printed again |
| One server: the external part | The installer skips every step that is done; a second run installs nothing again, says so, and runs the opening step again (or skips it with `--closed`) |
| Two servers: images, keys, link services | `images` builds again from the cache; `init` with the same options changes nothing (other options are refused); `up` starts what is not running |
| Two servers: the kit on the second server | Once the external part is installed there, `kit-to-edge` says so and makes no kit; a run that stopped before that makes a new kit (a higher number), which the second server takes |
| Opening | Asks the installer again what is open and opens what the product allows; it never closes anything |
| The personal administrator | `personal-admin list` shows who is confirmed; a confirmed login is not confirmed again |
| Their sign-in | A person who has not set a password yet gets a new link; one who has is reported as existing |
| The private line | `tunnel.sh setup --sudo <kind>` finds its account there and writes the key line again; with only new local ports, `setup` needs no `--sudo`; each run tries the key's limits again; `start` does nothing when it runs |
| Their agent | `connect-agent.sh add-link` again keeps the program's registration until the new one is accepted, then replaces the entry under the same name; `login` again signs in again; `usage-skill.sh install` again keeps the old copy when it fails |
| Closing setup mode | Closing twice is harmless; each close with rotation replaces the system key file |
| The network branch | `server.sh survey`, `ready`, `tunnel-origin` and `tunnel-seen` only read (`tunnel-origin` records the values of before once per attempt); `tunnel-believe` again prints `already believed; nothing changed` when the front believes the peer already, and calls nothing; `tunnel-front` again runs the kit's `setup publish` with the same address, which recreates the front (a short break); `access.sh retarget` to the route already in use changes nothing, and to another one goes on only with the same host keys; `tunnel.sh starter` writes the same starter again. What the person did in their accounts stays theirs |

## When something fails

| What you see | What it means | What to do |
|---|---|---|
| `access: failed` with "Permission denied" | The key is not (or no longer) accepted for that account | `references/access.md`, step 4, again. After a full preparation password sign-in is off: the key must go in through the provider's panel or console |
| `access: failed` (or any step) with "ssh: Host key verification failed" | The server shows another identity key than the pinned one; nothing was sent. OpenSSH's own warning is in the journal, not on the screen | Stop. `sh "$S/access.sh" scan` shows the new fingerprints; ask the person whether the server was reinstalled. Trust again only on their word; a reinstalled server has also lost the key line and the helpers: install-key again (or the panel), then `remote.sh push` |
| `access: failed` with a timeout or "Connection refused" | The server is off, the address changed, or a firewall closes the port | Ask them to look at the server in the provider's panel. Do not change anything from another route |
| `retarget: REFUSED` (exit 4) | The machine at the new address shows other host keys than the pinned ones; nothing changed | Stop and tell the person; it may be another machine. Never trust it around the pin (`references/network-migration.md`) |
| `retarget: no answer ...` (exit 1) | Nothing answered SSH at the new address; nothing changed | The person checks that the server's firewall admits the SSH port on the private network's interface (`references/network-migration.md`, step 1) |
| `access: failed` after `retarget`, with a timeout | The new route does not answer (the private network's program stopped, or this computer left the network) | While the public SSH port is open: `sh "$S/access.sh" retarget --back`. When the person closed it: `references/network-migration.md`, "When the SSH connection is lost" |
| `ready: FAILED the link services ... do not run` | A reboot or a restart of Docker stopped them, and no boot unit brings them back | The command `ready` names, as the installing account; the boot unit is the administrator's root step (`references/finish.md`, "What to keep") |
| `ready: NOT ready after a restart` | Everything runs now, but services that restart after a failure only have no boot entry | The root command `ready` names, by the person (untested with this release) |
| `ready: NOT confirmed` | What the installing account can read holds; the lines it names need root | The person's read-only root checks (`references/network-access.md`, "What only root can read") |
| `ready: FAILED the Docker guard is not in force` | On a server prepared in full the guard's unit is absent, not enabled or not active | The skill's `admit` step that `ready` names (`sh "$S/server.sh" admit --sudo <kind>`), on the person's yes |
| `ready: FAILED` or `NOT ready after a restart` for the connector or the private network | The way agents or the pages come in would not run, or not after a restart | The person's root command `ready` names (`systemctl enable ...`), untested with this release |
| `tunnel-origin: not proven` | The front did not answer at its address under the name, its certificate did not verify, the peer was not observed, or the `outside:` line is `FAILED` or `UNKNOWN` (callers from outside already arrive as the peer, or it is not known); nothing recorded | Tell the person the line above it; the branch's agents' half stops until a later run records them |
| `tunnel-seen: STOP` | After the switch the front logged the call under the connector's address, a non-public one, or not at all: agents would share one address and its limits | Go back at once: `references/cloudflare-tunnel.md`, "Back from phase 1"; tell the person the line |
| `tunnel-seen: not checked` | This computer did not reach the name, the answer did not come through Cloudflare (resolvers still hold the old address), or the log was not read | `reach` first; try again later |
| `tunnel-believe --back` or `tunnel-front --back` refused | The state says phase 2 is not undone (`front-moved`, `port-closed`), or the front was not moved | Undo in the order of `references/cloudflare-tunnel.md`: phase 2's way back first |
| `secret: not announced` (exit 12) | The window had no fresh announcement | Announce, tell the person the code, run the step |
| `secret: cancelled` (exit 10), `no answer` (exit 11) or `three entries were too short or did not match` (exit 13) | Nothing was sent | Ask whether to try again; for 13, say again how long the value must be |
| `follow: the connection failed` | Only your view was cut; the step goes on | `server.sh wait <step>` |
| `state: exited unknown` | The server restarted, or the step was stopped from outside, mid-run | Run the step again |
| Installer `exit 1` | Failed in the middle | Run it again with the same options. The same failure twice: read the last lines, then `docs/installation.md`, "If something goes wrong", on the server |
| Installer `exit 3` | Refused; nothing changed | Fix what the `setup: refused:` line names, if it is yours to fix; otherwise tell the person |
| `admin: ... system-key.json is missing` | The first administrator is not created yet, or the key file was deleted | Create the administrator; or, on an installation that has one, a new system key is issued on the server with the product's command line (`docs/quickstart.md`, step 3) |
| `result: refused 403 human_session_required` | The setting is protected and setup mode is closed | It is changed by an administrator in the panel, or from the server with the recovery commands (`docs/installation.md`, "Protected settings") |
| `proof: FAILED at connect` | The agents' address did not accept the key | `server.sh admin health`; make a new test key; a gateway that is not running shows in `server.sh admin summary` |
| `tunnel: cannot check` (and exit 4 from `stop`, `start` or `setup`) | This program does not let the script see the line's process; nothing was stopped, started or changed | Ask the person whether the page opens; when it does not, they double-click "Prisma Memory" on their desktop (`references/finish.md`, section 2) |
| `tunnel: did not start` | `port in use: N`: another program on this computer answers on that port. Otherwise the line's key is not accepted | `tunnel.sh setup` (picks free ports itself; no root step when the account is there), then `start`; `access.sh check --as install` |
| `access.sh` says there is no installation key | The person had this skill's access removed (`access_revoked` in the state, `edge_access_revoked` for the second server; `access.sh forget` then says "taken away on" that date) | Their line and agent still work. To work on the server again you need to be let in anew: `keygen`, then the key goes onto the server by the provider's console or by the person (`references/access.md`, step 4) |

When none of this fits: show the person the last lines the step printed, say that you are stopping here rather than
guessing, and leave the state as it is. A guard's refusal or a refused command is never a puzzle to solve by another
route.

## Starting over

The person may want to begin again on a fresh server. A new server needs a new state folder: the old one is pinned
to its server. Ask them to rename or delete the old folder themselves (it holds the old server's key), or set
`PRISMA_INSTALL_HOME` to a new folder for every command of this installation. Removing an installation from a
server is described in `docs/quickstart.md` ("Stop and remove"); it deletes data, so it is done only on the
person's explicit request and with them reading along.
