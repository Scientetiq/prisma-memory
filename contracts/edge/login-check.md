# Login-check request and answer (edge ↔ memory-authcheck)

The contract of the sealed request that the external server (`edge-auth`) puts into `login.checks`, that the bridge carries inside as an opaque `blob`, and that `memory-authcheck` opens with its private key. The sections of later stages are headed `## [stage]`.

The registries below are the only source. `@memory/wire/common/login-kinds.ts` is generated from them, and `contracts/schema/enums.json` repeats their values (`login.checks.kind`, `mfa_level`); the maintainers' contract check compares all three places. A new request kind or factor level is added **only by a row here and in `enums.json`**, in the same commit.

## Request kind registry

| Kind | Name | Stage | What it checks |
|---|---|---|---|
| 1 | `code` | 1f | the second-factor code — the step before the password |
| 2 | `password` | 1e | the password of the AD account (inside; the channel to the directory is what the mode allows: LDAPS in advanced mode) |
| 3 | `authorize` | 1e | the "Allow" consent → the one-time grant `grant_id` |
| 4 | `passkey` | 5 | a passkey answer |
| 5 | `passkey_challenge` | 5 | issuing a passkey challenge |
| 6 | `push` | S2-3 | a confirmation in an app |
| 7 | `ping` | 1f | the liveness signal of the check path: no people and no secrets (see "Liveness signal" below) |

`login.checks.kind` is a `smallint`; `CHECK (kind BETWEEN 1 AND 6)` is set by `e02-login.sql`; the seventh kind (`ping`) comes from its second-factor part: the bound rises to 7 through DROP/ADD and only rises, also where the table already exists; the edge schema version with it is 4 (`e01-replica.sql`). The kind number is part of the AAD: a bridge that swaps the column breaks the decryption.

## `mfa_level` registry

| Value | Meaning |
|---|---|
| `none` | sign-in without a second factor (`edge.mfa_mode = off`) |
| `totp` | a one-time code from an app |
| `recovery` | a recovery code |
| `radius_otp` | a code through RADIUS (reserved, not offered yet) |
| `push` | a confirmation in an app (reserved, not offered yet) |
| `passkey` | a passkey (reserved, not offered yet) |

Where it is stored: `edge_connections.mfa_level` (`e01-replica.sql`), `login.sessions`, `login.codes` (`e02-login.sql`); inside — `login_sessions`, `edge_grants`, `oauth_connections`. Every column gets its `CHECK` from the helper `memory_check_extend`, at once with all values of the registry.

## Algorithms and keys

HPKE RFC 9180, mode base: KEM `DHKEM(X25519, HKDF-SHA256)` (0x0020), KDF `HKDF-SHA256` (0x0001), AEAD `AES-256-GCM` (0x0002). The implementation and the RFC 9180 vectors are in `@memory/wire` (on `node:crypto`, no extra dependency).

- X25519 key pairs of `memory-authcheck` with a number `kid` (uint16). The public keys are in the anchors (`authcheck_keys[]`, up to two during a rotation), the private ones are `LoadCredential=authcheck-x25519-<kid>`.
- The edge encrypts to the key with the highest `kid` whose `not_after` is in the future.

## Request byte layout

```
blob = v(1 byte = 0x01) ‖ kid(uint16 BE) ‖ enc(32 bytes) ‖ ct
info = "memory-authcheck request v1"
aad  = v ‖ kid ‖ id(16 bytes, uuid of the login.checks row) ‖ kind(1 byte, the registry above)
pt   = skid(uint16 BE) ‖ sig(64 bytes) ‖ json
sig  = Ed25519(sk, "memory-authcheck request sig v1" ‖ aad ‖ enc ‖ json)
json = UTF-8 JSON (the plaintext below)
```

**Request signature.** Mode base does not prove who sealed a request: the public authcheck key is in the anchors. So `edge-auth` signs every request with its Ed25519 key, and `memory-authcheck` checks the signature right after `open` (the signature step below).

