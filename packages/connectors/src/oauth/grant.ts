// The grant of a connection that a person made with their own provider account (built-in kinds with `oauth`): the
// grant check that the gateway and the runner share, a pull's start in the workers, the two tables that read the
// answer of a token endpoint (at a pull's renewal and at the completion of an authorisation), and the three requests
// of the gateway's operations: the browser's authorisation address, the exchange of a code, the revocation of a token.
//
// A pull's start, before the runner builds the run's redactor:
//   1. connector_oauth_begin with the run's lease and the fallback of the consent version; every outcome but `ok` ends
//      the run before any request to the provider;
//   2. the grant check on what the call returned, then the stored refresh token must be readable;
//   3. one refresh grant at the token endpoint (EXCHANGE_TIMEOUT_MS);
//   4. the lease again before the access token is first used: connector_oauth_refresh_replace when the answer brought
//      a new refresh token, else the runner's holdLease().
// The access token stays in the run's memory; no access token is stored anywhere.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { SettingsKeyring } from "@memory/shared/crypto";
import { EgressError } from "../net/egress.ts";
import { markCore } from "../failure.ts";
import { ConnectorError, retryAfterSec } from "../sdk/errors.ts";
import type { Connector, EgressClient, EgressResponse, OAuthKind } from "../sdk/types.ts";
import { oauthBegin, oauthRefreshReplace, openOAuthValue, sealOAuthValue, type Queryable } from "../secrets.ts";
import { browserEndpoint, compareScopes, exchange, postForm, type OAuthDependencies, type OAuthProvider } from "./index.ts";

/**
 * The consent version a pull's start compares with when the setting meetings.consent_version gives none: the same
 * fallback as the gateway's reading of that setting (packages/gateway/src/meetings.ts).
 */
export const CONSENT_VERSION_FALLBACK = "v0";
/** One request to a token endpoint. */
export const EXCHANGE_TIMEOUT_MS = 20_000;
/** The one request to a revocation endpoint. */
export const REVOKE_TIMEOUT_MS = 10_000;
/** A started authorisation may be completed this long; while it is pending a pull's start refuses. */
export const PENDING_TTL_SEC = 600;
/** The path of the browser's return under the workplace address (the redirect address of every kind). */
export const OAUTH_CALLBACK_PATH = "/auth/sources/callback";

/** What the grant check and the provider read of the settings. */
export interface OAuthSettings { get<T>(path: string, fallback: T): T }

/** The codes of the grant check. */
export type GrantCode = "oauth_app_missing" | "oauth_refused" | "oauth_scope_missing";

/** What the grant check reads of a grant record. */
export interface GrantRecord { scopes_granted: readonly string[] | null }

const setText = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);

/** The client id, the client secret and the workplace address of a kind; null for each that is not set. */
function kindSettings(oauth: OAuthKind, settings: OAuthSettings): { clientId: string | null; clientSecret: string | null; workplace: string | null; enabled: boolean } {
  const [idKey, secretKey] = oauth.client_settings;
  return {
    clientId: setText(settings.get<unknown>(idKey, "")),
    clientSecret: setText(settings.get<unknown>(secretKey, null)),
    workplace: setText(settings.get<string>("access.workplace_url", "")),
    enabled: settings.get<boolean>("integrations.connectors_enabled", true) !== false,
  };
}

/** A kind is available when its two client settings and the workplace address are set and connectors are not off. */
export function oauthKindAvailable(kind: Pick<Connector, "oauth">, settings: OAuthSettings): boolean {
  if (!kind.oauth) return false;
  const s = kindSettings(kind.oauth, settings);
  return s.enabled && s.clientId !== null && s.clientSecret !== null && s.workplace !== null;
}

