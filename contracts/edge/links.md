# Sign-in links (external access behind a secret link)

Every route of the external server lives under a secret link. Without a valid link the host answers "not found" to
everything: no sign-in page, no metadata, no hint that it serves a memory. This file is the contract of the link:
its kinds, format, states, what binds it, the routes under it, the uniform refusal, logging, budgets and freezing,
what dies with a link, and the codes. The machine-readable parts are `link.schema.json` (the code, the exported row),
`login-check.request.schema.json` (the link fields of a sign-in check), `bridge-api.yaml` (how a link reaches the
edge) and `export-whitelist.json` (the replica table).

Words: **inside** is the internal server; **the edge** is the external server; **the code** is the secret part of a
link; **the link id** is its public identifier (a uuid, not a secret).

## 1. Kinds

| | Personal link | Team link |
|---|---|---|
| Kind value | `personal` | `team` |
| Path prefix | `/k/<code>` | `/t/<code>` |
| For | a program each person configures alone (only where the installation turns personal links on) | a connector added once for a whole organisation, or — a company link — an agent each employee sets up alone with the address the workplace shows |
| Issued by | the person, in the workplace | a memory administrator in a personal session, in the panel; a company link also by the product, once per client kind (section 17) |
| Bound to | one person | one client kind; optionally a list of source networks |
| Sign-in page | password only; the person is fixed by the link and is never shown | login and password |
| A leak gives | attempts at one person's password, inside that account's budget | attempts at any group member's password, inside the account, address and spray budgets, for a holder of the link |
| Reissue | the person | the administrator |
| Live links | at most one per person | any number, each with a name; at most one company link per client kind |

A team link has one more property, `staff_visible` (default `false`):

- `false` — an **organisation connector**: the clear link is shown once to the administrator, who pastes it with a
  client id of its kind into the assistant's organisation settings; it is stored nowhere. Employees see only its name.
- `true` — a **company link**: its code is also kept inside, sealed with the settings keyring (section 2), so that the
  workplace shows every employee whose external access is on the address and the ready command for that kind of agent.
  It is set at creation or at reissue only (the only moments the code is known); it can be switched off later, which
  wipes the sealed code, but never on again without a reissue. A second live company link of the same client kind is
  refused (`team_link_staff_exists`), whether by creation, reissue or a change of kind.

What a leak of a company link gives: the address is known to every employee and sits in their agents' settings — "not
public", not "secret". A holder without an account can only try passwords within the account, address and spray
budgets, and can make the link pause new sign-ins for everybody for `edge.team_link_pause_min` (section 8); working
connections go on. The cure is a reissue, after which every employee copies the new command. With the second factor
required a leak gives no access.

Personal links are an option of the installation, off by default (`edge.personal_links`, section 16). While it is off
the workplace issues and reissues none (`403 personal_links_off`); links issued earlier keep working until they end by
the rules below or an administrator revokes them (`POST /api/v1/admin/external/people/:id/link/revoke`, section 13; in
the panel — **External access**, **Colleagues**, **Revoke personal link**).

A person may sign in through a link only when the installation lets that person sign in from outside (an
`external_access` row that is on). The link decides whether the sign-in page can be reached at all and, for a personal
link, whose password is asked. It never replaces the password.

## 2. Code, hash, identifiers

- The code is 32 bytes from the system random source, generated inside, written as base64url without padding:
  43 characters of `[A-Za-z0-9_-]`. Nothing outside the internal gateway generates a code.
- Stored and exported is only `code_hash` = SHA-256 of the 43 ASCII characters of the code (the same rule as the
  other one-time sign-in secrets, `loginSecretHash`), 32 bytes. The hash is computed by the gateway; no database
  function ever receives the code (a bind parameter can reach the database log through `log_statement`,
  `log_min_duration_statement` or an error report).
- The one exception is a company link (a team link with `staff_visible`, section 1): inside, its code is also kept
  sealed with the settings keyring — `code_sealed` (AES-256-GCM `{ct, iv}`, the form of secret settings) and
  `code_sealed_kid` (the key id) of its row. The gateway seals it with the current key; the database receives the hash
  and the sealed value only, never the clear code. What is sealed is the tagged value `{"login_link_code": <code>}`,
  never the bare code: a value opens as a code only when it is a plain object with exactly that key and a code as its
  value, so no other value sealed with the same keyring (a secret setting of the same shape, a connector secret) is
  ever answered as an address. An organisation connector's code is sealed in no form: neither creation nor reissue
  sends a sealed value for it, with one rare exception — a reissue without `staff_visible` of a company link that is
  switched off for employees between the gateway's read and the reissue (two administrators within milliseconds) sends
  the sealed new code as a statement parameter, and the database drops it: it is not stored and not answered. The sealed value is present exactly while the row is a live company
  link (it is wiped by a switch-off, a reissue, a removal and every revocation); it is never exported, never in the
  edge whitelist or the bridge's link call, never in a log line, an audit event, a notice, an e-mail or an error text.
  Only the gateway opens it: to answer `GET /api/v1/me/external/agent-addresses` (section 13), the one answer that
  carries the address, and to say whether an address can be given (`has_address` of `GET /api/v1/me/external`,
  `address_available` of the panel list), which carry no part of it. A rotation of the settings keyring re-seals it
  with the secret settings, the tag included.
- The clear code exists in these places only: the answer of the issue or reissue call (once), for a company link also
  the answer of `GET /api/v1/me/external/agent-addresses` to a signed-in employee (section 13), the configuration of
  the program that holds the link, requests on the wire between that program or browser and the edge, and the answers
  of the MCP endpoint under the link to the program that holds it (the addresses of originals, the skill address in
  `initialize`, `public_base_url` of `memory_me` are built from the prefix of the request they answer), and so the
  context of that program's model, and for a company link the workplace page that shows it to the employee (never
  cached or kept by the workplace). It is never
  written in clear to a database (the sealed form above is the one stored form), a queue, a log line, an audit event, an alert, a notice or an e-mail, inside or on the edge,
  it is never a parameter of a database statement, and it never travels inside a sign-in check request.
- The link id is a uuid given at issue. It names the link everywhere a name is needed: sign-in checks, grants,
  connections, tokens, the export, logs, events.
- The link URL shown at issue is the MCP address of the link: `https://<mcp host>/k/<code>/mcp` or
  `https://<mcp host>/t/<code>/mcp`, where `https://<mcp host>/mcp` is the resource of the anchors.

## 3. States

