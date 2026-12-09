# Calls from outside (edge-mcp ↔ memory-callexec ↔ gateway)

The contract of a write call that an agent outside makes on the external server: how `edge-mcp` seals it, how it waits in the edge database, how the bridge carries it inside as opaque blobs, how the inner executor `memory-callexec` opens it and has the gateway run it as the person of the connection, and how the answer returns. The same lane carries `memory_search` in modes `hybrid` and `semantic` to the inner server and brings back ids and scores (section 21). The model is the sign-in check (`login-check.md`): request — wait — answer. Everything here is stage `4` (the `x-stage` of the keys, routes and codes it adds).

Sources that repeat parts of this contract and are compared with it: `calls.request.schema.json`, `calls.answer.schema.json` (the plaintexts), `bridge-api.yaml` (the four `inbox` routes), `mcp-tools-edge.json` (tool classes, actions, input and output rules), `settings-policy.json` and `edge-meta.schema.json` (settings), `anchors.schema.json` (`call_keys`, `edge_mcp_sign_keys`). A change is made here first.

## 1. The path

```
agent ── HTTPS ──▶ edge-mcp ── seal + sign ──▶ calls.queue (edge-pg)
                                                   ▲   │
                              answer (sealed)      │   │  pull / chunks / ack / answer (bridge, role edge_calls)
                                                   │   ▼
                                              memory-relay ◀── mTLS ── memory-callexec ── unix socket ──▶ gateway (listener calls)
```

Rules that hold on every step:

1. The edge opens no connection inward. Every transfer is a bridge call made from inside (`x-call: inbox`).
2. What the agent sends (tool arguments, file bytes, a meeting transcript) is sealed in the memory of `edge-mcp` before it reaches the edge database, a file or a log. The edge cannot read it back: it keeps no private key for it.
3. The bridge sees only blobs and the columns `id`, `kind`, sizes and times.
4. Inside, the caller is the connection named in the sealed call, and everything about it — the person, the client, the consent version, whether it is revoked — is read from the inner tables. Nothing the edge says about a person is used.
5. A write call runs at most once. A search (section 21) changes nothing and is not recorded: a replayed search envelope runs the search again.

## 2. Registries

### 2.1 Call kinds

| Kind | Name | What it is |
|---|---|---|
| 1 | `call` | a tool call of a connection |
| 2 | `status` | the state and the stored result of an earlier call of the same connection |

`calls.queue.kind` is a `smallint` with `CHECK (kind BETWEEN 1 AND 2)`. The kind number is part of the AAD: a bridge that swaps the column breaks the decryption. The tool name is inside the sealed plaintext, never in a column.

### 2.2 Actions