/** The provider of an available kind for the OAuth helpers (client id and secret from the settings); null otherwise. */
export function oauthProvider(kind: Pick<Connector, "oauth">, settings: OAuthSettings): OAuthProvider | null {
  if (!kind.oauth || !oauthKindAvailable(kind, settings)) return null;
  const s = kindSettings(kind.oauth, settings);
  return {
    authorization_endpoint: kind.oauth.authorization_endpoint,
    token_endpoint: kind.oauth.token_endpoint,
    revocation_endpoint: kind.oauth.revocation_endpoint,
    client_id: s.clientId!,
    client_secret: s.clientSecret!,
    scopes: kind.oauth.scopes,
    redirect_uri: `${s.workplace!.replace(/\/+$/, "")}${OAUTH_CALLBACK_PATH}`,
  };
}

/**
 * The grant check, in this order: the kind is not available → oauth_app_missing; no grant record or no granted scopes →
 * oauth_refused; a scope of the kind is not granted → oauth_scope_missing; else null. It reads the settings and the
 * record, never a token.
 */
export function checkGrant(kind: Pick<Connector, "oauth">, settings: OAuthSettings, record: GrantRecord | null): GrantCode | null {
  if (!kind.oauth || !oauthKindAvailable(kind, settings)) return "oauth_app_missing";
  if (!record || !Array.isArray(record.scopes_granted)) return "oauth_refused";
  const granted = new Set(record.scopes_granted);
  return kind.oauth.scopes.every((s) => granted.has(s)) ? null : "oauth_scope_missing";
}

/** The grant record of a connection as the grant check reads it (the workers may read it); null when there is none. */
export async function loadGrantRecord(q: Queryable, connectorId: string): Promise<GrantRecord | null> {
  const { rows } = await q.query("SELECT scopes_granted FROM connector_oauth_grants WHERE connector_id = $1", [connectorId]);
  const r = rows[0] as { scopes_granted: string[] | null } | undefined;
  return r ? { scopes_granted: r.scopes_granted ?? null } : null;
}

// ---------------------------------------------------------------- the two tables of token answers

type Reply = Awaited<ReturnType<typeof exchange>>;
/**
 * What the helper `exchange` gave: its reply, or what it threw. Tokens of a reply that is not stored are dropped: no
 * request revokes them (only the removal of a grant revokes, and only the token the connection stored).
 */
export type TokenOutcome = { reply: Reply } | { thrown: unknown };

/** A lone surrogate (no well-formed UTF-16) or U+0000: what neither the database's text nor the sealed store can hold. */
const UNSTORABLE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]|\u0000/;
const storable = (v: string): boolean => !UNSTORABLE.test(v);
/**
 * The form of a bearer credential (RFC 6750, section 2.1, b64token): one or more letters, digits and `-._~+/`, then
 * any number of `=`. The access token of a grant is sent as `Authorization: Bearer <token>` and has this form.
 */
const B64TOKEN = /^[A-Za-z0-9\-._~+/]+=*$/;

/**
 * The strings of a token answer checked before anything is stored: tokens whose access token is not a bearer
 * credential (B64TOKEN), or whose access token, refresh token or scope is not a well-formed text without U+0000, are a
 * malformed answer (`oauth_answer_invalid`, the code of the helper for one), never a value written changed or a write
 * that fails. A refresh token is only ever sent in a form body, so it keeps the helper's own check and this one.
 */
function storableReply(reply: Reply): { reply: Reply } {
  if (!reply.ok) return { reply };
  if (B64TOKEN.test(reply.access.token) && [reply.access.token, reply.access.scope, ...(reply.refresh !== null ? [reply.refresh] : [])].every(storable)) return { reply };
  return { reply: { ok: false, code: "oauth_answer_invalid" } };
}

const errorField = (response: EgressResponse): unknown => {
  try {
    const v = response.json();
    return v !== null && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>).error : undefined;
  } catch { return undefined; }
};

/** No answer, a time-out or an answer above the cap: what the client reports when the provider gave nothing usable. */
const NO_ANSWER: ReadonlySet<string> = new Set(["egress_dns", "egress_tls", "egress_unreachable", "egress_timeout", "egress_too_large"]);

/** A run failure chosen by this module's own branch (marked as the core's: the runner stores its code). */
class GrantFailure extends Error {
  constructor(readonly code: string, readonly retryAfterSec: number | null = null) {
    super(code);
    this.name = "GrantFailure";
  }
}
const grantFailure = (code: string, retryAfter: number | null = null): GrantFailure => markCore(new GrantFailure(code, retryAfter), code, retryAfter);