| State | Meaning | How it is entered | How it is left |
|---|---|---|---|
| `active` | the link answers | issue, reissue (the new link), unfreeze of a team link, the end of a pause | pause, freeze, reissue, removal |
| `paused` | team link only: no new sign-in through it — every sign-in check is refused as through a missing link, and an authorization code issued before the pause is not exchanged while it lasts (`temporarily_unavailable`, the code is not spent); its connections and tokens keep working | automatically by the sign-in check over a team link's failure thresholds (section 8) | by itself after `edge.team_link_pause_min` minutes (the hourly count starts again, the day count stays); unfreeze by the administrator; a freeze, a reissue or a removal |
| `frozen` | the link answers as a missing one; its connections are suspended, not revoked | a personal link: automatically by the sign-in check (section 8); a team link: only by the administrator | personal: only by a reissue; team: unfreeze by the administrator, or a reissue |
| `revoked` | the link is dead for good | reissue (reason `reissued`), removal of a team link or an administrator's revocation of a personal link (`removed`), the person's access ending — deactivation, the directory sweep switching external access off because the account is gone, disabled or expired or left the sign-in groups, or a switch-off for a suspected compromise or a changed directory account (`access_off`) | never |

A revoked row is kept (hash, times, reason) so that a late event for it can be told from an unknown one; it is never
made active again. A code is never reused: a reissue always draws a new one.

## 4. What binds a link

- **Personal:** `person_id`. A sign-in check through it authenticates that person or nobody. A login string is not
  accepted with a personal link, in any request kind (the request is malformed, section 9).
- **Team:** `client_kind` (one of the client kinds of the anchors) and, optionally, `source_networks` (0…64 networks
  in CIDR form; IPv4 prefix 8…32, IPv6 prefix 16…128, no host bits). One rule for networks everywhere: a network is
  written as the pattern `$defs.network` of `link.schema.json` requires (an IPv4 network of four dotted parts; an IPv6
  network in lower-case hexadecimal, without an embedded IPv4 part such as `::ffff:192.0.2.0/120`). The gateway
  refuses any other text with `link_networks`, and the database function refuses it too and refuses a network whose
  printed form would not match the pattern, so no stored row can be refused by the bridge. Only clients of that kind, with their redirect
  addresses from the anchors, may use the link. The protection of a team link is the secrecy of its code: a scanner
  or an outsider who does not hold the link reaches nothing. The source networks are an extra the administrator may
  add where the vendor of the hosted assistant publishes stable address ranges: when the list is not empty, every
  route except the browser routes answers "not found" to a source outside the networks. An empty list (the default)
  sets no source rule. The product ships no vendor addresses and never fills the list by itself; the panel says next
  to the field that a vendor may change its ranges without notice and that a stale list cuts the connector off.
- Changing the client kind of a team link revokes the connections made through it. Changing the networks takes
  effect on the edge with the next export and revokes nothing.

## 5. Routes

`P` is the prefix of a valid link: `/k/<code>` or `/t/<code>`. `B` marks a browser route (opened by a person's
browser, so the source-network rule of a team link does not apply to it).

### 5.1 Under the prefix

| Process | Method and path | Notes |
|---|---|---|
| edge-mcp | `POST P/mcp` | MCP endpoint. A valid link without a valid token: `401` with `WWW-Authenticate: Bearer resource_metadata="https://<host>/.well-known/oauth-protected-resource<P>/mcp"` |
| edge-mcp | `GET, DELETE P/mcp` | a valid active link without a valid token: `401` with the same `WWW-Authenticate` as `POST` (a client may open with an unauthenticated `GET` and expect the challenge); with a valid token: `405`, `Allow: POST` |
| edge-mcp | `GET /.well-known/oauth-protected-resource<P>/mcp` | protected-resource metadata (RFC 9728 path insertion): `resource` = `https://<host><P>/mcp`, `authorization_servers` = [`https://<host><P>`]; for a team link of a root-discovery kind (5.2) `authorization_servers` = [`https://<host>`] |
| edge-mcp | `GET, HEAD P/api/v1/skill/…` | the signed skill files |
| edge-mcp | `GET, HEAD P/api/v1/originals/<signed name>` | originals by signed name; the tool answers build these addresses from the prefix of the request they answer |
| edge-auth | `GET /.well-known/oauth-authorization-server<P>` | authorization-server metadata (RFC 8414 path insertion); issuer `https://<host><P>` |
| edge-auth | `GET /.well-known/openid-configuration<P>`, `GET P/.well-known/openid-configuration`, `GET P/.well-known/oauth-authorization-server` | the same document at the two OpenID path forms and at the path-appended form some clients try |
| edge-auth | `GET P/oauth/authorize` | B |
| edge-auth | `POST P/oauth/login`, `POST P/oauth/consent` | B; sign-in and consent pages |
| edge-auth | `POST P/oauth/token`, `POST P/oauth/revoke` | |
| edge-auth | `POST P/oauth/register` | a lookup, never a new client: the anchors' `client_id` of the one enabled client with the anchors field `registration` whose redirect rules match every requested address (a team link: only clients of the link's kind); several — the one whose `registration.names` holds `client_name` (trimmed, case-folded); otherwise "not found". JSON body; nothing is stored; the name is never stored, echoed or shown. The link's metadata names `registration_endpoint` only when such a client exists |
| edge-auth | `GET P/account`, `POST P/account/login`, `POST P/account/revoke` | B; the page of one's own connections |

The issuer of a link is `https://<host><P>`, so `authorize` and `token` under the prefix need no `resource` to know
the link; when `resource` is sent it must equal `https://<host><P>/mcp` byte for byte, otherwise "not found".

### 5.2 Root fallback

For a client kind whose row in the anchors says `discovery: "root"` (a client that looks for authorization-server
metadata only at the host root):

| Method and path | Served when |
|---|---|
| `GET /.well-known/oauth-authorization-server`, `GET /.well-known/openid-configuration` | at least one active team link of such a kind exists and the source passes its source rule (a link with an empty network list passes every source); issuer `https://<host>` |
| `POST /oauth/token` | `resource` equals the MCP address of an active team link of such a kind and the source passes that link's source rule |
| `POST /oauth/revoke` | the token belongs to a connection of an active team link of such a kind and the source passes that link's source rule |
| `GET /oauth/authorize` (B) | `resource` equals the MCP address of an active team link of such a kind, and `client_id` and `redirect_uri` belong to a client of the link's kind |
| `POST /oauth/login`, `POST /oauth/consent` (B) | the request continues a sign-in transaction that such an `authorize` started |

The root forms answer at all only while some enabled anchors client has `discovery: "root"`; the built-in TLS front
routes the bare paths only when setup turned `EDGE_ROOT_DISCOVERY` on (setup writes it from the anchors; off by
default). Until a root request has established its link, every refusal is the uniform "not found" (section 6): no
address-limit, content-type, parameter, client or Origin answer comes before it.

