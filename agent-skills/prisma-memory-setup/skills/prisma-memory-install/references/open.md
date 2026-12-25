# Stage `open`: what is open, what is still closed and why

The person agreed to installing the external part (its line of the consent package), and that covered opening it
(`references/external.md`).
The installer opens it itself, through the gateway's own command and the same readiness gate as the panel: what the
gate refuses stays closed, and the installer names the reason. This stage reads that state, deals with every reason
a command on the server can deal with, says plainly what only a person can do, and opens again.

With `open_closed=yes` in the state the person asked for it closed: run only the check below, tell them what would
open and how they open it later (`deploy/compose/setup edge-link open` on the memory's server, or an administrator
in the panel, **External access**), and mark the stage done with that note. Do not ask again. `server.sh edge-link
open` itself refuses while the state records it closed; only the person's new yes changes that: `sh "$S/state.sh" set
open_closed no`, then the opening.

You never ask whether to open: they answered. You never change a setting to make a reason disappear: the only
commands of this stage are the installer's.

## 1. The state, exactly as printed

```sh
sh "$S/server.sh" edge-link open --check
```

It runs `deploy/compose/setup edge-link open --check` on the memory's server and changes nothing. It waits up to
three minutes by itself while the services have not reported yet after a start. Read the lines exactly as printed:

- the first line: `external: export=on|off sign_in=on|off writing=on|off directory=yes|no links=<number>` — the export
  of the open records, sign-in from outside, writing from outside, whether a company directory is connected, and how
  many company addresses exist (the number only: an address is never printed). The product makes those addresses
  itself while sign-in is on (`references/connect.md`, section 1, "Where the company address comes from"); a check
  makes none, so before the first opening `links=0` is expected;
- `would open: ...` — what a run would open now;
- `not open: export|sign_in|writing`, followed by its reasons, one per line: `  - <text> [<code>]`;
- last, `check only: nothing was changed`, and `open-exit: <code>`: `0` the export and sign-in are (or would be) on;
  `4` the export is on, sign-in is not; `3` the export is closed, or the gateway refused or did not answer; `1` failed
  in the middle; `2` wrong call.

Show the person each reason's **text** (the words before the brackets), not the code. Then deal with each reason by
the table below. Two of the three switches matter for an agent: the export (so open records reach the external
part) and sign-in (so a person's agent can sign in). Writing from outside is a third switch that opens with sign-in
where nobody has decided about it yet; agents read without it.

## 2. Each reason, and what you do

| Code | What it means | What you do |
|---|---|---|
| `run_mode_user` | Some services have not reported yet that they run in their containers | Clears by itself within minutes of a start. Wait a few minutes and run the check again; if it stays after that, run `sh "$S/server.sh" edge-link status` and `sh "$S/server.sh" admin health` and show the person what is not running |
| `anchors_unknown` | The services have not confirmed the current trust anchors yet | Clears by itself within minutes of a start. Wait and check again. On two servers it stays while the kit's setup on the second server has not run or failed: `sh "$S/server.sh" --server edge wait install` |
| `authcheck_not_ready` | The service that checks passwords has not confirmed it is ready | In the agents variant (the line `variant: agents` of stage `external`), and with a connected directory: clears by itself within minutes of a start; wait and check again. In the agents variant no directory is needed and the text says so: do not tell the person to connect one. In the directory variant with `directory=no`: not cleared by waiting; see "A link made for a directory" below |
| `callexec_not_ready` | The service that carries out writing from outside has not reported yet | Writing only. Clears by itself within minutes; wait and check again. It never keeps the export or sign-in closed |
| `reconcile_dirty` | The last comparison of the two halves did not end clean: it found differences or a canary, or it could not be carried out to its end | Records that are only missing outside do not keep the export closed, only sign-in and writing: the export sends them. With the export on, wait for the next comparison (every 15 minutes by default) and open again. If the reason stays with the export on, an administrator looks at the panel's page **Edge export** and removes the cause. If the export is off and stays closed for this reason, waiting and opening again change nothing, because no comparison runs while it is off: an administrator removes the cause and follows the paragraph on `reconcile_dirty` in `~/prisma-memory/docs/external-server.md`, "What is still closed and why", which makes a new comparison run; then open again |
| `profile_unconfirmed` (`external_profile_unconfirmed`) | Settings stored weaker than the product's default that nobody has confirmed since they were last changed; `advice` names the keys, never a value. Advice in basic (access opens), a refusal in advanced | An administrator checks each named setting on the Readiness page and confirms it there, or sets it back; a confirmed setting leaves the list |
| `setting_spray_auto_pause` | The automatic pause on password spraying is off: a spray raises only an alert. Advice in basic (sign-in opens), a refusal in advanced | If that was not a decision, an administrator turns `edge.spray_auto_pause` on in the panel (External access → Sign-in from outside). This skill does not change it |
| `setting_ldap_channel`, `setting_lockout_threshold`, `setting_lockout_window`, `setting_pdc`, `setting_deny_admin_count`, `setting_login_groups`, `setting_admin_sso` | The directory variant's conditions: a company directory is connected, and these protections of sign-in through it are not in place yet | This skill does not lead connecting a directory or its protections (`references/branches.md`). Show each text; an administrator sets them in the panel, in the section on sign-in from outside. The export can be open meanwhile |
| `setting_c2_login_export`, `setting_c2_actions` | Writing from outside lacks a condition | Writing only. Say that agents can read without it, and that an administrator decides about writing in the panel, **External access**, tab **Calls from outside**. Nothing to do here |
| `setting_c2_quota_enforce` | Daily quotas from outside only count calls (`edge.quota_mode` = `observe`). In basic this is advice: writing opens, and the answer lists it under `advice`; in advanced writing stays closed | Nothing is needed to open. To refuse calls over the quotas, an administrator sets "Daily quotas → mode" to `enforce` in the panel (External access → Calls from outside), or the installer's `edge on` sets it while it opens writing |
| `setting_c2_pause` | Not every pause threshold of writing from outside is stored (`edge.c2_pause`); the product's own threshold applies to a missing one. Advice in basic, a refusal in advanced | Save the writing form once in the panel (it always sends all four thresholds) |
| `writing_in_panel` | Writing from outside was decided before on this installation, so the installer leaves it as it is | Writing only. An administrator turns it on or off in the panel |
| `alert_mail_stale` | Alert e-mail has not reached an administrator in the last 7 days | In the basic mode mail keeps nothing closed; this reason belongs to the advanced mode. Show it as printed; advise mail (`references/install.md`, section 6) |
| `admin_listener` | The administrator part of the gateway is not on a socket of its own | Not cleared by any command this skill runs: the documents name none. Show it as printed with `sh "$S/server.sh" edge-link status`, and stop this stage there |
| `calls_listener` | The gateway has not opened the channel through which writing arrives | Writing only. The documents name no command for it; show it as printed, and say that writing stays closed |
| any other code | Not in this table | Show its text and code exactly as printed. Never explain it by guesswork; say you do not know what it needs |

Refusals instead of reasons (the run prints `refused` and exits 3):

| What is printed | What you do |
|---|---|
| `refused by the gateway: ... edge_open_needs_person ...` | The installation is not in the basic mode, so a second signature is required: only an administrator opens it in the panel. Say so; nothing was changed |
| `refused: the gateway did not answer ...` | The memory's gateway is not running or not reachable. `sh "$S/server.sh" admin health`; run the check again once it answers |
| `refused by the gateway: ...` with another code (for example `policy_mismatch`) | Show it as printed. Never work around it |

## 3. Open again

When the reasons you could deal with are dealt with (the waits are over, the person's own steps are done):

```sh
sh "$S/server.sh" edge-link open
```

It runs `deploy/compose/setup edge-link open` detached (`sh "$S/server.sh" wait open` picks it up again) and prints
what is open now, what this run opened, how many company addresses exist, and the reasons for what is still closed.
It opens what the gate allows and never closes anything. When the export opens for the first time it also writes the
canary list the external part uses to check itself; a warning about it says to run `deploy/compose/setup edge-link
canaries` a little later: do it then (`sh "$S/server.sh" edge-link canaries`).

## What to expect

- **Without a directory** (the agents variant), on a fresh installation in the basic mode, the export and sign-in
  from outside open by themselves at the end of installing, once the services have reported: usually the only
  reasons ever seen are the three that clear by waiting.
- **With a directory**, sign-in opens as soon as the directory's protections above are in place; the export opens
  before that.
- Alert e-mail and the confirmation of the bridge to the directory keep nothing closed in the basic mode. Mail is
  still advised, with its reason: without it nobody hears of a high alert, such as a password spray paused or the
  access opened by the installer, until they open the panel. The first administrator's e-mail login is the default
  recipient once mail is set up.

### A link made for a directory, and no directory here

`directory=no` on the first line with a reason that says "none is connected": the link was made for the directory
variant (a directory was switched on when `init` ran). Sign-in from outside stays closed until a directory is
connected; the export can still be open. A link keeps its variant: changing it is a new key ceremony that this
release does not automate. Say this plainly and leave it to the person and their administrator.

## 4. Port 443 from outside

`external-check` saw only that port 443 is free on the server; a firewall on the way (the provider's own, in its
panel) shows only from outside. Once sign-in is on, check from this computer, the person's, which is where their
agent connects from:

```sh
sh "$S/server.sh" reach
```

It asks `https://<name>/` with `curl` from this computer (never from a server) and prints one line:

