# Contributing

Thank you for your interest in Prisma Memory.

**We do not accept code from third-party developers.** Pull requests that change the code are not reviewed and will
be closed. Prisma Memory is developed and fixed only by our team.

## How you can help

- **Report a bug** — open an issue: describe what happened, what you expected and how to reproduce it.
- **Suggest an improvement** — open an issue or start a discussion.
- **Ask a question** about installation and use — start a discussion.

We fix reported bugs ourselves and release the fixes in later versions.

## What this repository holds

The repository contains the product source and the files needed for installation. Standalone test suites, their
separate fixtures and helpers, evaluation material and maintainers' tools are outside this repository. Product test
hooks and embedded validation data, including the schema checks in `contracts/schema/enums.json`, remain in the
source. With the pinned pnpm version, `pnpm install` and `pnpm -r typecheck` work in a clone. `pnpm test` and the
package test scripts fail without their suites. `edge:check` runs its isolation and build check before reporting the
missing tests. The mocks test reports the same absence. The database test and introspection commands require
unpublished scripts. The `./testing` exports of `packages/i18n` and some TypeScript includes (`test`, `testing`,
`vectors`) name unpublished files. Git and image-build ignore patterns can also affect matching files you create
locally.

## Security vulnerabilities

Do not report them in public issues. See `SECURITY.md`.

## Connectors and integrations

You may build your own connectors and integrations that work with Prisma Memory through its published interfaces
(API, MCP). If such a program does not include Prisma Memory code, it is not a Derivative and may be distributed on
any terms (clause 1.10 of the licence).

## Name

Do not use "Prisma Memory" in the names of your projects. You may say "for Prisma Memory" or "works with Prisma Memory".