There is no root registration: clients send `resource` on `authorize`, `token` and refresh but never on registration,
so a registration at the root could not know its link. A client kind with `discovery: "root"` is therefore a
pre-registered kind; registration exists only under a link's prefix (5.1), where the anchors allow it for the link's
client kind.

The root fallback exists for team links only. A personal link is always used through its prefix; a client kind that
cannot discover a server under a path cannot hold a personal link. Root protected-resource metadata is never served:
it could not name a link.

What the root fallback costs: while a team link of such a kind is active and has no source networks, the root
metadata document is readable by anybody, so the host shows that an authorization server lives there. The sign-in
page stays unreachable without the link (`authorize` demands the link's `resource`), and no route accepts a
password without it. The root document names endpoints only: no installation name, no client list, no link. An
installation that wants the host silent either uses client kinds that discover under a path or fills the source
networks. The panel states this next to a team link of a root-discovery kind. The product makes such a link by itself
(section 17) only while a second factor is required for everyone and keeps it live only under that mode: the mode
cannot drop while it is live, and the panel unblocks or reissues it, or gives a product-made link such a kind, only
under that mode. So under a lower mode only a link an administrator made by hand opens the root forms.

### 5.3 Everything else

Every other path, and every path above for a request that fails its condition, gets the uniform "not found"
(section 6). `GET /api/v1/health` and the root routes (`/mcp`, `/oauth/…`, `/account`,
`/.well-known/oauth-protected-resource[/mcp]`) are "not found" for everybody.

### 5.4 Page language and the language switch

The sign-in pages (the B routes) are shown in one of five fixed languages: `en`, `ru`, `de`, `es`, `fr`. Per
request, the first that applies:

1. the person's choice: the cookie `__Host-mll`, when its value is exactly one of the five codes;
2. the installation's language, when `Accept-Language` names it with a weight above 0;
3. the language of the highest weight in `Accept-Language` that is one of the five (the first one on a tie);
4. the installation's language;
5. English.

The external part does not receive the installation's language yet (the settings it reads are pinned in the signed
anchors), so steps 2 and 4 do not apply and a page without a choice or a matching header is English. Nothing else of a
request depends on the language: status, headers other than the style hash of the CSP, cookies, redirects, log lines
and the JSON answers (metadata, token, revoke, registration) are the same in every language.

Every page but the return link (the link back to a program after consent) and a page without a step at the root
fallback (below) ends with the switch: a `nav` labelled
"Language" in the page's language that lists the five languages by their own names, the current one as text, the
others as buttons of one `POST` form. There is no script and no new route: the form posts to an existing B route under
the request's own link (`P/oauth/login`, or `P/account/login` on `P/account`; the bare path at the root fallback),
with the field `lang`. A form with the field `lang` is never a sign-in step: no password, code or decision is read,
nothing goes inside, no sign-in limit is counted and the transaction does not move. The answer, never a redirect:

| The form carries | The answer |
|---|---|
| the CSRF of this browser's transaction made through this link, at a step this route shows; no `Origin` or the own one | the same step again (the screen of the transaction's stage, consent, the list) in the chosen language |
| no CSRF, the code of a page without a step (`link_invalid`, `login_retry`, `login_disabled`, `account_revoked`, `account_disabled`); no `Origin` or the own one; `P/oauth/login` only | the same text again in the chosen language |
| anything else | "the sign-in link is wrong" (`400`), in the request's language, without a cookie |

A foreign `Origin` is refused by the edge-core hygiene (`403`) before the route; `Origin: null` falls in the last row.

The choice is remembered only with one of the first two answers and only when `lang` is exactly one of the five
codes: `Set-Cookie: __Host-mll=<code>; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=31536000`. `Path=/` is what
the `__Host-` prefix demands, and one host serves every link, so the choice holds for every link of the host; the
value is a language, not a secret, and a year keeps it between sign-ins. The switch takes the per-address limit of
the pages (`authorize_per_min`) and answers at the step floor (`login_step_floor_ms`) like a sign-in step. At the root
fallback a page without a step carries no switch: the root answers a form only when it continues a root transaction,
so nothing there could answer it; the page still follows the cookie and `Accept-Language`.

## 6. The uniform "not found"

One function per edge process produces it. It is the same answer the process gives to a path it has never heard of:
status `404`, `Content-Type: text/plain; charset=utf-8`, `Cache-Control: no-store`, the body `Not Found` and a newline,
no cookie set or cleared, no `WWW-Authenticate`, no redirect, and no header that marks the product, the build or the
process (`routes.yaml` carries no marker; its generator refuses one). The built-in TLS front answers the same bytes for a
path it does not route and replaces an upstream `404` with them, so one host has one "not found" and nothing in it
tells an outsider what the host serves. It is given, indistinguishably, when:

1. the path carries no link, or the segment is not 43 characters of the alphabet;
2. no link has that code hash, or the prefix letter does not match the link's kind;
3. the link is frozen or revoked, or paused on a browser route or registration;
4. the link is a team link with a non-empty network list and the source is outside it (not on browser routes);
5. the link is a team link and the client is not an enabled client of its kind (unknown, disabled, blocked or of
   another kind), at authorize and token, or the redirect address is not that client's;
6. a `resource` parameter does not equal the link's MCP address;
7. the route does not exist for that link (registration where no client can be found by it); every refusal of the
   registration route is this answer.

Checks that identify the responding component compare the response bytes and, when necessary, contact the process
directly on its own port inside the installation.

**Timing class.** For every request whose path has the shape of a link, the edge computes the hash and makes exactly
one indexed read by it before answering; cases 2–7 add no further read, write, queue row or wait. A shape that is not
a link (case 1) is answered without the read; this reveals nothing, since the shape is public. A refusal writes no
row that an outsider can cause in unbounded numbers: refusals are counted in memory and reported as a metric
(section 10), never one row per request.