- The signing key is `LoadCredential=edge-auth-sign-<skid>`; only the `edge-auth` process reads it. The public keys are in the public anchors document: `edge_auth_sign_keys[] = {skid (1…65535), pub (32 bytes, base64url), not_after}`, up to two during a rotation (`anchors.schema.json`).
- **The signing key during a rotation.** `edge-auth` signs with the key of the highest `skid` in `edge_auth_sign_keys` whose `not_after` is in the future, for which the credential `edge-auth-sign-<skid>` exists and whose public key equals `pub` in the anchors (`pickEdgeAuthSigner`, `@memory/wire/login-edge`). If there is none, the request is not sealed and the sign-in check on the edge is closed ("try again later"), instead of going out with a signature authcheck will not accept: otherwise a typo in the configuration would look like a "hostile bridge" (`request_unsigned`). Rotation order: the new key goes into the anchors, then the credential onto the edge, then the old key leaves the anchors.
- The signed bytes are `"memory-authcheck request sig v1" ‖ aad ‖ enc ‖ json`: the label string without a terminating zero, `aad` and `enc` are the same bytes as in the HPKE of this request, `json` is exactly the bytes that follow the signature in `pt`. The signature is bound to the `login.checks` row (id and kind in `aad`) and to the one-time HPKE key (`enc`): it cannot be moved to another request.
- Ed25519 is deterministic: the signature takes no random bytes, the vectors are reproducible.
- HPKE Auth is not used: if the private authcheck key leaked, it would allow impersonating the edge (KCI).

The plaintext:

```json
{ "v": 1, "kind": "code|password|authorize|passkey|passkey_challenge|push|ping", "step": "…? (second factor)",
  "login": "…?", "secret": "…?", "tx_id": "…", "ticket": "…?", "session": "…?",
  "client_id": "…", "resource": "…?", "challenge_hash": "…?", "ip": "…", "ts": 0,
  "nonce": "<16 bytes base64url>", "device": "…?", "host": "…" }
```

`ts` is in milliseconds by the edge clock. `id` and `kind` are stored in the row's columns and are part of the AAD.

## Answer byte layout

```
key  = ctx.export("memory-authcheck response v1", 32)    — the same on the edge and in memory-authcheck
blob = v(0x01) ‖ iv(12) ‖ AES-256-GCM(key, iv, aad, pt)
aad  = id(16) ‖ tx_id ‖ nonce
```

```json
{ "v": 1, "verdict": "ok|fail|retry", "person_id": "…?",
  "session": { "secret": "…", "expires_at": "…", "mfa_level": "…", "auth_time": "…" },
  "grant_id": "…?", "ticket": "…?", "mfa_level": "…?", "next": "code|password|consent|login", "retry_after_ms": 0 }
```

The HPKE sender context lives in the memory of `edge-auth` only until the answer (≤ `edge.login_check_timeout_sec`); a process restart → the waiting requests get `retry`.

### Byte details (from the vectors)

The implementation is `@memory/wire` (`packages/wire/src/common/login-check.ts`); the maintainers' test vectors cover every kind 1–7 (they are not part of this repository).

- `id` in the AAD of the request and the answer is the 16 bytes of the uuid of the `login.checks` row; a uuid is accepted only in canonical form: lower-case hexadecimal with hyphens.
- The answer AAD = `id(16) ‖ UTF-8(tx_id) ‖ nonce(16 raw bytes)`: `nonce` is the 16 bytes themselves, not the base64url text from the request plaintext.
- `tx_id` is `[A-Za-z0-9_-]{16,128}`. The ends of the AAD concatenation have a fixed length, so it is unambiguous.
- The plaintext is JSON in the field order of the contract. An unknown field is refused; the error text holds only `unknown_field`, without the key name.
- `sealLoginCheck` takes random bytes in order: first `nonce` (16), then `ikmE` (32) — so the vectors are reproducible. The Ed25519 signature takes no random bytes.

## Deadlines and check order at `memory-authcheck`

