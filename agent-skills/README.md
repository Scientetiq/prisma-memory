# agent-skills

Skills that an AI agent runs **for a person**, packaged as plugins for Claude Code. They are not the rules agents
follow when they use the memory: those are the memory skill in `contracts/skills/prisma-memory`, which the memory
server hands to connected agents.

| Folder | What it is |
| --- | --- |
| `prisma-memory-setup/` | The plugin with the installation skill `prisma-memory-install`: it leads a person through the whole installation of Prisma Memory, on one server or two: the memory, the external part that agents connect to, its opening, the personal administrator where there is no directory, and the person's own agent. User documentation: [`docs/install-with-an-agent.md`](../docs/install-with-an-agent.md) |

The file `.claude-plugin/marketplace.json` at the root of the repository lists the plugin, so that
`claude plugin install prisma-memory-setup --marketplace Scientetiq/prisma-memory` finds it.

## The installation skill

```text
prisma-memory-setup/
  .claude-plugin/plugin.json
  skills/prisma-memory-install/
    SKILL.md          what the agent reads first: the promises, the journey, the rules
    references/       one file per stage, read when the stage is reached
    scripts/          run on the person's computer: the secret window, SSH access to each server (the second one
                      with its own key and pin), following the server's steps, adding the memory to Claude Code
    remote/           copied to the servers: read-only preflight, detached runs, the administrator calls, the checks
                      of the name and the certificate, the certificate request, the firewall lines the documents give
    locales/          the texts of the secret window: en, ru, de, es, fr
```

Everything an agent reads is English. The secret window is the only part a person reads directly; its texts are
in `locales/<language>.strings`, one `key=text` line each, with English as the source. To add or correct a
language, edit its file and keep the keys and the placeholders of the English file: every language must have the
same lines, key by key and placeholder by placeholder.

The skill runs only commands the product defines. Every command it builds for the installer (`deploy/compose/setup`,
its `edge-link` commands, the kit's `compose-edge/setup`, `deploy/host/prepare-host.sh`) uses the options of the
usage text at the head of that file, and the references under `skills/prisma-memory-install/references/` state the
product's facts (requirements, paths, setting names, the reasons the opening gate gives). When the installer, the
preparation script, the administrator API or the gate changes, the references are checked against the change in
the same commit.