/**
 * The table at a pull's renewal, for every result but tokens: refused with `invalid_grant` → oauth_refused; with
 * `invalid_client` → oauth_app_missing; refused with 429 or 5xx, no answer, a time-out, an answer above the cap → as a
 * listing page (429 rate_limited and 5xx vendor_unavailable with the Retry-After, else the client's code; an error of
 * the client is read by its status first); anything else (refused in another way, "invalid") → vendor_refused.
 */
export function renewalFailure(o: TokenOutcome, now: Date = new Date()): Error {
  if ("thrown" in o) {
    const e = o.thrown;
    if (!(e instanceof EgressError)) return e instanceof Error ? e : grantFailure("internal");
    const after = e.retryAfter === null ? null : retryAfterSec({ headers: { "retry-after": e.retryAfter } }, now);
    if (e.status === 429) return new ConnectorError("rate_limited", { retryAfterSec: after });
    if (e.status !== null && e.status >= 500 && e.status <= 599) return new ConnectorError("vendor_unavailable", { retryAfterSec: after });
    return e;   // the client's own code (marked by the client)
  }
  const r = o.reply;
  if (r.ok) return grantFailure("internal");
  if (r.code === "oauth_answer_invalid") return new ConnectorError("vendor_refused");
  const error = errorField(r.response);
  if (error === "invalid_grant") return new ConnectorError("oauth_refused");
  if (error === "invalid_client") return grantFailure("oauth_app_missing");
  const status = r.response.status;
  if (status === 429) return new ConnectorError("rate_limited", { retryAfterSec: retryAfterSec(r.response, now) });
  if (status >= 500 && status <= 599) return new ConnectorError("vendor_unavailable", { retryAfterSec: retryAfterSec(r.response, now) });
  return new ConnectorError("vendor_refused");
}

export type CompletionAnswer = "write" | "oauth_app_missing" | "oauth_provider_unavailable" | "oauth_exchange_refused";

/**
 * The table at the completion of an authorisation: tokens with a refresh token → the write; refused with
 * `invalid_client` → oauth_app_missing; refused with 429 or 5xx, no answer, a time-out, an answer above the cap →
 * oauth_provider_unavailable; anything else (tokens without a refresh token, "invalid", refused in another way) →
 * oauth_exchange_refused.
 */
export function completionAnswer(o: TokenOutcome): CompletionAnswer {
  if ("thrown" in o) {
    const e = o.thrown;
    if (!(e instanceof EgressError)) return "oauth_exchange_refused";
    const status = e.status;
    if (status === 429 || (status !== null && status >= 500 && status <= 599) || NO_ANSWER.has(e.code)) return "oauth_provider_unavailable";
    return "oauth_exchange_refused";
  }
  const r = o.reply;
  if (r.ok) return r.refresh !== null ? "write" : "oauth_exchange_refused";
  if (r.code === "oauth_answer_invalid") return "oauth_exchange_refused";
  if (errorField(r.response) === "invalid_client") return "oauth_app_missing";
  const status = r.response.status;
  if (status === 429 || (status >= 500 && status <= 599)) return "oauth_provider_unavailable";
  return "oauth_exchange_refused";
}

// ---------------------------------------------------------------- the gateway's requests

/** What a started authorisation keeps in the row `attempt`: its state, its PKCE verifier and the scopes it asked. */
export interface OAuthAttempt { state: string; verifier: string; scopes: string[] }

const sha256 = (value: string): Buffer => createHash("sha256").update(value).digest();
const RANDOM = /^[A-Za-z0-9_-]{43}$/;

/** A new attempt: a random state and PKCE verifier (32 bytes each, base64url) and the kind's scopes as the scopes asked. */
export function newAttempt(oauth: OAuthKind): OAuthAttempt {
  return { state: randomBytes(32).toString("base64url"), verifier: randomBytes(32).toString("base64url"), scopes: [...oauth.scopes] };
}

