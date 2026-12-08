# Installing with an agent

This page is for a person who wants **Prisma Memory** on a server and would rather be led through it than follow
the [installation guide](./installation.md) by hand. An installation skill for Claude Code does the work with you:
it helps you get fitting servers, connects to them, runs the product's installer, creates the first administrator,
connects models, installs and opens the [external part](./external-server.md) that agents on the internet connect
to, and connects your own agent through it. You answer a few questions and say yes before anything changes on your
servers.
See also: [quick start](./quickstart.md), [installation](./installation.md), [unattended setup](./unattended-setup.md).

## In brief

1. Install Claude Code on your computer, as its own documentation describes.
2. Add the skill from a terminal: `claude plugin install prisma-memory-setup --marketplace Scientetiq/prisma-memory`
   (or in two steps inside Claude Code, as [Add the skill](#add-the-skill) shows).
3. Start Claude Code and say: `Install Prisma Memory for me`.
4. Follow the conversation. Passwords, keys and the company address are typed into a small window on your own
   computer, never into the chat.

## What you need

| | |
| --- | --- |
| A computer | macOS, Linux, or Windows with Git for Windows; it must have `ssh`, which all three have |
| Claude Code | A current version; the install from a terminal above needs Claude Code 2.1.292 or newer |
| One server or two | Not yet: the skill asks which and tells you what to order and why. With two, the external part runs on a machine of its own that holds only a copy of the open records; with one, both parts share a machine (cheaper, fewer steps). The memory's server needs at least 4 GB of memory and a 40 GB disk with Ubuntu 22.04, 24.04 or 26.04 or Debian 12 or 13: the installation needs 7 GiB of memory and swap together, and preparing a server of your own adds a 4 GiB swap file when it has less memory. The requirements are in [Installation](./installation.md#requirements) |
| A public name | A DNS name such as `memory.example.com` pointing at the server where the external part runs, a certificate for it, and port 443 of that server reachable from the internet. Agents connect only there. The skill says this before you order anything; it can make the certificate's key and signing request on the server for you |
| Models | Optional at first: an address and an API key of a chat model and an embedding model. Without them the memory stores records and finds them by keyword |

## Add the skill

From a terminal (Claude Code 2.1.292 or newer):

```bash
claude plugin install prisma-memory-setup --marketplace Scientetiq/prisma-memory
```

Or inside Claude Code, in two steps:

```text
/plugin marketplace add Scientetiq/prisma-memory
/plugin install prisma-memory-setup@prisma-memory
```

To take the skill of one release, name its tag: `Scientetiq/prisma-memory#v0.3.1`. The install from a terminal
lists nothing; `claude plugin details prisma-memory-setup@prisma-memory` shows what the plugin contains (one skill;
no hooks, agents or MCP servers). The skill is a folder of text and small shell programs,
[`agent-skills/prisma-memory-setup`](../agent-skills/prisma-memory-setup) in this repository; you can read all of it.

From a copy of the repository on your computer, without the marketplace:

```bash
claude --plugin-dir /path/to/prisma-memory/agent-skills/prisma-memory-setup
```

Then say `Install Prisma Memory for me`, or start the skill by its name: `/prisma-memory-setup:prisma-memory-install`.

## What the skill does, and what it leaves to you

| Stage | The skill | You |
| --- | --- | --- |
| Server | Asks one server or two and explains both sides (two recommended); says what size and system each needs, and that agents need a public name, a certificate and port 443 | Choose a provider, order and pay, or ask your IT team; have the name pointed at the server |
| Access | Makes an SSH key for this installation, pins the server's identity, looks at the server without changing it; with two servers the second one gets a key and a pin of its own | Paste one public line into the provider's form, or type the server's password once into the secret window |
| Install | Fetches a published release and verifies its commit, runs `deploy/host/prepare-host.sh` and `deploy/compose/setup` with your answer to "one server or two", creates the first administrator (your e-mail address is the login) through the product's own API | Say yes before a server is changed; choose the administrator's password in the secret window |
| Models and settings | Applies the model settings, the name, the language and the time zone | Give the address of your model service and paste its key into the secret window, or decide to add models later |
| Proof | Saves a note through the memory's agent address on the server and finds it again, with a test person's key that never leaves the server | Nothing |
| External part | Checks the name, the certificate and the port; can make the certificate's key and a signing request on the server; installs the external part with the installer's own commands: on one server `setup edge-link one-server`, on two servers the link's images, keys and services, then the kit on the second server | Say yes to installing it (that yes covers opening it, unless you ask to keep it closed); get the certificate signed if you have none |
| Open | Asks the installer what is open, reads every reason that still keeps something closed, does what a command on the server can do about each, and opens again | The steps that only a person can take, which it names |
| People | Opens a private line so that you see the pages, makes your own sign-in, confirms you on the server as the personal administrator where there is no company directory, adds the memory to Claude Code through the company address, closes setup mode | Choose your passwords on the product's pages; set up the second factor; copy the company address into the secret window; say yes to the confirmation |
| Handover | Says what is installed and open, what is closed and why, where the keys are, how upgrades work, and what access it still holds | Decide whether the skill keeps its access |

The skill uses only what this documentation describes: the preparation script, the installer and its external-part
commands, the administrator command line and the [unattended setup](./unattended-setup.md) route. It installs in
the default security mode. The pages people work in are reached through an SSH tunnel from your own computer, or,
for a team, inside a closed network (an office network or a VPN). On a server on the internet without one, your
colleagues cannot open the workplace, where each person sets up the second factor and, without a directory, sees
their password for agents, so their agents cannot connect until an administrator gives them a way in: a VPN with the
memory in it, or a TLS proxy of your own before the workplace port
([Installation](./installation.md#publishing-over-https); the `deploy/front` kit serves only the gateway's port,
never the workplace). The skill asks about this before you order
a server. Agents connect through the external part, at its public name over HTTPS, and nowhere else.

It does not set up HTTPS for the pages, connect a company directory, switch on the security mode `advanced`,
install from an offline kit, move an installation from one server to two later, or run upgrades and backups. For
each of these it says so and names the page that describes it. The Claude app and ChatGPT need no step of the skill:
the installer signs them in, and their company addresses come by themselves while a second factor is required for
everyone.

## The secret window

When a password, a key or the company address is needed, a window opens on your computer and you type it there.

- The window shows a **check code**. The agent writes the same code in the chat just before the window opens. A
  window with another code, or one that nobody announced, is not from the skill: press Cancel.
- The skill's helper hands what you type to the one place its scripts fix for each kind of secret, and the agent
  cannot name another: the `ssh` program for the server's password, `sudo` on your server for its administrator
  password, your memory on your server for the administrator's password and the model keys, and Claude Code on your
  computer for the company address, in the one command that adds the memory to it.
- The helper tells the agent only that something was entered and how many characters, and holds back any line of a
  step's output that would repeat the value. The value is not written into the conversation, a log or the notes the
  skill keeps. A password or a key is never on a command line; the company address is on the line of that one
  command for a moment, as with the command the product's page shows, and the window says so.

| Computer | The window |
| --- | --- |
| macOS | A system dialog with a hidden field |
| Windows | A small form with a password field, shown by Windows PowerShell |
| Linux desktop | A `zenity` or `kdialog` password dialog |
| No desktop | You run one command in a terminal window of your own and type there; nothing is shown while you type |

Nothing is installed for the window. Its texts exist in English, Russian, German, Spanish and French.

What holds is what the skill's scripts do with the value; it is not a lock against everything on your computer. Any
program that runs with your rights there, an agent that ignored its rules among them, could draw a look-alike window
of its own or watch what you type: the check code in the chat is your defence against a window that is not the
skill's. Whoever administers a server can read the installation's secrets there. The certificate's key stays on the
server where it was made.

## If the conversation is interrupted

The skill keeps its notes in the folder `~/.prisma-memory-install` on your computer: what you answered and which
stages are done, the SSH keys of the installation, the servers' pinned identities. It holds none of the secrets you
typed and never the company address. Start Claude Code again and say that you want to continue the installation.
Long steps keep running on the server while your computer sleeps.

## What the skill can reach afterwards

The installation uses SSH keys kept in `~/.prisma-memory-install` on your computer, and they do different things:

| Key | What it can do | Remove it with |
| --- | --- | --- |
| The installation's key (its line in `~/.ssh/authorized_keys` ends with `prisma-memory-install`) | A full sign-in to the memory's server: this is the skill's access | The skill, when you ask it to remove its access; it deletes the line and the private half |
| The second server's key (its line ends with `prisma-memory-install-edge`), with two servers | A full sign-in to the second server | The same way |
| The key of the private line (its line ends with `prisma-memory-tunnel`, in an account of its own, `memory-line`, that has no password, no shell, no group but its own and no sudo) | Forwards the two ports of the memory to your computer and nothing else: no shell, no commands. The skill tries each other use on your server and offers no line unless all are refused. SSH still lets such a key leave a socket file in that account's home leading back to your computer; the account exists so that this reaches nothing. It is **your** way to the pages | The skill, when you ask it to remove everything |

Your agent does not use these keys: it signs in at the external part with your login, your password for agents (or
your directory password) and your second factor, and keeps working when the private line is closed.

At the end the skill lists what remains and asks which you want: keep its access (it can then help later, and add
colleagues where they can reach the pages), remove its access and keep your private line, or remove everything. Also left on the servers until
removed: the folder `~/.prisma-memory-install` with the skill's helper programs, the key file of the test person
used for the check (the key ends within seven days), and `~/prisma-memory-admin/system-key.json`, the system key
of the administrator API. The key folder of the external part (`secrets/edge-link` in the installation's home
folder) belongs in every backup: the skill says so right after it is made.

The private line closes when your computer sleeps or restarts. The skill puts a file named "Prisma Memory" on your
desktop; a double click opens the line again.

After the full preparation of a server of your own, password sign-in to the server is off. The keys above and your
provider's own console are then the ways in.

## If something goes wrong

| Symptom | What to check |
| --- | --- |
| The skill does not start | `claude plugin list` shows `prisma-memory-setup`; start a new session after installing it |
| No window appears on Linux | Neither `zenity` nor `kdialog` is installed: the skill asks you to type in a terminal window instead |
| The skill stops on Windows | It needs the shell of Git for Windows; with PowerShell alone it does not run |
| The server is refused as too small or unsupported | The requirements of [Installation](./installation.md#requirements) are checked by the installer itself; choose a larger plan or a supported system |
| The installer fails in the middle | The skill runs it again; it continues and makes nothing twice, as described in [Installation](./installation.md#if-something-goes-wrong) |
| The external part waits for the name or the certificate | The name must point at the server from the internet and the certificate must match it and its key; the skill reads the check to you and waits. Without a name, the memory works for people through its pages and no agent connects yet |
| Something stays closed after opening | The installer names each reason; the skill does what a command can do and says who can do the rest ([External server](./external-server.md#what-is-still-closed-and-why)) |

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