1. Parse `v`, `kid`. An unknown `kid` → no answer, the alert "request for the wrong key".
2. `open` with the AAD. An error → no answer, the alert "the request did not decrypt".
2a. The signature: `pt` is not shorter than `2 + 64 + 2` bytes, `skid` is in the anchors (`edge_auth_sign_keys`) with its `not_after` in the future, `sig` is valid. Otherwise → no answer, the high alert "request without a sign-in signature" (`request_unsigned`); no AD bind, no budget spent, no row in the one-time `nonce` table. The JSON is not parsed before the signature check.
3. `ts` not older than 30 s and not younger than −5 s, otherwise `retry` and the alert "edge clock".
4. `INSERT INTO login_check_nonces … ON CONFLICT DO NOTHING`; a conflict → no answer, the high alert "repeated request".
5. The sign-in link (section "Sign-in links"), then "closed when unknown", budgets, AD, the factor, the grant — by the
   access rules of the internal server.

The `login.checks` row is deleted 60 s after the answer, or after 30 s if nobody took it. The edge keeps ≤ 200 waiting requests.

## [1e]

The password sign-in, the second revision of the request. The byte layout is above, unchanged; added: the request signature, the fields of the kinds `password` and `authorize`, `purpose`, `retry_scope` and the size limits.

### Request fields by kind

The plaintext is strict: an unknown field, a field of another kind or a value outside a limit → the request is rejected without an answer, with an alert. The schema is `login-check.request.schema.json`; the check in code is `validateRequestPayload` (`@memory/wire`); both are compared through the vectors.

| Field | `password` | `authorize` | Limit |
|---|---|---|---|
| `v` = 1, `kind`, `tx_id`, `client_id`, `ip`, `ts` (ms), `nonce` (16 bytes base64url), `host` | yes | yes | `tx_id` — `[A-Za-z0-9_-]{16,128}`; `client_id` — as in the anchors (≤ 64); `host` ≤ 253 plus port |
| `login` | yes, normalized (below) | no | ≤ 254 |
| `secret` | yes, the password as the person typed it | no | 1…1024 bytes of UTF-8: the edge cuts the form at 1024 bytes and does not send an empty password; inside, more than 256 characters → `fail` without an AD bind |
| `purpose` | yes: `login` \| `account` | no | — |
| `ticket` | optional (second factor) | no | printable ASCII ≤ 512 |
| `session` | no | yes: the secret of the cookie `__Host-mls` | 43 characters base64url (32 bytes) |
| `resource` | no | yes | `https://…`, ≤ 2048 |
| `challenge_hash` | no | yes: base64url SHA-256 of `code_challenge` | 43 characters |
| `device` | optional | optional | printable ASCII ≤ 512 |

There is no separate kind for `<sign-in>/account`: it is `password` with `purpose: "account"`. The kind `code` gets `fail` where the second factor is not served; the kinds `passkey`, `passkey_challenge`, `push` get no answer, with the alert "unknown kind". Their fields are defined when they are offered; until then the general rules above apply to them.

### Answer

```json
{ "v": 1, "verdict": "ok|fail|retry", "person_id": "…?",
  "session": { "secret": "…", "expires_at": "…", "mfa_level": "…", "auth_time": "…" },
  "grant_id": "…?", "ticket": "…?", "mfa_level": "…?", "next": "consent|code|password",
  "retry_after_ms": 0, "retry_scope": "one|all" }
```

- `person_id`, `session`, `grant_id` — only with `ok`; `session.secret` is 43 characters of base64url (the edge later sends this same value in `authorize`). With `fail` and `retry` the answer does not name the person: a refusal for a known login must not reveal that this person enabled "Access from outside" (a captured edge signs requests itself).
- `retry_scope` — only with `retry`. `retry_scope: "all"` — the service asks the edge to consider the check unhealthy for `retry_after_ms` (a pause, the shared bind limit, the directory unreachable): this way the edge learns about a pause at once, not through `edge_meta`. With `all` the field `retry_after_ms` is required and at least 1: without a deadline the edge does not know when to try again. `one` (or no field) — only this request.
- `retry_after_ms` (0…600000) — how long to wait: with `retry` — until a repeat, with `fail` — the pause before the next attempt (kind `code`). With `ok` the field is absent.
- `purpose: "account"` + `ok` → only `person_id`, no session is created.
- The schema is `login-check.answer.schema.json`.

### Size limits

A sealed request ≤ 4096 bytes, an answer ≤ 2048 bytes (`MAX_REQUEST_BLOB_BYTES`, `MAX_ANSWER_BLOB_BYTES`; the columns `login.checks.blob` and `answer` have the same limits). The bridge checks the limits (413). The edge does not seal a request above the limit: such a request is a `fail` on the edge itself.