The values of the list setting `edge.c2_actions` (registry: `mcp-tools-edge.json#/actions`). A write tool is served only when one of its actions is in the list. An argument may need an action besides (`argument_actions` of the tool's row): `members` of `memory_project_create` needs `project_members` as well as `project_create`; the edge and the inner server each refuse such a call with `action_off`. `project_members` is never stored alone: a list with it and without `project_create` is refused at save, and an edge that reads one drops it (`meta_out_of_bounds`).

| Action | Tool | What it allows |
|---|---|---|
| `note` | `memory_remember` | a note or an event into a space of the open class |
| `text_file` | `memory_upload` | `text/markdown`, `text/plain` |
| `document` | `memory_upload` | the formats the document converter accepts |
| `correct_own` | `memory_correct` | a record whose author is the caller: applied at once |
| `suggest_correction` | `memory_correct` | another person's record: always a proposal |
| `delete_own` | `memory_delete` | a record whose author is the caller, to the trash |
| `close_own` | `memory_close` | a record whose author is the caller |
| `project_create` | `memory_project_create` | a project space of the open class, without members |
| `project_members` | `memory_project_create` | together with `project_create`: colleagues of the new project named in `members` (at most 20 e-mails) |
| `bulk` | `memory_plan`, `memory_apply` | operations `delete` and `close` over the caller's own records |
| `meeting` | `memory_meeting_upload` | a meeting transcript (closed class) |

Never from outside, whatever the settings say: `memory_promote`, `memory_open`, `memory_space_create`, `memory_space_add_member`, `memory_space_remove_member`, `memory_process_now`, the plan operations `promote`, `move_space`, `purge` and `correct_bulk`, a write into the work profile, a write into a space that keeps closed records (section 9.2).

### 2.3 Refusals of the lane

The codes of `refused` and `retry` answers and of the refusals the edge makes itself. The edge shows its own English text for the code (`error-codes.json`, section `4`); the texts below are the contract. In every case nothing was written.

| Code | Who | Verdict | Text for the agent |
|---|---|---|---|
| `c2_off` | edge, inside | refused | Writing from outside is switched off for this memory. |
| `action_off` | edge, inside | refused | This action is not allowed from outside in this memory. Inside the company network it works as usual. |
| `consent_required` | edge, inside | refused | This connection was made for reading only. Connect the agent again and allow writing. |
| `connection_invalid` | inside | refused | The connection is no longer valid. Connect the agent again. |
| `access_off` | inside | refused | External access is switched off for this account. |
| `account_paused` | inside | refused | External access for this account is paused after an unusual number of deletions or changes. A memory administrator lifts the pause. |
| `quota_exceeded` | edge, inside | refused | the text of the existing code `quota_exceeded` |
| `too_large` | edge, inside | refused | The file is larger than this memory accepts from outside ({limit} MiB). |
| `expired` | inside | refused | The call waited too long and was not run. Nothing was written. Repeat it. |
| `busy` | edge, inside | retry | The memory is busy. Nothing was written. Try again in a few seconds. |
| `upload_links_limit` | edge | refused | {limit} upload links are already waiting for their files (on this connection, or on all connections of this person together). Nothing was written, and the links you hold still work. Upload those files one after another, or ask for a new link in {seconds} seconds, when the first of them expires. |
| `unreachable` | edge, inside | retry | The memory is not reachable right now. Nothing was written. Try again later. |

`clock` (the edge clock is ahead) is answered inside as `retry` with the code `unreachable` and an alert: the agent cannot mend a clock.

A PUT of an upload link refused `busy` because another body of the same person is being written or two are in flight (9.5, 9.6) carries the code `busy` with the text `upload_busy` of `error-codes.json`: "The memory is busy with another file of this person. Nothing was written, and the upload link still works. Upload the files one after another: send this one again in a few seconds."

Two answers of the edge that are not refusals:

| Case | Text for the agent |
|---|---|
| the call was taken inside and did not finish within `edge.calls_wait_sec` | The memory has taken the call and is still working on it. Call memory_status with call_id {id} in a minute. Do not repeat the call. |
| the answer could not be read (section 6.3) | The answer from the memory was lost. The call may have been carried out. Call memory_status with call_id {id} before repeating it. |

### 2.4 States

On the edge, `calls.queue.state`: `awaiting_body` → `queued` → `taken` → `running` → `answered` → `closed`; side exits `withdrawn` (the edge gave up before a poll took it) and `expired`. Inside, `edge_calls.state`: `running`, `done`, `not_run`, `unknown`.

## 3. Keys

Two new key pairs. Neither is shared with sign-in: the process that reads passwords and the process that carries writes do not hold each other's keys.

| Key | Algorithm | Private half | Public half | Used for |
|---|---|---|---|---|
| `callexec-x25519-<kid>` | X25519, `kid` uint16 | inside only: the credential folder of `memory-callexec` | anchors `call_keys[]` = `{kid, alg, pub, not_after}`, up to two | the edge seals envelopes and bodies to it; the answer key is exported from the same HPKE context |
| `edge-mcp-sign-<skid>` | Ed25519, `skid` uint16 | on the edge only: the credential folder of `edge-mcp` | anchors `edge_mcp_sign_keys[]` = `{skid, pub, not_after}`, up to two | `edge-mcp` signs every envelope and every body trailer |

- HPKE RFC 9180, mode base, the same suite as the sign-in check: KEM `DHKEM(X25519, HKDF-SHA256)` (0x0020), KDF `HKDF-SHA256` (0x0001), AEAD `AES-256-GCM` (0x0002); the implementation is `@memory/wire` (`common/hpke.ts`). HPKE Auth is not used, for the reason given in `login-check.md`.
- **Mode base does not prove who sealed a call**: the public call key is in the anchors. So `edge-mcp` signs, and `memory-callexec` checks the signature right after `open`, before it parses the JSON.
- **Which key the edge uses.** Sealing: the `call_keys` entry with the highest `kid` whose `not_after` is in the future. Signing: the highest `skid` of `edge_mcp_sign_keys` whose `not_after` is in the future, whose credential exists and whose public key equals `pub`. If either is missing, `edge-mcp` lists and serves no write tool (`tools/list` without them, a call by name — `c2_off`) and raises `calls_key_missing {kind: call_key | signer}` once per loss; it never sends a call the executor would not accept.
- **Where they are made.** The key ceremony of the external-server link (`tools/release/edge-keys.mjs`, run by `deploy/compose/setup edge-link`) makes both, as it makes `authcheck-x25519` and `edge-auth-sign`: `callexec-x25519-N` in `svc/callexec`, `edge-mcp-sign-N` in `edge/calls` (with the verifier of the relay role `edge_calls`, so that a kit tool of a build before the lane never carries them), both anchored. The public halves are signed into the anchors by two of the three signers. `edge-mcp-sign-N` travels to the edge inside the signed kit under `secrets/edge-mcp/` and is read only by the `edge-mcp` process; `callexec-x25519-N` never leaves the internal server and is mounted read-only only into the `memory-callexec` container.
- **Rotation** is `setup edge-link rotate callexec-x25519 | edge-mcp-sign`: the next generation beside the old one, signed into the anchors at once (serial + 1). The executor opens with every generation it holds and accepts every `skid` the anchors list. Call key: new private key inside → anchors with both → the edge seals to the higher `kid` → `retire` the old one after an hour. Signing key: anchors with both → the credential onto the edge → `retire` the old one.
- **An installation made before this contract** has anchors without the two fields: the lane is dark (no write tool, no executor answer) until the ceremony adds the keys and new anchors are applied on all three sides. Anchors that carry the two fields are refused as `extra field` by a build that does not know them: every side is upgraded before such anchors are issued.

Other credentials of the lane (none is in the anchors): the edge database role `edge_calls` of the bridge (password and client certificate, as the three existing bridge roles); the bridge client certificate with CN `memory-callexec`, listed in the anchors' `bridge.client_certs` with `calls: ["inbox", "health"]`; the token of the executor for the gateway (section 8.3); the database role `memory_callexec`.

## 4. The envelope

### 4.1 Byte layout

```
blob = v(1 byte = 0x01) ‖ kid(uint16 BE) ‖ enc(32 bytes) ‖ ct
info = "memory-calls request v1"
aad  = v ‖ kid ‖ id(16 bytes, uuid of the calls.queue row) ‖ kind(1 byte, registry 2.1)
pt   = skid(uint16 BE) ‖ sig(64 bytes) ‖ json
sig  = Ed25519(sk, "memory-calls request sig v1" ‖ aad ‖ enc ‖ json)
json = UTF-8 JSON (calls.request.schema.json), fields in the order of the schema
```

- `id` is the uuid of the call, made on the edge (UUIDv7), canonical lower-case text; in the AAD — its 16 bytes.
- The signature covers the row (`id`, `kind` in `aad`) and the one-time HPKE key (`enc`): it cannot be moved to another call.
- The label strings have no terminating zero. Ed25519 is deterministic: the vectors are reproducible.
- `sealCall` takes random bytes in this order: `nonce` (16), `ikmE` (32).
- A sealed envelope is at most **524 288 bytes**. The edge does not seal a larger one: such a call is `invalid_argument` on the edge itself. The bridge checks the limit (502 `edge_reply_invalid` on a pull, as for any field over its limit).

### 4.2 Plaintext

```json
{ "v": 1, "kind": "call", "connection_id": "…", "tool": "memory_remember", "arguments": { … },
  "body": { "field": "content|text", "by": "inline|link" },
  "ts": 0, "nonce": "<16 bytes base64url>", "host": "…", "ip_prefix": "…?" }
```

```json
{ "v": 1, "kind": "status", "connection_id": "…", "call_id": "…", "expire": true, "ts": 0, "nonce": "…", "host": "…" }
```

- `connection_id` is the connection whose token passed the edge gate (`edge_call_gate`). Inside it only selects a row.
- `arguments` are the tool arguments after the edge input check (section 9.1), without the body field. Inside they are checked again against the same schema.
- `body` is present exactly when the call has a sealed body (section 5).
- `ts` is in milliseconds by the edge clock at sealing. `host` is the edge host the agent called; `ip_prefix` the client network as the edge logs it (`/24`, `/48`) — both for the journal only.
- Unknown field, a field of another kind, a value outside a limit: the executor gives no answer and raises `call_bad_payload`.

## 5. The body

Two arguments never travel inside `arguments`: the file of `memory_upload` (`content_base64`, decoded) and the transcript of `memory_meeting_upload` (`text`, UTF-8). They are the body of the call, however small, whether they came in the tool call (`by: inline`) or by an upload link (`by: link`).

```
head    = v(0x01) ‖ kid(uint16 BE) ‖ enc_b(32)                              35 bytes, one per call
info_b  = "memory-calls body v1"
record i (0 ≤ i < n) = ctx_b.Seal(aad_i, chunk_i)                           aad_i = id(16) ‖ uint32 BE(i) ‖ 0x00
record n (trailer)   = ctx_b.Seal(aad_n, skid(uint16 BE) ‖ sig(64) ‖ tjson) aad_n = id(16) ‖ uint32 BE(n) ‖ 0x01
tjson   = { "v": 1, "chunks": n, "bytes": B, "sha256": "<hex, of the whole plaintext body>", "ts": 0 }
sig     = Ed25519(sk, "memory-calls body sig v1" ‖ id(16) ‖ head ‖ tjson)
```

- `ctx_b` is a second HPKE context to the same call key, made when the first byte of the body arrives. The records are sealed one after another with the context's own message counter (RFC 9180 §5.2): record `i` opens only as the `i`-th message, so records cannot be reordered, dropped from the middle or repeated.
- A chunk is at most **262 144 bytes** of plaintext; every chunk but the last is exactly that size; `1 ≤ n ≤ 200`. A sealed record is at most 262 160 bytes; the trailer plaintext at most 1 008 bytes.
- The trailer closes the stream: the last-record byte in its AAD, the chunk count, the byte count and the SHA-256 of the plaintext stop truncation and extension; its signature binds the body to the call id and to `enc_b`, so the bridge cannot give a call another call's body or a body it sealed itself.
- `tjson.ts` is the edge clock when the trailer is sealed — the freshness of a body that came by a link (section 7).
- The edge reads a body in pieces of one chunk, seals each piece, overwrites the plaintext buffer with zeros and writes the sealed record before it reads the next piece: at most one plaintext chunk of a body is in memory at a time, and none ever reaches the database.
- The largest body is `edge.calls_body_max_mib` (1–50 MiB, default 20), and never more than 200 chunks. The inner limits still decide: `limits.upload_max_bytes` for documents, `meetings.upload_max_mb` for meetings; over them the tool answers as it does inside.

## 6. The answer

### 6.1 Byte layout

```
key  = ctx.Export("memory-calls answer v1", 32)       — the context of the envelope; the same on the edge and inside
blob = v(0x01) ‖ iv(12) ‖ AES-256-GCM(key, iv, aad, pt)
aad  = id(16) ‖ kind(1) ‖ nonce(16 raw bytes of the request)
pt   = UTF-8 JSON (calls.answer.schema.json)
```

A sealed answer is at most **262 144 bytes**; `/v1/inbox/answer` refuses a larger one with 413. A tool answer that does not fit is replaced inside by the tool refusal `answer_too_large` (the call itself was carried out, and the text says so).

### 6.2 Plaintext

```json
{ "v": 1, "verdict": "done", "result": { "ok": true, "text": "…", "structured": { … } } }
{ "v": 1, "verdict": "done", "result": { "ok": false, "error": { "code": "…", "message": "…", "retry_after": 0, "details": { … } } } }
{ "v": 1, "verdict": "refused", "code": "…" }
{ "v": 1, "verdict": "retry", "code": "…", "retry_after_ms": 0 }
{ "v": 1, "verdict": "status", "state": "running|done|not_run|unknown|absent", "result": { … }, "code": "…" }
```

- `done` — the call reached the tool. `result` is the tool's answer after the outbound filter (section 10): a success, or the tool's own refusal (`not_found`, `invalid_argument`, `forbidden`, …).
- `refused`, `retry` — the lane did not run the call (registry 2.3). `retry` always has `retry_after_ms`.
- `status` — `result` with `state: done`; `code` with `state: not_run`.

### 6.3 What binds an answer to its call

Only the holder of the private call key can derive `key` for a given `enc`, and only for that envelope; `id`, `kind` and the request nonce are in the AAD. An answer that does not open with the key of the call it is stored on, or that breaks the schema, is **never** a success: the edge raises `call_answer_bad` (high), answers the agent "the answer was lost" (2.3) with the call id, and marks the lane unhealthy for 2 minutes (section 9.5). For a search (section 21) such an answer is a failure of its breaker and the search runs by words; the write lane is not marked. The answer key lives only in the memory of `edge-mcp`, until the answer or the end of the wait, and is overwritten on any outcome; a restart of `edge-mcp` loses it — the result is then fetched by `memory_status`, which is a new sealed call of kind `status` answered from the inner record.

## 7. Deadlines and check order at `memory-callexec`

1. Parse `v`, `kid`. Unknown `kid` → no answer, alert `call_wrong_key`.
2. `open` with the AAD. Error → no answer, alert `call_open_failed`.
3. The signature: `pt` not shorter than `2 + 64 + 2` bytes, `skid` in the anchors' `edge_mcp_sign_keys` with `not_after` in the future, `sig` valid. Otherwise → no answer, high alert `call_unsigned`; nothing is recorded and nothing is passed to the gateway. The JSON is not parsed before this step.
4. Parse the JSON strictly; the `kind` of the plaintext equals the column; `body` is present exactly when the pull item has a body. Otherwise → no answer, alert `call_bad_payload`.
5. Age. `ts` not older than **120 s** and not younger than **−10 s**. Older → `refused expired`. Younger → `retry unreachable` and the alert `call_edge_clock`. For a call with `body.by: link` the envelope may be up to `900 s + 120 s` old, and the 120 s rule applies to `tjson.ts` of the trailer.
6. The body, if any: `/v1/inbox/chunks` in order from record 0, each opened as it arrives; then the trailer — signature (as step 3), `chunks`, `bytes`, `sha256`, age. Any failure → no answer, high alert `call_body_bad`. The body is held in memory only. While `edge.c2_enabled` is off (read afresh for the call) the body is not read: the gateway is asked with the head alone, as for a call of a wrong age, and its refusal `c2_off` is the answer.
7. `/v1/inbox/ack` — the call is received in full; the edge wipes it.
8. The gateway (section 8): it records the id, decides and runs.
9. Seal the answer, `/v1/inbox/answer`. A 404 (the edge row is gone) is not an error. A network failure is retried for 30 s; the result stays in the inner record for `memory_status`.

"No answer" means exactly that: the edge row runs into its own deadline. The executor never answers a call it could not authenticate.

Capacity: the executor runs at most 4 calls at once, at most 2 of them with a body, and pulls only as many as it has free places (`max` of the pull). A call nobody pulls is withdrawn by the edge (section 9.4) — that is the back-pressure, and its outcome is certain: not run.

## 8. The inner side

### 8.1 Where the executor runs, and why

A service of its own, **`memory-callexec`** (package `callexec`), not a part of `memory-authcheck`, `memory-intake` or the gateway.

| Choice | Rights the process would hold | Why not |
|---|---|---|
| inside `memory-authcheck` | the directory bind password, the sign-in key, the budgets and grants — plus the call key and a gateway credential | one parser bug on blobs from the edge would reach both the passwords and the right to write as any connected person; megabyte bodies would share the queue and the process of the 3-second sign-in liveness signal |
| inside `memory-intake` | `edge_accept_connection`, the revoke functions, the audit database — plus the call key and a gateway credential | the process that turns edge events into connection rows would also be the one that acts for connections; its role name is already bound to the inner tables it writes |
| inside the gateway | every right of the gateway | the gateway would need a bridge certificate and a route to the relay network; the key that opens calls would live in the process that every agent inside talks to |
| **own service** | the private call key; a bridge certificate allowed only `inbox` and `health`; the gateway token of section 8.3; the database role `memory_callexec` with two rights (below) | — |

`memory-callexec` reads and writes no record, person or connection. Its database role may only `EXECUTE service_heartbeat(…)` and `SELECT` the view `v_callexec_settings` (the `edge.c2_*` and `edge.calls_*` keys, `edge.search_semantic` and `edge.quota_daily`). It joins the relay API network and its own database network; it reaches the gateway only through a unix socket mounted into its container. If it is taken over, the attacker can do what the gateway route of section 8.3 allows and nothing else — the same bound as a taken-over edge (section 8.6).

The flag service of `edge.c2_enabled` (`run_mode_flags` in `09-external-access.sql`, `RUN_MODE_FLAGS` in `edge-settings.ts`) becomes `memory-callexec`: the switch cannot be turned on while the executor is absent or runs outside a container.

### 8.2 The record of calls (at most once)

The gateway owns the table `edge_calls` (`14-c2-intake.sql`, control database):

| Column | Meaning |
|---|---|
| `id uuid PRIMARY KEY` | the call id |
| `instance_id`, `connection_id`, `person_id`, `tool` | who and what; `person_id` and `tool` are NULL for a call refused before they were known |
| `request_sha256 bytea` | SHA-256 of the sealed envelope blob |
| `state` | `running`, `done`, `not_run`, `unknown` |
| `runner uuid` | the gateway process that took it (a new value at every start) |
| `verdict`, `code`, `result jsonb` | what was answered: the filtered result, at most 256 KiB |
| `units int`, `bytes bigint` | what it counted towards the limits |
| `received_at`, `finished_at` | times by the inner clock |

Rules:

1. **Recorded before it runs.** The first statement of the route is `INSERT … (id, request_sha256, state = 'running', runner) ON CONFLICT (id) DO NOTHING`. Only the request that inserted the row goes on. A call of kind 1 with the tool `memory_search` is the one exception: it takes its own branch before this statement and is never recorded here (section 21).
2. **A refusal is recorded too** (`not_run` with its code): an id is spent by its first sight, whatever the outcome. A refused call replayed later gets the same refusal, even if the setting that refused it has changed.
3. **A repeated id** with the same `request_sha256`: `done` or `not_run` → the stored answer, sealed anew for this delivery (the same envelope gives the same answer key); `running` or `unknown` → the executor gives no answer for this delivery, and nothing is run: the agent learns the state through `memory_status`. A repeated id with **another** `request_sha256` → nothing is run, no answer, high alert `call_replay_mismatch`.
4. **How long.** `result` is cleared 24 hours after `finished_at`; the row is deleted after 7 days. A replay older than that is stopped by step 5 of section 7 (120 s), which does not depend on the table.
5. **Restarts.**
   - *gateway*: at start, and for a row older than 10 minutes at any read, a `running` row of another `runner` becomes `unknown` — the call started and its outcome is not known. It is never run again.
   - *memory-callexec*: it keeps nothing. A call it had pulled and not acknowledged is offered again by the edge after the lease (30 s) and is recognised by rule 3. A call it had acknowledged and not passed to the gateway is in no record: `memory_status` answers `absent`, and after the age limit that means "not run".
   - *bridge*: as for the executor — unacknowledged calls come again.
   - *edge-mcp*: waiting tool calls end with the HTTP request; calls already `taken` or `running` are carried out and their answers arrive with nobody to open them; at start `edge-mcp` withdraws every `queued` row. The agent, who got no answer, checks with `memory_search` or `memory_list` (the tool texts say so).
   - *edge database lost or restored*: the rows are gone; the inner record is the truth.
   - *inner database restored from a backup*: a replay of a call older than 120 s is refused by age. A call younger than that could run twice; a restore is followed by a pause of the lane of at least 3 minutes (`edge.c2_enabled` off or the executor stopped) — the runbook says so.

### 8.3 How the executor reaches the gateway

A fifth listener kind of the gateway, **`calls`**: a unix socket only (`MEMORY_CALLS_LISTEN=unix:<path>`; a TCP address is a configuration error, as for the `cli` listener). The socket's folder is mounted into the `memory-callexec` container and into no other. On this listener the gateway serves exactly one route family and nothing else; on every other listener the same paths answer the router's 404.

```
POST /internal/v1/edge-calls/{id}
Authorization: Bearer mem_cex_<43 base64url characters>
Content-Type: application/vnd.memory.edge-call
body = head_len(uint32 BE) ‖ head(UTF-8 JSON, ≤ 524 288 bytes) ‖ payload(the plaintext body of the call, 0…52 428 800 bytes)
head = { "kind": "call|status", "connection_id": "…", "tool": "…", "arguments": { … }, "body": { "field": "…", "by": "…" },
         "call_id": "…", "expire": true, "ts": 0, "body_ts": 0, "host": "…", "ip_prefix": "…", "request_sha256": "<hex>" }
```

- **Two conditions, both required.** The listener kind is `calls`, and the bearer token's SHA-256 equals the verifier the gateway reads from a file mounted read-only (constant-time comparison). The token is 32 random bytes made by the key ceremony; `memory-callexec` holds the token, the gateway only its SHA-256. No verifier file → the listener is not opened and the lane is dark. The token is accepted nowhere else: `authenticate()` on the other listeners does not know the prefix.
- The response is the answer plaintext of section 6.2 as JSON, status 200; 409 for rule 3's mismatch; 202 for a repeat of a running call. The route is idempotent by `{id}`: the executor repeats a request whose connection broke.
- The executor passes `ts` and `body_ts` as it read them from the signed plaintexts; the gateway applies the age rule of section 7 once more before it records the call.

### 8.4 How the gateway learns who calls

From `connection_id`, by one query on the inner tables, in the transaction that records the call:

```
oauth_connections c JOIN api_keys k ON k.id = c.id
                    JOIN login_links l ON l.id = c.link_id AND l.state IN ('active', 'paused')
 WHERE c.id = $connection_id AND c.instance_id = $instance AND c.origin = 'edge'
   AND k.auth_method = 'oauth' AND k.revoked_at IS NULL AND k.expires_at > now()
→ c.person_id, c.client_id, k.client_kind, c.consent_version, k.expires_at
people p WHERE p.id = c.person_id AND p.active AND not a demo persona
external_access ea WHERE ea.person_id = c.person_id AND enabled AND not disabled AND not paused
```

The caller it builds: `keyId` = the connection id, `keyKind: "connection"`, `tier: "T2"`, `scope.classes: ["open"]`, `channel: "external"`, `connectionOrigin: "edge"`, `transport: "mcp"`, `clientKind` and `clientLabel` from the inner rows, `ip: null`, plus the mark `edgeCall: { id }` that the tools read for the rules of section 9.2. `channel: "external"` is the agents'-address mode the gateway already has: a closed record answers `not_found`, `memory_open` does not exist, answers say nothing of closed data.

**The sign-in link.** The state of the link the connection was made through (`links.md`) is read here, never taken from the edge: an active link and a paused team link serve the connection (a pause stops only new sign-ins); a frozen or revoked link, or an edge connection without a link, is `connection_invalid`.

**Consent.** `c.consent_version` is what was recorded inside when the connection was made (section 12.3) — not a field of the call.

Order of the decisions for a write call and a status request; the first refusal answers and is recorded (a call with the tool `memory_search` has its own order and is not recorded, section 21):

1. listener and token — otherwise 404, nothing recorded;
2. the age of `ts` (and `body_ts`) — `expired`;
3. `edge.c2_enabled` is true and the edge is not stopped by the kill switch — `c2_off`;
4. the connection row — `connection_invalid`;
5. the person and "External access" — `access_off`; paused — `account_paused`;
6. kind `status`: the answer is built from `edge_calls WHERE id = call_id AND connection_id = this connection`; no such row — `absent`, or, with `expire: true`, the row is inserted as `not_run` (`expired`) for this connection and that is the answer (section 9.7). A row of another connection is `absent` and is never touched. Nothing else is checked for a status request;
7. `consent_version ≥ 2` — `consent_required`;
8. the tool is a C2 tool of `mcp-tools-edge.json` and one of its actions is in `edge.c2_actions` (for `memory_upload` by `mime`; for `memory_correct` by whose record it is, decided in the tool; for `memory_project_create` with a non-empty `members`, `project_members` as well, before any person is looked up — checked on the edge and inside) — `action_off`;
9. the daily limits of section 13.1 — `quota_exceeded`; the pause counters of section 13.2 — `account_paused`;
10. the arguments against the edge input schema of the tool — the tool refusal `invalid_argument` (verdict `done`);
11. the tool, through the same dispatcher and the same per-key and per-person rate limits as a call on `/mcp`;
12. the outbound filter; the result is stored; the counters are added.

### 8.5 What stays refused for edge connections, and what is relaxed

Relaxed — for this one caller, on this one listener:

| Present refusal | Where | Change |
|---|---|---|
| "edge — never (sign-in from outside is not a caller inside)" | `packages/gateway/src/oauth.ts`, `connectionPolicyAllows` | unchanged; a **new** function builds the caller of section 8.4 and is called only from the `calls` route. A unit test pins that no other module calls it. |

Kept, each with a test that tries to cross it:

| Refusal | Where |
|---|---|
| a bearer token that starts with `edge_` is refused on every listener | `auth.ts`, `authenticate` (`edge_token`) |
| an edge connection is no caller by its id through the bearer paths, upload tickets or plan continuation | `oauth.ts`, `oauthCallerForKey`, `authenticateOAuth` (`isEdge`) |
| the external address serves only its allow-list; `/internal/v1/edge-calls` is on no allow-list | `channel.ts`, `EXTERNAL_PATHS`, `pathAllowed` |
| the executor token on the main, admin, workplace and CLI listeners; any other credential on the `calls` listener | `auth.ts`, the `calls` route |
| the tools of "never from outside" (2.2), by the gateway's own list, whatever the executor asks | the `calls` route |
| closed records: `not_found` for the caller's own and for other people's | `owner.ts` (`ownedLocator`, `openTarget`), `write.ts`, `plans.ts` (`hiddenHere`), `records.ts`, `list.ts`, `search.ts` |
| "only a person in the workplace" actions (`requireHuman`) | `workplace.ts` and its callers |

### 8.6 The bound

The edge names the connection. A taken-over edge, or a taken-over executor, can therefore act as any person who has a live connection with consent 2 — in the allowed actions, with open-class data, within that person's limits, and every such call is recorded with the connection id. Where `project_members` is allowed it can also name colleagues of a project it creates for that person; it cannot add anyone to a project that already exists. While `edge.meeting_statuses` is on, it can also learn for that person whether named participants of a meeting are people of the memory, in the directory or not found — the status only, never a login, name or department, at most 300 participants a person a day, counted inside. It cannot act for a person without such a connection, cannot read or write closed data, cannot reach an inner tool that is not on the list, and cannot exceed the limits, because all of these are decided inside. With a search call (section 21) it can also search as any person with a live connection, consent of any version, open records only: it learns ids and scores, never a text, within that person's per-key limit and the inner cap of searches at once.

## 9. The edge side

### 9.1 Tools and the gate

`tools/list` of a connection = the read tools + the C2 tools for which all hold: `c2_enabled` is true in `edge_meta.settings`; one of the tool's actions is in `c2_actions`; the connection's `consent_version ≥ 2`; a call key and a signing key are usable (section 3). `memory_status` is listed whenever a C2 tool is. A C2 call by a name that is not listed is refused in text like an unknown name. A listed tool called with an argument of its `argument_actions` given a value while one of those actions is not in `c2_actions` (`members` of `memory_project_create` without `project_members`) is refused in text with `action_off` before anything is sealed, queued or spent.

`memory_me` of a connection says what the same offer gives (the function `tools/list` uses, so the two cannot disagree):

- a C2 tool offered — the mark `reads open records, can save` (`reads open records, can write` when only tools that change or remove the caller's own records are offered), one line naming the offered tools by title in the order of the contract and saying that each space says whether a new note or file from this connection can be saved there (`can_write`) and that the memory checks each write against the person's own rights, the line "The memory decides where a note goes; memory_status tells what became of a save." (without `memory_remember`: "memory_status tells what became of a write."), and the field `writing: {offered: true, tools, reconnect: false}`. The edge does not know where a note lands: that is decided inside, at the call;
- nothing offered because the connection's consent is version 1, while the same connection with consent 2 would be offered a tool — the mark `read-only`, one line saying that writing is on, that this connection was approved before that and that the person connects the agent again, and `writing: {offered: false, tools: [], reconnect: true}`;
- anything else (writing off, no usable key, no allowed action, the consent unreadable) — the answer of a connection that only reads, without `writing` and without a word about writing.

No space shows a role: the copy does not hold the person's role in a space (owner, member, reader). Each space of `memory_me` carries `can_write` instead, and its line in the text the mark `can write` or `read only from outside` under the heading "Spaces — slug · from outside · what goes here:". `can_write` is true when the projection's `can_write_open` is true for the person and the space (section 15) and this connection is offered a tool that saves a new record into a space the agent names (`memory_remember`, `memory_upload`); otherwise false — nothing new is saved there from this connection. A new record for a space where the projection's value is false is refused inside with `class_denied`: the person may not write there, or the space keeps closed records (section 9.2 rule 2; the text names the person's open write places). Even where it is true, what is written and where is decided inside at every call (8.4).

Links to records do not depend on writing: when an administrator set `edge.record_link_base` and the edge accepts the value (`packages/edge-mcp/src/record-links.ts`), `memory_me` carries `record_links: {base}` with one line after the lines above, and the instructions of `initialize` one line, for reading and writing alike; no write answer changes and no write answer carries that address (sections 10 and 11 stay as they are).

The instructions of `initialize` make no database trip, so they do not know the connection's consent. Where a C2 tool could be listed for a connection with consent 2 (the switch, the keys, an allowed action; no policy refusal of the token), their first line says the copy reads open records and, when the write tools are in the tool list, can also save — true for a connection that has them and for one that does not; elsewhere it is the line of a copy that only reads. Their other lines do not depend on writing.

A C2 call is served under the same sign-in links as a read (`links.md`): an active link, and a paused team link for the connections made through it before the pause — a pause stops only new sign-ins, so those connections keep both their reads and their calls; under a frozen or revoked link the request is the uniform "not found" on the edge and `connection_invalid` inside (section 8.4).

A C2 call goes through the same steps as a read (state of the copy, second-factor grace, concurrency of the connection and of the person, input check by the schema the edge serves) and then:

1. the daily quota of the tool's kind (`c2_items`, and `c2_mib` for a body) — **enforced whatever `edge.quota_mode` says** (section 13.1);
2. back-pressure (section 9.5);
3. seal, insert, wait.

The input schema the edge serves is the inner one with `input.set` and `input.drop` of `mcp-tools-edge.json`; the argument named by `body.argument` is taken out of `arguments` before sealing.

### 9.2 Rules that differ from a call inside

These are decided inside, by the mark `edgeCall` of the caller, and tested there. They are listed here because the tool descriptions the edge serves say them.

1. **Own records only.** `memory_delete`, `memory_close` and the plan operations act only on records whose author is the caller; the rights a space owner has over other people's records are not used. `memory_correct` of another person's record is always a proposal.
2. **No closed target.** A write into a space whose records are closed by the space's nature (a closed team space; the personal space of a person who turned agent notes off; a key program that writes closed) is refused with `class_denied` and the list of the caller's open write places. Exceptions: a meeting (always closed), and the record the open-data check saves closed (section 11).
3. **Members only at creation; the slug always takes a suffix.** `memory_project_create` takes `members` (at most 20 e-mails) only where `edge.c2_actions` holds `project_members` as well as `project_create`; otherwise a call with members is refused with `action_off` before any person is looked up, and nothing is created. A person with a card becomes a member, a person in the company directory without a card gets an invitation that turns into membership at the first sign-in, any other address is skipped. The answer is the same whoever exists: `members_requested` and one fixed sentence; who joined is seen by the owner on the project's page in the workplace. No member is ever added from outside to a project that exists (`memory_space_add_member` is on the never list, 2.2): the project is new and empty, so the grant covers only what is written there afterwards. Its slug always gets a random suffix, whether or not a space holds it, so the answer never tells whether a slug is in use (the reserved slugs are refused as inside). The settings `access.agent_project_create` and `access.agent_member_add` do not apply; the actions decide.
4. **No addresses.** Section 10.

### 9.3 The queue

Schema `calls` of the edge database (owner `edge_owner`; `edge_mcp` reads and writes the tables; the bridge role `edge_calls` has `USAGE` and `EXECUTE` on four functions and no table right; `edge_auth`, `edge_backchannel`, `edge_writer`, `edge_logship` have nothing).

`calls.queue`:

| Column | Meaning |
|---|---|
| `id uuid PRIMARY KEY` | the call id |
| `kind smallint` | registry 2.1 |
| `connection_id uuid`, `person_id uuid` | for the status tool and the per-person limits; no tool name |
| `state text` | registry 2.4 |
| `blob bytea` | the sealed envelope, ≤ 524 288; NULL once wiped |
| `body_head bytea`, `body_records int`, `body_bytes bigint` | the sealed body's header (35 bytes), record count and size; NULL without a body or once wiped |
| `answer bytea` | the sealed answer, ≤ 262 144 |
| `created_at`, `taken_at`, `acked_at`, `answered_at`, `closed_at` | times by the edge clock |
| `takes smallint` | how many polls have taken it |

`calls.chunks (call_id uuid, seq int, data bytea ≤ 262 160, PRIMARY KEY (call_id, seq))` — the sealed body records, `ON DELETE CASCADE`.

`calls.tickets (hash bytea PRIMARY KEY, call_id uuid, connection_id uuid, person_id uuid, max_bytes bigint, expires_at, used_at)` — upload links; only the SHA-256 of the link's secret.

Functions for the bridge (`SECURITY DEFINER`, owner `edge_owner`):

| Function | Does |
|---|---|
| `calls.calls_take(p_max int)` → `(id, kind, blob, body_head, body_records, body_bytes)` | up to `p_max` (1–8) rows that are `queued`, or `taken` with `taken_at` older than 30 s; kind 2 first, then by `created_at`; `FOR UPDATE SKIP LOCKED`; sets `taken`, `taken_at`, `takes + 1`. A row with `takes = 5` is not offered again: it becomes `expired` and is wiped |
| `calls.call_chunks(p_id uuid, p_from int, p_max int)` → `(seq, data)` | the records of a `taken` call with `seq ≥ p_from`, in order, at most `p_max` (1–16); empty for any other state. A read that returns records sets `taken_at` again: the lease runs from the last read, so a body transfer longer than 30 s is not offered to another poll |
| `calls.calls_ack(p_ids uuid[])` → `int` | `taken` → `running`, `acked_at`; `blob`, `body_*` set NULL and the chunks deleted in the same statement |
| `calls.call_answer(p_id uuid, p_blob bytea)` → `boolean` | on a `taken` or `running` row without an answer: stores it, wipes the envelope and the body as `calls_ack` does, `answered`, `NOTIFY call_answer` with the id; otherwise false |

An insert or a move to `queued` raises `NOTIFY call_queued` (no payload).

### 9.4 Waiting, deadlines, wiping

One tool call, in order:

| Moment | What the edge does | The agent gets |
|---|---|---|
| insert | row `queued`; the answer key and the waiter are in memory | — |
| not taken within **10 s** | `UPDATE … SET state = 'withdrawn' WHERE id = … AND state = 'queued'`, wipe. If the update finds the row already taken, the wait goes on | `unreachable` — certain: the envelope never left the edge |
| answered within `edge.calls_wait_sec` (5–50, default 20) | opens the answer, deletes the row's `answer`, state `closed` | the tool answer, or the refusal text of the code |
| taken, no answer by the end of the wait | forgets the answer key; the row stays | "taken, still working" with the call id |
| the answer does not open | `call_answer_bad`, state `closed` | "the answer was lost" with the call id |

What is wiped, and when:

- the **envelope and the body** — at the acknowledgement or the answer, whichever comes first; at withdrawal; at expiry. A body waiting for its upload link is wiped when the link expires;
- the **answer** — when the waiter has read it, or 60 s after it arrived with nobody waiting;
- the **row without payload** (`id`, `connection_id`, `person_id`, `state`, times) — kept 24 hours for `memory_status`, then deleted;
- a `queued` row older than 120 s whose waiter is gone → `withdrawn`; a `taken` row older than 10 minutes without an acknowledgement → `expired`. The 10 minutes count from `created_at` (for a body that came by a link: from the moment the last byte was sealed, which sets `created_at` again), never from `taken_at`: a reader that keeps reading chunks renews its 30 s lease but may hold a `taken` row no longer than this. `expired` says only that the edge stopped offering the call: whether it ran is asked inside (section 9.7).

`edge-mcp` cleans up with its own timer, once a second for the deadlines above; nothing depends on the bridge for wiping. The timer and the `LISTEN call_answer` connection of `edge-mcp` exist only while the lane is on — while `edge.c2_enabled` or `edge.search_semantic` is on: the process follows the two switches at run time (no restart), takes both when the lane goes on and gives both back when it goes off, once the calls and searches in flight have finished. The lane being on offers no write tool: the offer and the write gate read `edge.c2_enabled` alone (9.1). Then, so that nothing of a call waits on the edge for a timer that no longer runs, one statement ends every row the deadlines above would still have to reach: a row waiting for its body, `queued` or `taken` becomes `expired` and is wiped, an answer nobody read is `closed` and deleted; the inner record of each call stays for `memory_status`. When it goes on again, the start withdraws what is left `queued` or waiting for a body, except the calls the process already waits for.

### 9.5 Back-pressure and health

- At most **64** calls waiting for an answer in one `edge-mcp` process, at most **2** bodies in flight per person, at most **256 MiB** of sealed bodies in `calls.chunks`. Over any of them: `busy`, before anything is inserted. A body is in flight from the moment it starts to be written — an inline body at its admission, a body by link when its PUT claims the ticket — while it is written and while its row is `queued` or `taken` with the body. The count is taken under a lock of the person, in the same transaction as the row of an inline body or the claim of a ticket, so it holds across `edge-mcp` processes; the executor takes at most 2 body calls at once (section 19).
- **Upload links waiting for their body** — a row `awaiting_body` whose live ticket nobody has claimed: at most **16** per connection and **32** per person, counted under the same lock as the row and its ticket are written. A waiting link holds no body bytes and is not a body in flight. A link request at a cap is refused with `upload_links_limit`: nothing is written and no other link is touched; `details.limit` is the cap reached, and `retry_after` (top level and in `details`) the whole seconds until the first waiting link of the connection expires — of the person, when the person's cap is the one reached. Links of one connection never make another connection of the person answer `busy`. One `edge-mcp` process keeps the keys of at most **1 024** links; over that a link request is `busy`.
- After 3 calls in a row that nobody took within 10 s, or after an answer that did not open, the lane is **unhealthy** for 30 s (2 minutes after a bad answer): write tools answer `unreachable` at once, except one probing call every 10 s. One taken call clears the flag. Searches (section 21) neither count here nor read the flag: they have a breaker of their own.
- The existing limits stay: concurrency per connection and per person, the daily quotas.

### 9.6 Upload links

A body tool called without its body argument (`memory_upload` without `content_base64`; `memory_meeting_upload` without `text` and without `check_only: true`) answers `c2.upload_link` of `mcp-tools-edge.json`: a one-time link under the same address the agent calls — the sign-in link prefix of the call included — a ready `curl -T` command and the call id.

```
PUT <edge address>/<k|t>/<code>/api/v1/uploads/<ticket>   ticket = "edge_upl_" ‖ 32 random bytes, base64url
```

- Like every external route (`links.md` 5, 6) the upload route lives only under the link prefixes `/k/<code>/…` and `/t/<code>/…`: without a live link (the root, an unknown, frozen or revoked link, a team link's source outside its networks) it is the uniform "not found". A ticket is served only under the sign-in link of the tool call that issued it, and only while the ticket's connection is still of that link; under another link it answers as an unknown ticket. A paused team link serves the PUT as it serves reads: the connections of a paused link keep working.

- At issue the envelope is sealed and the row inserted with state `awaiting_body`; only the SHA-256 of the ticket is stored. The link lives `edge.calls_upload_link_sec` (60–900 s, default 900) and is used once.
- Up to 16 links of a connection and 32 of a person wait at a time (9.5); over a cap the request for a link is refused with `upload_links_limit` and the seconds until a place frees. No request — for a link or with the body inline — withdraws another link: a link ends only by its PUT, by its expiry, when it is given up after its tries, when writing is switched off or when `edge-mcp` starts again (9.4). A link nobody used expires: its row is withdrawn and wiped by the next pass of the timer, and `memory_status` with its call id answers `not_run` for the 24 hours the row is kept (`awaiting_body` until that pass, at most a second).
- One PUT of a person is written at a time, and the claim of a ticket counts the person's bodies in flight (9.5). A PUT over either answers 503 `busy` with `Retry-After: 1` and the text `upload_busy` (2.3): upload the files one after another. Its ticket stays unclaimed, the link stays usable, and the refusal spends none of the link's tries. A link is given up — the same 404, its row withdrawn — after 10 PUTs that reached the database and were not refused `busy`, or after 3 bodies read.
- The PUT needs no token: the ticket is the right, and it is bound to the connection that asked for it. A ticket whose connection is revoked or expired, or that is unknown, used or expired, answers the same 404. The route is served by `edge-mcp`, has the body limit of the ticket and strips every cookie.
- The body is sealed as it arrives (section 5). When the trailer is written the row becomes `queued`, and the PUT waits like a tool call (9.4). Its answer is JSON: `{"status": "done", "result": …}` with the tool's structured answer, `{"status": "accepted", "call_id": "…"}`, or `{"status": "refused", "code": "…", "message": "…"}`. For a meeting `result` names the id and path of the caller's own meeting and nothing of its content (9.8, 16).
- Over the limit — 413, the ticket is kept. A PUT that breaks off wipes the records already written and frees the ticket.
- The tool call that issued the link spends `c2_items`; the PUT spends `c2_mib`.
- `memory_meeting_upload` with `check_only: true` is the one call of a body tool that goes without a body and without a link: it is sealed and carried like a call of a tool without a body, and the `calls` route accepts it without one (and refuses any other body-tool call that comes without its body).

### 9.7 `memory_status`

Input `{call_id}`. The edge looks at its own row first (`id = call_id AND connection_id =` the caller's): no row → the tool refusal `not_found`; `awaiting_body` → that state; `withdrawn` (no poll ever took it) → `not_run`; `queued` → `in_transit`. For a row that a poll has taken at any time the edge never decides alone — an acknowledgement or an answer may have been lost on the way back: it sends a call of kind `status` through the lane and waits like a tool call.

- While the call is younger than 150 s by the edge's own elapsed time, the inner answer `absent` is shown as `in_transit`.
- After that the status request carries `expire: true`. Inside, `absent` then **spends the id**: the gateway records the call id as `not_run` with the code `expired` in the same statement that found it absent, and answers `not_run`. If the envelope turns up later, it is a repeated id and is not run. So "not run" is said only when the inner record says so — it does not rest on the two clocks agreeing.

`memory_status` spends no quota.

### 9.8 Tool table

"Class" is the class in `mcp-tools-edge.json` before and after this contract. "Input" and "Output" are the rules there (`input.set`, `input.drop`, `derive`); the output of every C2 tool is `oneOf [derive(inner schema), c2.accepted]`, and of a body tool also `c2.upload_link`. Every tool spends one `c2_items`; a body spends `c2_mib`.

| Tool | Class | Actions | Body | Input on the edge | Output: dropped, set | Served inside by | What changes inside |
|---|---|---|---|---|---|---|---|
| `memory_remember` | C2 → C2 (now defined) | `note` | — | `kind` without `profile`; no `section`, `mode`; `text` ≤ 40 000 characters as inside | drop `open_check`, `extended_write`, `profile`; set `saved_closed` | `rememberTool` → `remember` (`gateway/src/write.ts`), `admitRecord` (`records.ts`) | a finding in a shared open space saves closed in the author's personal space (section 11), for every caller; for an edge caller: a closed target is refused, the profile is refused, the text has no address |
| `memory_upload` | C2 → C2 (now defined) | `text_file`, `document` | `content` (`content_base64` decoded) | `content_base64` optional and ≤ 4 194 304 characters; without it — an upload link | drop `open_check`, `extended_write`; set `saved_closed` | `upload` (`write.ts`); text after conversion — `workers/src/jobs/convert.ts` | the same as for a note; the file comes as the payload of the call; the action is chosen by `mime`; a document that fails the check after conversion moves to the author's personal space closed |
| `memory_correct` | never → C2 | `correct_own`, `suggest_correction` | — | as inside | drop `workplace_url` | `correctTool`, `decideStatus` (`corrections.ts`) | for an edge caller: the author's own record — as inside; anyone else's — always `proposed`, whatever the role; `own_note` only by the author; counted as a change |
| `memory_delete` | C2 → C2 (now defined) | `delete_own` | — | as inside | drop `trash_url` | `deleteRecord`, `ownedLocator` (`owner.ts`) | for an edge caller: only `owner_id` = the caller; counted as deletions (`affected`) |
| `memory_close` | C2 → C2 (now defined) | `close_own` | — | as inside | — | `close` (`owner.ts`) | for an edge caller: only `owner_id` = the caller; counted as changes |
| `memory_project_create` | new tool, C2 | `project_create`; `members` needs `project_members` as well | — | `name` ≤ 120, `slug` optional, `description` ≤ 2 000; `members` ≤ 20 e-mails | drop `members_added`, `members_invited`, `members_unknown`; `slug`, `path`, `name`, `kind: "project"`, `class: "open"`, and `members_requested` when `members` named any | `projectCreate` (`owner.ts`) → `createOwnedSpace` (`spaces.ts`) with `kind: "project"`, `via: "mcp"`; members by `newProjectMembers` (`space-people.ts`) | the tool itself (inner contract, texts, the settings `access.agent_project_create` and `access.agent_member_add` for callers inside); the name, description and slug pass the open-data check and a finding is a refusal, as today; `limits.projects_per_person` applies; members: a card — a member, the directory — an invitation, anything else — skipped; for an edge caller the directory is asked about every address and the answer carries only `members_requested`; one `space_member_add` or `space_invite` event per member besides `space_create`; each address counts as a change (13.2); an empty project reaches the copy (section 15) |
| `memory_plan` | never → C2 | `bulk` | — | `op` only `delete`, `close`; no `to_space`, `correct` | drop `workplace_url`; `op` of two values; item `class` is `open` | `planTool` (`plans.ts`) | for an edge caller: only the two operations; records that are not the caller's own are skipped with a reason; a plan that inside is applied only in the workplace stays so and the text names the section |
| `memory_apply` | never → C2 | `bulk` | — | as inside | drop `trash_url` | `applyTool` (`plans.ts`) | for an edge caller: only a plan the same person prepared through an edge connection, with `delete` or `close`; every applied item is counted (13.2) before it is applied |
| `memory_meeting_upload` | never → C2 | `meeting` | `text` (UTF-8) | as inside; without `text` — an upload link | drop `version`, `already_known`, `supersedes_id`, `stages`, `existing`, `participants_changed`, `participants_unknown`, `workplace_url`; the meeting's own `id` and `path` stay; participants keep `input`, and `status` (optional: set `required` to `input`) only as the rule of this row allows; consent keeps `version`, `accepted_at` | `meetingUploadTool` (`uploads.ts`) → `acceptMeeting` (`meetings.ts`) | for an edge caller the transcript is the payload of the call, of any size up to `meetings.upload_max_mb`, and goes straight to `acceptMeeting`; no inner upload ticket is ever issued for an edge connection; `project` marks the meeting with one of the caller's readable projects that is not archived (`attrs.project_mark`, as the workplace writes it); any other slug leaves it unmarked with the warning `project_not_marked`, one answer whether the project is absent, archived or not the caller's; who sees the meeting does not change; the mark is a proposal: it hands no decision to the project — the answer of a marked meeting ends with "Decisions stay closed: the organiser hands them to the project on the meeting's page.", the meeting's page starts its hand-over form with the marked project, and no argument of an agent's call hands decisions over; participant statuses: only while `edge.meeting_statuses` (inside only, off by default) is on, each participant keeps `status` (`resolved`, `in_directory`, `not_found`; an ambiguous name is `not_found`), within the person's budget of 300 looked-up participants a day (`edge_call_counters.lookups`, the day of `edge.quota_daily.tz`); over it the meeting is still accepted, the statuses are left out and the warning `participant_statuses_limit` with a sentence says when the budget comes back; `check_only: true` writes nothing, issues no link and needs no transcript or consent: the answer is `mode: "checked"` with the statuses under the same setting and budget, one `c2_items` like any call; with the setting off it is refused `forbidden` (`details.reason: meeting_statuses_off`) with "The administrator has not allowed participant checks from outside." |
| `memory_status` | edge only, C2 | — (listed with any C2 tool) | — | `call_id` | `call {id, state, tool?}`, `result` or `error` | the `calls` route, from `edge_calls` | — |

The inner tool `memory_project_create` and its row in `mcp-tools-edge.json` are added together with the code that serves it; until then the name is refused like any unknown tool.

**Mixed versions of a meeting's answer.** The edge schema version is 7 (`EDGE_SCHEMA_VERSION`; the step from 6 changes no table). An external server refuses every call (`edge_off`) while its build's version, its database's `schema_version` and the version the bridge writes into `edge_meta.expected_schema_version` are not one number (`edge-core` `schemaOk`, the gates of `e01-replica.sql`). So from the restart of the internal link services until the external server runs the kit of the same version, the external server refuses every call, and an external server at 7 refuses them against an internal server at 6, for the same reason: a meeting's `id`, `path`, `status` and the mode `checked` never meet a server that does not know them.

## 10. The outbound filter

Every answer for an edge caller passes the filter **inside**, in the gateway's `calls` route, before it is stored or sealed. The edge applies the same schema as the tool's `outputSchema`, so a field that slipped past would fail there too.

1. **Structured result.** The rule is `derive` of the tool in `mcp-tools-edge.json`, in the same form as for the read tools (`from`, `drop`, `set`): the inner output schema becomes the edge schema, and the result is projected onto it — a property the edge schema does not name is removed, at every depth. Then the result must validate against the edge schema; if it does not, the answer is replaced by the tool refusal `answer_withheld` (the call was carried out; the alert `call_answer_filtered`).
2. **Never in an answer**, whatever a rule says: the property names the contract check forbids for the read tools (`hidden_closed`, `hidden`, `workplace_url`, `open_check`, `open_check_accepted`, `personal_class`, `personal_class_reason`, `extended_write`, `extended_open`, `key_expires_at`, `expires_warning`), and `trash_url`. The check that builds the output schemas applies the same list to C2.
3. **Text.** For an edge caller the tools render the variant without addresses: where an inside answer gives a workplace link, the outside answer names the workplace section (the existing fallback of `workplaceWhere` when no address is set). Then a second line of defence: the text and every string of the structured result are searched for the installation's inner addresses — the origins and host names of `access.workplace_url`, `access.public_base_url`, `access.agent_hosts`, the panel address — and a hit replaces the answer by `answer_withheld` with the alert `call_answer_filtered`.
4. **Refusals.** `error.details` keeps only the keys allowed for the code: `field`, `reason`, `limit`, `retry_after`, `already_known`, `root_id`, `positions`; never `workplace_url`, never a list of people (`candidates` of an ambiguous participant), never `consent.text` longer than the consent text itself. A refusal of the open-data check (`open_check`, from any tool and any path) leaves with a fixed text and no `details`, naming no finding, rule or position: "The content did not pass the open-data check and was not saved. Nothing was written. Leave out what must not be shared, or ask the person to save it in the workplace."; when the check did not run (busy, out of time, failed): "The open-data check could not run right now. Nothing was written. Try again in a few minutes." Inside, the caller keeps its finding in the refusal as today.
5. **People.** A person is named by the display name; logins, departments and directory matches are not given (`memory_meeting_upload.participants` keeps only `input`, and `status` while `edge.meeting_statuses` is on — 9.8). The meeting's own `id` and `path` are the caller's own record, not a person (16.7).
6. **The one exception.** `saved_closed.link` (section 11) is the page of the record that the open-data check saved closed. It is written by one function, only for that case, and the address search of point 3 skips exactly that value.

## 11. The open-data check

The rules of the check do not change. What changes is what happens to a record headed for the open class that fails it — for callers inside and outside alike:

| Where the record was headed | Before | Now |
|---|---|---|
| the author's personal space, open | saved closed there, with the mark | the same |
| a shared open space (a project, a team, the company space) | refused, nothing saved | saved as a **closed record of its author in the author's personal space**; the intended space is kept on the record as a mark (`attrs.intended_space = {id, slug}`); nothing appears in the shared space |
| a document whose text fails after conversion, in a shared open space | refused, the original deleted | moved to the author's personal space as closed, with the same mark; the original moves to the closed storage |
| a person's file uploaded in the workplace into an open team or project, with "show despite" on | kept closed in the same space | the same |

"Not checked" (the check is busy, out of time or failed) stays a refusal: nothing is saved. So is a record the move cannot take — one written with `derived_from`, or one whose author has no personal space (every card the product makes has one): refused as before, nothing saved; from outside the refusal names no finding (section 10, point 4).

The tool answer for an edge caller, in plain words (the structured answer has `class: "closed"`, `space: "me"` and `saved_closed`):

> The record did not pass the open-data check. It was saved closed in your personal space: colleagues and agents, this one included, do not see it. Give the person this link to look at it and change its status: {link}

Without a workplace address the last sentence names the section: "The person finds it in the workplace, under "Record"." The answer names no finding, rule or position. Inside, the answer keeps the `open_check` mark as today and gets the same first two sentences.

## 12. Settings, readiness, consent

### 12.1 Settings

| Key | Type, range | Product default | Class (`settings-policy.json`) | Where |
|---|---|---|---|---|
| `edge.c2_enabled` | boolean | `false` | policy, `bool_false_to_true`, always | both |
| `edge.c2_actions` | list of the action names of 2.2, at most 11; `project_members` only with `project_create` | `[]` | policy, `list_add`, always, dark-launch | both |
| `edge.c2_pause` | object of four integers 1–100 000 (13.2) | `{"deletes_per_hour":100,"deletes_per_day":300,"changes_per_hour":200,"changes_per_day":600}` | policy, `any`, always | inside |
| `edge.calls_wait_sec` | integer 5–50 | `20` | operational | edge |
| `edge.calls_body_max_mib` | integer 1–50 | `20` | operational | edge |
| `edge.calls_upload_link_sec` | integer 60–900 | `900` | operational | edge |
| `edge.search_semantic` | boolean | `true` (an upgrade inserts it too) | as `settings-policy.json` gives it | both |
| `edge.meeting_statuses` | boolean | `false` (an upgrade inserts it off) | policy, `bool_false_to_true`, always, dark-launch | inside |
| `access.agent_project_create` | `workplace` \| `allow` | `workplace` | policy, `enum_order:[allow,workplace]` | inside |

- The allowed actions are a **list**, not an object of booleans: the policy grammar then says the right thing by itself — adding an action weakens and needs the confirmation, removing one applies at once — and the dark-launch default is the empty list. The panel shows eleven switches.
- `edge.c2_enabled` and `edge.c2_actions` are changed only by an administrator in a personal session, like the other switches that open the outside perimeter, and the change is confirmed on "Readiness" — or, once, by the product together with sign-in (below), in that person's own save.
- `access.agent_project_create` decides `memory_project_create` for agents **inside**: `workplace` — only a person in the workplace, the call is refused with the section for the person; `allow` — the tool creates the project. For a call from outside the action `project_create` of `edge.c2_actions` decides alone.
- Nothing an existing installation has is changed by an upgrade: both new switches arrive off, and an upgrade or a restart opens nothing for writing. `edge.search_semantic` is the exception that opens no write: it arrives on, so an upgraded installation searches by meaning from outside (section 21), and the lane runs for it with writing off.
- `edge.meeting_statuses` lets an agent connected from outside learn the status of each participant it names in `memory_meeting_upload`, and check them with `check_only` (9.8). It is read only by the gateway, is not exported to the edge, and is its own switch on the panel's "Calls from outside" tab, apart from the actions of `edge.c2_actions`; turning it on is changed only by an administrator in a personal session.
- `edge.search_semantic` is exported to the edge in `edge_meta` under the key `search_semantic`. The edge reads it as on only for the literal `true`: an inner server that does not export it leaves search by meaning from outside off.

**Writing opens with sign-in.** When an administrator in a personal session saves a batch (`PUT /api/v1/admin/settings`) that turns `edge.login_enabled` from not-on to on and names none of `edge.c2_enabled`, `edge.c2_actions`, `edge.c2_pause`, `edge.quota_mode`, while the stored `edge.c2_actions` is empty, `edge.c2_enabled` is not on and the installation has no mark `writing_default` (`maintenance_state`), the product appends three items to that batch, in this order: `edge.c2_actions` = `["note","text_file","document","correct_own","suggest_correction"]` (the default actions: new records and corrections of the caller's own records, proposals for others' records; no delete, close, bulk, meeting or project action), `edge.quota_mode` = `enforce` when it is `observe`, `edge.c2_enabled` = `true`. The product opens writing by itself only at such an opening, on an installation where nobody has decided about writing yet. The installer's command on the server (`memory-admin edge on`, `POST /cli/edge`) gives writing this chance again on a later run while sign-in is already on and nobody has decided about writing yet (no mark, the actions empty, the switch not on): it appends the same items under the same conditions and writes the mark by `product`.

- Before appending, the product asks what the save asks of a batch that opens `edge.c2_enabled` (12.2 and the profile of the flag). One condition that refuses in the mode unmet: nothing is appended, no mark is written, the administrator's batch is saved alone and the answer names each such condition in `writing_not_opened` (`code`, `title` in the caller's language). In `basic` the advice kind (12.2) does not keep writing closed: the items are appended and the answer lists the advice in `advice`.
- The appended items then pass the same guard as the items the administrator sent: the personal session, the gate, the profile, the second signature (the approval is asked with them and its execution appends them only when it was), the audit (`setting_change` for each, `settings_update` names them in `keys` and `also_changed`). A caller who may not open sign-in is refused as before, with nothing appended or marked.
- Saved: the answer names the appended keys in `also_changed`, and the mark `writing_default` (`{ at, by: "product", person }`) is written in the same transaction. After the mark the product never opens writing by itself again: closing sign-in closes writing (the trigger `settings_c2_close`, 12.2), reopening sign-in leaves it closed. The gateway cannot delete the mark.
- A person's decision is remembered by the same mark (`by: "person"`), written in the save transaction of: a batch that turns sign-in on and names one of the four keys above (nothing is appended, the batch is saved as sent), and any batch that names `edge.c2_enabled` or `edge.c2_actions`. A refused batch writes no mark.
- An installation that already has sign-in on when this version first starts (an upgrade with sign-in open) gets the mark at that start (`by: "existing"`), and no setting changes. The check runs once per installation (`maintenance_state` key `writing_default_first_start`): an opening whose conditions were unmet leaves no mark, and the next opening may still open writing.
- The profile baseline of `edge.c2_actions` is this default list, not the seed's empty list: a list within it is not a weakening of the profile and needs no confirmation on "Readiness"; any other action still does. Every other key of the profile is measured against its seed default.

### 12.2 Readiness of `edge.c2_enabled`

The switch can be turned on only when all of these hold; while it is on, a change that would break one is refused (`external_gate_would_break`). In `basic`, 5 and 7 are advice, not conditions (below):

1. every condition of `edge.login_enabled` (the switch is one of the sign-in flags already);
2. `edge.login_enabled` and `edge.export_enabled` are on: a write needs a sign-in and the return of the record to the copy;
3. `memory-callexec` has a fresh heartbeat in a container (it replaces `intake` as the flag service), and reports in the heartbeat detail that it holds a private key for a `kid` of the applied anchors and that the anchors carry `edge_mcp_sign_keys`;
4. the gateway has opened the `calls` listener on a unix socket and holds a token verifier;
5. `edge.quota_mode` is `enforce` (13.1);
6. `edge.c2_actions` is not empty;
7. `edge.c2_pause` has all four thresholds.

When writing opens together with sign-in (12.1), these conditions are asked of the batch with the three appended items,
before anything is appended: 5 and 6 then hold by the appended items unless the batch itself names `edge.quota_mode`
(an administrator's `observe` is never overridden), and each condition that does not hold — the executor of calls not
running, the `calls` listener not open, export of open records off — is named in `writing_not_opened` with the gate's
own reason code, while sign-in opens alone. The trigger `settings_c2_close` still closes writing whenever sign-in closes.

**Two kinds of reasons.** Each reason of the external gate (`externalGate`, `contourCheck` — the sign-in flags and this
switch) is of one of two kinds, per security mode:

- **needed** — a protection without which the access is not safe to open. It refuses in both modes.
- **advice** — a protection the product recommends and a person may decide against. In `basic` it never refuses: the
  save goes through, writing opens with sign-in (12.1), and the advice is said — in the answer of the save
  (`advice: [{code, title, keys}]`, `contracts/openapi-ingest.yaml`), in the audit record (`settings_update` and
  `edge_open` carry `advice` with the codes and keys), in the installer's answer (`POST /cli/edge`, `advice`)
  and on the panel ("Calls from outside" after a save; "Readiness" as a yellow line, with
  the per-key confirmation of the profile). No value of a setting travels with the advice. In `advanced` it refuses as
  a needed reason does.

| Reason | `basic` | `advanced` |
|---|---|---|
| `setting_c2_quota_enforce` (5: daily quotas only count) | advice | needed |
| `setting_c2_pause` (7: the four pause thresholds) | advice | needed |
| `setting_spray_auto_pause` (the automatic pause on password spraying, a condition of the sign-in flags) | advice | needed |
| `external_profile_unconfirmed` (a core key weaker than its default that nobody has confirmed since it was last changed), every key except `edge.mfa_mode` | advice | needed |
| `external_profile_unconfirmed` naming `edge.mfa_mode` (the second factor for sign-in from outside) | needed | needed |
| every other reason of the gate | needed | needed |

- The profile is one reason with many keys. In `basic`, when `edge.mfa_mode` is among its unconfirmed keys the whole
  profile refuses as before (409 `external_profile_unconfirmed`, every unconfirmed key in `details`); without it the
  profile is advice. Readiness marks such a key (`holds: true` on the profile item, `basic` only) and keeps the gate
  closed on it.

- The kind never widens who may save. A personal session, the second signature where the mode asks for one and the
  installer's closed list are asked for both kinds in both modes.
- The other direction follows the same table: while access is open in `basic`, a change that breaks an advice-kind
  condition is saved with the advice when a person makes it in their own session; any other caller (the system key, a
  tool session, `admin@local`, provisioning, recovery) gets 403 `human_session_required` and nothing is stored, setup
  mode lifts nothing here. A change that breaks a needed condition is refused to everyone (`external_gate_would_break`).
- `edge.c2_pause` is read merged with the product's thresholds (a missing threshold is the product's own), and a save
  that would store an incomplete pause is refused by the value check in both modes; its advice is therefore rare.
- A new installation starts with `edge.quota_mode` = `enforce` (the seed); `observe` is what an administrator may choose
  to watch first. An installation that stores `observe` keeps it across an upgrade (only the default moves); a value
  reset to follow the default follows the new default.

### 12.3 Consent version 2

- The consent page of `edge-auth` shows version **2** — reading and writing, with the allowed actions named in plain words — when `c2_enabled` is on and `c2_actions` is not empty; otherwise version 1 as today.
- The `authorize` request of the sign-in check carries the version the person was shown (a new field `consent` of that kind in `login-check.md`). `memory-authcheck` writes it on the one-time grant (`edge_grants.consent_version`) and refuses version 2 when the inner settings do not have writing on.
- `edge_accept_connection` takes the consent version **from the grant**, not from the edge's `connection_created` event; an event that names another version is rejected and raises `edge_consent_mismatch`.
- So the consent of a connection is recorded inside at the moment of consent, bound to the person's sign-in session and to the one-time grant, before any call exists. A call never carries it.
- A connection with version 1 stays read-only until the person connects the program again. Turning writing on changes no existing connection.

## 13. Limits and the pause

### 13.1 Daily limits

- The kinds `c2_items` and `c2_mib` of `edge.quota_daily` are spent on the edge by every C2 call (`mcp-tools-edge.json#/quota/tools`).
- **Whenever writing is on, the limits refuse.** Readiness requires `edge.quota_mode = enforce` (12.2), and independently the edge treats the two C2 kinds as enforced whatever the mode says.
- The edge's count is an early refusal, not the guard. The gateway counts the same two kinds itself, per person and day (by `edge.quota_daily.tz`), in `edge_call_counters`, and refuses with `quota_exceeded`: an edge that stopped counting gains nothing.
- The inner limits of a person stay as they are and apply to these calls like to any other of the person's keys: `limits.upload_daily`, `limits.personal_per_minute`, `limits.projects_per_person`, `access.plan_agent_max_items`.

### 13.2 The pause

The gateway counts, per person, what calls from outside did:

| Counter | Counts |
|---|---|
| deletions | records moved to the trash by `memory_delete` and by applied `delete` items of a plan (`affected` of the answer) |
| changes | applied corrections, proposals, records closed by `memory_close` and by applied `close` items, and each address `members` of `memory_project_create` names (at most 20, counted before the call and kept when the call is refused after it) |

A call that would take a counter over its threshold in `edge.c2_pause` (per hour or per day) is **not run** and pauses the account:

1. `external_access_pause(person, 'c2_volume')` — the person's "External access" row gets `paused_at`; it is not a switch-off, and the directory sweep neither sets nor clears it;
2. the person's edge connections are **suspended**, not revoked: the edge learns it through the people export (`paused`), `edge_call_gate` answers the reason `paused`, and every tool, reads included, answers `account_paused`; sign-in for the person answers like any refused sign-in; `paused` is part of the people line of the inventory (`edge_inventory`), so a card lost on the way is found by the full reconciliation and published again;
3. the mail `external_paused` goes to the person, the security mail to the administrators, and the alert `edge_calls_account_paused` (high) is raised;
4. an administrator lifts the pause in the panel (`external_access_resume`); the connections work again, the counters start from zero.

## 14. The origin mark

- Every record a call from outside creates carries `attrs.edge = {"connection_id": "…", "call_id": "…"}`; the workplace shows "written from outside by {program}" on the record page. The mark is not exported to the edge copy and is in no tool answer.
- Every journal event of such a call has `key_id` = the connection id (as for any connection) and `details.origin = "edge"`, `details.edge_call = "<id>"`. A refusal of the lane is a journal event too (`auth_failure` with the code), without the arguments.

## 15. Return to the copy

- A record written through the lane reaches the edge copy by the export as any open record does, within seconds. Every write answer for an edge caller ends with: "A search here may see it a few seconds later."
- **An empty new project reaches the copy.** `v_edge_spaces` and `edge_ref_live('space', …)` also admit a space of kind `project` with the open default class, not archived and not a demo space, that has a member whose "External access" is on — without any published record. The reconciler expects such a project by the same rule in its own SQL, and a full synchronisation sends it. A switch of the project to open publishes it at once; switched to people only (closed), it leaves the copy at the next reconciliation, without an alarm.
- `edge_projection.can_write_open` is filled: true where the person may write and the record would be open — by the same rule as the gateway's write places. `memory_me` shows it as `can_write` of each space, together with the offer of the write tools of the connection (9.1); the right is decided inside at every call.
- Proposals of corrections are not exported: they are decided inside. An accepted one changes the record, and that is exported.

## 16. Meetings: why the invariants hold

A meeting is always of the closed class. Claim: no byte of a meeting — title, participants, transcript — is stored on the edge in clear or returned to an outside caller. The answer names the id and path of the caller's own meeting, which are not its content, and — only while an administrator has turned `edge.meeting_statuses` on — the status of each participant the caller named: whether the memory knows that name, never who it is (9.8, 8.6).

1. **Receipt.** The tool call or the PUT ends TLS at the front proxy and reaches `edge-mcp` in memory. `edge-mcp` reads a tool call into memory within the route's body limit, and a PUT one chunk at a time. Neither path writes a temporary file.
2. **Before anything is stored.** The description of the meeting (`meeting_ref`, title, start, participants, consent) is in `arguments`, sealed in the envelope; the transcript is the body, sealed chunk by chunk with the buffer zeroed after each. The only function that inserts into `calls.queue` and `calls.chunks` takes sealed values (a distinct type made only by the sealing functions of `@memory/wire`); there is no code path that hands it plaintext.
3. **What the edge database holds in clear** about the call: its id, kind 1, the connection and the person, sizes, times, the state. Not the tool name.
4. **What the edge cannot do.** It has no private call key: it cannot open the envelope, the body or — once the answer key is gone from memory — the answer. A copy of the edge database, of its write-ahead log or of a backup holds only sealed bytes.
5. **Logs.** `mcp_call` and `mcp_refused` carry the tool name, the outcome, the duration and the connection — never arguments, paths or texts; the input check names a field, never its value. The upload route logs the size and the outcome.
6. **The bridge** carries blobs and cannot open them.
7. **The answer.** For a meeting the inner tool answers an edge caller with the id and path of the caller's own meeting and with no version, earlier version or "already known" (`uploads.ts`, `edgeAccepted`), so a repeat of the same transcript differs from a new meeting only by an id the caller already holds. The id and path are not content: the path holds the slug of the space the caller's meeting lies in (their personal space unless they moved it) and the month of its start, and a closed record's id opens nothing from outside — every tool answers `not_found` for it (8.5). The filter of section 10 also removes the participants' logins, names and match method and the consent author; a participant's status stays only while `edge.meeting_statuses` is on. The PUT answers `{"status": "done", "result": …}` with the same answer.
8. **What remains in memory** of `edge-mcp` for the duration of one request: the plaintext it is sealing. That is the same exposure a password has on the sign-in path, and the same deployment rules cover it: no core dumps, no swap for the process, no debug endpoint.

The same eight points hold for every write tool: a note that fails the open-data check is closed text too, and it was sealed before it was stored.

## 17. Events and alerts

Added to `audit-codes.json`, section `4`, with the commit that emits them.

| Code | Source | Level | When |
|---|---|---|---|
| `calls_key_missing` | edge-mcp | high | no usable call key or signing key while writing or search by meaning from outside is on |
| `call_answer_bad` | edge-mcp | high | an answer did not open or broke the schema (for a search also its own shape, reason `search_shape`) |
| `calls_lane_unhealthy` | edge-mcp | medium | the lane was marked unhealthy; reason `search` — the search breaker opened (section 21), write calls are not affected |
| `calls_busy` | edge-mcp | metric | a call refused by back-pressure; reason `search` — a search found no place in flight within its budget; `upload_links_connection`, `upload_links_person` — a link refused at a cap of waiting links |
| `call_wrong_key`, `call_open_failed`, `call_bad_payload` | memory-callexec | high | steps 1, 2, 4 of section 7 |
| `call_unsigned` | memory-callexec | high | step 3 |
| `call_body_bad` | memory-callexec | high | step 6 |
| `call_edge_clock` | memory-callexec | medium | step 5, from the future |
| `call_replay_mismatch` | gateway | high | rule 3 of 8.2 |
| `call_answer_filtered` | gateway | high | the outbound filter withheld an answer |
| `edge_calls_account_paused` | gateway | high | 13.2 |
| `edge_consent_mismatch` | memory-intake | high | 12.3 |
| `relay_calls_lane_off` | memory-relay | info | no credentials of the role `edge_calls`: the four routes answer 503 `calls_lane_off` |

## 18. The bridge

Four routes, all `x-call: inbox`, role `edge_calls`, client `memory-callexec` (`bridge-api.yaml`):

| Route | Function | Limits |
|---|---|---|
| `POST /v1/inbox/pull {max ≤ 8, wait_sec ≤ 25}` | `calls.calls_take` | a blob over 524 288 bytes, a body header that is not 35 bytes, more rows than asked → 502 `edge_reply_invalid` |
| `POST /v1/inbox/chunks {id, from, max ≤ 16}` | `calls.call_chunks` | a record over 262 160 bytes or more rows than asked → 502; no rows for an id that is not taken → 404 |
| `POST /v1/inbox/ack {ids ≤ 64}` | `calls.calls_ack` | unknown id is not an error |
| `POST /v1/inbox/answer {id, blob}` | `calls.call_answer` | over 262 144 bytes → 413; false → 404 |

- The lane has its **own** pool and its own `LISTEN` connection under the role `edge_calls`: megabytes of bodies never wait in, or fill, the pool of the sign-in checks.
- The bridge opens, changes and parses nothing: base64 ⇄ bytes as is. It has no HPKE code.
- Dark launch as for the sign-in lane: without the role's credentials the four routes answer 503 `calls_lane_off` and the rest of the bridge works as before.
- The long poll follows the sign-in lane: `LISTEN call_queued`, a recheck step of 2 s with a live `LISTEN` and 1 s without, a transactional take that rolls back when the polling client has left.
- The data-from-the-edge limits of the other pools apply (statement and query timeouts, the protocol guard); the reply of a chunk pull is at most 16 × 262 160 bytes, under the guard's reply limit.

## 19. Constants

| Name | Value |
|---|---|
| version byte | `0x01` |
| HPKE info of the envelope / of the body | `memory-calls request v1` / `memory-calls body v1` |
| signature labels | `memory-calls request sig v1` / `memory-calls body sig v1` |
| answer export label, key length | `memory-calls answer v1`, 32 |
| sealed envelope, at most | 524 288 bytes |
| sealed answer, at most | 262 144 bytes |
| body chunk (plaintext), sealed record, at most | 262 144 / 262 160 bytes |
| chunks of one body, at most | 200 |
| age of `ts`, at most / from the future, at most | 120 s / 10 s |
| age of a link envelope, at most | 1 020 s |
| lease of a taken call | 30 s; 5 takes |
| not taken → withdrawn | 10 s |
| wait for the answer | `edge.calls_wait_sec`, 5–50 s, default 20 |
| waiting calls per `edge-mcp` / body calls per person / sealed bodies queued | 64 / 2 / 256 MiB |
| upload links waiting for their body per connection / per person; links kept per `edge-mcp` | 16 / 32; 1 024 |
| executor: calls at once / with a body | 4 / 2 |
| edge row without payload kept / inner result kept / inner row kept | 24 h / 24 h / 7 days |
| `running` row of a dead runner → `unknown` | at gateway start; else after 10 min |
| search (section 21): in flight per `edge-mcp` / per connection | 3 / 2 |
| search: taken, at most / the whole search, at most / budget left to be sent after a wait, at least | 8 s / 20 s / 2 s |
| search: candidates asked inside | 50 |
| search breaker: failures / open / one probe every | 3 / 30 s / 10 s |
| search caches: an answer / no model | 30 s, 500 entries / 60 s |
| search: inner searches at once per gateway process | 3 |

## 20. Vectors

The maintainers' vectors of `@memory/wire` cover: an envelope of each kind; a body of one chunk, of two chunks and of exactly 262 144 bytes; an answer of each verdict; and the calls the executor rejects — no signature (sealed with the public key from the anchors, past the edge), a foreign signing key, an unknown and an expired `skid`, the signature of another call, a swapped kind column, a body with a record missing, reordered or repeated, a trailer of another call, a truncated body, an answer of another call. All keys are `TEST ONLY`: the call key is `DeriveKeyPair(sha256("TEST ONLY callexec kid 3"))`, the signing key has the seed `sha256("TEST ONLY edge-mcp sign skid 2")`.

## 21. Search by meaning from outside

The edge holds no vectors and no model key and opens no connection inward. `memory_search` in mode `hybrid` or `semantic` is carried to the inner server as an ordinary call; the inner server runs its own search as the person of the connection and answers ids and scores; the edge keeps what its own copy holds and the caller may read and answers with its own titles and snippets. Modes `keyword`, `title` and `recent` stay on the edge.

### 21.1 What is sealed

A call of kind 1 (`kind: "call"`), the tool `memory_search`, no body — no new kind and no change of the edge schema. `arguments` holds exactly:

| Key | Value |
|---|---|
| `query` | the caller's query, as given |
| `mode` | `hybrid` or `semantic` |
| `limit` | 50: the candidates the edge merges; the caller's own `limit` is applied by the edge at the end |
| `filters` | only the filters that mean the same inside and outside: `space` (the slug the edge resolved; `me` and `org` resolve the same way inside), `types`, `event_kinds`, `domains`, `entity` (a key the edge resolved: a uuid or `project:<slug>`) |

Not sent: `from` and `to` (the edge reads dates in UTC, the inner server in the installation's time zone), `person` (gives nothing outside; no call is made), `archived` (the copy holds no archived space), `exclude_ids`, `current_space`, `snippet_tokens`. The edge applies **every** filter of the caller again, itself, to the ids it gets back. The query is sealed in the memory of `edge-mcp` like any call (rule 2 of section 1): in the edge database it exists only inside the sealed envelope.

### 21.2 What the inner side checks and answers

The gateway's route takes the branch by the tool name **before** the call is recorded (8.2 rule 1): a search is not written to `edge_calls`, is idempotent and changes nothing. It never reaches the dispatcher of write tools or any write path, and the tool is not a C2 tool. Checks, in this order:

1. the envelope's age, as for any call (section 7) — `expired`; a gateway that is fail closed answers `verdict: "retry"`, code `unreachable`, with `retry_after_ms` 30 000, and runs nothing;
2. `edge.search_semantic` on, with the perimeter open — sign-in from outside (`edge.login_enabled`) and the export (`edge.export_enabled`) both on — and the edge not stopped — else `search_off`. The inner server answers a search only while sign-in from outside and the export are on: connections issued before the perimeter closed stay valid, but no search is answered for them;
3. the caller built from the connection id as for a write call (8.4 steps 4 and 5: `connection_invalid`, `access_off`, `account_paused`), **without** the consent and action gates of writing;
4. the per-key limiter of the tool `memory_search` — `rate_limited`;
5. at most 3 searches of this kind running at once in one gateway process — over it `busy`.

It runs the ordinary search of the gateway as that person; the caller's scope is the open class only, so the closed database is never queried. The ordinary audit event of a search is written, as for any search. The model of the query vector is called under the open class. A model call that fails (time-out or error) is run once more; only a second failure is answered as unavailable.

The answer is the ordinary sealed answer, `verdict: "done"`, `result: {ok: true, text: "", structured: S}`:

- with a vector: `S = {v: 1, semantic: true, reranked: <bool>, hits: [{id, chunk_id, score}, …]}` — at most 50, in the inner order; `chunk_id` may be null;
- without one: `S = {v: 1, semantic: false, reason: "no_model" | "policy" | "unavailable", hits: []}`.

`S` is built field by field from a fixed list. **It never carries** a title, a text, a path, a note, a count of anything, or an id of a closed record. A refusal is the ordinary refused answer with its code.

Arguments outside 21.1, or a body, are answered `verdict: "done"`, `result: {ok: false, error: {code: "invalid_argument", message}}`, the message naming what of the sent arguments is wrong, and nothing runs; an error of the search itself is answered the same way with its code and a fixed message chosen by that code, never the text of the error. The edge reads any `ok: false` as unavailable.

### 21.3 Waiting and the breaker on the edge

- The edge's own search by words starts at once; the search inward runs beside it.
- At most **3** searches in flight per `edge-mcp` process and **2** per connection. One over the cap **waits** for a place inside its budget; it does not fall back at once.
- The call must be taken within **8 s**, else it is withdrawn; the whole search, waiting for a place included, has **20 s**. A search holds one of the 64 waiters of 9.5 while it waits for its answer. A search that waited for a place and has less than **2 s** of its budget left is answered late without being sent; one sent with a take time cut short by its budget (less than 8 s) and not taken in it is answered late too.
- **The breaker** is an object of its own: it never reads or marks the health of write calls (9.5), and write calls never touch it. 3 failures in a row — not taken in the full 8 s, no answer in time, an answer that does not open or breaks the shape of 21.2 — open it: for 30 s searches run by words at once, with one probe let through every 10 s; a success closes it. A refusal `busy` or `rate_limited` and an answer `semantic: false` are answers of a working lane, not failures; a search not sent for lack of budget, or not taken in a take time its budget cut short, is load, not a failure, and does not count.
- **Caches**, in memory, ids only: an answer per person and normalized arguments for 30 s (at most 500 entries); `semantic: false` with `no_model` or `policy` for 60 s per process, so an installation without a model does not send every search inward.
- **The row.** When the search ends, `edge-mcp` deletes its own row of `calls.queue` (`withdrawn`, `closed` or `expired`). A row the inner side still holds when the search gives up is deleted by a later pass of the timer once it has ended (an answer that comes late is closed unread first); one still live after 15 minutes is left to the 24-hour deletion of 9.4.
- The edge's own limits of search (per person per minute, the daily quota) stay as they are and are counted once per search.

### 21.4 What the edge does with the ids

1. The returned ids are selected again through the edge's own filter (every filter of the caller, current versions only, `exclude_ids`) and its own "readable by this caller" check. An id that is unknown on the edge, filtered out or not readable **vanishes without a trace**: no count of dropped ids, no note about them, no inner total. An id of an open record the copy does not hold yet reaches the `edge-mcp` process and nothing further.
2. The snippet comes from the edge's own chunk with that `chunk_id` only when that chunk belongs to that record; otherwise from the record's best chunk by words, else its first chunk, else its summary line. Titles come from the copy.
3. Order. `hybrid`: the surviving inner ids first, in the inner order with the inner scores; then the edge's other hits by words in their own order, with scores below the last inner score. `semantic`: the inner ids only. The caller's `limit` is applied last; `total_estimate` is counted from the edge's final set only.
4. The answer's `mode` is the mode asked when the inner part was used, with no note about the mode. Otherwise `mode: "keyword"` and exactly one note:

| Note | When |
|---|---|
| `Search by meaning did not answer in time: the search ran as mode keyword (full text and title)` | not taken in time, no answer in time, the breaker is open, a bad answer, `busy` (inside, or no place on the edge within the budget) |
| `No embeddings model is set up for search by meaning: the search ran as mode keyword (full text and title)` | `no_model`, `policy` |
| `Search by meaning is unavailable right now: the search ran as mode keyword (full text and title)` | `unavailable`, `rate_limited`, any other refusal |
| `Search by meaning from outside is not switched on: the search ran as mode keyword (full text and title)` | `edge.search_semantic` off or not exported, `search_off`, or the lane has no usable keys |

The call is made whenever the edge's own filter can match something — a person with no readable space may still read records by their people list. When nothing can match (a `filters.space` the caller does not read, an entity with no records, `filters.person`), no call is made and the answer is empty in the mode asked.

### 21.5 Replays and the bound

A search is not recorded, so a replayed envelope inside the age window of section 7 (120 s) runs the search again. It changes nothing; it costs one inner search and its audit event — two of each when the model failed once and the search ran again (21.2) — and it is bounded by the per-key limiter of the connection and the inner cap of 3 searches at once. The bound of 8.6 holds: ids and scores of open records only, as a person with a live connection.