**What still answers differently, by design.** A valid active link without a token answers `401` on the MCP endpoint
(clients require it): the holder of a link learns that the link is live. A valid link with a wrong password answers
the sign-in page's one common refusal, after the step floor, as today. The link store does not answer: `503 Service
Unavailable`, `Retry-After: 30`, `text/plain`, no product word, decided before any link is known, at the root too.

**The front's own errors.** A request the built-in front refuses itself (a body over the route's limit, which the
front counts in the processes' bytes, or a request it cannot read) gets the uniform "not found", whatever the link; an
upstream that cannot answer (refused, timed out, broken) gets the store-down `503` above, byte for byte. The front's
own error pages are never sent.

## 7. Connections and tokens

- A sign-in session, a grant and a connection each carry the link id they were made through. A session made through
  one link gives no grant through another. A session or a grant is written only if its link is active when the
  insert runs (one statement checks and writes). A reissue or a removal still in flight at that moment can let one
  through with the dead link's id: such a session or grant cannot be used, because every use checks the link again —
  `authorize` reads the link of the session, and the accept of a connection share-locks the grant's link and refuses
  anything but an active one. What was made from outside before links existed (no link id) is revoked
  once by the schema step of the upgrade: edge connections (the edge gets a `connection` item in the revoke lane),
  sign-in sessions (a `session` item) and unused grants. Sign-in inside the network is not touched. Inside, the connection row keeps the link id; the resource kept inside is
  the anchors' resource (`https://<host>/mcp`), never the link URL.
- On the wire the resource identifier of a connection is the link's MCP address. The edge checks that `resource`
  equals the address of the link the request came through and keeps the link id, not the address.
- **On every call** (`P/mcp`, `token`, `revoke`, the account page) the edge checks, besides what it checks today:
  the link of the path is active; a team link's source rule holds; the connection of the token carries the same link
  id as the path; a team link's connection belongs to a client of the link's kind. A token presented under another
  link's prefix is "not found", not `401`.
- Inside, accepting a connection whose link is not active, is of another kind than the grant says, or (personal)
  belongs to another person is refused, and the edge is told to drop it. The link is checked before the grant is
  spent (its row is share-locked first, in the order a reissue or a removal takes): a refused link revokes the grant
  and never marks it used, so a second delivery of the same event answers `grant_revoked`, not a forgery.

## 8. Budgets and freezing

The account budget, the address limits, the global directory limit, decoys and spray detection are unchanged. Added:

- **Personal link.** Every wrong password that reached the directory through the link is counted on the link twice:
  per UTC day, and cumulatively since the last successful sign-in through the link (a success clears the cumulative
  count; a reissue starts a new link at zero). The link is frozen when the day count reaches the person's day budget
  (`edge.password_failures_per_day`, scope `day`) or when the cumulative count reaches
  `edge.link_failures_before_freeze` (scope `total`) — so the holder of a leaked link cannot spend "day budget minus
  one" guesses every day for ever. The person gets a notice and an e-mail (`link_frozen`, with the scope); only a
  reissue from the workplace gives access again.
- **Team link.** Every refused sign-in through the link that the caller's input caused (unknown login, no access,
  wrong password, spent budget, account refused by the directory, a wrong or locked code, a decoy account, an
  administrator without a security key) is counted on the link, per hour and per UTC day.
  Over the hourly or the daily threshold in force (below) the link is paused for
  `edge.team_link_pause_min` minutes and the administrators are alerted (`team_link_paused`, with the end of the
  pause). A pause refuses new sign-ins only: the connections already made through the link and their tokens keep
  working, so a stranger who guesses wrong passwords against a leaked team link cannot cut the whole team off. When
  the pause ends the hourly count starts again and the day count stays, so a link still over its day threshold is
  paused again at its next counted refusal. An administrator lifts a pause early with the unfreeze call (all counters
  start again), or freezes the link (total), or reissues it. The thresholds never freeze a team link.

A counted threshold of a team link follows the number of people of the installation whose access from outside is on (an
"External access" row switched on and not off — anybody's, not only the link's audience; an account the directory has
expired counts until the sweep switches its access off): the hourly one is one for every five people, rounded up, at
least 20 and at most 1000; the daily one is three times that, at least 60 and at most 3000.

| People with access | Counted hourly | Counted daily |
|---|---|---|
| 5 | 20 | 60 |
| 50 | 20 | 60 |
| 300 | 60 | 180 |
| 1000 | 200 | 600 |

`edge.team_link_failures_per_hour` and `edge.team_link_failures_per_day` hold 0 by default: counted. A stored number
from 3 fixes that threshold, for that key alone; a counted daily threshold is three times the counted hourly
one whatever the hourly setting holds. Each setting is read as its value or, where its row stores no value, as its
default; an installation whose default is still the earlier 20 or 60 and whose row stores no value therefore reads
that number as fixed. What is read counts when it is 0, a JSON null or not a number, and so does a missing row
or a row with neither value nor default; any other number within the 32-bit integer range is floored and kept in the
key's range (section 16). A larger number, which only a write around the settings call can store, is not supported.
The sign-in check reads the thresholds at each counted refusal, after it locks the link's row, and counts the people
only when at least one threshold is counted: when the group shrinks a counted threshold can fall with it (the rounding
up, its floor and its cap can leave it where it was) and the next refusal may pause the link; a threshold fixed by its
setting does not move, and nothing pauses a link because the group changed. The panel's list says the thresholds in
force and where each comes from, when they can be read (`limits`, section 13).

What a holder of a leaked team link gains. Every counted refusal through the link (the list above) takes from the one
counter of the link, whoever caused it: colleagues' honest mistakes and wrong codes take from the same numbers as a
stranger's guesses, and nothing shares the guesses out over the accounts — whoever guesses picks them. A code the
method could not check at that moment (for example, the service lacks the key its factor is sealed with, or the budget
row is busy) is refused and not counted. A wrong code also takes from the person's code budget; a code refused because
that budget is already locked takes nothing from it and still counts on the link. Up to 100 people the counted
thresholds are the earlier 20 and 60, so the numbers do not change there; what is counted does: a wrong or locked code
through a team link counts toward its pause, which earlier releases did not do. With both thresholds counted, at 300
people a day allows 180 counted refusals and at 1000 people 600, where it allowed 60; only if they were spread evenly
would that be 0.6 of a refusal per account a day. With both counted, the alert `team_link_paused` comes later too: at
counted refusal 61 of an hour with 300 people and 201 with 1000, not 21, unless the day's count goes over 180 (600)
first: then that refusal pauses the link, with the scope day.
Without a directory the code is asked before the password (below), so a guessed password without the person's current
code is never checked. What does not change: the budgets of each account (`edge.password_failures_per_window`,
`edge.password_failures_per_day`), the limits of one address (`edge.login_ip_limits`), the spray alert and pause
(`edge.spray_*`) and the second factor (`edge.mfa_mode`). A pause still costs everybody the same: whoever holds the
address can pause new sign-ins for all by spending the threshold; connections already made keep working.

- A request through a paused, frozen or revoked link, or with a link id that does not exist, is refused before any directory
  read, takes no budget of any account, no slot of the global limit, and counts for no spray statistics.
- Only the sign-in check service freezes a personal link or pauses a team link automatically, and only through one
  database function; it can neither read a hash nor unfreeze. It also ends pauses whose time is over (on a timer and
  when a request names such a link), through one more function that does nothing else.