/** The attempt a row holds (its decrypted text), or null when the text is not one: such a row counts as absent. */
export function readAttempt(text: string | null): OAuthAttempt | null {
  let v: unknown;
  try { v = JSON.parse(text ?? "null"); } catch { return null; }
  if (v === null || typeof v !== "object" || Array.isArray(v)) return null;
  const a = v as Record<string, unknown>;
  if (typeof a.state !== "string" || !RANDOM.test(a.state) || typeof a.verifier !== "string" || !RANDOM.test(a.verifier)) return null;
  if (!Array.isArray(a.scopes) || !a.scopes.every((s): s is string => typeof s === "string" && s !== "" && !/\s/.test(s))) return null;
  return { state: a.state, verifier: a.verifier, scopes: [...a.scopes] };
}

/** The state of a return is the attempt's: compared in constant time (as digests, so the lengths may differ). */
export const sameState = (attempt: OAuthAttempt, state: string): boolean => timingSafeEqual(sha256(attempt.state), sha256(state));

/**
 * The browser's authorisation address of an attempt: the kind's endpoint with the response type, the client id, the
 * redirect address, the attempt's scopes, its state and the PKCE challenge (S256), then the kind's further parameters
 * (never in place of one of these). It holds no secret.
 */
export function authorizationAddress(oauth: OAuthKind, provider: OAuthProvider, attempt: OAuthAttempt): string {
  const url = browserEndpoint(oauth.authorization_endpoint);
  const fields: Record<string, string> = {
    response_type: "code", client_id: provider.client_id, redirect_uri: provider.redirect_uri, scope: attempt.scopes.join(" "),
    state: attempt.state, code_challenge: sha256(attempt.verifier).toString("base64url"), code_challenge_method: "S256",
  };
  for (const [name, value] of Object.entries(fields)) url.searchParams.set(name, value);
  for (const [name, value] of Object.entries(oauth.authorization_params ?? {})) if (!Object.hasOwn(fields, name)) url.searchParams.set(name, value);
  return url.href;
}

/**
 * The exchange of an authorisation's code at the token endpoint: one request through the helper `exchange` with the
 * kind's client authentication and EXCHANGE_TIMEOUT_MS, the attempt's scopes as the default of an answer without
 * `scope`, its strings checked by storableReply. Its reply, or what it threw (read by completionAnswer).
 */
export async function exchangeCode(deps: OAuthDependencies, oauth: OAuthKind, provider: OAuthProvider, attempt: OAuthAttempt,
                                   code: string): Promise<TokenOutcome> {
  try {
    return storableReply(await exchange(deps, provider, {
      grant_type: "authorization_code", code, redirect_uri: provider.redirect_uri, code_verifier: attempt.verifier,
    }, attempt.scopes.join(" "), [code, attempt.verifier, attempt.state], { clientAuth: oauth.client_auth, timeoutMs: EXCHANGE_TIMEOUT_MS }));
  } catch (e) {
    return { thrown: e };
  }
}

/** The scopes an answer granted: its `scope` split at spaces (the attempt's scopes when it had none, by exchangeCode). */
export const grantedScopes = (scope: string): string[] => [...new Set(scope.split(" ").filter((s) => s !== ""))];

/**
 * One revocation request for a refresh token, with REVOKE_TIMEOUT_MS and the kind's client authentication: `ok` for an
 * answer 2xx, `refused` for another answer, `failed` when none came. Never throws.
 */
export async function revokeRefreshToken(http: EgressClient, oauth: OAuthKind, provider: OAuthProvider,
                                         token: string): Promise<"ok" | "refused" | "failed"> {
  try {
    const response = await postForm(http, oauth.revocation_endpoint, provider, { token, token_type_hint: "refresh_token" },
      { clientAuth: oauth.client_auth, timeoutMs: REVOKE_TIMEOUT_MS });
    return response.status >= 200 && response.status < 300 ? "ok" : "refused";
  } catch {
    return "failed";
  }
}

// ---------------------------------------------------------------- a pull's start