| Line | What you do |
|---|---|
| `reach: ok ... answers from this computer on port 443, with a certificate this computer trusts` | Go on. If this computer sits in the same network as the server (the office network of a closed network), say that this proves that network's way only, not the internet's |
| `reach: FAILED nothing answers on <name> port 443 ...` | Port 443 is closed on the way. On a server prepared in the full form, see that `admit` ran on the server where the external part runs (`references/external.md`, section 2). Then the provider's own firewall: the person opens TCP port 443 from anywhere to that server in the provider's panel (its words: "firewall", "security group"); on a server someone else runs, its administrators. Run `reach` again after; do not go on to the agent's sign-in before it passes |
| `reach: FAILED the name ... does not resolve on this computer` | The DNS record is not visible here yet, or this computer uses another resolver: wait, and check the record with the person |
| `reach: FAILED ... a certificate this computer does not trust` | The port is open, but the certificate is not one this computer accepts (an issuer of their own, a chain missing): agents here refuse it too. The person asks the issuer for the full chain, or installs their organisation's root on this computer as their IT says |
| `reach: not checked: this computer has no curl` (exit 3) | Say it cannot be checked from here; the agent's sign-in at the end is then the first proof, and a failed sign-in points here first |

This is the third link of the path check (`references/connect.md`, "The whole path, link by link"): record it,
`sh "$S/state.sh" set chain_https "ok $(date -u +%Y-%m-%dT%H:%M:%SZ)"` after `reach: ok`, or `chain_https "failed
<one word>"` (`closed`, `dns`, `certificate`, `not-checked`).

## When it is done

`sh "$S/server.sh" edge-link open --check` once more, then
`sh "$S/state.sh" set open_state "<its first line, external: …>"` and `sh "$S/state.sh" done open`. Tell the person in
one or two sentences what is open, and, for each thing still closed, why and who can change it. Then stage `people`
(`references/finish.md`, sections 2 to 5, and `references/connect.md`).