- **Without a directory** (the signed edge anchors say `password_source: agents`, `login-check.md` section [S3]): the
  second factor is always required, and the code is asked before the password. So the holder of a leaked company (team)
  address and a colleague's e-mail cannot try a single password without that person's current code: every password
  request without the ticket of a correct code step is refused with no verifier read, no budget spent and no attempt
  counted on the person; wrong codes are counted on the person's code budget and on the link as above. The password
  itself is a 100-bit secret made by the product, never the workplace password.

## 9. Sign-in check (changes to `login-check.md`)

The request kinds `password`, `code` and `authorize` carry two more fields, both required: the request schema and the
wire check (`validateRequestPayload`) refuse a request of these kinds without them, so an edge cannot seal one. `ping`
must not carry them.

| Field | Value | Rule |
|---|---|---|
| `link_id` | uuid | the link the request came through |
| `link_kind` | `personal` \| `team` | the prefix letter the edge saw; inside it must equal the kind of the link |

- `personal`: `login` is forbidden in `password` and `code`; the person is the link's person. `team`: `login` is
  required.
- Inside, before anything else of the step: the link exists in this installation, is active and of the stated kind;
  for a team link the client of the request is of the link's client kind. Otherwise `fail`, with no directory read and
  no budget; a kind or client mismatch also raises `link_binding` (an honest edge never sends one).
- `password` with `ok` binds the new sign-in session to the link. `authorize` is refused unless the session was made
  through the same link; the grant carries the link id. The `resource` of an `authorize` request stays the anchors'
  resource.
- The clear code is not a field of any request. The schema forbids unknown fields.

## 10. What is logged, and masking

- **Masking rule.** Before any component writes a request line or any text taken from a request (path, query,
  `Referer`, a `resource` or redirect value, an error text), every match of
  `/(k|t)/[A-Za-z0-9_-]{16,}` is rewritten to `/k/*` or `/t/*`. This binds edge-auth, edge-mcp, the log pump, the
  bridge and the TLS front (its access-log format is part of the installation). The link id, once known, is logged as
  its own field.
- Pages with forms (and their redirects) send `Referrer-Policy: same-origin` and `Cache-Control: no-store`; originals,
  skill files and the JSON documents send `Referrer-Policy: no-referrer`. The form Origin check is strict: absent or the
  own origin, never `null`.
- The TLS front logs from an allow-list: method, client address, route name, status, size, duration; no request or
  response header.
- Inside: the gateway returns the clear link in the body of the issue and reissue answers and, for a company link, of
  `GET /api/v1/me/external/agent-addresses` only; those answers carry `Cache-Control: no-store`; the audit event of the
  call holds the link id and kind (and `staff_visible` for a team link), never the code, its hash or its sealed value.
  The read of the addresses is not audited and not logged. A sealed code that does not open (its key is gone, another
  value, another shape) is logged as `company_link_unopened` (warning), one that opened while the address could not be
  built as `company_link_no_address` (warning), both with the link id and the key id only.

## 11. What dies with a link

| Event | Inside, in one transaction | On the edge (same path and speed as a revocation) |
|---|---|---|
| Reissue | old row → `revoked` (`reissued`); its connections revoked (pending plans cancelled); its sign-in sessions revoked; its unused grants revoked; new row `active` | old link → revoked; its connections revoked and tokens deleted; its sign-in sessions, transactions and codes deleted; new link row |
| Removal (team) | as a reissue, without a new row (`removed`) | as above, without a new row |
| Administrator revokes a personal link | as a reissue, without a new row (`removed`) | as above, without a new row |
| Person deactivated; external access switched off by the directory sweep (codes `ad_deleted`, `ad_disabled`, `ad_expired`, `ad_group`, `person_inactive`), for a suspected compromise (code `compromise`) or because the card was linked to another directory account (code `ad_link_changed`), whoever writes it | the person's live personal link as a reissue, without a new row (`access_off`), in the same transaction as the deactivation or the switch-off; `compromise` and `ad_link_changed` kill it wherever the access row stands — on, already off for any reason, or no row at all (a `compromise` for a person without a row also writes an off row, which no admission switches on); other switch-offs (the person's own, an administrator's ordinary one, deny groups) leave the link, which cannot sign in without access anyway; after a return the person issues a new link. Team links are never touched by a person's reasons | as above, without a new row |
| Pause (team, automatic) | row → `paused` until `paused_until`; connections, sessions and grants untouched — nothing is revoked or suspended | link → paused: no new sign-in (every sign-in check "not found"); connections and tokens keep working |
| End of a pause | row → `active`, hourly count cleared | link → active |
| Freeze | row → `frozen` | link → frozen: every route "not found"; connections and tokens stay |
| Unfreeze (team, frozen or paused) | row → `active`, counters cleared | link → active |
| Client kind changed (team) | connections, sessions and unused grants of the link revoked | connections revoked, tokens deleted |

## 12. How a link reaches the edge

The edge holds a replica table of links: `link_id`, `kind`, `code_hash`, `state`, `person_id` (personal),
`client_kind` and `source_networks` (team), `generation`. Rows come only from inside, through the bridge:

- every change of a link — issue, pause, end of a pause, freeze, unfreeze, change, reissue (the old row revoked, the new one active),
  removal, client kind changed — travels as the link's current row in a batch of `LoginLink` rows (`bridge-api.yaml`,
  call `login_links`); the edge applies a row only if its `generation` is newer than what it holds, and applying a
  row in state `paused`, `frozen` or `revoked` does there what section 11 says (`paused` is a state of its own on the
  wire, never sent as `frozen`);
- the rows are queued inside in the revoke lane (`edge_outbox_control`, lane `revoke`, kind `login_link`) and the
  exporter sends the call on the wake of that lane, so a freeze or a reissue reaches the edge as fast as a revocation
  does today and does not wait behind publications. No `RevokeItem` type is added for links;
