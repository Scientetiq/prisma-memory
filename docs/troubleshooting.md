# Troubleshooting

This page helps administrators locate a failing check before changing **Prisma Memory** configuration.
It lists the checks that health names, where to look and what to do.
See also: [configuration](./configuration.md), [installation](./installation.md), and [models](./models.md).

## The essentials in one minute

1. Inspect `/api/v1/health` with the system key on the admin socket `run/admin/api.sock` of the home directory, the
   socket that step 5 of the [quick start](./quickstart.md) uses.
2. Find the named failing check; an external request receives only the overall status.
3. Treat `fail_closed` as a safety refusal: health returns HTTP 503 and normal requests are blocked.
4. Inspect individual checks for `degraded`; HTTP 200 alone does not mean that every component works.

Detailed checks require the system key or an administrator's session on the admin listener, or a system caller on an
internal channel.
Add `?force=1` to refresh cached checks.
Share check names, status codes, and record identifiers when reporting a problem; remove secrets and source content.

## Installation

| Symptom | Where to look | What to do |
| --- | --- | --- |
| Health reports missing required settings | `checks.settings`; administrator settings response `missing_required` | Fill the named required values through the settings interface, then refresh health |
| Health refuses service because a record database has the wrong class or excessive privileges | `checks.db_open`, `checks.db_closed` | Have the operator restore the database class and application-role grants using the installed schema procedure |
| Gateway role can read or update the audit log | `checks.audit_append_only` | Restore the intended append-only role grants before resuming normal service |
| A second installation collides with an existing deployment | The line of `setup` that starts with `setup: refused:` | `setup` refuses before it changes an existing container. Give the second installation its own name with `--instance NAME`, its own home with `--home DIR` and two free ports, as [A second install on one server](../deploy/compose/README.md#a-second-install-on-one-server) describes |

## Models

| Symptom | Where to look | What to do |
| --- | --- | --- |
| Processing appears ready but model requests fail | `checks.models`, `checks.llm`, and the model request error | For a direct connection, health checks configuration and data policy. Use the request error to check reachability |
| Health reports that the legacy gateway does not serve a model | `checks.models` (also named `checks.platform`) detail | The legacy gateway is the shared model gateway of `models.gateway_base_url` (an OpenAI-compatible endpoint such as LiteLLM), used by a model role that has no address of its own. Match the configured model names to the names it serves and refresh the check |
| Health reports that the legacy gateway cannot be reached | `checks.models` (also named `checks.platform`) detail | Check the address `models.gateway_base_url`, its key `models.gateway_api_key`, certificates, and connectivity from the gateway's network |

## Sign-in

| Symptom | Where to look | What to do |
| --- | --- | --- |
| Directory sign-in fails while enabled | `checks.ldap` | Correct the named settings or restore directory DNS and TCP connectivity from the gateway |
| Identity-provider sign-in fails while enabled | `checks.oidc` | Correct the issuer settings or restore discovery access; inspect the named metadata problem |
| Directory group membership stops updating | `checks.group_sync` | Restore the directory and group synchronization; while synchronization fails, membership through a group is kept until `ldap.group_stale_hours` (24 h by default) passes without a successful sync, then removed until the directory answers (high alert `directory_groups_stale`) |

## Agents

| Symptom | Where to look | What to do |
| --- | --- | --- |
| People's agents cannot sign in from outside | On the internal server: `deploy/compose/setup edge-link open --check` (changes nothing) | It prints what is open and, for what is still closed, each reason with its code. Deal with the reasons as [External server](./external-server.md#what-is-still-closed-and-why) says, then `deploy/compose/setup edge-link open`. Agents connect only through the external part: the internal server has no sign-in of agents |
| Proxied requests arrive under unexpected host names | `checks.external_channel` | Compare the observed host names with configured external and agent hosts; correct proxy host forwarding and host lists |
| Open-record writes fail while reading still works | `checks.open_check` | Inspect the checker thread state and retry delay; restore the checker rather than disabling content checks |

## Search

| Symptom | Where to look | What to do |
| --- | --- | --- |
| Semantic search covers fewer records after a model or address change | `checks.embedding_index` | Search can find those chunks by keyword. To request the recomputation of stale vectors, press **Recompute stale vectors** on the panel's page "AI providers", or set `recompute_stale` in `retrieval.reembed` to `true`. It defaults to `false`. See [models](./models.md#changing-the-embedding-model-on-a-filled-database) |
| A rebuild of the embedding model stopped | `checks.embedding_index` | Follow the stop's code (config, stalled, disk) in [models](./models.md#changing-the-embedding-model-on-a-filled-database) |
| Search results keep the order they had before reranking and carry the note `Reranker not called: order by RRF` | The search event in the audit log: the value of `details.rerank_failed` | `record_held`: one of the records the search was about to rerank could not be given to the reranking model at that moment. In a single search this means the record was changed, deleted or moved just then; nothing needs doing. When it repeats, a class move is in work for that record or for a record above it (its parent, or another version of the same agent note). This is a known effect: while the move is in work, no search whose candidates include that record or a record below it is reranked; nothing is missing from the results, only their order is not refined. The workers carry a move in work by themselves and it cannot be retried by hand: follow it on the **Data class moves** tab. Reranking returns when the move ends, whether it is done or has failed. If the move does not end, check that the workers are running. `policy_denied`: no move is involved — the data policy does not allow the reranking model to receive data of the search's class. A search counts as closed when the caller may read closed records or any of its candidates is closed, even if every result shown is open |

## Processing

| Symptom | Where to look | What to do |
| --- | --- | --- |
| Model stages are paused or awaiting a retry | `checks.llm` and processing retry times | Distinguish an intentional pause from a model failure; inspect the stated hold, timeout, or retry reason |
| Summaries, events or document descriptions come later than the records, and nothing has failed | The **Model** block of the panel page **Processing**: **At the model now**, which shows whether the model's slot is taken and, when recorded, what holds it (a stage can hold it before its request is sent), and **Waiting for the model** | When the model is available and answers, nothing: the chat model gets one request at a time, and the stages waiting their turn go on by themselves. A number under **Waiting for the model**, a pause or a hold is not that: see the row above. `processing.concurrency` does not change this ([models](./models.md#connecting-models-after-an-install)) |
| Conversion waits or fails | `checks.converter` | Follow the converter detail; inspect its connection, credentials, and oldest waiting work |
| Every PDF ends as **Could not process** | The reason of the record's `converted` stage; the workers log | Inspect the reason of the `converted` stage and, if present, compare it with the matching `converter_failed` entry in the workers log. The entry can carry a different code or no code. Limits and what the built-in reader does are in [Document formats](./configuration.md#document-formats) |
| A CSV ends as **Could not process**, or its rows are split into columns wrongly or not at all | The reason on the record's page; the first lines of the file | Too large: split the file or shorten long cells; a file of 0.2 to 0.8 MiB can already reach the limit of the stored text. Empty or damaged: correct the file. Not split, or split wrongly: close open quotation marks and put a first line such as `sep=;`. Then upload the corrected file. No column names and row numbers at all: when `memory_read` inside the network, called with `include: ["details"]`, shows no `conversion` for the record (from outside it never does), the file was sent as plain text; where the installation accepts `text/csv`, upload it under another name with that type. When it shows one, the file is being, or was, turned into text by a converter or by the memory's own reader: look at its `status` first. Only `done` means that there is such a text; a converter writes it in its own form, and a new upload does not change that. Limits and sizes are in [The built-in CSV reader](./configuration.md#the-built-in-csv-reader) |
| A record is found by keyword but not by meaning, and its search preparation waits or has failed | The stage's reason (`index_wait`, `index_store_locked`); the worker's log lines `index_vectors_lost` (`record_id`, `code`, `vectors_lost`: vectors that were computed and not saved) and `stage_wait_past_limit` (a stage past its last attempt met a wait and was left failed) | Look for a long transaction or an index rebuild in the records database and let it end; a waiting stage then goes on by itself, a failed one needs **Retry**; see [models](./models.md#changing-the-embedding-model-on-a-filled-database) |
| Uploads stop while reading and search work | `checks.disk_guard` | Restore free space or access to the configured filesystem marker paths, then refresh health |
| Object storage is unavailable | `checks.storage` | Restore storage connectivity and credentials; check health again before retrying affected work |

## Meeting accounts

| Symptom | Where to look | What to do |
| --- | --- | --- |
| A person's Zoom or Google Meet source stopped, or its runs fail with `oauth_refused` or `oauth_scope_missing` | The source's card on **My sources**; the connector's runs and `last_error` in the panel | The most likely way out: the person presses **Reconnect** on the card and allows the access at the provider. A card that stopped after errors offers **Pause** and **Reconnect**, so a resume there is a pause followed by a resume. If it comes back, check the application at the provider (the API is enabled, the permission is allowed) and its client ID and secret in the settings ([trouble with meeting accounts](./connectors.md#trouble-with-meeting-accounts)) |
| The page offers no Zoom or Google Meet source, or a card says that connecting is not set up | `integrations.zoom_client_id` and `zoom_client_secret`, or `google_client_id` and `google_client_secret`; `access.workplace_url`; `integrations.connectors_enabled` | Set both settings of the provider and the workplace address, and keep connectors on ([meeting accounts](./configuration.md#meeting-accounts)) |
| The click on **Connect account** does not reach the provider, or the start answers that the workspace must be opened at its main address | The browser; the address the person opened the workspace at | Connecting needs a browser that runs the page's scripts. Start from the workspace's main address, the one of `access.workplace_url`, and finish the sign-in in the same browser within 10 minutes |
| Runs succeed while meetings are missing | The `staged` counts of the connection's runs; the connection's `last_error`; the skipped counts on the card | The connection's daily item quota: a quota spent before every waiting meeting was staged leaves the rest for a later day, and the runs still succeed. Add the `staged` counts of its runs (test runs left out) that started since midnight in the installation's time zone: a sum equal to the quota the runner applies, the connection's `daily_items` when it is a whole number from 1 to 100,000, else `integrations.connectors_daily_items`, shows that the quota was spent that day. On a day whose midnight the clock skips, that midnight can lie an hour off. The panel's own counter covers the last 24 hours and is not that sum, and whether the daily quota of megabytes was spent cannot be seen in the runs API or the panel; the remedy is a larger quota. The person's daily upload limit (`limits.upload_daily`), shared with their own uploads: with `last_error` `upload_daily` the staged meetings wait for the next day, and one meeting larger than the whole limit of megabytes can be held as `over_daily_budget`. Skipped meetings are counted by reason on the card ([skipped meetings](./connectors.md#skipped-meetings)) |

## External server

| Symptom | Where to look | What to do |
| --- | --- | --- |
| Everything on the external address answers "not found" | The address the agent uses; `deploy/compose-edge/setup status` on the external host | The host root answers only "not found", by design. An agent connects through a sign-in link: a company link, `https://NAME/t/<code>/mcp`, or, where personal links are on, a personal one, `https://NAME/k/<code>/mcp`. A blocked, removed or unknown link answers the same "not found": see the next row ([company links](./external-server.md#connecting-agents-company-links)) |
| A person's link stopped working after wrong passwords (where personal links are on) | The workplace page **Connect an agent**; the person's e-mail (`link_frozen`) | Too many failed sign-ins froze the person's personal link. Where personal links are on (`edge.personal_links`) the person issues a new one on **Connect an agent** and connects their agents again; otherwise they connect with the ready command of the company link shown there. A company link is never frozen by failures: it pauses until the time the panel shows, and an administrator can block, unblock (which also lifts a pause), issue a new link or remove it in **Company links** |
| Agents get `edge_off` after an upgrade | `deploy/compose-edge/setup status` (the installed version and kit `seq`) against the internal server's version | One half was upgraded and the other not. Finish the steps of [Upgrading](./external-server.md#upgrading) in one window: `setup edge-link images`, `sign-anchors`, `kit`, then the setup of the new kit on the external host |
| The external host refuses the kit | The line of `compose-edge/setup` that names the refusal | Run `upgrade` with the setup that comes in the new kit, not the installed one. On the internal server, `setup edge-link kit` refuses images of another commit than the clone's `HEAD` and uncommitted changes in `deploy/compose-edge`: run `setup upgrade` and `setup edge-link images` on the new tree first ([kit](./external-server.md#steps-on-the-internal-server)) |

## If something goes wrong

Read the table at the end of [installation](./installation.md#if-something-goes-wrong) for failures of the installer.
Include the failing check and the action already tried in a report; avoid attaching raw configuration or record
contents.

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