### Login normalization

`normalizeLogin(raw, domain)` in `@memory/wire/common` is shared by the edge and `memory-authcheck`: trim spaces → NFC → lower case → NFC again (a lower-case letter with a diacritic may have a precomposed form: `T` + U+0308 → `ẗ`; without the second NFC the normalization is not idempotent) → refuse control and invisible characters (`\p{Cc}`, `\p{Cf}` — the same set as the sign-in through Keycloak) → no `@` and a `domain` is set → append `@domain` → check `^[^@\s]{1,64}@[^@\s]{1,189}$`. A refusal is `null`: the edge answers the person "could not sign in" after the floor and sends no request. In a request `login` is always normalized already: normalizing it again changes nothing.

### Login secret hashes

Inside, not the secrets but their SHA-256 are stored — of the **ASCII bytes of the base64url text**, as the secret travels in the request and the answer, not of the decoded bytes (`loginSecretHash`, `@memory/wire/common`):

- `grant_id` — 16 random bytes, base64url without "=" (22 characters) → `edge_grants.grant_hash`, `oauth_connections.grant_hash`; `edge_accept_connection` (`09-external-access.sql`) computes it the same way from the `grant_id` of the event `connection_created`;
- the sign-in session secret (`session.secret`, cookie `__Host-mls`) — 32 random bytes, base64url (43 characters) → `login_sessions.secret_hash`; authcheck finds the session of an `authorize` request by it.

### Vectors

- One vector for every kind 1–7 (`ping`: see "Liveness signal"), now with a signature.
- Requests and answers of the password sign-in: `password` (sign-in: `ok`, `fail`, `retry` for all; `account`: `ok`), `authorize` (`ok`, `retry` for one request).
- Requests authcheck rejects at the signature step: no signature (sealed with the public key from the anchors, bypassing the edge), a foreign signing key, an unknown and an expired `skid`, a signature from another request.

All keys are `TEST ONLY`: the authcheck X25519 key is `DeriveKeyPair(sha256("TEST ONLY authcheck kid 7"))`, the `edge-auth` Ed25519 key has the seed `sha256("TEST ONLY edge-auth sign skid 5")`. The vectors and their generator belong to the maintainers' tests of `@memory/wire` and are not part of this repository.

## [1f]

The second factor. The byte layout and the signature are unchanged; added: the request field `step`, the code-step ticket and `next: "login"` in the answer. The schemas are the same files.

### Step order

The code is asked **before** the password: e-mail → code → password. A wrong code never reaches the password check in the directory, so it does not spend the AD lockout attempts. The earlier order ("code by the ticket of the password step") is replaced by this section. The test vector of the kind `code` is a code-step request: `step: "code"`, the login and the code, no ticket.

| Mode of `mfa_policy()` inside | Edge steps | Requests |
|---|---|---|
| `off` | e-mail and password on one screen | `password` with `step: "password"` (or without `step`, the form without a second factor) |
| `optional`, `required` | e-mail → code → password | `code` with `step: "code"`; then `password` with `step: "password_ticket"` and the `ticket` from the code answer |
| `optional`, the person marked "second factor not set up" | e-mail → password | `password` with `step: "password_unenrolled"` |

The mode on the edge is `strongerMode(edge_meta.settings.mfa.mode, the anchors' mfa_mode_min)`. Inside, `memory-authcheck` takes `strongerMfa(mfa_policy(instance).mode, the mfa_mode_min of the anchors the service checked itself)`; no anchors or the field could not be read — the bound is `required` (as for the password step, `core.ts` `mfaMode()`). `mfa_policy()` (`09-external-access.sql`) uses the bound from the table of applied anchors `anchors_applied`; while there is no row (the anchors are not applied yet, the application failed, a new instance), its bound is `off`, so for the sign-in check it is only a hint: the panel, the exporter and the gateway see the mode through it, while the bound from the service's own anchors file keeps sign-in closed. A mismatch between the step and the mode inside (for example `password` with `required`) is a `fail` without a password check, the same as for any e-mail (a deviation from the step table: `retry` would reach only people who enabled "Access from outside", the edge cuts off the others itself, and the screen would reveal whose e-mail it is), and the event `mfa_step_mismatch` if the mismatch lasts longer than 5 minutes (an honest edge learns a new mode within 1–4 minutes; an episode ends after 15 minutes without mismatches).