- link rows travel in a pass of their own and in a transaction of their own: they are never part of a revoke batch and
  never part of the revoke age (the dead man's switch of the edge), so no link row can hold a revocation of a
  connection, a session or a record. A failed call leaves its rows pending; a call the bridge refuses as malformed
  (400, 422) is sent again row by row and the others go;
- a link the bridge refuses (400, 422 for its row alone), or one the edge names under `refused` in its answer, is not
  delivered: its lane row stays pending, it is logged at error level (`login_link_refused`, with its id, the reason
  and the attempt) and named in the export status (`links.delivery: "refused"`), and it is sent again after a back-off
  of one minute that doubles at each refusal of the same generation, up to an hour — until it is applied, or a newer
  generation of the same link is (a newer generation is sent at once). A link refused in a full sync, which has no lane
  row, is sent again from the lane pass the same way. A restart of the exporter forgets the back-off and sends the
  pending rows at once;
- calls that keep failing for any other reason (the bridge or the edge unreachable, 403, 500, …) for five minutes
  while rows wait make `links.delivery: "failing"` (with `failing_since`, the number of waiting rows and the age of
  the oldest); a delivery `refused` or `failing` makes "Readiness" a failure with those numbers and the reconciler
  raises `login_links_undelivered` (high, again at most every 15 minutes while it lasts): a freeze, the end of a pause
  or a reissue is not in force on the edge until its row arrives;
- the exporter makes the call only when the anchors allow it (`bridge.client_certs`, call `login_links` for
  `memory-exporter`). Otherwise the rows stay pending and are sent once the anchors allow the call (a restart of the
  exporter with such anchors); meanwhile the service log gets the error `login_links_not_allowed` at most once an hour,
  the export status says `links.delivery: "not_allowed"` with the number of waiting rows, the heartbeat says
  `links_delivery`, and "Readiness" shows it (a failure while rows wait). Upgrade order: anchors that allow
  `login_links`, then a restart of the exporter;
- the edge applies each row alone: a malformed row (a key absent, null where the kind needs a value, a value of the
  wrong form, a network that is not one or is too wide, the binding of its kind broken) and a row that would change the
  `code_hash` or `person_id` of a link the edge holds (`held_link_changed`) are not applied and come back under
  `refused: [{link_id, problem}]`; the rest of the batch is applied, so one bad row never holds back a freeze or a
  revocation. A refused row whose `link_id` and `state` can be read, of a link the edge holds, still narrows that link's
  state (`active` → `paused` → `frozen` → `revoked`; a personal link's `paused` is `frozen`) with what section 11 says
  of that state; nothing else of the row is taken and nothing is widened. A reissue is always a new `link_id`, so a held
  link's hash and person never change;
- a link the edge has never been told about does not exist for it: issue is not complete for the holder until the
  row has arrived (seconds).

## 13. Inside API

Workplace (a person signed in to the workplace, for their own link; an agent key is refused):

| Method and path | Answer |
|---|---|
| `GET /api/v1/me/external/link` | `{ link: null }` or `{ link: { id, state, issued_at, frozen_at, last_used_at, last_client_kind } }` |
| `POST /api/v1/me/external/link` | issues the link when the person has no live one: `{ link: {…}, url }` — `url` is the clear link, returned once; `409 link_exists` otherwise; `403 personal_links_off` while `edge.personal_links` is off |
| `POST /api/v1/me/external/link/reissue` | kills the live link and everything made through it, issues a new one: `{ link: {…}, url, revoked_connections }`; `403 personal_links_off` while `edge.personal_links` is off (nothing changes) |
| `GET /api/v1/me/external/agent-addresses` | `{ items: [{ kind, client_id, url }] }` — one item per kind of `agents[]` (below) with `has_address`, in that order: `url` is the clear MCP address of the company link of that kind, `https://<mcp host>/t/<code>/mcp`; `client_id` — the first program of the kind in `programs[]` that `edge.disabled_clients` does not list. `Cache-Control: no-store`; never logged, audited or cached. A kind whose sealed code does not open is left out (log `company_link_unopened`), and so is a kind whose code opened while the address could not be built (log `company_link_no_address`). The person's external access is not on — `403 external_not_allowed` with `details.reasons` as the switch-on refusal gives them (`not_in_group`, `admin_off`, `switched_off`) |

`GET /api/v1/me/external` (the person's external access state) lists the enabled programs of the anchors in force as
`programs[]`: `{ client_id, kind, title, command, discovery }`, `discovery` as in `client_kinds` below (`"path"` when the
anchors field is absent). The workplace offers a personal link only for programs of `discovery: "path"`. It also
carries:

- `personal_links` — `edge.personal_links`;
- `agents` — `[{ kind, title, discovery, organisation_connectors, has_address }]`: one entry per client kind of
  `programs[]` (in that order; `title` and `discovery` of the first program of the kind) that has at least one team
  link in state `active` or `paused` (frozen and removed do not count). `organisation_connectors` — the names of those
  links of the kind that are not company links, oldest first (the names the administrator gave: employees see them);
  `has_address` — `GET /api/v1/me/external/agent-addresses` gives the kind an address: a company link of the kind
  exists, its sealed code opens to a code with the keys the gateway holds and the address can be built (so the two
  answers never disagree). Never an address, a code or a link id. An empty array while the
  person's external access is not on.

A client listed in `edge.disabled_clients` (the sign-in check refuses it) is offered to nobody: `agents`, the
addresses and the panel's `client_kinds` skip it — a kind takes its next enabled client (`title`, `discovery` and
`client_id` of that one in the workplace), and a kind with none left is not offered and cannot be chosen in the panel.
`programs[]` itself lists the enabled anchors clients.

Panel (administrator listener; every changing call needs a personal administrator session through the identity
provider, otherwise `403 human_session_required`; not available in emergency access):

| Method and path | Effect |
|---|---|
| `GET /api/v1/admin/external/team-links` | the list of team links with the facts beside it (below the table) |
| `POST /api/v1/admin/external/team-links` | `{ name, client_kind, source_networks, staff_visible? }` (`staff_visible` default `false`) → the row (with `staff_visible`) and `url` (once); a second live company link of the kind — `409 team_link_staff_exists` |
| `PATCH /api/v1/admin/external/team-links/:id` | `{ name?, client_kind?, source_networks?, staff_visible? }`: `staff_visible: false` wipes the sealed code; `true` — `409 link_state` with `details.reissue_required: true`; a new kind that already has a live company link, for a company link — `409 team_link_staff_exists`; a new kind with `discovery: "root"` for a link the product made while the mode in force is below `required` — `409 mfa_needed_for_root_links` (section 17) |
| `POST /api/v1/admin/external/team-links/:id/reissue` | optional body `{ staff_visible? }` (absent — as the old link is, read first; the new code is sealed only when the new link is a company link, an organisation connector's code is sealed in no form, but for the race of section 2: a company link switched off between that read and the reissue — the sealed value sent is dropped, neither stored nor answered); new code; the row (with `staff_visible`) and `url` (once); `409 team_link_staff_exists` as for creation; `409 link_state` when the link became a company link between that read and the reissue; the new link of a link the product made keeps `issued_by` = `product:default`; such a link of a root kind while the mode in force is below `required` — `409 mfa_needed_for_root_links` (section 17) |
| `POST /api/v1/admin/external/team-links/:id/freeze`, `…/unfreeze` | an unfreeze of a link the product made of a root kind while the mode in force is below `required` — `409 mfa_needed_for_root_links` (section 17) |
| `DELETE /api/v1/admin/external/team-links/:id` | removal |
| `POST /api/v1/admin/external/people/:id/link/revoke` | revokes the person's live personal link (active or frozen) with everything made through it — a lost device, an unreachable person: `{ revoked: true, revoked_connections }`; no live link or no such person — `404 link_not_found` |

`GET /api/v1/admin/external/team-links` answers `{ items, client_kinds, waiting, limits? }`:

- `items` — `id, name, client_kind, source_networks, state, issued_at, issued_by, frozen_at, frozen_by, paused_until,
  last_used_at, failures_hour, failures_day, connections_active, staff_visible`, and for a company link only
  `address_available` (its sealed code opens to a code with the keys the gateway holds; `false` — employees get no
  address of it, a reissue cures it; absent for an organisation connector; it says only that the code opens: it stays
  `true` while employees get no address for another reason — every client of the kind listed in
  `edge.disabled_clients`, or an anchors' MCP resource that is not https);
- `client_kinds` — always present, one entry `{ kind, title, discovery, client_ids }` per distinct kind of the enabled
  clients of the anchors in force that `edge.disabled_clients` does not list (`title` — the title of the first enabled
  client of the kind in the anchors; `discovery` — `"root"` when any enabled client of the kind says `"root"`, else
  `"path"` (also when the anchors field is absent); `client_ids` — the `client_id` of every such client of the kind, in
  anchors order; a kind with none left is not listed and a create or change with it is `400 link_client_kind`: the
  person who adds an organisation connector enters one where the vendor's form asks);
- `waiting` — always present, the client kinds whose company address the product makes only once the second-factor
  mode in force is `required`, empty while that mode is required, while sign-in from outside is off or when the mode
  cannot be read (section 17);
- `limits` — `{ per_hour, per_day, pause_min, people, per_hour_counted, per_day_counted }`, the thresholds of section 8
  in force and the pause in minutes: `per_hour_counted` and `per_day_counted` are true when the setting, read as its
  value or, where no value is stored, as its default, holds 0, a JSON null or something that is not a number, or has
  no row; `people` — how many were counted (`null` when neither is counted); left out when they cannot be read.

`frozen_by` says who froze a link: `authcheck` — the sign-in check service, automatically (the person's day budget, the
cumulative count, section 8); `admin:<login>` — that administrator in the panel. An interface shows `authcheck`, and a
`null` it may meet, as an automatic freeze, and any other value as a freeze by that person.

## 14. Rights inside

| Role | May |
|---|---|
| gateway (workplace path) | call the functions that issue and reissue a personal link; read the link columns except `code_hash`; the role granted the sealed code of a company link (`code_sealed`, `code_sealed_kid`), which the gateway opens to answer the addresses of section 13 and to say whether an address can be given (`has_address`, the panel's `address_available`) |
| administrator listener | call the functions that create, change, reissue, freeze, unfreeze and remove a team link (create and reissue take `staff_visible`, the sealed code and its key id; change takes `staff_visible` false), and the function that revokes a person's link. Its role is a member of the gateway's role and so also reads what the gateway reads, the sealed code included; the panel's routes never answer it (the list says only `address_available`) |
| the product (the gateway's default links, section 17) | through the administrator listener's role (the admin plane), the one function that creates a team link, only for a company link without source networks and with `issued_by` = `product:default`; it reads the marks of `maintenance_state` and the link rows as the gateway does. It changes, reissues, freezes, unfreezes and removes nothing: the second creator of team links, never a second manager of them |
| sign-in check service | read the link columns except `code_hash` and the sealed code; call the functions that count a failure (and freeze or pause), that note a use and that end the pauses whose time is over |
| exporter | read the export view (`link_id, kind, code_hash, state, person_id, client_kind, source_networks, generation`); the owner of the view cannot read the sealed code either |
| everybody else | nothing |

No role has direct `INSERT`, `UPDATE` or `DELETE` on the link table. The hash is computed by the gateway; the
database functions receive the hash only, never the code; for a company link they also receive the sealed code, which
the gateway made. The table keeps the wrong states out: a personal row has neither `staff_visible` nor a sealed code;
the sealed code and its key id are present exactly while a team row is a live company link; at most one live company
link per client kind (a unique index). The key rotation of the settings keyring (the secrets step of the installation)
reads and re-seals it as the database superuser, outside these roles.

## 15. Codes

Refusals (`error-codes.json`): `link_exists` (409, gateway), `link_not_found` (404, gateway and administrator
listener), `link_state` (409: the action does not fit the state of the link), `link_client_kind` (400: not a client
kind of the anchors), `link_networks` (400: malformed network list), `link_name` (400: the name of a team link is not 1…100 characters),
`team_link_staff_exists` (409, administrator listener: the client kind already has a live company link),
`mfa_needed_for_root_links` (409, administrator listener: a link the product made for a root kind is unblocked,
reissued or given such a kind while the second factor is not required for everyone, section 17),
`personal_links_off` (403, gateway: personal links are off in this installation). A change that asks to make a link a
company link is `link_state` with `details.reissue_required: true`; the addresses of company links for a person whose
external access is not on are `external_not_allowed` (403, with `details.reasons`).

Events and alerts (`audit-codes.json`):

| Code | Source | Level | Detail keys |
|---|---|---|---|
| `link_frozen` | authcheck | medium | `link_id`, `link_kind`, `scope` (`day`, `total`) |
| `team_link_paused` | authcheck | high | `link_id`, `scope` (`hour`, `day`), `failures`, `until` |
| `link_binding` | authcheck | high | `link_id`, `reason` |
| `link_refused` | edge-auth, edge-mcp | metric | `reason`, `count` |
| `login_links_undelivered` | reconciler | high | `delivery` (`failing`, `refused`), `pending`, `age_ms`, `refused_count` |

Workplace events (`external`): `link_issued`, `link_reissued` with `link_id`. Panel events (`admin`):
`team_link_create`, `team_link_update`, `team_link_reissue`, `team_link_freeze`, `team_link_unfreeze`,
`team_link_remove` with `link_id` and the changed field names (`staff_visible` among them; `team_link_create` and
`team_link_reissue` also carry the value of `staff_visible`, never the code or the sealed code); `person_link_revoke`
with `person_id`, `link_id` and `revoked_connections`. Product event (`admin`, no person): `default_link_create` with `link_id`,
`client_kind`, `networks` (0) and `staff_visible` (true), never the code or the sealed code (section 17).

Service log (not an event): `company_link_unopened` (warning, gateway) — a company link's sealed code did not open with
the keyring in force to a tagged code (its key is gone, another value, another shape); `company_link_no_address`
(warning, gateway) — the code opened, but the address could not be built from the anchors' MCP resource; fields
`link_id` and `kid` only. Both are written by each answer that finds it, `GET /api/v1/me/external` (while it says
`has_address: false`) and `GET /api/v1/me/external/agent-addresses`, once per link in that answer. The kind is left out
of the addresses and `has_address` is false; the panel list shows
`address_available: false` for an unopened link. The cure is a reissue of the link, or bringing the key back.

Notice (`notices.json`): `link_frozen` — a banner and an e-mail to the person whose personal link was frozen. As
every notice, it carries no address and no code.

## 16. Settings

| Key | Default | Range | Weakening |
|---|---|---|---|
| `edge.team_link_failures_per_hour` | 0 | 0, 3…1000 | a rise; a number above 20 in place of the count; the count in place of a number |
| `edge.team_link_failures_per_day` | 0 | 0, 3…10000 | a rise; a number above 60 in place of the count; the count in place of a number |
| `edge.link_failures_before_freeze` | 20 | 5…100 | a rise |
| `edge.team_link_pause_min` | 60 | 5…1440 | a fall |
| `edge.personal_links` | `false` | `true`, `false` | `false` → `true` (it adds a way in) |

0 in the two team link thresholds is the count of section 8: never less than 20 (60) and never more than 1000 (3000),
so it can be more than a number it replaces, and less than one above 1000 (3000). A number up to 20 (60) in its place
is no weakening, exactly as against the earlier default of 20 (60); the count in place of a number always is.
The personal link uses `edge.password_failures_per_day` and `edge.link_failures_before_freeze`. The five settings
are of the class of the other budget settings (`policy`, inside only). A weakening of one of them (the last column)
may be saved, while sign-in from outside is on, only by an administrator in a personal session; in the basic security
mode it is saved at once and raises the alert `external_weakened`; in the advanced mode it is saved only after another
person, a memory administrator or a security auditor, approves it (this release cannot switch the advanced mode on
anew). `edge.personal_links` off stops issue and reissue of personal links only: links issued earlier keep working
until they end by their own rules or an administrator revokes them. No setting turns the link requirement off.

## 17. Default links

While sign-in from outside is on (`edge.login_enabled`), the product makes one company link (section 1) for every client
kind the panel offers (a kind whose every client `edge.disabled_clients` lists is not offered), so that employees find a
ready address without an administrator's step. A kind whose clients look for sign-in under the link (`discovery:
"path"`) gets it at once. A kind with any enabled root client (`discovery: "root"`, section 5.2) gets it only while the
second factor is required for everyone: the mode in force, read from the database's own function `mfa_policy` (the
stored `edge.mfa_mode` raised to the anchors' floor), is `required`. Under `optional` or `off` such a kind gets no link
and no mark (it stays due, and the panel's list of company links says that its address waits for a required second
factor: `waiting` in the answer of `GET /external/team-links`, the kind and its title); a failed read of the mode
skips the root kinds of that pass without an error, and the path kinds of the same pass are still made. It is an ordinary company link: the code drawn and hashed inside, sealed with
the settings keyring (section 2), made by the database function that creates a team link, no source networks,
`issued_by` = `product:default` (a reissue keeps it); the panel lists, blocks, unblocks, reissues and removes it as any
team link, but for a root kind below a required second factor (below), and the workplace serves its address as any
company link's (section 13), with no mark of its origin.

Once per kind and installation. After making a link, or finding that the kind already has or had a company link, the
product writes the kind's mark in `maintenance_state` (key `default_link:<kind>`, value `{ link_id, at }`); a kind with
a mark is never looked at again. Per kind, in order: the mark exists — nothing; a link of the kind is or ever was a
company link (live, blocked or removed: a removed row keeps `staff_visible`) — the mark only; otherwise the link, then
the mark (a stop between the two is healed by the second rule). So a default link an administrator removed does not
come back (the cure for a leak stays a reissue), a blocked one stays blocked, and a kind whose company link an
administrator made gets no second. Two passes at once make one link: the second company link of a kind is refused by
the database (section 1) and that pass leaves the kind alone.

"Is or ever was a company link" reads the rows as they are at the pass. A company link removed as a company link still
counts (its row stays, with `staff_visible`). One that was turned into an organisation connector (`PATCH`,
`staff_visible` false), live or removed after that, no longer counts. The mark is absent on an installation upgraded to
this version until its first pass, so such a change made before the upgrade counts as "the kind never had a company
link": that kind gets a default link at the first pass while sign-in is on, and the former link, if live, stays an
organisation connector.

Nothing happens — no link, no mark — while sign-in from outside is off, while the anchors give no `https` MCP resource,
while the admin plane is not configured, or while the settings keyring is missing. The gateway makes the pass at start
(in the background; a failure never stops the start), after a save of settings that turned sign-in from outside on
or saved `edge.mfa_mode` (after its commit, before the answer), and every 15 minutes.

The mode cannot drop under a product-made root link. A save of settings whose `edge.mfa_mode` would lower the mode in
force below `required` is refused while a team link made by the product (`issued_by` = `product:default`, which a
reissue keeps; also once turned into an organisation connector) for a kind with `discovery: "root"` is live (`active`,
or `paused` after failed sign-ins): `400 invalid_argument`, problem code `mfa_needed_for_root_links` on
`edge.mfa_mode`, naming those links. While the edge anchors cannot be read (absent, broken, a failed read), no kind is
known not to be a root kind, so every live link the product made holds the mode the same way, with a text that says the
anchors cannot be read. The rule is a cross check of the settings, so every door that saves settings applies it;
blocking or removing such links first, or a link an administrator made by hand, lets the mode drop. Raising the mode is
never refused by this rule. Under a lower mode no path makes such a link live again: the panel refuses to unblock or
reissue a link the product made of a root kind (any kind while the anchors cannot be read), and a change of a link the
product made to a root kind, with `409 mfa_needed_for_root_links`. Such a save, the product's making of a root kind's
link and those panel actions take one advisory lock of the control database and each reads the links or the mode under
it, so none passes another: a save waits for a link being made and is refused by it, and a pass or a panel action that
waited for a save reads the mode that save wrote. The name is the kind's title in the installation language
(a product's own name; `cloud_other` and `local_other` from the gateway's catalogue; another kind — the anchors title),
with " 2", " 3"… when a live team link already has that name. One event per link (`default_link_create`, section 15);
the code is in no event, log line or statement parameter.