export interface PullStartDeps {
  /** The control database as the workers' role; the call is sent as a statement of its own. */
  q: Queryable;
  keyring: SettingsKeyring;
  settings: OAuthSettings;
  /** A client that may reach the kind's token endpoint. */
  http: EgressClient;
  kind: Connector;
  connectorId: string;
  /** The run's lease (lease_by). */
  lease: string;
  /** The runner's check that the run still holds its lease (extends it); false — lost. */
  holdLease: () => Promise<boolean>;
  now?: () => Date;
}

/** A refusal of the call, by the run code it is recorded with. */
export type PullStartRefusal = "connector_revoked" | "connector_not_active" | "oauth_owner_inactive" | "consent_outdated" | "oauth_attempt_pending";

export type PullStart =
  | { ok: true; token: string; grantedAt: string; redact: string[] }
  | { ok: false; stop: "lease_lost" }
  | { ok: false; stop: "refused"; code: PullStartRefusal };

const REFUSALS: Readonly<Record<string, PullStartRefusal>> = {
  revoked: "connector_revoked", not_active: "connector_not_active", owner_inactive: "oauth_owner_inactive",
  consent_outdated: "consent_outdated", attempt_pending: "oauth_attempt_pending",
};

/**
 * A pull's start. A refusal of the call and a lost lease are answered; every other failure is thrown with its run code
 * (the grant check, an unreadable or absent refresh token, the renewal table, a scope the renewed grant lacks).
 */
export async function startOAuthPull(d: PullStartDeps): Promise<PullStart> {
  const oauth = d.kind.oauth;
  if (!oauth) throw grantFailure("oauth_app_missing");
  // 1. the call: lease, status, owner, consent and attempt in one place
  const begun = await oauthBegin(d.q, d.connectorId, d.lease, CONSENT_VERSION_FALLBACK);
  if (begun.outcome === "lease_lost") return { ok: false, stop: "lease_lost" };
  if (begun.outcome !== "ok") return { ok: false, stop: "refused", code: REFUSALS[begun.outcome]! };
  // 2. the grant check on what the call returned, then the refresh token
  const problem = checkGrant(d.kind, d.settings, begun.grant);
  if (problem) throw grantFailure(problem);
  const grant = begun.grant!;
  const stored = begun.refresh;
  const refresh = openOAuthValue(d.keyring, stored);
  if (stored === null || refresh === null || grant.granted_at === null) throw grantFailure("oauth_refused");
  const provider = oauthProvider(d.kind, d.settings);
  if (!provider) throw grantFailure("oauth_app_missing");
  // 3. one refresh grant
  const now = d.now ?? (() => new Date());
  let reply: Reply;
  try {
    // the answer's strings checked before the new refresh token may replace the stored one
    ({ reply } = storableReply(await exchange({ q: d.q, keyring: d.keyring, http: d.http, now: () => now().getTime() }, provider,
      { grant_type: "refresh_token", refresh_token: refresh }, oauth.scopes.join(" "), [refresh],
      { clientAuth: oauth.client_auth, timeoutMs: EXCHANGE_TIMEOUT_MS })));
  } catch (e) {
    throw renewalFailure({ thrown: e }, now());
  }
  if (!reply.ok) throw renewalFailure({ reply }, now());
  const redact = [refresh, reply.access.token, ...(reply.refresh !== null ? [reply.refresh] : [])];
  // 4. the lease again before the access token is first used
  if (reply.refresh !== null && reply.refresh !== refresh) {
    const next = sealOAuthValue(d.keyring, "refresh", reply.refresh);
    if (!(await oauthRefreshReplace(d.q, d.connectorId, grant.generation, d.lease, stored, next))) return { ok: false, stop: "lease_lost" };
  } else if (!(await d.holdLease())) {
    return { ok: false, stop: "lease_lost" };
  }
  // a scope in the answer that lacks one of the kind's (an answer without `scope` keeps the kind's list)
  if (compareScopes(oauth.scopes, reply.access.scope).missing.length > 0) throw grantFailure("oauth_scope_missing");
  return { ok: true, token: reply.access.token, grantedAt: grant.granted_at.toISOString(), redact };
}