The kind `code` requires `step`, `login` and `secret` and forbids `ticket`, `session`, `resource`, `challenge_hash`, `purpose`. `@memory/wire` neither seals nor opens a request without a step or with fields of other kinds (`login_payload`), and `memory-authcheck` does not answer it (`request_bad_payload`). The field `step` comes right after `kind` in the plaintext (the order of `REQUEST_FIELDS`).

### Request fields

| Field | `code` | `password` | Limit |
|---|---|---|---|
| `step` | `code` | `password`, `password_ticket`, `password_unenrolled`; no field — `password` | other kinds have no such field |
| `login` | yes, normalized | yes | as for the password step |
| `secret` | the code from the app (6 digits) or a recovery code | the password | as for the password step |
| `ticket` | no | only with `password_ticket`, and required with it | printable ASCII ≤ 512 |

### Answer

- A correct code: `{verdict: "ok", next: "password", ticket}` — without `person_id` and a session. The ticket is 32 random bytes (base64url); inside its SHA-256 is stored (`login_tickets.ticket_hash`, the same method as for the sign-in secrets); it lives 5 minutes, is single use, and is bound to the `tx_id` of the request **and to the person** whose code was checked (`login_tickets.person_id`).
- A password with a ticket (`password_ticket`): first the account by the request's `login` — with the same lookup as the password step, without a bind; then the live ticket of this request is looked up without spending it (none — `fail` without a bind), and it is spent by the function `login_ticket_take(ticket_hash, tx_id, person_id)` (`09-external-access.sql`) — only the ticket of this person — under the account lock right before the password bind: refusals and `retry` before the bind (a pause, the shared limit, the directory unreachable, the lock busy) spend neither the ticket nor the code. The service has no direct `UPDATE` on the ticket table. The function's answer:
  - `ok` — the password bind and a session with the ticket's `mfa_level` (`totp` or `recovery`); the session lifetime is `edge.login_session_hours`, without a factor `edge.login_session_hours_no_mfa`;
  - `none` — no ticket, it was spent, expired or belongs to another request: `fail` without a bind;
  - `other_person` — the ticket was issued to another person (the code of one account, the password of another): the ticket is spent at once (even before the lock), `fail` without a bind and the high alert `mfa_ticket_person` (`person_id` — whose password came): the edge sign-in pages never do this. Otherwise one's own code and another person's password would give a session with a factor to a person who never showed one.
- `mfa_level` in the answer is the level of the check; the edge writes it into `login.sessions` and the grant.
- `next: "login"` — for an `authorize` request: the session has no factor while the mode requires one (`required`, or `optional` for a person with a factor set up). The edge leads to a new sign-in with a code.
- A wrong code — `fail` with `retry_after_ms` (the pause before the next attempt); the code budget used up — `fail` and the event `factor_locked`.

### Edge steps

- The step of the sign-in transaction is the column `login.tx.mfa_stage` (`e02-login.sql`, registry `login.tx.mfa_stage`): no value — the first screen, `code` — the code screen, `password_ticket` — the password after a correct code (the ticket is in `login.tx.mfa_ticket` and never goes to the browser), `password_unenrolled` — the password after "second factor not set up". The e-mail of the first screen is in `login.tx.mfa_login` (malformed — empty: the code step refuses, the screens are the same).
- The code screen is shown after the e-mail screen for any address, without a request inside and without a database lookup; the `code` request leaves only from the code screen. A wrong code, a foreign or unknown e-mail, no factor, the code method not working right now (no key version or factor core, the budget row or the account lock busy for longer than 300 ms), sign-in closed from inside (`edge.login_enabled`, "closed when unknown"), any database failure after the request was parsed — all give the same answer `fail` with `retry_after_ms` and a return to the e-mail screen with a common text (the code step reaches inside only for people who enabled "Access from outside", and any other answer would reveal whose e-mail it is). `retry` at the code step is only `retry_scope: "all"` (a sign-in pause): it is the same for any e-mail.
- A `retry` answer at the code step and at the password steps keeps the person on the same screen: before the bind the ticket is not spent. A spent ticket (the connection to the directory broke during the bind itself) gives `fail` on the next submission and a return to the e-mail screen.
- The answer time of the code step must not reveal the e-mail: `edge.login_step_floor_ms` (the common step floor) is not less than the p99 time of the code step inside plus `CODE_STEP_WAIT_MS` (300 ms — the wait limit for the account lock and the budget row). Below that, a `fail` for a person who enabled access, with a busy lock or a slow check, arrives later than the floor while a foreign e-mail gets it exactly at the floor.
- The page `<sign-in>/account` follows the same steps (requests with `purpose: account`).
- The mode changed while the person is on a screen: the edge step follows the mode at the moment the form is submitted; `memory-authcheck` decides a mismatch with its own mode (the table above). After "not set up" the mode became `required` — from the password screen the edge sends no request and returns to the first screen with "try again later".

