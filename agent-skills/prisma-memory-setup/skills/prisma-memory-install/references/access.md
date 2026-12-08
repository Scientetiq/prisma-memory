# Stage 2: access and the first look

The aim: a working SSH connection that uses a key made for this installation alone, and a read-only look at the
server that tells you and the person whether it is fit. Two small things are added to the server in this stage and
nothing else changes: one line in the account's list of allowed keys, and a folder `~/.prisma-memory-install` with
the skill's helper programs. Both are the first line of the consent package (`references/talking.md`), which the
person has seen by now; say them again in a sentence before the first one.

## 1. The key of this installation

```sh
S="<skill folder>/scripts"; sh "$S/access.sh" keygen
```

It makes a key pair in the state folder on the person's computer (once) and prints the **public** key line. The
public line is safe to show, paste and send. The private half never leaves that folder, has no passphrase so that
steps can run unattended, and is used for this one server; say this if the person asks why a new key and not theirs.
Never read, copy or move the private file `id_ed25519`.

## 2. Where the server is

```sh
sh "$S/access.sh" target --host <address> --user <account> [--port <n>]
```

## 3. Whose server answers: the host key

```sh
sh "$S/access.sh" scan
```

It prints the fingerprints of the server's identity key and changes nothing. A connection is only as trustworthy as
this first contact, so do what can be done:

- If the provider's panel or console shows the server's SSH fingerprint, ask the person to compare one of the
  printed `SHA256:...` values with it. Equal: good. Different: stop.
- On a server someone else runs, the IT team can state the fingerprint: put the question into the request to them.
- A person who can already sign in themselves can read it in that session with
  `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` and compare.
- If nothing shows it (common), or they do not want to check, say so honestly: "I cannot verify the server's identity independently on first
  contact; I will remember this key, and if the server ever shows a different one I will stop instead of
  connecting."

Then `sh "$S/access.sh" trust` ("I don't know" counts as: go on, on trust, said aloud). From now on every connection of this installation accepts only that key. If a later
`scan` says `CHANGED` (it then exits 4; `new` and `the same key as accepted before` exit 0, no answer exits 1), do
not trust again on your own: the person must know why (they reinstalled the server, for instance); otherwise it is a
reason to stop. An update of the server's SSH software alone does not make it `CHANGED`: only the keys are compared.

## 4. Getting the key onto the server

If the person pasted the public key into the provider's order form, `sh "$S/access.sh" check` already works. A key
they gave to someone before this conversation (to IT, last week) is their own key, not this installation's: the
installation's key was made a minute ago and still has to get there. Pick the way that asks least of them:

**The provider's panel.** Many panels can add an SSH key to an existing server, or have a web console. Tell them
where such a setting usually lives ("in the server's page, under Access, Security or SSH keys") and give them the
one public line to paste. Then `check` again.

**One password sign-in through the secret window.** When the account has a password (`references/secret-window.md`
for the three moves):

```sh
sh "$S/secret.sh" announce --purpose ssh-password --target "<account>@<address>"
# tell the person the check code and what the window will ask, then:
sh "$S/access.sh" install-key
```

The window asks once; the system ssh program on their computer uses the password for this single sign-in to append
the public key to the account's `~/.ssh/authorized_keys`, and it is kept nowhere. The window answers only that ssh
command (its program file and its exact arguments are checked), so it works on macOS and Linux; elsewhere, Windows
included, `install-key` says it is not available here: use the panel. `install-key: not done` means a wrong
password, a cancelled window, or a server that does not allow password sign-in for that account: announce and ask
again once, and if it still fails use the panel instead of guessing.

**A key they already use.** If they sign in with their own key today, do not ask for it, do not accept it when
offered, and do not use it. Ask them to add the public line themselves: they sign in to the server the way they
normally do and paste the single command `echo '<public line>' >> ~/.ssh/authorized_keys` there; or the panel way
above; or, on a server IT runs, they send the line to IT.

When `sh "$S/access.sh" check` prints `access: ok`, the connection is yours to use for this installation.
`sh "$S/state.sh" done access`.

## 5. The first look

```sh
sh "$S/remote.sh" push          # copies the skill's small helper programs to ~/.prisma-memory-install on the server
sh "$S/server.sh" preflight     # reads facts; changes nothing
```

Say that you are only looking. Then read the output for the person in plain words. The lines that decide:

| Line | Meaning | What you do |
|---|---|---|
| `verdict: fit` | The system, memory and disk are enough | Go on |
| `verdict: tools missing (...)` | Not a stop, but not ready either: the tools named are missing (the same as `missing-tools:`) | See `missing-tools:` below; with `git` among them the release cannot be fetched until it is installed |
| `verdict: memory short ... preparing the server adds a 4096 MiB swap file` | Enough once the server is prepared in the full way | Go on on a server of their own. On an IT-run server the swap is IT's to add: ask them |
| `verdict: STOP ...` | The installer would refuse | Stop. Say which requirement fails and what would fix it (a larger plan, another system image). Do not try to work around it |
| `memory-limit: N MiB (cgroup)`, `virtualization: container` | A container (or a container-style VPS) that may use only N MiB, whatever `memory:` shows from the host; the memory verdicts count N | Say plainly that this is a container, not a server of its own. When the verdict stops on memory, the fix is a plan with more memory, not this machine |
| `root: yes` / `sudo without a password` / `sudo with a password (in group sudo)` (or `wheel`) / `sudo asks for a password...` / `no` | How administrator steps can run. `in group ...`: the account is an administrator whose sudo wants its password; `sudo asks...` without a group: it may not be allowed sudo at all | Decides the `--sudo` choice of the next stage (`password` for `in group ...`). `no` on a server of their own means another account is needed; on an IT-run server it is normal |
| `docker: ...`, `docker-access: ...` | Whether Docker is there and usable by this account | Missing Docker is installed by the preparation script. An old or rootless Docker is a stop: see `references/branches.md` |
| `containers: N`, `services: ...`, `listening: ...` | What else lives here | More than a bare system: tell the person what you see and read `references/branches.md`, "A server that already runs something", before going on |
| `port-8080: in use`, `port-8081: in use` | The product's default ports are taken | The installer would refuse. Other ports can be chosen in `deploy/compose/.env` before the first run (see `references/install.md`, "Ports") |
| `firewall-firewalld: active` | The preparation script refuses to run beside firewalld | Stop on a server of their own and ask; on an IT-run server only Docker is installed, so it does not matter |
| `existing-install: ...` | A copy of the product or its data folder exists | `~/prisma-memory` alone, after this installation's own fetch, is expected. A data folder (`prisma-memory-home`, `/var/lib/prisma-memory`) means an installation exists: do not install over it. See `references/resume.md` if it is this installation, otherwise ask |
| `disk-root: ...` smaller than `disk: ...` | The system disk and the home folder are different disks | Docker keeps its images on the system disk by default, the installer checks the free space where the installation lives; with less than 20 GiB on either, tell the server's administrator the two numbers rather than guess |
| `missing-tools: ...` | Tools the installer checks for | `git` and `curl` missing: ask before installing them with the system's package manager on a server of their own; ask IT on a managed one. `git` must be there before the release is fetched (`references/install.md`, section 1); the full preparation does not replace this step, because it runs from the fetched copy |

This is the place where the skill most often has to say "not on this machine". Say it kindly and exactly, with the
one thing that would change the answer, and say that nothing was changed or broken: the key line and the helper
folder stay and do nothing by themselves. Never fix what you find: no firewall reset, no change to how people sign
in, no removal of software, no freeing of ports that something else uses.

When someone else holds the provider's account (a relative, a colleague), write the short message for them: the
sizes from `references/server.md`, "enlarge the plan, do not reinstall the server", and "tell me if the address
changes". A reinstalled server shows a new identity key and has lost the key line; a changed address needs a new
state folder (`references/resume.md`). Note the stop in the journal (`sh "$S/state.sh" journal "preflight: not fit,
waiting for a larger plan"`) so that a new conversation knows where things stand.

With two servers, also read the lines that matter for the external part on the server where it will run:
`port-443: in use` (the external part's front cannot listen there: find out with the person what uses it before
anything else), `addresses:` (the server's own IPv4 addresses: the public one goes to `--publish`, a private one to
the copy's database), and `missing-tools:` naming `ssh-keygen`, `sha256sum` or `ip` (the external part's setup needs
them; the preparation installs nothing of these: ask before installing them with the system's package manager).

`sh "$S/state.sh" done preflight`, then `references/install.md`.

## The second server

With two servers (`servers=two`), stages `access`, `preflight`, `fetch` and `prepare` are done for the second server
too, with the same commands and `--server edge` as their first option:

```sh
sh "$S/access.sh" --server edge keygen
sh "$S/access.sh" --server edge target --host <address> --user <account>
sh "$S/access.sh" --server edge scan     # then, as above: compare, and trust on the person's word
sh "$S/access.sh" --server edge trust
sh "$S/access.sh" --server edge install-key   # only when a password is the way in (announce first, as above)
sh "$S/access.sh" --server edge check
sh "$S/remote.sh" --server edge push
sh "$S/server.sh" --server edge preflight
```

The second server has a key pair of its own (`edge_id_ed25519`), a host-key pin of its own (`edge_known_hosts`) and
state keys of its own (`edge_host`, `edge_login_user`, ...): nothing of the memory's server is used for it, and
`target` refuses the memory's server as the second server. The first time anything is done on the second server is
in the consent package too (with two servers its first line names both); say what will be added there (the key
line and the helper folder, the same two things as on the first server) before you do it. When the package was shown
for one server only, the second one waits for the person's word.

What the second server needs is smaller than the memory's server: Linux with Docker Engine 24 or newer and the
Compose plugin, and the tools `ssh-keygen`, `openssl`, `flock`, `sha256sum`, `tar`, `ss` and `ip`
(`deploy/compose-edge/README.md`, "Before you start"). Its size is not documented: a `verdict:` line about memory or
disk on the second server is the memory's own requirement, not the external part's; say so instead of stopping.
The product's preparation script is not part of the kit that installs the external part: it comes with the release,
so the release is fetched on the second server as well (`server.sh --server edge fetch --as login --tag <tag>`), after
the memory's server: it takes the same tag, is compared with the commit the memory's server recorded, refuses another
tag, and is recorded under keys of its own (`edge_tag`, `edge_commit`, ...). The preparation runs from there (`server.sh --server edge prepare ...`, `references/install.md`, section 2). The
memory itself is never installed on the second server.
