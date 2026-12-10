# Installing with an agent

This page is for a person who wants **Prisma Memory** on a server and would rather be led through it than follow
the [installation guide](./installation.md) by hand. An installation skill does the work with you, in the coding
agent you already use: Claude Code, Codex, Cursor, VS Code or any other agent that runs commands in a shell on your
computer. It helps you get fitting servers, connects to them, runs the product's installer, creates the first
administrator, connects models, installs and opens the [external part](./external-server.md) that agents on the
internet connect to, and connects your own agent through it. You answer a few questions and agree once to the list
of changes it will make on your servers.
See also: [quick start](./quickstart.md), [installation](./installation.md), [unattended setup](./unattended-setup.md).

## In brief

1. Give your agent the skill: a plugin in Claude Code, a folder in `~/.agents/skills/` for Codex or
   `~/.cursor/skills/` for Cursor, or the path of its `SKILL.md` for any other agent ([Add the skill](#add-the-skill)).
2. Say to your agent: `Install Prisma Memory for me`.
3. Follow the conversation. Passwords, keys and codes from your phone are typed into a small window on your own
   computer, never into the chat.

The installation itself needs a shell on your computer, so a chat without one (the Claude app, ChatGPT) cannot run
it. Once the memory is installed, those connect to it too, in their own settings.

## What you need

| | |
| --- | --- |
| A computer | macOS, Linux, or Windows with Git for Windows (the skill runs in its shell, Git Bash; PowerShell alone is not enough); it must have `ssh`, which all three have |
| A coding agent with a shell | Claude Code, Codex, Cursor, VS Code or another one; for the plugin route, Claude Code 2.1.292 or newer. The skill was tried with Claude Code; the commands for Codex were checked against the program's own help; the steps for Cursor and VS Code were not tried for this release |
| One server or two | Not yet: the skill asks which and tells you what to order and why. With two, the external part runs on a machine of its own that holds only a copy of the open records; with one, both parts share a machine (cheaper, fewer steps). The memory's server runs Ubuntu 22.04, 24.04 or 26.04 or Debian 12 or 13, and the installer checks for 7 GiB of memory and swap together and 20 GiB of free disk ([requirements](./installation.md#requirements)). The skill's advice for a server you rent: at least 4 GB of memory (preparing a server of your own adds a 4 GiB swap file when it has less) and a 40 GB disk; 8 GB, four processors and 80 GB are comfortable. These sizes are advice, not a check of the product |
| A public name | A DNS name of a domain you control, such as `memory.example.com`, with a DNS record pointing it at the server where the external part runs, a certificate for it, and port 443 of that server reachable from the internet. Every agent connects only there, whatever its program. The skill says this before you order anything; it can make the certificate's key and signing request on the server for you |
| Models | Optional at first: an API key of a model provider (an OpenAI API key or an OpenRouter key serves both the chat model and the embedding model), or another provider. The skill asks what you have and names the recommended models of [Models](./models.md). Without models the memory stores records and finds them by keyword |
| An authenticator app | On your phone, any app that shows six-digit codes: it gives the code of the panel and the code for agents, two separate entries |

## Add the skill

The skill is one folder of text and small shell programs, `prisma-memory-install` in
[`agent-skills/prisma-memory-setup/skills`](../agent-skills/prisma-memory-setup/skills) of this repository; you can
read all of it. Every program reaches it in one of three ways.

**Claude Code: as a plugin.** From a terminal (Claude Code 2.1.292 or newer):

```bash
claude plugin install prisma-memory-setup --marketplace Scientetiq/prisma-memory
```

Or inside Claude Code, in two steps:

```text
/plugin marketplace add Scientetiq/prisma-memory
/plugin install prisma-memory-setup@prisma-memory
```

To take the skill of one release, name its tag: `Scientetiq/prisma-memory#v0.3.4`. The command from a terminal is
the form `claude plugin install --help` showed on 8 December 2026; that help names neither a tag after `#` nor the
commands inside Claude Code, so check those in Claude Code itself (`/plugin`). The install from a terminal
lists nothing; `claude plugin details prisma-memory-setup@prisma-memory` shows what the plugin contains (one skill;
no hooks, agents or MCP servers). From a copy of the repository on your computer, without the marketplace:

```bash
claude --plugin-dir /path/to/prisma-memory/agent-skills/prisma-memory-setup
```

In Claude Code the skill can also be started by its name: `/prisma-memory-setup:prisma-memory-install`.

**Codex, Cursor and other agents with a folder of skills: as a folder.** Codex looks for personal skills in
`~/.agents/skills/`, Cursor in `~/.cursor/skills/` (as these programs' documentation said on 8 December 2026; the
Cursor path was not tried for this release). Take a release and copy the skill's folder there:

```bash
git clone --depth 1 --branch v0.3.4 https://github.com/Scientetiq/prisma-memory.git
mkdir -p ~/.agents/skills
cp -R prisma-memory/agent-skills/prisma-memory-setup/skills/prisma-memory-install ~/.agents/skills/
```

For Cursor, write `~/.cursor/skills` in the last two lines. On Windows, run the same lines in Git Bash. Then start a
new session of your agent, so that it finds the skill. To take a later release, remove the folder
`prisma-memory-install` from that folder of skills first and copy the new one.

**Any other agent with a shell: by its path.** Take the release the same way (the `git clone` line above) and tell
your agent:

```text
Read prisma-memory/agent-skills/prisma-memory-setup/skills/prisma-memory-install/SKILL.md and follow it.
```

The skill's programs find their own folder; nothing else is needed.

Then say `Install Prisma Memory for me`. The skill first tells you which program it runs in and what that means for
the last step, connecting your own agent (see [What the skill does](#what-the-skill-does-and-what-it-leaves-to-you)).

## What the skill does, and what it leaves to you

| Stage | The skill | You |
| --- | --- | --- |
| Start | Says what you will need, shows the secret window once with nothing at stake, and draws how everything will be reached: managing the server over SSH from your computer, people's pages, agents over HTTPS at the public name | Read it; ask what is unclear |
| Server | Asks one server or two and explains both sides (two recommended); says what size and system each needs, and that agents need a public name, a certificate and port 443. Then lists, in a few lines, every change it will make on your servers | Choose a provider, order and pay, or ask your IT team; have the name pointed at the server; say yes once to the list (a "do everything" of your own makes it an announcement) |
| Access | Makes an SSH key for this installation, pins the server's identity, looks at the server without changing it; with two servers the second one gets a key and a pin of its own | Paste one public line into the provider's form, or type the server's password once into the secret window |
| Install | Fetches a published release and verifies its commit, runs `deploy/host/prepare-host.sh` and `deploy/compose/setup` with your answer to "one server or two", shows the five sign-ins you will have, and creates the first administrator (your e-mail address is the login) through the product's own API | Choose the administrator's password in the secret window |
| Models and settings | Asks what you have: an OpenAI API key, an OpenRouter key, another provider, or nothing yet. Names the recommended models of [Models](./models.md), applies them, and tries them with the product's own test before it calls the step done; applies the name, the language and the time zone | Choose; paste the key into the secret window, or decide to add models later |
| Proof | Saves a note through the memory's agent address on the server and finds it again, with a test person's key that never leaves the server | Nothing |
| External part | Checks the name, the certificate and the port; can make the certificate's key and a signing request on the server; installs the external part with the installer's own commands: on one server `setup edge-link one-server`, on two servers the link's images, keys and services, then the kit on the second server | Get the certificate signed if you have none; say whether it should stay closed |
| Open | Asks the installer what is open, reads every reason that still keeps something closed, does what a command on the server can do about each, and opens again | The steps that only a person can take, which it names |
| People | Opens a private line so that you see the pages, makes your own sign-in, confirms you on the server as the personal administrator where there is no company directory, connects your agent (below), checks the whole path link by link, offers the skill for using the memory, closes setup mode | Choose your passwords on the product's pages; set up both codes in your authenticator app; give your agent the sentence of the page **Connect an agent**; say yes to the confirmation |
| Handover | Says two things apart: what **works now**, proven link by link, and what is still missing before it is **ready for operation**; then where the keys are, how upgrades work, and what access it still holds | Take over the backups and the firewall lines (below); decide whether the skill keeps its access |

**Your own agent, by program.** The installation is the same in every program; connecting your own agent to the
memory at the end is not:

| Program | Connecting your agent |
| --- | --- |
| Claude Code, Codex | The skill adds the memory for you: you give it the sentence the page **Connect an agent** shows (pasted into the chat, or typed into the secret window), it adds the server to your program and starts the sign-in in your browser |
| Cursor, VS Code, others | You add it yourself from the page **Connect an agent**, by its sentence or its settings entry; first an administrator adds and signs a sign-in client for that program ([agent clients](./external-server.md#agent-clients)), which this skill does not do |
| The Claude app, ChatGPT | In their own connector settings, with the steps the page shows; a second factor is required for everyone |

Your agent loads the memory's tools only when a new session starts. So the skill proves the last links (the
memory's tools are there, the memory knows who you are, a note saved and found through your program) in a new
session: it says so, and you start a new session and say `continue with Prisma Memory`.

**The skill for using the memory.** Once your agent is connected, the skill checks whether your program has the
memory's own rules for agents (what to save, where, what never to save), offers to install them from your
installation, and records the answer: installed, declined, or not supported by the program.

The skill uses only what this documentation describes: the preparation script, the installer and its external-part
commands, the administrator command line and the [unattended setup](./unattended-setup.md) route. It installs in
the default security mode. The pages people work in are reached through a private line (an SSH forwarding) from your
own computer, or, for a team, inside a closed network (an office network or a VPN). On a server on the internet
without one, your colleagues cannot open the workplace, where each person sets up the second factor and, without a
directory, sees their password for agents, so their agents cannot connect until an administrator gives them a way
in: a VPN with the memory in it, a TLS proxy of your own before the workplace port
([Installation](./installation.md#publishing-over-https); the `deploy/front` kit serves only the gateway's port,
never the workplace), or, on a server of your own, the private network of the optional branch below. The skill asks about this before you order a server. Agents connect through the external
part, at its public name over HTTPS, and nowhere else; HTTPS ends on the external part itself, with the certificate
for that name.

**Cloudflare and similar services.** The skill sets up none of them. A DNS record of the name set to "DNS only" is
the tested way: traffic goes straight to the external part. Cloudflare's proxying of the name (TLS ends at
Cloudflare) was not tested with this release, and Cloudflare Tunnel is a service of another company that the
installer does not set up.

**An optional network branch, on a server of your own.** Once, at the server stage, and only on a server of your own
without a closed network, the skill offers two things you may choose, each a service of another company with an
account of your own: the pages and SSH inside a private network of your devices (Tailscale, with Serve passing the
workplace port over HTTPS), and the agents' address through Cloudflare Tunnel. It says first what each means: who is
on the private network is decided in your account with its provider, while the memory still checks sign-in and
rights, and HTTPS there writes the server's name in that network into the public certificate ledger; with
Cloudflare Tunnel, HTTPS ends at Cloudflare, which sees everything agents send and receive, and in return, once the
old way is closed, no inbound port is open for agents. If you choose one, the usual road is installed and proven
first; then you install and configure the programs in your accounts, and the skill gives the steps and the settings
that matter for the memory (verification of the external part's certificate), checks the server with a read-only
survey, moves its own SSH only to an address where the server shows the same identity keys, and records where HTTPS
ends. For the agents' address it adds the new way beside the old one: it proves that the front answers where it
listens now, observes the address the connector will come from and has the front believe it, and only then you
switch the name over in your account: the name's record is replaced at that switch, after the server side is proven
and before agents have tried the new way. You close the public port last, after the new way is proven. A question left unanswered twice counts as the usual road, and an answer is not asked again. Not tried on
a real server with this release.

It does not set up HTTPS for the pages, connect a company directory, switch on the security mode `advanced`,
install from an offline kit, move an installation from one server to two later, or run upgrades. For each of these
it says so and names the page that describes it. Three things that keep the installation alive after a restart or a
failure are **yours in this release**, and the skill says so in its summary, not in a footnote:

- **Backups.** Nothing is backed up automatically, and the product has no backup command yet: follow
  [Backup and restore](./backup.md), or let your server's administrator back it up.
- **The firewall lines the skill added** for the external part hold until that server restarts. Keeping them across
  a restart is a step for the server's administrator, with the preparation script's block `hostrules`; the skill
  names the lines, the command that puts them back and the one that keeps them, and does not save all of the
  server's firewall rules blindly.
- **After a restart** the link's services and the external part's sign-in processes wait for their boot command;
  the preparation script's block `boot` runs it at every start of Docker. The skill checks what comes back
  (`server.sh ready`) and names the commands; it runs neither root step in this release.

## The secret window

When a password, a key or a code is needed, a window opens on your computer and you type it there.

- What only ever goes through the window: passwords, API keys, codes from your authenticator app and one-time
  codes, tokens, keys for agents, and the address of an organisation's connector. If you paste one of these into
  the chat anyway, the skill does not use it and asks you to change it, since it is now in the conversation.
- The company address is different: it is not public, but it is not a secret (a leak is cured by issuing a new
  one), and the page **Connect an agent** itself tells you to send it to your agent in a sentence. So for Claude Code
  and Codex you can paste that sentence into the chat, or, if you would rather keep the address out of the
  conversation's history, type it into the window. Either way the skill never repeats it: not in its messages, its
  notes or its log.
- The window shows a **check code**. The agent writes the same code in the chat just before the window opens. A
  window with another code, or one that nobody announced, is not from the skill: press Cancel.
- The skill's helper hands what you type to the one place its scripts fix for each kind of secret, and the agent
  cannot name another: the `ssh` program for the server's password, `sudo` on your server for its administrator
  password, your memory on your server for the administrator's password and the model keys, and Claude Code or
  Codex on your computer for the company address, in the one command that adds the memory to it.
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
typed and never the company address. Start a new session of your agent and say that you want to continue the
installation. Long steps keep running on the server while your computer sleeps.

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
colleagues where they can reach the pages), remove its access and keep your private line, or remove everything.
Also left on the servers until removed: the folder `~/.prisma-memory-install` with the skill's helper programs, the
key file of the test person used for the check (the key ends within seven days), and
`~/prisma-memory-admin/system-key.json`, the system key of the administrator API. The key folder of the external
part (`secrets/edge-link` in the installation's home folder) belongs in every backup: the skill says so right after
it is made.

The private line closes when your computer sleeps or restarts. The skill puts a file named "Prisma Memory" on your
desktop; a double click opens the line again.

After the full preparation of a server of your own, password sign-in to the server is off. The keys above and your
provider's own console are then the ways in.

## If something goes wrong

| Symptom | What to check |
| --- | --- |
| The skill does not start | Claude Code: `claude plugin list` shows `prisma-memory-setup`. Codex: the folder `~/.agents/skills/prisma-memory-install` holds `SKILL.md`; Cursor: the same in `~/.cursor/skills/`. In every program, start a new session after adding the skill |
| No window appears on Linux | Neither `zenity` nor `kdialog` is installed: the skill asks you to type in a terminal window instead |
| The skill stops on Windows | It needs the shell of Git for Windows; with PowerShell alone it does not run |
| The server is refused as too small or unsupported | The requirements of [Installation](./installation.md#requirements) are checked by the installer itself; choose a larger plan or a supported system |
| The installer fails in the middle | The skill runs it again; it continues and makes nothing twice, as described in [Installation](./installation.md#if-something-goes-wrong) |
| The external part waits for the name or the certificate | The name must point at the server from the internet and the certificate must match it and its key; the skill reads the check to you and waits. Without a name, the memory works for people through its pages and no agent connects yet |
| Something stays closed after opening | The installer names each reason; the skill does what a command can do and says who can do the rest ([External server](./external-server.md#what-is-still-closed-and-why)) |
| Your agent does not see the memory's tools | Start a new session of your program: it loads them only then. If they are still missing, the skill checks whether the server is registered and signed in, and repeats the sign-in |

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