### Checks beyond the step table

- The code of account A, then `password_ticket` with the same `tx_id`, the login and the password of account B — `fail`, 0 binds, the ticket spent, the alert `mfa_ticket_person`.
- An anchors file with `mfa_mode_min: required`, `anchors_applied` empty, the setting `off` — `step: password` gets `fail`, 0 binds, the mismatch is in the service log (the event `mfa_step_mismatch` if it lasts longer than 5 minutes).
- The kind `code` without `step`, with `ticket` or without `login` — `request_bad_payload`, no answer.

### Liveness signal (kind `ping`)

The edge learns about a failure of the check path (the bridge, `memory-authcheck`, a pause or a directory failure inside) from the outcome of requests, while a password or code request is sent only by a person who enabled "Access from outside": the edge refuses the others itself. Without a signal of its own the refusals during a failure would differ — a common refusal for the others and "try again later" for those who enabled access. Therefore:

- While sign-in is open (the edge is enabled from inside and `edge.login_enabled`), `edge-auth` sends a request of the kind `ping` every 3 s — at most one at a time. The path is the same as for the others: the signature, `login.checks`, the bridge, the one-time `nonce` inside. The bridge takes `ping` from the queue first (`login_checks_take`, `e02-login.sql`): it does not wait behind slow password steps. The edge schema with kind 7 is version 4 (`e01-replica.sql`, `EDGE_SCHEMA_VERSION`): an edge or bridge build without `ping` on a new database, or with it on an old one, answers `edge_off` instead of "unhealthy" with no clear reason.
- The fields of `ping` are only the common ones: `v`, `kind`, `tx_id` (random, `ping-…`), `client_id` = `edge-auth`, `ip` = `127.0.0.1`, `host` = `localhost`, `ts`, `nonce`. Fields of people and secrets (`step`, `login`, `secret`, `purpose`, `ticket`, `session`, `resource`, `challenge_hash`, `device`) are absent: such a request is `login_payload` / `request_bad_payload`. `client_id` and `host` of `ping` are service values: `memory-authcheck` does not compare them with the anchors.
- The `memory-authcheck` answer involves no person's directory entry, budgets or locks. `retry` with `retry_scope: "all"` while there is a reason inside to answer "try again later" to everyone: a sign-in pause (`auth_pause`; until its end, an open-ended one — 10 minutes), the shared directory limit used up (`edge.global_binds_per_min`; 10 s), the PDC unreachable (`pdc_unreachable` — set by the password step or by the probe; 30 s), the service database did not answer (1.5 s). Otherwise `{verdict: "ok"}`. While the PDC is considered unreachable, the service itself checks it in the background, at most once every 30 s, by the same path as the password step before reading the account: the address from `ldap.servers` and the PDC emulator role through the service account (no person's password). It answered and holds the role — the sign is cleared, the next `ping` gets `ok`; the role is elsewhere or not visible — `pdc_not_emulator`: the password step answers everyone who enabled access with the common refusal. Steps 1–4 of "Deadlines and check order" apply as to all kinds (a wrong `kid`, the signature, the clock, a repeated `nonce` — no answer or `retry`).
- On the edge:
  - no answer to `ping` for longer than the step floor (`edge.login_step_floor_ms`) — the "unhealthy" sign `stalled` while there is no answer; nothing by `edge.login_check_timeout_sec` — `timeout` (2 minutes, as for any request);
  - `retry` (any scope) — "unhealthy" until the next `ping` gets `ok`; the hold lasts at least `retry_after_ms` and at least two signal periods plus the answer deadline: otherwise there would be a window between the end of the hold and the next answer in which the answers would differ again. A deadline from the answer to a password request does not clear the `ok` of a `ping`;
  - `fail`, or `ok` with fields of people — `answer_bad`;
  - the `ping` was not written to `login.checks` (a database without kind 7, read only) — `store`, until the next `ping` is written: a probe write with kind 1 does not clear this sign; the event `oauth_store_failed` is raised on a change, not on every signal.
  While a sign is set, every sign-in step gets "try again later", whether the person enabled access or not.
