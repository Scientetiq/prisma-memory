# Models

This guide is for administrators who connect language, embedding and reranking models to **Prisma Memory**.
It covers the connections, what data goes where, and how to change the embedding model on a filled database.
See also: [configuration](./configuration.md), [the models section of the installation guide](./installation.md#models), and [troubleshooting](./troubleshooting.md).

## Connecting models after an install

**What it provides.** A fresh installation names no model. It stores records and searches them by keyword until
you connect a chat model, which writes the summaries and extracts the events of meetings and describes documents,
and an embedding model, which adds search by meaning. A reranker is optional and off by default.

**Which data goes where:**

- The chat model receives the text of records. The embedding model receives passages and search queries.
  A reranker, when one is set up, receives search queries with the passages of the records it orders.
- The search queries of agents connected from outside reach the embedding model, and the reranker, when one is set
  up, through the internal server, as text of the open class with passages of open records only: only a model listed
  in `models.allow_open` or `models.allow_closed` gets them (setting **edge.search_semantic**,
  [the external server](external-server.md)).
- A model call goes out only to an endpoint and a model listed in `models.allow_open` (open records only) or in
  `models.allow_closed` (open and closed records). Any other call is refused and the record waits.
- List a cloud endpoint in `models.allow_open`. List a server of your own in `models.allow_closed`.
- API keys are stored encrypted and are sent only to the address of their own connection.

**One request at a time.** The installation sends the chat model one request at a time. The stages that call it (the
summary and the events of a meeting, the description of a document) have a queue each; one dispatcher serves the three
queues and takes the model's single slot before it picks a job. A job of the night lane waits for the night window,
and a budget or the data policy can hold a stage back. The passages of a record do not wait for any of them: keyword
search finds them once they are written, while their embeddings can wait until the spending budget allows them.
The setting `processing.concurrency` does not change the rule: a value is accepted only when, merged with the default,
it comes to one request by day and one by night, so the stored value can also be `{}` or hold one of the two keys. The
**Model** block of the panel page **Processing** shows under **At the model now** whether the model's slot is taken
and, when its holder has been recorded, what holds it (a stage of a record or a test request); the dispatcher takes
the slot before it picks a job, so the line can show while no request has been sent yet. **Waiting for the model**
counts the pending model stages that carry a mark of an earlier wait or failure: a busy or slow answer, a set retry
time, or a model-side reason (a model error, or a hold by the budget or the data policy). A pending stage without
such a mark is not counted: one that only waits its turn, and one that the spending budget keeps from being picked
before its first attempt. A stage that has failed is not counted either, whatever marks it carries: it is not
pending, also while it waits for a planned retry, as after an answer that did not fit its schema.

**Settings** (the model settings of the panel, or a provisioning file):

| Key | Default | Purpose |
| --- | --- | --- |
| `models.chat_provider` | `""` | Kind of API of the chat model: `openai-compatible`, `anthropic` or `gemini` |
| `models.chat_base_url`, `models.chat_model`, `models.chat_api_key` | empty | Address, model name and key of the chat model |
| `models.embeddings_provider` | `""` | Kind of API of the embedding model: `openai-compatible`, `voyage`, `cohere` or `gemini` |
| `models.embeddings_base_url`, `models.embeddings_model`, `models.embeddings_api_key` | empty | Address, model name and key of the embedding model |
| `models.embeddings_params` | `{}` | Overrides of the embedding profile, for example `{"dims": 2048, "native_dims": 2048}` |
| `models.allow_open`, `models.allow_closed` | `[]` | Pairs `{"base_url": …, "model": …}` that may receive records |

The file `deploy/compose/provision/models.example.json` holds these settings with example values. Copy it, put in
your addresses and model names, and apply the copy on the server:

```bash
deploy/bin/memory-admin provision apply - < models.json
```

An item can be written when its stored value is NULL or the seed default. If the proposed value is already in force,
provisioning reports `same_value`. When the file contains the complete legacy model profile, provisioning keeps the
whole profile if any member is marked `changed`. Enter the API keys in the panel.

**How to check.** In the authenticated admin `GET /api/v1/health` response, look at `checks.embedder.detail`.
With no active embedder, it gives a `keyword-only` reason. A search with a query in the default mode `hybrid` then
carries the note `No embedding model is configured: results are keyword-only`.

**Common errors:**

| Code | What to do |
| --- | --- |
| `keyword-only: no embedding model configured` | Connect an embedding model and list it in `models.allow_open` or `models.allow_closed` |
| A record waits and the audit log shows a refused model call | The endpoint or the model is not listed: add the pair to `models.allow_open` or `models.allow_closed` |

## Recommended models

**What it provides.** A starting choice of the chat model and the embedding model for the usual cases: one OpenAI
key, one OpenRouter key, or two keys. Checked on 8 December 2026; model names and prices change, so check the
provider's page before you rely on them.

| Case | Chat model | Search by meaning | Fallback chat model |
| --- | --- | --- | --- |
| One OpenAI API key | `gpt-6-luna` | `text-embedding-3-large` | none named: see the notes |
| One OpenRouter key | `openai/gpt-6-luna` | `openai/text-embedding-3-large` | `anthropic/claude-haiku-5.5` |
| Two keys (a separate embedding provider) | as above, with the OpenAI or the OpenRouter key | `voyage-4` (a Voyage key) | as above |

Notes on this table:

- **The criteria.** Choose a chat model that supports strict structured outputs and tool calls. The connection test
  checks the configured model and its structured response. An embedding model is one whose vector size the product
  knows.
- **Prices** on 8 December 2026, per million tokens: `gpt-6-luna` 0.10 USD in and 0.50 USD out, directly and
  through OpenRouter; `anthropic/claude-haiku-5.5` on OpenRouter 0.10 USD in and 0.50 USD out;
  `text-embedding-3-large` 0.13 USD; `voyage-4` about 0.06 USD.
- **The fallback.** When the connection test answers `model_not_found` for the chat model through OpenRouter, use
  the fallback. The product cannot list the models a key may use; with an OpenAI key, pick a model with
  structured outputs and tool calls that the provider's page shows for that key's project.
- **One key for both roles.** The OpenAI and the OpenRouter cases use the same key for chat and embeddings; enter it
  in both key settings. Through OpenRouter, `openai/text-embedding-3-large` is the same model and stores 1024
  numbers, as below.
- **ChatGPT plans.** A ChatGPT subscription is not an API key. By OpenAI's help pages as of 8 December 2026, the Pro
  and Business plans include monthly API credits, claimed in ChatGPT under Settings, Billing, API credits, for an API
  organisation where you then make an API key; Plus has none. What a plan includes can change: the provider's own
  help pages are the source.
- **Before you rely on them**, run the connection test: the button "Test connection" on the panel's page "AI
  providers", or `POST /api/v1/admin/models/test` with `{"role":"chat"}` or `{"role":"embeddings"}`. It checks the
  model name, a strict-schema call, and the vector size.

The settings for the three cases:

| Setting | OpenAI key | OpenRouter key | Voyage key (search only) |
| --- | --- | --- | --- |
| `chat_provider` | `openai-compatible` | `openai-compatible` | |
| `chat_base_url` | `https://api.openai.com/v1` | `https://openrouter.ai/api/v1` | |
| `chat_model` | `gpt-6-luna` | `openai/gpt-6-luna` | |
| `embeddings_provider` | `openai-compatible` | `openai-compatible` | `voyage` |
| `embeddings_base_url` | `https://api.openai.com/v1` | `https://openrouter.ai/api/v1` | `https://api.voyageai.com` |
| `embeddings_model` | `text-embedding-3-large` | `openai/text-embedding-3-large` | `voyage-4` |
| `embeddings_params` | none | none | `{"dims": 2048, "native_dims": 2048}` |

List each base URL and model pair in `models.allow_open` (or `models.allow_closed`).

### The embedding models

| Your situation | Model | Stored dimension | Cost class |
| --- | --- | --- | --- |
| Recommended | `voyage-4` | 2048 with the example setting (the preset alone gives 1024) | about 0.06 USD per million tokens |
| You only have an OpenAI key | `text-embedding-3-large` | 1024 | about 0.13 USD per million tokens |
| Own hardware, open weights | `bge-m3` | 1024 | your hardware |

Notes on this table:

- `voyage-4` is the recommended choice when a separate embedding provider is acceptable. The product has a preset for
  it. To use 2048 dimensions, set `{"dims": 2048, "native_dims": 2048}` in `models.embeddings_params`, as in the
  example file.
- `text-embedding-3-large` needs only the OpenAI or OpenRouter key you already have; the product stores 1024 numbers
  per vector for it.
- `bge-m3` has open weights and runs on your own server behind an OpenAI-compatible embeddings API; the product
  stores 1024 numbers per vector for it.
- No reranker is recommended yet. Search merges the keyword and the meaning results without one.
- The chat models are in the table above.
- Prices in this table are those of the vendors' price lists in November 2026; the table above has the prices of
  8 December 2026.

**How to check.** After you connect the model, load a few records and search for a phrase by meaning, in words
the records do not contain. The search answer must carry no keyword-only note.

Each embedding model keeps its own vectors and its own index, and vectors of two models are never mixed. To move
to another model later without losing search, use the second connection described in the next section.
## Changing the embedding model on a filled database

**What it provides.** You can move search by meaning to another embedding model while search keeps working.
The vectors of the next model are filled in the background; it takes over search under the switch rule below.

**Which data goes where:**

- The two embedding connections, `models.embeddings_*` and `models.embeddings_b_*`, each name one model.
- The connection that holds the search model serves search, and the next model goes into the other connection.
  After a switch they trade places.
- The worker registers the next model as the *candidate*. Each fill of the backfill takes one model and one records
  database and checks the class permission at its start. A fill that goes on to select chunks selects live, unparked
  ones, using the source it read for that fill when one is available. A fill that read no recorded request for its
  source selects only chunks that lack a vector of the model being filled at the time of selection. The worker reads the
  connection settings at the start of each batch call. The call keeps that connection for its requests, subject to the
  data policy at dispatch. Search stays on the current model.
- Preparing a new document can also call the candidate's model if its connection may see the document's class.
- Search never mixes vectors of two sources. Each vector that this release computes and stores records a source
  identifier derived from the connection's API type, address and model, the vector space and the vector generation. The
  key is excluded. The vector part of a search uses only vectors of the query's source.
- A labelled vector is stale when its stored source differs from the connection's current source. The source
  includes the API type, address, model, vector space and vector generation. An unlabelled vector is stale unless it
  is adopted for the current source and no recorded request to recompute it applies. Search by meaning does not use
  a stale vector of the model it runs on: with mode `hybrid` that chunk can still be found by keyword, with mode
  `semantic` it is not found. A search answer notes stale vectors only for that model, and health gives a recorded
  number of them, or says it is unknown, per model. Both read what the worker last recorded and the stored progress,
  not the vectors themselves, so the note and the number can be absent while stale vectors remain.
- A backfill run selects a stale vector for recomputation only under a recorded request that it read. Recomputing a
  vector uses the embedding model and can cost money. To recompute stale vectors, press **Recompute stale vectors** in
  the block **Stale vectors** of the panel's page "AI providers", or set `retrieval.reembed.recompute_stale` to `true`;
  the button sets that setting. The worker can turn the setting off by itself; the next bullet gives the conditions.
- One saving of the setting can lead to requests for successive sources of the same model while the setting stays on.
  After a run with no stop and no immediate follow-up, a worker that sees the setting on checks whether it can turn it
  off. The finishing count uses the source recorded for each model, which can differ from the connection's current
  source. It covers stale vectors of live, unparked chunks in permitted classes of the search and candidate models. A
  pending class move can keep a stale vector in this count. The worker turns off the unchanged setting only if its check
  finds a request matching that setting and the recorded source for every model it finds open in the registry with a
  usable connection, and no work left under those requests. It then tries to withdraw the requests for the models it
  checked, using the time the setting was saved. If a connection changes during a run, the setting can turn off while
  vectors are still stale for the new source. If the source changed during or after a run and you want to recompute
  stale vectors for it, set `recompute_stale` to `true` again. If it is still on, save `false` first.
- Vectors of hidden or deleted records, of old versions and of set-aside chunks do not keep the setting on.
- Saving `false` and the end of the permission are two moments. When the worker turns the setting off itself, it tries
  in the same pass to withdraw the requests for the models it checked. When you save `false`, the worker can withdraw a
  recorded request at a source check that finds the saved setting off, the model open in the registry and its connection
  usable. If you turn the setting back on before that check, a request can remain in effect. Search leaves out adopted
  vectors while a recorded request applies to their source. A backfill run recomputes under the request it has read, so
  it can go on recomputing after the withdrawal, at most to the end of that run. An overlapping check of the connection
  can restore an earlier adoption or request. A check that read the setting while it was on can even record a request
  for a new source it sees after withdrawal. A fill that reads that request can recompute vectors while the setting is
  off.
- Every vector that this release computes and stores records its source. Vectors stored before sources existed have
  none. At its first look after the upgrade the worker takes them, once, as made by the connection's current model, when
  no vector of that model has a source yet and its vectors were never marked for recomputation. The
  `embedder_vectors_adopted` audit event gives the number the worker counted. A health notice can also show that
  number. Setting `adoption_seen` in `retrieval.reembed` to `true` hides the adoption notices. The worker can mark a
  notice ended when its finishing count finds no unlabelled vectors for that model. Search uses such a vector while
  this adoption stands for the connection's present source and the worker has recorded no request to recompute for it.
  Any other vector without a source is stale: search does not use it. A new installation of this release has no vector
  without a source.
- Setting `recompute_stale` to `true` saves the request; by itself it changes nothing in search. The worker can record a
  saved request at a later check of the connection. A recorded request makes vectors adopted for its source stale. The
  backfill can recompute only those whose chunks it can send. Saving `false` does not by itself restore an adoption. For
  search, an adoption still in place applies whenever it matches the query's source and no recorded request applies to
  that source. When the worker finishes the request for the adopted source, it tries to clear that adoption. A
  concurrent change of source can leave the adoption in place. Unlabelled vectors that remain are stale while no
  matching adoption applies. An overlapping check of the connection can restore an earlier adoption or request.
- The worker looks at a connection before it stores the connection's first vector. If that look fails, preparing
  records for search waits and tries again in a minute.
- The text of a record that is moving between the open and the closed class is not sent. Its chunks wait until the
  move settles; after that they are chunks of the record's new class, which the backfill fills only when the
  connection may see that class.
- A record that is prepared for search for the first time while it is moving is not found by keyword either until
  the move settles. Its chunks are written only after the move.

**Settings** (the **Semantic search**, **Processing** and **Models and gateway** sections, in the order of the rows):

| Key | Default | Purpose |
| --- | --- | --- |
| `retrieval.reembed` | `{"batch": 64, "max_chunks_per_run": 5000, "pause_ms": 0, "sweep_min": 30, "auto_switch": true, "retain_days": 7, "recompute_stale": false, "adoption_seen": false}` | Backfill batch size, chunks per run, pause between batches, sweep timer in minutes, automatic switch, days the previous model is kept, recomputation of stale vectors, the adoption line seen |
| `processing.rebuild_disk` | `"auto"` | Free-space check while vectors are added or a filled installation changes its keyword search language: `auto`, `require` or `skip` |
| `models.embeddings_b_provider`, `models.embeddings_b_base_url`, `models.embeddings_b_model`, `models.embeddings_b_api_key` | empty | Second embedding connection, for the next model |

Notes on these settings:

- `sweep_min` is read when the worker starts.
- The worker reads `auto_switch` from its settings at the start of each backfill run. A run that reads `true` can switch
  automatically after the worker's coverage checks pass.
- `retain_days` is how long the previous model and its vectors are kept for a rollback before the vectors are deleted.
- `recompute_stale` is the request to recompute stale vectors; a recomputation uses the embedding model and can cost
  money. Saving the setting does not by itself change search or authorise the backfill to select stale vectors for
  recomputation. The worker must first record the request. The worker can turn the setting off by itself, under the
  conditions given above.
- `adoption_seen` hides the health line about adopted vectors without a source.
- Free space is checked at the start of a backfill run: when the worker estimates that the run will add vectors, `auto`
  and `require` skip filling vectors without a gateway report no more than ten minutes old. With a measurement, filling
  requires at least 15 % of the measured volume to remain free after estimated growth. When the report says no disk path
  is guarded, `auto` permits filling and `require` skips it. `skip` checks nothing. Health notes an unchecked disk only
  while a candidate is registered or stored counts leave chunks to fill.

**The worker checks for loss of coverage before an automatic switch.** Coverage can change between the check and the
switch. The automatic switch waits in either of these cases:

- The next model may see fewer classes of records than the current one. This counts by the data policy now, and by the
  vectors the current model already holds, even when its connection was later switched off, removed or narrowed.
- Some chunks of a class the next model may see have no current vector of it and are parked after a rejected input.
  Parked chunks of a class it may not see do not count here.

Unless a stop that needs an administrator takes the line, health line `embedding_index` gives the parked chunks and
the chunks not included for the next model, as the worker last stored them. Once those counts show the next model
covered, it names the confirmation for parked chunks of a class that model may see, and for nothing else: whether
chunks not included need one is decided at the switch. In the two cases listed above only a confirmed switch
passes, and this release has no page, command or route to confirm it: search stays on the current model. The first case
also ends when the next model is listed for the missing class; list it only if it may receive those records. After
`retain_days` the previous model's vectors become eligible for deletion. If the worker counts live chunks covered by
the previous model but not by the search model, it holds deletion unless the recorded confirmation names the search
model. Deletion requires a successful audit entry.

**How to check.** Read the health line `embedding_index`.

| State | When |
| --- | --- |
| degraded | Stops that need an administrator: `config`, `stalled`, `disk` |
| warning | A candidate model is registered for a switch, or the stored counts of the search model leave chunks to fill: done and total chunks per database. The counts are the worker's last stored observation of the model the line names, not a count made now. A line has none when no progress is stored, when the stored progress is of another model, or when it was stored no later than the moment the model's stale count was recorded |
| warning | Chunks not included or parked |
| warning | Chunks waiting for a class move |
| warning | Records whose preparation for search has waited long for a class move (`index_held_long`) |
| warning | Stale vectors of the search model or of a candidate: their number, the moment it was recorded, and whether a recomputation is requested or how to request it. The number is the one the worker recorded at that moment, not a count made now: it changes only together with the moment. The counts per database are the worker's last stored observation of the model the line names: they give the chunks with such vectors as a number of their own ("with stale vectors") only if the worker had no recorded request to recompute them when it counted. The health line does not check that again, so the counts can stand beside a later request, and they can be absent. The line names no cause. There are three possible ones: the vector source of the connection changed; the worker found stale vectors at its first look at the connection (for example after the control database was restored from an older copy); a recomputation was requested |
| warning | An adoption notice for vectors without a source, with their recorded number when known |
| warning | A held purge of the previous model |
| warning | An unguarded disk |
| ok | The previous model is still kept, with its rollback date |

Audit events (`admin`):

| Event | When |
| --- | --- |
| `embedder_switch` | The automatic switch |
| `embedder_cancel` | A candidate was cancelled because its connection changed |
| `embedder_purge` | Strict, written before the previous model is closed |
| `embedder_vectors_deleted` | Every deletion of vectors, per database |
| `embedder_source_changed` | A connection's vector source changed, or the worker found stale vectors at its first look at the connection; carries the number of stale vectors, or no number when a database could not be counted |
| `embedder_vectors_adopted` | Vectors without a source were adopted as the current model's, once; carries their number |
| `embedder_vector_generation_raised` | An operator raised the vector generation of the model: its stored vectors become stale, and this does not by itself request a recomputation. Carries the number of stored vectors of the model, or no number when a database could not be counted |
| `embedder_recompute_requested` | The worker recorded the request that `recompute_stale` makes; carries the number of stored vectors of the model that are stale under the recorded request, in both records databases, or no number when a database could not be counted. It is not the number the backfill will recompute: vectors of hidden or deleted records, of old versions, of a class the connection may not see and of set-aside chunks are in it too |
| `embedder_recompute_done` | A run of the worker found no stale vector left that the backfill can recompute under the request of `recompute_stale`, and turned the setting off. Vectors it does not reach (hidden or deleted records, old versions, a class the connection may not see, set-aside chunks) are not recomputed |

**Common errors:**

| Code | What to do |
| --- | --- |
| `config` | The setup is wrong (a missing vector index, an embedder id outside the index rule, a failed source check of the databases): follow the detail, fix the schema or the databases; the first good pass of the same model in that database clears the stop |
| `stalled` | More than 200 chunks had an input that a model rejected; the count is kept for the search model and the next model together. The stop names the model of the last rejection: check its input limit and the rejected chunks. If the named model is the candidate, correct the model or clear the next-model connection and check for cancellation after the worker next reconciles the connections. A legacy model name can keep the candidate registered even when the fields of the next-model connection are empty |
| `disk` | The database volume lacks the free space the vectors need: free space or extend the volume |
| `provider` | The embedding service failed or refused: the backfill pauses and resumes by itself; check the connection and its key |
| `lock` | The records were busy for several runs in a row: the backfill resumes by itself; check for long transactions |
| `index_held_long` | A class move of the record does not finish: check it on the **Data class moves** tab; the stage repeats by itself and wakes as soon as the move settles |
| `index_store_locked` | The vectors of a record were computed (the model was used, which can cost money) but not saved: on the stage's last attempt the record, its chunks, the chunks of its previous version or the vector index were locked by another operation. The stage is failed and does not repeat by itself. Keyword search already finds the record; a later sweep of the backfill (`retrieval.reembed.sweep_min`) can add vectors that are still missing then, and uses the model again if it does. Find the long transaction or the index rebuild in the records database and let it end, then press **Retry** on the stage or **Process now** on the record (the tool `memory_process_now`): either sets the attempts back to zero. Raising `processing.retries.limit` also lets the stage run again |
| `index_wait` | Preparing a record for search waits one minute: the record, its chunks, the chunks of its previous version or the vector index are locked by another operation (the name after the colon: `record_busy`, `record_chunks_busy`, `superseded_chunks_busy`, `vector_index_busy`). Nothing to do. The wait is free while no vectors were computed; a pass that had computed them keeps its attempt, and on the last of `processing.retries.limit` attempts it fails as `index_store_locked` |

See also: [configuration](./configuration.md), [the models section of the installation guide](./installation.md#models), [troubleshooting](./troubleshooting.md).

---

[README](../README.md) · [Quick start](./quickstart.md) · [Installation](./installation.md) ·
[Backup and restore](./backup.md) · [Configuration](./configuration.md) · [Models](./models.md) ·
[Troubleshooting](./troubleshooting.md) · [Glossary](./glossary.md)
