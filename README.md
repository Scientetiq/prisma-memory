<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
  <img src="docs/assets/banner-light.svg" alt="Prisma Memory — company memory for AI agents" width="820">
</picture>

**One memory for the whole company, read by every agent.**
Prisma Memory keeps what a company knows — documents, meetings, decisions — and serves it to AI agents over MCP —
each agent sees only what its person may see, and the models are the ones you choose.

[![License: Prisma Memory License 1.0](https://img.shields.io/badge/license-Prisma_Memory_License_1.0-4F63FF)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-Streamable_HTTP-4F63FF)](docs/quickstart.md)
[![Node.js 22](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)](docs/installation.md)
[![PostgreSQL 16 + pgvector](https://img.shields.io/badge/PostgreSQL-16_+_pgvector-4169E1?logo=postgresql&logoColor=white)](docs/installation.md)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](docs/quickstart.md)

[Install with an agent](#install-with-an-agent) · [Quick start](docs/quickstart.md) · [Installation](docs/installation.md) · [Backup and restore](docs/backup.md) · [Documentation](#documentation) · [Website](https://prismamemory.com)

</div>

---

## Install with an agent

The easiest way to install Prisma Memory is to let a coding agent do it with you: Claude Code, Codex, Cursor or any
other agent that runs commands in a shell on your computer. An installation skill helps you choose a server (or
two), connects to it, runs the installer, creates the first administrator, connects models, installs the external
part that agents connect to, and connects your own agent. You answer a few questions and agree once to the list of
changes it will make on your server. Passwords, keys and codes are typed into a small window on your own computer,
never into the chat. The skill was tried with Claude Code; the commands for Codex were checked against the program's
own help; the steps for Cursor and VS Code were not tried for this release.

Your computer runs macOS, Linux, or Windows with Git for Windows (the skill runs in its shell, Git Bash). Give your
agent the skill in one of three ways:

1. **Claude Code**: add the skill as a plugin, from a terminal (Claude Code 2.1.292 or newer):

   ```bash
   claude plugin install prisma-memory-setup --marketplace Scientetiq/prisma-memory
   ```

   Or inside Claude Code, in two steps:

   ```text
   /plugin marketplace add Scientetiq/prisma-memory
   /plugin install prisma-memory-setup@prisma-memory
   ```

   To take the skill of one release, name its tag: `Scientetiq/prisma-memory#v0.4.7`. The command from a terminal
   is the form `claude plugin install --help` showed on 8 December 2026; that help names neither a tag after `#`
   nor the commands inside Claude Code, so check those in Claude Code itself (`/plugin`).

2. **Codex, Cursor and other agents with a folder of skills**: copy the skill's folder from a release into the
   program's personal folder of skills: `~/.agents/skills/` for Codex, `~/.cursor/skills/` for Cursor (as these
   programs' documentation said on 8 December 2026; the Cursor path was not tried for this release). On Windows,
   run the same lines in Git Bash:

   ```bash
   git clone --depth 1 --branch v0.4.7 https://github.com/Scientetiq/prisma-memory.git
   mkdir -p ~/.agents/skills
   cp -R prisma-memory/agent-skills/prisma-memory-setup/skills/prisma-memory-install ~/.agents/skills/
   ```

   For Cursor, write `~/.cursor/skills` in the last two lines.

   Then start a new session of your agent, so that it finds the skill.

3. **Any other agent with a shell**: get the release the same way (the `git clone` line above) and tell your agent:

   ```text
   Read prisma-memory/agent-skills/prisma-memory-setup/skills/prisma-memory-install/SKILL.md and follow it.
   ```

Then say to your agent: `Install Prisma Memory for me`.

A chat without a shell on your computer (the Claude app, ChatGPT) cannot run the installation; once the memory is
installed, it connects to it like any other agent ([Connect an agent](#connect-an-agent)). What the skill does and
what it leaves to you: [Installing with an agent](docs/install-with-an-agent.md). To install by hand, follow the
[quick start](#quick-start).

## Why

Every employee now works with an AI agent, and every agent starts from nothing. What the company decided last
month sits in meeting notes, documents and chats that the agent cannot reach, so people paste the same context
again and again, and two agents give two answers to one question.

**Prisma Memory** is a server you run yourself. It takes in the company's documents and meeting records, prepares
them for search, writes a summary of a meeting and extracts its events, and answers agents over MCP. It applies the
person's access rights to every answer and names the source of every fact.

```text
You:    What did we decide about the supplier contract, and who owns the next step?
Agent:  (searches the memory with your rights)
        On 12 March the purchasing group chose the second offer; the legal review is with the legal team,
        due before the end of the month. Sources: meeting "Purchasing weekly", document "Offer comparison".
```

> The memory answers from what was put into it. It does not replace the systems the records came from.

## Features

<table>
<tr>
<td width="50%" valign="top">

**🔐 Rights come first**<br>
Every record lives in a space and has a data class, open or closed. An agent works with the rights of its
person and never sees more. Administrators manage access; they do not read the records.

</td>
<td width="50%" valign="top">

**🧠 Records become knowledge**<br>
A pipeline writes a summary of a meeting and keeps the decisions, tasks and other events it finds whose quotes match
the transcript, up to a set number; for an open record, the open check can hold back the summary and any of those
events. A document gets a short description, its kind and, when the model gives them, keywords. Processing runs in
the background, so people and agents never wait for it.

</td>
</tr>
<tr>
<td valign="top">

**🔎 Search that says how it searched**<br>
Keyword search works from the first minute. Connect an embedding model and search also finds by meaning;
a reranker is optional. Every answer says which parts were used.

</td>
<td valign="top">

**🤖 MCP for agents**<br>
People's agents connect to one MCP server over Streamable HTTP, through the external part, on the same server or on
a second one: at its public name, with the company address of the workplace page **Connect an agent**, the person's
password and a second factor. Scripts and services use keys. On a default installation the gateway's published port
answers only what key holders use: MCP, the agent skill, signed links to original files, uploads with an upload
ticket and a status-only health check; the second published port serves the panel and the workplace. With the profile `internal-http` the REST API for other systems also
answers callers on the internal networks.

</td>
</tr>
<tr>
<td valign="top">

**🖥 Workplace and panel**<br>
Employees get a web workplace for their spaces and records. Administrators get a panel for settings, people,
keys, the audit log and the health of the installation.

</td>
<td valign="top">

**📄 Documents and meetings**<br>
Upload documents and meeting transcripts in the workplace. Each one keeps its original, its versions and its
place in a space. Markdown, plain text, CSV tables and PDF files with a text layer work out of the box. The built-in
PDF reader does not recognise pages that are pictures, though a scan that already carries a text layer can give text.
A suitably configured external document converter can process the files it supports (recognising scans, reading Word,
PowerPoint and Excel files); no such service is publicly available in this release, and the open engine contract in
`contracts/document-engine/` is the planned way in.

</td>
</tr>
<tr>
<td valign="top">

**🔑 Sign-in you control**<br>
The first administrator signs in with a one-time install code. People sign in through your directory, LDAP
or OpenID Connect, or with an e-mail and a password on an account made in the panel. A person connects their agents
through the external part with the company address and their work password (without a directory: a password for
agents that the product makes) and a second factor, required by default (without a directory, always); scripts use
keys that an administrator can revoke.

</td>
<td valign="top">

**🧩 Your models, your rules**<br>
Use any OpenAI-compatible endpoint, the Anthropic or the Gemini API, or a server of your own. A data policy
lists which endpoint may receive open records and which may receive closed ones.

</td>
</tr>
<tr>
<td valign="top">

**🌐 The external part, where agents connect**<br>
The external server, on a second host (recommended) or on the same one, holds a copy of the open records
only; the internal server opens every connection to it. It holds no vectors and no model key: for a search by
meaning it sends the query, sealed, to the internal server, which answers with record ids and scores only. It is the one way people's agents connect. Each person connects with
the company address of the workplace and their work password (without a directory: a password for agents that the
product makes). A new installation accepts Claude Code, Codex, the Claude app and ChatGPT; the
product makes the company addresses itself, those of the Claude app and ChatGPT only while a second factor is required
for everyone. Cursor and VS Code are offered once an administrator adds a sign-in client for them. The installer opens the access as far as the
product allows; writing from outside opens with sign-in. Sign-in from outside checks the password against Active Directory or, without a directory, a password for agents the product makes. The two-host mode was tested in this release; writing from outside
was exercised on one host only, and Claude and ChatGPT were not tried against the live services, nor the steps
for Cursor and VS Code with those programs.

</td>
<td valign="top">

**🗣 Five interface languages**<br>
The workplace and the panel speak English (the default), German, Spanish, French and Russian; the administrator
chooses which ones are offered, each person picks their own, and a text not translated yet shows in English. What
agents read is English by default. `tools/i18n/` helps translators add or complete a language.

</td>
</tr>
</table>

Also: an audit log, money budgets for model calls, a switch to another embedding model without
downtime, setup without a browser, an installation skill for any coding agent with a shell, and a hardened Docker
Compose install.

## What you need

| What | Why |
| --- | --- |
| A Linux server with Docker | Ubuntu 22.04, 24.04 or 26.04, or Debian 12 or 13, with 7 GiB of RAM and swap together and 20 GiB free, which the installer checks ([requirements](docs/installation.md#requirements)). Rootful Docker, not rootless; the account that runs the installer is in the group `docker`. The installer builds the images there and starts the stack |
| A chat model | It writes the summary of a meeting, extracts its events and describes a document; without it records are stored and searched by keyword |
| An embedding model | It adds search by meaning; without it search works by keyword |
| An account with a model provider | Optional, and possible later: an API key for the two models above. One key can serve both; [Models](docs/models.md) names the recommended models and what they cost |
| A directory, LDAP or OpenID Connect | Optional: people sign in through it; without one, the panel makes accounts with an e-mail and a password. The first administrator needs none |
| A public name (and a second host, recommended) | For every agent, whatever its program, since agents connect only through the [external server](docs/external-server.md): a DNS name of a domain you control, with a DNS record that points it at the server where the external part runs, a certificate for that name, and port 443 reachable from the internet, on a second host (recommended) or on the same server. Sign-in there checks the password against Active Directory or, without a directory, a password for agents the product makes. Without it the memory works for people through its pages, and no agent connects |
| An authenticator app | On each person's phone, any app that shows six-digit codes: the second factor of the sign-in from outside, required by default, and of the panel when an administrator turns it on |
| A way for people to reach the workplace | The workplace and the panel listen on `127.0.0.1` (with `--profile internal-http`, on the address you give in a closed network), and the installer has no HTTPS option. Every person opens the workplace at least once before their agent connects, to set up the second factor (required by default). On a server on the internet only the person with the SSH tunnel reaches it; colleagues need a closed network or a VPN that contains the server (`--profile internal-http`), or a TLS proxy of your own before the workplace port ([Publishing over HTTPS](docs/installation.md#publishing-over-https); the `deploy/front` kit serves only the gateway's port and never the workplace) |

Record text goes to the model endpoints you list in the data policy, for documents to the converter you set, and,
with the external server set up, the open records to its copy. Once an administrator connects an `mcp_source`
connector, a name that the chat model found in a record (a company or a deal, for example) can also go to that
connector's MCP server as a search query: when the connector is set up to look up that kind of entity and the
entity registry, as the worker last read it, has no entity of the same kind with that name or alias, one name per
request, from open and closed records alike;
[Connectors](docs/connectors.md#settings-and-credentials) says what is sent, how many names one record can send and how
to stop it. Letters go through the mail server the administrator sets, and two kinds carry the title and the date of
a meeting: the letter that tells participants about a meeting, when those letters are turned on, and the letter to
the organiser when a participant asks to delete the meeting. An online install
(`deploy/compose/setup`) downloads the base images of Node.js and of PostgreSQL with pgvector and the image of the
storage server from Docker Hub, and pnpm (through Corepack) and the npm packages of `pnpm-lock.yaml` from the npm
registry. An install from an offline kit (`deploy/compose/setup --offline KIT`) downloads nothing; the kit is one you
make yourself, on a machine with access to those registries, with `tools/release/offline-kit.sh`. Preparing the
server with `deploy/host/prepare-host.sh` is a separate step: it installs system packages from the server's package
sources and, when Docker is missing, Docker from Docker's own repository. Requirements:
[Installation](docs/installation.md#requirements).

## How it works

```mermaid
flowchart LR
  S[Documents and meetings] --> G[Gateway: MCP and REST]
  G --> P[Pipeline: passages, meeting summaries and events, document descriptions]
  P --> D[(PostgreSQL with pgvector)]
  A[AI agents] --> G
  W[Workplace and panel] --> G
  G --> D
  D -. "copy of the open records, over a link opened from inside (optional)" .-> E[External server]
  X[Agents on the internet] --> E
```

1. **Take in.** A document or a meeting arrives through the workplace or the API and is stored in its space.
2. **Process.** The pipeline prepares passages for search; with a chat model it adds what the table below names for
   the kind of record.
3. **Answer.** An agent asks over MCP; the gateway searches with the person's rights and returns sources.

| Record | Passages for search | What the chat model adds |
| --- | --- | --- |
| Meeting (a transcript) | Yes | A summary and, when it finds any, events (decisions, tasks, questions and risks, facts) with quotes checked against the transcript; an approximate match can be kept, never with the highest certainty; for an open record, the open check can hold back the summary and any of the events |
| Document | Yes | A description: a paragraph, the kind of document and one line (for an open record, unless the open check holds it back) and, when the model gives them, keywords and the document's date; no summary and no events |
| Note | Yes | Nothing |

When the pipeline takes a document for the record of a meeting, the document's page offers its owner **Make it a
meeting**. The meeting made from it is a closed record: when the chat model is listed in `models.allow_closed`
([Uploads](docs/configuration.md#uploads)), it is processed as a meeting and gets a summary and, as any meeting does,
the events whose quotes match its text, up to a set number, if any.

With the external server, the internal server sends a copy of the open records out over a link it opens
itself; agents on the internet reach only that copy, and their writes, when an administrator allows them, travel as
sealed calls that the internal server carries out as the person.

## Quick start

To install by hand: you need a server with Ubuntu 22.04, 24.04 or 26.04, or Debian 12 or 13, and Docker; models can be connected later
([Installation](docs/installation.md#models)). Run every step on the server, as the account that will own the
installation; only the tunnel of step 3 runs on your own computer.

1. **Get the code and check the server.** The check changes nothing.

   ```bash
   git clone https://github.com/Scientetiq/prisma-memory.git && cd prisma-memory
   bash deploy/host/prepare-host.sh --check
   ```

   It ends with exit code 0 when everything is in place and 1 when something is still to do. The lines marked
   `TODO`, `UNKNOWN` or `FAIL` name what, and [server preparation](docs/installation.md#prepare-the-server) says
   how to do it. Run as an account other than root, the check marks the items that need root `UNKNOWN`, so it ends
   with 1; run it with `sudo` to see them too. On a system that is not supported, it ends with exit code 69 and
   says `unsupported system`.

2. **Install.** In a terminal `setup` asks one question: whether the external part for agents on the internet will
   run on this server or on a second one (Enter alone decides later; `--yes` asks nothing). It builds the images on
   the server and starts the stack; the first build of the images takes most of the time.

   ```bash
   deploy/compose/setup
   ```

   When it worked, it ends with exit code 0 and a summary. With the default ports, the panel is at
   `http://127.0.0.1:8081` and the address for scripts with a key is `http://127.0.0.1:8080/mcp` (people's agents
   connect through the external part, as [Connect an agent](#connect-an-agent) says). The `Tunnel:` line gives the SSH
   command for the panel, and the `Install code:` line names the file with the install code for the first
   administrator. Exit code 3 means that a check refused: the line that starts with `setup: refused:` names the
   reason; fix it and run `setup` again. Exit code 1 means that it stopped in the middle: run it again, and it
   continues.

3. **Create the first administrator.** On your own computer, run the command of the `Tunnel:` line, then open
   `http://127.0.0.1:8081/admin/first-run`; the address `http://127.0.0.1:8081` alone opens the sign-in page of the
   workplace. On the server, read the install code with the command of the `Install code:` line.
   Enter the code, a login and a password of at least 12 characters. The page then shows the system key of the
   installation once: keep it in a password manager.

Next: [server preparation, models and the first sign-in](docs/installation.md), then the
[quick start](docs/quickstart.md) from step 4 up to the first answer of an agent. When a step fails, see
[troubleshooting](docs/troubleshooting.md) and the table at the end of
[installation](docs/installation.md#if-something-goes-wrong).

An installation runs only with the copy of the repository it was installed from. To move it to a new release, check
out the new tag in the same folder and run `deploy/compose/setup upgrade`: it copies the database first and rolls back
when the new version fails ([upgrade](docs/installation.md#upgrade-and-backup)). Backup and restore work at the same
version: [backup and restore](docs/backup.md).

## Connect an agent

Agents connect through the external part ([external server](docs/external-server.md)): a public DNS name with a
certificate and port 443, on the same server (`deploy/compose/setup edge-link one-server`) or on a second one. Once
it is open, each person opens the page **Connect an agent** in the workplace, sets up the code for agents in the card at
the top of the page (a code from an authenticator app, required by default), chooses their program and copies the
sentence the page shows, with the company address and a client ID in it. They send it to
their agent in its chat; the agent adds the server, a browser window opens, and they sign in: their login, the code
from the app on their phone, and their password for agents (with a directory, their work password). Under the
sentence, **Set it up by hand** holds the same as commands for Claude Code and Codex and as an entry for the settings
file of Cursor and VS Code.

| Program | How it connects |
| --- | --- |
| Claude Code, Codex | The sentence, out of the box |
| Cursor, VS Code | The sentence or the settings entry, once an administrator has added and signed a sign-in client for the program ([agent clients](docs/external-server.md#agent-clients)); until then the page says to ask the administrator |
| The Claude app, ChatGPT | Five steps in the assistant's own connector settings, out of the box, while a second factor is required for everyone (the default) |

The company address is not public, but it is not a secret either: alone it opens nothing without the person's
password and second factor, it is the same for every colleague, and if it leaks an administrator issues a new one in
the panel. That is why the page tells you to send it to your agent; keep it out of public places. Passwords, keys and
codes from the app never go into a chat. Each person needs the workplace for all of this: how colleagues reach it is
the last row of [What you need](#what-you-need).

The [installation skill](docs/install-with-an-agent.md) does all of this with you, and the
[quick start](docs/quickstart.md) has a first check with a test key from the server. A meeting that an agent uploads
is closed until a person opens it in the workplace; until then no agent finds it, not even the agent that
uploaded it.

## Documentation

| Section | What it covers |
| --- | --- |
| [Quick start](docs/quickstart.md) | one server, from download to the first answer of an agent |
| [Installation](docs/installation.md) | requirements, server preparation, setup, models, first sign-in |
| [Installing with an agent](docs/install-with-an-agent.md) | a skill for any coding agent with a shell (Claude Code, Codex, Cursor and others) that leads a non-technical person through the whole installation, the external part and their own agent's connection included, on one server or two |
| [Backup and restore](docs/backup.md) | a cold copy of an installation and how to bring it back |
| [Configuration](docs/configuration.md) | where settings live and how they are read |
| [Unattended setup](docs/unattended-setup.md) | installing and configuring without a browser: first administrator by API, provisioning files, setup mode |
| [Site folder](docs/site-folder.md) | an organisation's own additions outside the clone: site services, trusted roots, settings files, hooks |
| [External server](docs/external-server.md) | the one way agents connect: the link, the keys, company links, writing from outside, the kit for the external host, one server or two |
| [Installing the external host](deploy/compose-edge/README.md) | the external server's own install from the kit, two hosts, a company proxy, upgrade |
| [Models](docs/models.md) | connecting models, recommended models, changing the embedding model |
| [Connectors](docs/connectors.md) | built-in connectors, My sources, a meeting transcription service, writing a connector with the SDK |
| [Translating](docs/translating.md) | adding or completing an interface language |
| [Troubleshooting](docs/troubleshooting.md) | symptoms, where to look, what to do |
| [Glossary](docs/glossary.md) | the terms of the product |
| [Security](SECURITY.md) | reporting a vulnerability, scope |

## Repository layout

```text
contracts/   the source of truth: database schema, MCP tools, REST API, prompts
packages/    gateway (MCP + REST) · workers (pipeline) · admin (web interface) · shared code
deploy/      host preparation · the Docker Compose installs of the internal and the external server
tools/       administration, service-key, licence-list, offline-kit, external-server build and translation tools
docs/        documentation
agent-skills/  skills that an agent runs for a person: the installation skill, for any coding agent with a shell
```

## Contributing and security

Report a problem or suggest an idea in the issue tracker of the repository, with the bug report or the feature
request form. Pull requests that change the code are not reviewed and are closed, as
[CONTRIBUTING.md](CONTRIBUTING.md) explains. Report a vulnerability privately as described in
[SECURITY.md](SECURITY.md).

## License

Prisma Memory is distributed under the **Prisma Memory License 1.0** (see the `LICENSE` file). It is source-available software, not open source. It is free of charge for groups with fewer than 100 people and less than USD 10 million in annual revenue for their internal purposes, and for individuals for personal, educational and research purposes. Other uses require a commercial licence: https://prismamemory.com/.

Parts of this repository are under the Apache License 2.0, and third-party components keep their own licences:
see `NOTICE` and `third_party_licenses/`.