- Known limit: a failure that starts between two signals is noticed by the edge within 3 s plus the floor. An unreachable directory is learned by `ping` from the first password request of a person who enabled access, or from the probe: that first request during the failure is distinguishable, after that sign-in is closed for everyone until the PDC answers the probe. If the directory answers the service bind and the role but reading the account still fails, the first request after each successful probe (at most once every 30 s) is distinguishable again, as it was before the liveness signal.

## [S2-3]

The kind `push` and the levels `radius_otp` and `push` are reserved and not offered yet.

## [4]

The consent version of an `authorize` request (`calls.md`, "Consent version 2").

| Field | `password` | `authorize` | Limit |
|---|---|---|---|
| `consent` | no | optional: the consent version the person was shown — `1` reading, `2` reading and writing | the integer `1` or `2` |

- The field stands after `challenge_hash` in the field order (`REQUEST_FIELDS`). Absent — version 1, as before.
- `memory-authcheck` writes the version on the one-time grant (`edge_grants.consent_version`) and refuses version 2 while writing from outside is off inside; the connection takes its version from the grant, never from the edge's event.
- On any other kind the field is a field of another kind: `login_payload` / `request_bad_payload`, no answer.
- Vector: `login-check-1e-authorize.json`, `authorize_consent_2`.

## [5]

The kinds `passkey`, `passkey_challenge` and the level `passkey` are reserved and not offered yet.

## Sign-in links

Every external route lives under a secret link (`links.md`). The requests of the kinds `password`, `code` and
`authorize` carry the link they came through; the clear code of a link is never a field of a request.

| Field | `password`, `code`, `authorize` | `ping` | Limit |
|---|---|---|---|
| `link_id` | the id of the link (uuid) | no | canonical lower-case uuid |
| `link_kind` | `personal` (path `/k/`) or `team` (path `/t/`) | no | — |

- Both fields are required on `password`, `code` and `authorize` and forbidden on `ping`. With
  `link_kind: "personal"` the kinds `password` and `code` carry no `login` (the person is the link's); with `team` they
  carry it as before. The fields follow `host` in the plaintext order (`REQUEST_FIELDS`).
- The wire schema and `validateRequestPayload` refuse a `password`, `code` or `authorize` request without the two
  fields (`login_payload`), on the edge before sealing and inside after opening. `memory-authcheck` also answers
  `fail` to such a request, with no directory read and no budget spent.
- Inside, in step 5 of "Deadlines and check order", right after the host and program check and before anything else of
  the kind: the link exists in
  this installation, is `active` and of the stated kind; a team link's client kind (`clients[].kind` of the anchors,
  by the request's `client_id`) equals the client kind of the link. Otherwise `fail`: no directory read, no budget,
  no slot of the shared directory limit, nothing counted for spray detection; a kind or client mismatch also raises
  the high alert `link_binding` (an honest edge never sends one).
- Personal link: the person is the link's; the request's account is that person's directory account. Team link: the
  login as before.
- Through a team link the edge does not refuse a typed login itself: every `password` and `code` request whose login
  has a valid shape goes inside, also for a login the edge's copy does not know or a person without "Access from
  outside", after the edge's own address and login limits and its waiting slot. Inside, such a login is refused with
  no directory read, no budget and no slot of the shared directory limit, and the refusal is counted on the link (below);
  the answer is the common `fail`, the same as for a wrong password. What the sections above say about the edge
  refusing people who have not enabled access itself holds for a personal link (whose person has no access) only.
- `password` with `ok` binds the sign-in session to the link (`login_sessions.link_id`); `purpose: "account"` checks
  the link the same way. `authorize` is refused unless the session was made through the same link; the grant carries
  the link id (`edge_grants.link_id`), and the connection made from the grant carries it too
  (`oauth_connections.link_id`, `edge_accept_connection`).
- Counting and freezing (`links.md`, section 8): a wrong password that reached the directory through a personal link
  is counted on the link; at the person's day budget the link is frozen and the person gets the notice `link_frozen`.
  Through a team link every refusal the caller's input caused is counted (unknown login, no access, wrong password,
  spent budget, an account the directory refuses, a decoy account, an administrator without a security key); over `edge.team_link_failures_per_hour` or
  `edge.team_link_failures_per_day` the link is paused for `edge.team_link_pause_min` minutes (new sign-ins
  refused, connections keep working) and the alert `team_link_paused` goes to the administrators. Only the database
  function `login_link_failure` counts, freezes and pauses, and `login_link_pause_expire` ends pauses whose time is
  over; the service can neither read a code hash nor unfreeze.

