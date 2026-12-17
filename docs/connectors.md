# Connectors

Use this guide to bring documents, meetings, notes and entity names into **Prisma Memory** from other systems.
It covers the two connectors of this release, the automation templates, a person's own sources, a meeting
transcription service, and writing a connector with the SDK.
See also: [configuration](./configuration.md), [meeting upload](../contracts/skills/prisma-memory/references/meetings.md#upload), and [connector development](../CONTRIBUTING.md#connectors-and-integrations).

## The essentials in one minute

| Integration | Required | Where to configure | How to check |
| --- | --- | --- | --- |
| Connector instance | Only for a connected source | **Connectors** in the administrator panel | Test, then inspect a run and its items |
| Incoming webhook | Only for push sources | A `webhook` connector and `integrations.webhooks_enabled` | Send a signed synthetic item and check its delivery status |
| Entity lookup | Optional | An `mcp_source` connector | Test a lookup with a synthetic name |
| A person's own source | Optional | **My sources** in the workspace, while `integrations.webhooks_enabled` is on | The source card shows when it last received something |
| Meeting transcription service | Optional | A service in the panel (**Connect a transcriber**) and a service key | A test transcript from the service; the key's last request on the **Keys** tab |

**A connector brings data in.** It normalizes documents, meetings, notes or entities into the items of the
connectors contract (`contracts/connectors/`). Connector code is compiled into the product; there is no runtime
loading of plugin files. An external automation can use the webhook API without adding code to the product.

**Where the routes answer.** The incoming routes of this page, `/api/v1/hooks/…` and `/api/v1/ingest/…`, are REST
routes. In the default profile `internet` every caller of the gateway's port counts as external, and the external
channel answers `404` to them (see [Installation](./installation.md#publishing-over-https)). They answer callers that
count as internal, which needs an installation with `--profile internal-http` inside a closed network.

## Built-in connectors

This release has two connector kinds.

| Connector | What it brings | Settings | How to check |
| --- | --- | --- | --- |
| `webhook` | Documents, meetings, notes and entities sent by scripts, automation tools or any system that can sign an HTTP request; at most 50 items per request | Signing secret (made by the panel, rotated with an overlap); `language`, `human_authored`, `system` (only for entities); `integrations.webhooks_enabled` | Sign a synthetic item, then read its item state |
| `mcp_source` | Entity lookup (a company, a deal or another kind by name) through any MCP server that offers a search tool | `url`, `auth` (`none`, `bearer` or `header`), the `token` secret, `system`, a `lookup` entry per entity kind | Look up a known synthetic entity through the configured tool |

**CRM is optional.** Entities can be sent as `entity` items through a `webhook` connector (with its `system` code)
for name linking without a live CRM connection. Use `mcp_source` when a live lookup is needed: tool names, argument
names and where the hits lie in the answer are configuration. The MCP source looks up only; it does not pull or
synchronize, and its configuration refuses a `sync` key. It is checked against a mock MCP server, not a live CRM.

The setting `integrations.connectors_packs` selects optional preset packs; this build has no pack, so its default
`[]` is the only useful value.

## Automation templates

`packages/connectors/templates/` holds templates for n8n, Zapier and Make that send signed items to a `webhook`
connector: a mail message or a form submission becomes a note. Each folder has a `README.md` with the setup steps and
a `sign.js` with the signing code. The signing code follows the gateway's webhook contract; import and execution in
n8n, Zapier and Make are unverified against live accounts. The templates are published under the
Apache License 2.0 (see `NOTICE`).

## Registry and lifecycle

**What it provides.** The registry maps connector kinds to compiled modules. A manifest declares the kind, SDK
version, outputs, configuration schema, secrets, capabilities, outbound hosts and limits. Each configured connector
is an instance of one registered kind; a kind with an invalid manifest fails at start-up.

Create a connector, choose its target and run-as person, supply credentials, and request a test before activation.
Tests run in the workers, where outbound network access is available; a test writes no memory records. The panel
shows runs, item outcomes, counters, the run-as person and the resulting data class.

Failures back off; repeated failures (`integrations.connectors_max_failures`, 8 by default) or unusable credentials
stop the connector with the status `error` until the configuration is corrected and the connector is resumed.
Pausing stops new runs; a changed team target or data class requires an explicit resume.

Record items are staged in closed object storage, then delivered by the gateway through the normal write functions.
Entity items take a separate batch path into the registry; they do not create memory records or directory people.
The item key combines connector, type and external ID. An unchanged canonical content hash avoids another write.

**Acceptance is asynchronous.** A webhook HTTP `202` acknowledges durable acceptance; the same `webhook-id` again
answers `200`. Inspect the item outcome afterward: an item can be `delivered`, `held` or `failed`, and a successful
HTTP response alone does not prove delivery. The state route is
`GET /api/v1/hooks/{connector_id}/items/{external_id}?type=<type>`, signed like a delivery over an empty body.

## Settings and credentials

**Which data goes where:**

- Credentials belong in the encrypted connector secret store, separate from ordinary configuration.
- Staged files and transcripts go to the closed bucket, including while delivery is held.
- Outbound requests (the `mcp_source` lookup) use the manifest host policy and the core egress client.
- Logs and audit events contain identifiers, codes and counters; they exclude content and credentials.

Held and failed staged bodies expire after seven days and then need redelivery from the source.
Bucket backups can retain staged content for the backup retention period.

**Settings:**

| Key | Default | Purpose |
| --- | --- | --- |
| `integrations.connectors_enabled` | `true` | Connectors run: scheduled runs, webhook items and their delivery |
| `integrations.webhooks_enabled` | `false` | Incoming hook routes; off, they answer `404` |
| `integrations.webhooks_shared_secret_enabled` | `false` | Also accept a bearer push token instead of a signature |
| `integrations.webhooks_max_body_mb` | `8` | Largest body of one webhook request, MiB |
| `integrations.webhooks_tolerance_sec` | `300` | Allowed clock difference of a signed delivery, seconds |
| `integrations.connectors_private_networks` | `[]` | Private networks that connectors may reach |
| `integrations.connectors_daily_items` | `1000` | Default item quota per connector per day |
| `integrations.connectors_daily_mb` | `1024` | Default byte quota in MiB per connector per day |
| `integrations.connectors_max_failures` | `8` | Failed runs in a row before a connector stops |
| `integrations.connectors_packs` | `[]` | Optional preset packs (this build has none) |

**How to check.** Keep the webhook disabled until its authentication and intended exposure have been checked.
Use Standard Webhooks signatures for the generic hook: signed ID, timestamp and body, plus replay protection.
Bearer mode does not prove body authenticity.

Public destinations require HTTPS. Private destinations need an explicitly allowed network; loopback, link-local and
cloud metadata addresses remain refused. Do not solve an egress refusal by adding direct network calls to a connector.

## Access and data class

**The source does not choose access.** Record delivery checks the run-as person's current rights and the target space.
A deactivated person, an archived space or a lost write permission holds delivery.
Meetings and personal-space connectors must be created and acknowledged by the person whose records they produce.
A team connector may use an active person with write access; the selected person is recorded in the audit trail.

The default `data_class` is `closed`: delivery is held if the target would produce an open record.
The value `space` follows the target space and applies the normal open check. Meetings remain closed.
Participant names grant no access. The default meeting policy `participants` is `owner_only`; `attended_emails` uses
only confirmed attendance with an e-mail address. Meeting delivery also requires current consent.

Source deletion keeps the record by default (`on_delete` `keep`); `trash` moves it to the run-as person's trash and
skips records that the connector did not create alone. Changed documents become a new version (`on_change`
`version`); where versions cannot be kept the item is held with `versions_unavailable`, and `new_record` makes a new
record instead. Changed notes create new notes instead of overwriting the previous text.

## A person's own sources (“My sources”)

An employee can connect a tool of their own, such as a meeting recorder, without an administrator. The workspace page
**My sources** appears in the menu while the installation takes deliveries (`integrations.webhooks_enabled` on and
`integrations.connectors_enabled` not off). There the person names the source and confirms the meeting consent text
that the administrator set (`meetings.consent_text`); the page then shows a receiving address and a signing secret,
once, to enter in the tool. The address is built from `access.public_base_url`. The tool sends signed items of the
generic `webhook` kind to that address, so it must be able to reach the hook routes (see
[Where the routes answer](#the-essentials-in-one-minute)).

What such a source delivers goes to the person's personal space as closed records: agents do not read them, and the
people named in a meeting get no access from it. A person sees and manages only their own sources: pause, resume,
change the secret (the previous one keeps working for a while), confirm a changed consent text again, or remove the
source; records already received stay. A person has at most 20 such sources. Administrators see these sources among
all connectors in the panel. The routes are `/api/v1/me/connectors…` of the REST contract
(`contracts/openapi-ingest.yaml`).

## A meeting transcription service

Any transcription service can deliver meetings to the memory through the REST API, as a service acting on behalf of
the meeting's organiser. The routes are in `contracts/openapi-ingest.yaml`; the item format is
`contracts/meetings/ingest-v1-base.schema.json`.

| Operation | Route | Purpose |
| --- | --- | --- |
| `meetingConsent` | `GET /api/v1/meetings/consent` | The current consent text and its version, which every meeting must carry |
| `checkMeetingParticipants` | `POST /api/v1/ingest/participants/check` | Shows, before sending, where the meeting will go and which participants the memory knows; writes nothing |
| `ingestTranscript` | `POST /api/v1/ingest/transcripts` | Takes one meeting: a closed record in the organiser's personal space |
| `reconcileTranscripts` | `GET /api/v1/ingest/transcripts` | Lists the meetings of a date that this service delivered, for a nightly comparison |
| `setIngestAccess` | `PUT /api/v1/ingest/access` | Changes the readers of a meeting the service delivered |

The service calls with a **service key** (`mem_s_…`) whose operations include `ingest_transcripts`, and names the
organiser in the header `X-On-Behalf-Of` (a login); `initiator` in the body must match it. Such a key can be issued
only while `access.obo_service_keys` is on (off by default; keys already issued keep working when it is turned off
again), and only with an address binding: the service's own address in the key's allowed addresses. The panel's
**Services** page has a **Connect a transcriber** block that creates such a service, for production (meetings go to
their owners' personal spaces) or for a test environment (meetings go to one team space only).

The routes are REST routes: on a default `internet` installation they answer `404`. They answer a service whose
address counts as internal, on an installation with `--profile internal-http` (see
[Where the routes answer](#the-essentials-in-one-minute)).

## Write your own connector

Connectors are written against the SDK in `packages/connectors/src/sdk/`: the types, the manifest, configuration and
item checks, the errors, the log events, the webhook signatures and the conformance kit. The SDK is published under
the Apache License 2.0 (see `NOTICE`). It imports only its own files, Node.js built-ins, Ajv and ajv-formats. The
only files it reads at run time are the schemas of the connector contract, `contracts/connectors/schemas/*.schema.json`,
which are published under the Apache License 2.0 as well. `MEMORY_CONTRACTS_DIR` moves them: it names the parent
`contracts` folder, not `contracts/connectors/`, and the SDK then reads
`$MEMORY_CONTRACTS_DIR/connectors/schemas/*.schema.json`.

The files under `packages/connectors/src/` outside `sdk/` are part of the product and come under the product licence
(`LICENSE`): the registry of built-in kinds, the built-in connectors, the core egress client, the secret store, the
diagnostics writer and the other modules that run connectors. The integration templates in
`packages/connectors/templates/` are a separate module under the Apache License 2.0 (see `NOTICE`).

A connector is added to the product's own build: it is registered in `packages/connectors/src/registry.ts` and
compiled in. It imports the SDK of that build, by the package path (`@memory/connectors`, `@memory/connectors/testkit`)
or by a relative path into `packages/connectors/src/sdk/`, never from a copy bundled with the connector. The core
recognises a `ConnectorError` by the SDK instance that built it, so an error from a second copy of the SDK reaches the
core as `internal`, without its code or its Retry-After.

1. Define a stable kind and source IDs; keep the same ID when the same source item is delivered again.
2. Declare configuration, required secret names, outputs, outbound hosts and limits in the manifest.
3. Implement `test` and the capabilities you declare, such as `pull` or `parseWebhook`.
4. Use `ctx.http`, `ctx.secret` and `ctx.signal`; save small cursors through `ctx.state` (at most 16 KiB of JSON).
5. Run the conformance kit (`runConformance` of `@memory/connectors/testkit`) with synthetic fixtures, then register
   the module and test delivery through the gateway.

This illustrative pull connector emits one synthetic note and a cursor, with no credentials or external requests.

```ts
import type { Connector } from "@memory/connectors";

type Config = { text: string };

export const helloConnector: Connector<Config> = {
  manifest: {
    kind: "hello_note", sdk: 1, version: "1.0.0",
    title: "Hello note", description: "Emit one synthetic note",
    verified: "mock_only", scopes: ["instance"], produces: ["note"],
    capabilities: { pull: true },
    config: {
      type: "object", properties: { text: { type: "string" } },
      required: ["text"], additionalProperties: false,
    },
    secrets: [], egress: { hosts: [] },
    limits: { minIntervalSec: 60, maxItemsPerRun: 1, maxBytesPerItem: 4096 },
  },
  async test() {
    return { ok: true, code: "ok" };
  },
  async *pull(ctx, cursor) {
    if (cursor === "complete" || ctx.signal.aborted) return;
    yield { item: {
      type: "note", external_id: "hello-1", occurred_at: "2026-01-01T00:00:00Z",
      title: "Synthetic connector check", text: ctx.config.text,
    } };
    yield { cursor: "complete" };
  },
};
```

Keep fixture text synthetic and bounded by the declared limits. Do not change `occurred_at` on every retry in a real
source adapter: use the source timestamp so that unchanged deliveries can retain the same canonical hash.
Check unchanged delivery, cursor restart, cancellation, invalid configuration and refused network destinations.

The context provides no database handle or memory read API. Keep payloads out of logs and cursor state.
Outbound actions are not supported; the registry refuses a manifest that declares `capabilities.actions`.

## If something goes wrong

| Symptom or code | Where to look | What to do |
| --- | --- | --- |
| Hook returns `404` | Webhook setting, connector status, installation profile | Check the route ID, `integrations.webhooks_enabled`, the active state, and that the caller counts as internal |
| Hook returns `401` | Signature configuration | Check the exact raw body, the signed timestamp and the clock |
| `held: class_gate` | Target class and `data_class` | Choose a closed target or deliberately configure space-following delivery |
| `held: space_denied` | Space and run-as person | Restore legitimate write access or choose an authorized target |
| Connector status `needs_reconfirm`, `held: consent_outdated` | Current meeting consent | Have the owner acknowledge the current consent text |
| `egress_blocked:…` | Destination and network policy | Correct the host or explicitly allow the intended private network |
| `versions_unavailable` | Document version support | Keep the item held until versions can be kept, or deliberately choose `new_record` |
| `upload_daily` | Run-as person's upload budget | Wait until the budget resets; connector uploads share that person's budget |

Use a synthetic item when reproducing a failure, and record the connector ID, run ID and outcome code.
See also: [troubleshooting](./troubleshooting.md) and [configuration](./configuration.md).

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
