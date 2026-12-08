// /oauth/token: form parsing, the client, then the grant type.
//   - A parameter twice or a required one missing — invalid_request; the client came with an Authorization header (also
//     without client_id in the body: client_secret_basic) — invalid_client (401) with WWW-Authenticate of the same scheme (RFC 6749 §5.2);
//     the client is unknown or disabled, or came with a secret (public clients use the method none) —
//     invalid_client (401); a grant other than authorization_code and refresh_token (password, client_credentials, …) —
//     unsupported_grant_type;
//   - authorization_code: sign-in closed (edge.login_enabled = false — the level-4 switch "no new sign-ins", sign-in
//     paused) or the team link paused — temporarily_unavailable, the code is not spent; the verifier shape (before the code is spent), then in
//     one transaction: the code's person lock (the same lock order as "Disconnect all": the person, then the code row), the code is spent
//     by one UPDATE … RETURNING (two parallel exchanges cannot both pass), client_id and redirect_uri match, resource —
//     PKCE S256; resource, if given, the one from the authorization (otherwise invalid_target, RFC 8707 §2.2); the connection (idle — connection_idle_days, limit — connection_max_days), the access token
//     (access_token_min) and the refresh key, eviction above max_active_connections (the earliest, reason evicted),
//     connection_created into the back channel. Code spent but a check failed — invalid_grant, the code is no longer valid;
//   - the code was not spent: already spent before (reuse) — the connection issued for it is revoked (RFC 6749 §4.1.2),
//     connection_revoked{code_reuse} and the event code_reuse; expired or unknown — just invalid_grant;
//   - refresh_token — refresh.ts.
// The sign-in link (contracts/edge/links.md 5–7, link-scope.ts) is established FIRST, before the address limit, the
// content type, the grant type, the client or any read but the link's own:
//   - at the root the request must name its link by resource (a team link of a root-discovery kind serving the route,
//     source rule); until it does, every refusal is the uniform "not found" (the root says nothing without a link);
//     under a prefix resource, when sent, must be the link's MCP address byte for byte (it stands for the anchors' resource);
//   - a team link takes only an enabled client of its kind: an unknown, disabled or blocked client, or one of another
//     kind, is "not found" like any other client outside the link (no client-id oracle for a holder of the link);
//   - a code or a refresh key of a connection made through another link is "not found" (notFound: the process answers
//     its uniform 404, not JSON); the connection keeps the link id.
// The answer is JSON with Cache-Control: no-store and Pragma: no-cache. No new connections until the edge is enabled from
// inside. The database did not answer at any step (also during the client block check) — temporarily_unavailable (503
// JSON, Retry-After), not 500: otherwise the client would treat the answer as foreign and send the person to sign in again.
import { randomUUID } from "node:crypto";
import type { MfaLevel } from "@memory/wire/common";
import { loginOpen } from "../settings.ts";
import { registryMfaLevel } from "../store/mfa.ts";
import type { AsTx, NewConnection } from "../store/types.ts";
import { clientKind } from "./clients.ts";
import { DAY_MS, type AsDeps, type RequestClient } from "./deps.ts";
import { NO_STORE, tokenError, type TokenErrorCode } from "./errors.ts";
import { GRANTED_SCOPE, PARAM_LIMITS, parseParams, type Params } from "./params.ts";
import { challengeHash, pkceMatches, verifierOk } from "./pkce.ts";
import { refreshGrant, type RefreshFlights } from "./refresh.ts";
import { ACCESS_PREFIX, CODE_PREFIX, isToken, newToken, REFRESH_PREFIX, sha256 } from "./tokens.ts";
import type { EdgeLink, LinkRefusalReason } from "@memory/edge-core";
import { linkScope } from "../link-scope.ts";
import { anchorsResourceFor, rootLinkOfResource } from "./links.ts";

export interface TokenRequest {
  /** form body */
  body: string;
  /** Authorization header: a public client has none */
  authorization: string | null;
  client: RequestClient;
  /** the request's content type is application/x-www-form-urlencoded (checked after the link) */
  form: boolean;
}

export interface TokenSuccess {
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  refresh_token: string;
  scope: string;
}

/**
 * Refusal; challenge — the WWW-Authenticate value (invalid_client to a client that came with an Authorization header);
 * notFound — the uniform "not found" instead of JSON; storeDown — the link store did not answer before the link was known.
 */
export type TokenFailure = { ok: false; error: TokenErrorCode; challenge?: string; notFound?: LinkRefusalReason; storeDown?: true };

const notFound = (reason: LinkRefusalReason): TokenFailure => ({ ok: false, error: "invalid_request", notFound: reason });