## [S3] Without a directory: the password for agents

The signed edge anchors say where the outside password is checked (`password_source`, `anchors.schema.json`): absent or
`directory` — everything above, unchanged; `agents` — the installation has no company directory and the outside
password is the person's **password for agents**: made by the product (20 symbols of a 32-symbol alphabet without
look-alikes, about 100 bits from the system's random source, shown as `XXXXX-XXXXX-XXXXX-XXXXX`), shown only to its owner
in the workplace, and good only for the sign-in from outside. The byte layout, the kinds, the fields and the answers do
not change; `memory-authcheck` chooses the check by the variant of the anchors it verified itself, and the edge does not
know which one is in force.

- **The password of the variant.** The `secret` of a `password` request is compared, at most once per request, with the
  verifier of the person's password for agents (`authcheck_agent_verifier`, one row of one person, only while the person
  may sign in from outside); the typed text is normalised first (upper case, spaces and hyphens dropped). Nothing reaches
  a directory: no bind, no PDC, no lockout policy, no decoys. A person with a verified active directory identity is
  refused (`fail`). The workplace password is never an outside password: typed at the sign-in from outside it is a wrong
  password like any other, and the password for agents is refused at every workplace sign-in.
- **The factor is always required.** The mode inside is `required` whatever `edge.mfa_mode` and the anchors' `mfa_mode_min`
  say (the edge shows the code screen accordingly): e-mail → code → password, the password only with `step:
  "password_ticket"` and the ticket of the code step. `password` and `password_unenrolled` steps are `fail` without a
  verifier read, as any step that does not match the mode (section [1f]). A person without an active factor cannot sign
  in from outside; the factor is set up in the workplace after a fresh sign-in.
- **Order.** The ticket, the sign-in pause, the shared limit, the account lock and the budget come before the verifier
  read, and one attempt is reserved before it: a stranger with a company address and an e-mail causes no verifier read.
  The lock and the budgets are kept under a key derived from the instance and the person (never the person id); the
  budget is the settings alone (`edge.password_failures_per_window` within `edge.password_window_min`,
  `edge.password_failures_per_day`).
- **The 256 limit is untouched.** The rule of the field `secret` above (1…1024 bytes from the edge; inside, more than 256
  characters → `fail` without a directory bind) stays the directory variant's, word for word. In `agents` an input that
  is not 20 symbols of the alphabet once normalised (longer than 64 characters included) is a wrong password, counted as
  one — no early answer that would tell a malformed input from a wrong one.
- **Account state.** A session is issued only while the person's access row is on and its account state was confirmed
  no longer than `edge.ad_state_max_age_hours` ago; without a directory the local sweep of `memory-authcheck` confirms it
  (and an administrator's admission in the panel confirms it at once).
- **Renewal.** A new password for agents ends every outside session, grant, ticket and connection of the person in the
  same transaction; a sign-in racing the renewal either ends before it (and its session is ended by it) or is refused
  as a wrong password.