/**
 * The request's link and the anchors' resource its resource parameter stands for (undefined — not sent; under a prefix
 * it is optional). Not the link's address, or no link at the root — "not found".
 */
export async function tokenLink(d: AsDeps, p: Params, client: RequestClient): Promise<{ link: EdgeLink; resource: string | undefined } | TokenFailure> {
  const sc = linkScope();
  if (p.duplicated("resource")) return notFound("resource");
  const asked = p.get("resource");
  if (sc.root) {
    const found = await rootLinkOfResource(d, d.site, asked, client.ip, { browser: false });
    if (!found) return notFound("resource");
    sc.link = found.link;
    return { link: found.link, resource: found.resource };
  }
  if (!sc.link) return notFound("no_link");
  if (asked === undefined) return { link: sc.link, resource: undefined };
  const r = anchorsResourceFor(d.site, sc.prefix, asked);
  return r ? { link: sc.link, resource: r } : notFound("resource");
}
export type TokenResult = { ok: true; body: TokenSuccess } | TokenFailure;

/** Token endpoint response. */
export function tokenResponse(r: TokenResult): Response {
  if (!r.ok) {
    if (r.error === "temporarily_unavailable") return tokenError(r.error, { "retry-after": "30" });
    return tokenError(r.error, r.challenge ? { "www-authenticate": r.challenge } : {});
  }
  return new Response(JSON.stringify(r.body), { status: 200, headers: { "content-type": "application/json", ...NO_STORE } });
}

export interface ClientCheck { ok: true; clientId: string; kind: string }

// name of the HTTP authentication scheme (RFC 9110 §11.1, token); foreign or empty — Basic
const AUTH_SCHEME = /^([!#$%&'*+.^_`|~0-9A-Za-z-]{1,32})(?:\s|$)/;

/**
 * WWW-Authenticate challenge for invalid_client (RFC 6749 §5.2): the client tried to authenticate with an Authorization
 * header — we answer with the same scheme, realm is the host's issuer. The client's header itself is not echoed, only the scheme name.
 */
export function clientChallenge(authorization: string, issuer: string | null): string {
  const scheme = AUTH_SCHEME.exec(authorization.trim())?.[1] ?? "Basic";
  return issuer ? `${scheme} realm="${issuer}"` : scheme;
}

/**
 * The request's client: public, from the anchors, not disabled (an edge_client_blocks row is a database query: may throw).
 * Under a team link a client that is not an enabled client of the link's kind is "not found" (links.md 6, case 5).
 */
export async function checkClient(d: AsDeps, p: Params, authorization: string | null, host: string, link?: EdgeLink): Promise<ClientCheck | TokenFailure> {
  const team = link?.kind === "team" ? link : null;
  const gate = team ? teamClient(d, p, team) : null;
  if (gate) return gate;
  const clientId = p.get("client_id");
  // Authorization header first: a client with client_secret_basic sends client_id only there (RFC 6749 §2.3.1)
  if (authorization) return { ok: false, error: "invalid_client", challenge: clientChallenge(authorization, d.site.issuerOf(host)) };
  if (!clientId) return { ok: false, error: "invalid_request" };
  if (p.get("client_secret") || p.get("client_assertion")) return { ok: false, error: "invalid_client" };
  const client = d.site.client(clientId);
  if (!client || d.settings().disabledClients.has(clientId)) return { ok: false, error: "invalid_client" };
  if (await d.store.clientBlocked(clientId)) return team ? notFound("client") : { ok: false, error: "invalid_client" };
  return { ok: true, clientId, kind: clientKind(client) };
}

/** A team link: the client is named by client_id and is an enabled client of the link's kind, otherwise "not found" (no read). */
export function teamClient(d: AsDeps, p: Params, link: EdgeLink): TokenFailure | null {
  const clientId = p.get("client_id");
  const c = clientId ? d.site.client(clientId) : null;
  return !c || clientKind(c) !== link.clientKind || d.settings().disabledClients.has(clientId!) ? notFound("client") : null;
}

const iso = (t: Date) => t.toISOString();

/** Issue the connection's token pair in a transaction. */
export async function issuePair(d: AsDeps, t: AsTx, connectionId: string, generation: number, connExpires: Date, now: Date): Promise<TokenSuccess> {
  const s = d.settings();
  const at = newToken(ACCESS_PREFIX, d.random);
  const rt = newToken(REFRESH_PREFIX, d.random);
  const atExpires = new Date(Math.min(now.getTime() + s.accessTokenMin * 60_000, connExpires.getTime()));
  await t.insertToken({ hash: sha256(at), kind: "at", connectionId, generation, kRtKid: null, expiresAt: atExpires });
  await t.insertToken({ hash: sha256(rt), kind: "rt", connectionId, generation, kRtKid: d.rtKeys.current.kid, expiresAt: connExpires });
  return { access_token: at, token_type: "Bearer", expires_in: Math.round((atExpires.getTime() - now.getTime()) / 1000), refresh_token: rt, scope: GRANTED_SCOPE };
}

async function codeGrant(d: AsDeps, p: Params, c: ClientCheck, client: RequestClient, link: EdgeLink, resource: string | undefined): Promise<TokenResult> {
  const code = p.get("code");
  const redirectUri = p.get("redirect_uri");
  const verifier = p.get("code_verifier");
  if (!code || !redirectUri || !verifier) return { ok: false, error: "invalid_request" };
  if (!verifierOk(verifier)) return { ok: false, error: "invalid_request" };
  if (!isToken(CODE_PREFIX, code)) return { ok: false, error: "invalid_grant" };
  const s = d.settings();
  // no new connections while the edge is switched off from inside or on the wrong schema, sign-in off or paused: a code
  // issued seconds before the switch does not become a connection (and is not spent — the client retries or starts over)
  if (!loginOpen(s, d.now())) return { ok: false, error: "temporarily_unavailable" };
  // a paused team link takes no new sign-in (links.md 3): a code issued before the pause does not become a connection
  // while it lasts, and is not spent — after the pause the client may still exchange it within its lifetime
  if (link.state !== "active") {
    d.events.emit("info", "oauth_refused", { error_code: "temporarily_unavailable", client_id: c.clientId, reason: "link_paused", ip_prefix: client.ipPrefix });
    return { ok: false, error: "temporarily_unavailable" };
  }
  const hash = sha256(code);
  const now = new Date(d.now());

  // events of the exchange are emitted only after its transaction committed — a rolled-back exchange (the store
  // throws TransactionRolledBack) leaves no event naming a connection that does not exist
  let pending: Array<() => void> = [];
  const out = await d.store.tx(async (t): Promise<TokenResult | "reuse" | "unknown"> => {
    pending = [];
    // a code of another link (or of none) is "not found" and is not spent
    const codeLink = await t.codeLink(hash);
    if (codeLink !== null && codeLink !== link.id) return notFound("token_link");
    // the person lock comes before spending the code: "Disconnect all" takes the same lock and then deletes the person's
    // unused codes; the opposite order (code row, then person) caused a deadlock
    const owner = await t.codePerson(hash);
    if (owner) await t.lockPerson(owner);
    const row = await t.takeCode(hash, now);
    if (!row) return (await t.codeWasUsed(hash)) ? "reuse" : "unknown";
    if (row.linkId !== link.id) return notFound("token_link");
    if (row.clientId !== c.clientId || row.redirectUri !== redirectUri || !pkceMatches(verifier, row.codeChallenge)) {
      pending.push(() => d.events.emit("info", "oauth_refused", { error_code: "invalid_grant", client_id: c.clientId, reason: "code_mismatch", ip_prefix: client.ipPrefix }));
      return { ok: false, error: "invalid_grant" };
    }
    // resource differs from the one at authorization — invalid_target (RFC 8707 §2.2), as on refresh; the code is already spent
    if (resource !== undefined && resource !== row.resource) {
      pending.push(() => d.events.emit("info", "oauth_refused", { error_code: "invalid_target", client_id: c.clientId, reason: "resource", ip_prefix: client.ipPrefix }));
      return { ok: false, error: "invalid_target" };
    }
    const mfa: MfaLevel = registryMfaLevel(row.mfaLevel);
    // the consent version of the code: the one shown on the consent screen and sent inside (calls.md 12.3); the inner side
    // takes it from its grant, the edge row and the event carry the same number
    const consentVersion = row.consentVersion === 2 ? 2 : 1;
    const connectionId = (d.uuid ?? randomUUID)();
    const expiresAt = new Date(now.getTime() + s.connectionMaxDays * DAY_MS);
    const conn: NewConnection = {
      connectionId, personId: row.personId, clientId: c.clientId, clientKind: c.kind, resource: row.resource, grantId: row.grantId,
      challengeHash: challengeHash(row.codeChallenge), codeHash: hash, mfaLevel: mfa, consentVersion, ipPrefix: client.ipPrefix,
      createdAt: now, expiresAt, idleExpiresAt: new Date(Math.min(now.getTime() + s.connectionIdleDays * DAY_MS, expiresAt.getTime())),
      linkId: link.id,
    };
    if (owner !== row.personId) await t.lockPerson(row.personId);
    await t.insertConnection(conn);
    await t.setCodeConnection(hash, connectionId);
    const body = await issuePair(d, t, connectionId, 0, expiresAt, now);
    await t.backchannel({ kind: "connection_created", body: {
      connection_id: connectionId, grant_id: row.grantId, person_id: row.personId, client_id: c.clientId, resource: row.resource,
      challenge_hash: conn.challengeHash, mfa_level: mfa, consent_version: consentVersion, created_at: iso(now), expires_at: iso(expiresAt), ip_prefix: client.ipPrefix,
    } });
    // eviction: the earliest live connections above the limit
    const live = await t.activeConnections(row.personId, now);
    const extra = live.length - s.maxActiveConnections;
    for (const old of live.filter((x) => x.connectionId !== connectionId).slice(0, Math.max(0, extra))) {
      if (await t.revokeConnection(old.connectionId, "evicted", now)) {
        await t.backchannel({ kind: "connection_revoked", body: { connection_id: old.connectionId, reason: "evicted" } });
        pending.push(() => d.events.emit("info", "connection_revoked", { connection_id: old.connectionId, person_id: row.personId, reason: "evicted" }));
      }
    }
    pending.push(() => d.events.emit("info", "connection_created", { connection_id: connectionId, person_id: row.personId, client_id: c.clientId, ip_prefix: client.ipPrefix }));
    return { ok: true, body };
  });
  for (const emit of pending) emit();
  if (out === "unknown") {
    d.events.emit("info", "oauth_refused", { error_code: "invalid_grant", client_id: c.clientId, reason: "code_unknown", ip_prefix: client.ipPrefix });
    return { ok: false, error: "invalid_grant" };
  }
  if (out === "reuse") {
    // code reuse: revoke what was issued for it (in a separate transaction — after the first exchange is committed)
    const revoked = await d.store.tx(async (t) => {
      const id = await t.revokeByCode(hash, now);
      if (id) await t.backchannel({ kind: "connection_revoked", body: { connection_id: id, reason: "code_reuse" } });
      return id;
    });
    d.events.emit("warn", "code_reuse", { client_id: c.clientId, ...(revoked ? { connection_id: revoked } : {}), ip_prefix: client.ipPrefix });
    return { ok: false, error: "invalid_grant" };
  }
  return out;
}

/** Handle a token endpoint request. */
export async function token(d: AsDeps, r: TokenRequest, flights: RefreshFlights): Promise<TokenResult> {
  const s = d.settings();
  const p = parseParams(r.body, PARAM_LIMITS.form);
  // 1. the link: at the root by resource (one read; a store failure is the generic 503 of a link store that does not answer)
  let l: Awaited<ReturnType<typeof tokenLink>>;
  try {
    l = await tokenLink(d, p, r.client);
  } catch {
    d.events.emit("error", "oauth_store_failed", { kind: "link" });
    return { ok: false, error: "temporarily_unavailable", storeDown: true };
  }
  if (!("link" in l)) return l;
  // 2. only now what a holder of the link may be told
  if (!d.limits.take("token", r.client.ip, s.ipLimits.tokenPerMin, s.natCidrs, s.ipLimits.natMultiplier)) {
    d.events.emit("warn", "oauth_limited", { kind: "token", ip_prefix: r.client.ipPrefix });
    return { ok: false, error: "temporarily_unavailable" };
  }
  const gate = l.link.kind === "team" ? teamClient(d, p, l.link) : null;
  if (gate) return gate;
  const grantType = p.get("grant_type");
  if (!r.form || p.problem || !grantType) return { ok: false, error: "invalid_request" };
  if (grantType !== "authorization_code" && grantType !== "refresh_token") return { ok: false, error: "unsupported_grant_type" };
  try {
    const c = await checkClient(d, p, r.authorization, r.client.host, l.link);
    if (!c.ok) return c;
    if (l.link.kind === "team" && c.kind !== l.link.clientKind) return notFound("client");
    if (s.schemaOff) return { ok: false, error: "temporarily_unavailable" };
    if (grantType === "authorization_code") return await codeGrant(d, p, c, r.client, l.link, l.resource);
    const rt = p.get("refresh_token");
    if (!rt) return { ok: false, error: "invalid_request" };
    if (!isToken(REFRESH_PREFIX, rt)) return { ok: false, error: "invalid_grant" };
    // the contour is switched off from inside (memory-admin-cli edge off): no new tokens, the refresh key is not spent
    if (!s.edgeOn) return { ok: false, error: "temporarily_unavailable" };
    return await refreshGrant(d, flights, { refreshToken: rt, clientId: c.clientId, resource: l.resource, client: r.client, linkId: l.link.id });
  } catch {
    // the database did not answer or violated a constraint: no details go out, the client will retry
    d.events.emit("error", "oauth_store_failed", { kind: grantType === "refresh_token" ? "refresh" : "code" });
    return { ok: false, error: "temporarily_unavailable" };
  }
}
