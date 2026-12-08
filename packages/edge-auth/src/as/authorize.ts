// /oauth/authorize, in order:
//   0. the per-address limit of authorization requests (edge.login_ip_limits.authorize_per_min) — "try later" page (429);
//   1. the query string does not parse (over the limit, control characters), client_id or redirect_uri repeated — an
//      error page without a redirect;
//   2. client_id unknown or disabled (anchors, setting disabled_clients, row edge_client_blocks) — the same page;
//   3. redirect_uri fails the redirect rules (redirect.ts) — the same page;
//   4. from here on — a redirect to redirect_uri with error, state and iss: another repeated parameter, no response_type —
//      invalid_request; response_type ≠ code — unsupported_response_type; no code_challenge or a method other than S256 —
//      invalid_request; resource not served by the edge — invalid_target (absent — the main address); state longer than
//      512 or scope longer than 512 — invalid_request; sign-in off, paused or the edge not working — temporarily_unavailable;
//   5. the sign-in transaction login.tx (cookie __Host-mlx, CSRF 32 bytes, 10 min);
//   6. a live sign-in session (__Host-mls) and no prompt=login — the consent screen; otherwise the sign-in screen.
// Unknown scopes are dropped silently: mcp:memory is issued. login_hint goes into the e-mail field when it is a valid
// login; otherwise it is not used.
// The sign-in link (contracts/edge/links.md 5–7, link-scope.ts): the issuer is the host's issuer + the link prefix (the
// bare issuer at the root). The link is established FIRST — before the address limit, any page or any read but the
// link's own; until then every refusal is the uniform "not found" (step not_found), and nothing is written:
//   - at the root: resource is not the MCP address of an active team link of a root-discovery kind (the browser of a
//     person opens this route, so a team link's source networks do not apply);
//   - a team link (also at the root): the client is not an enabled client of the link's kind, or the redirect address is
//     not that client's (a client blocked by an edge_client_blocks row too, after the resource check);
//   - resource, when sent under a prefix, is not the link's MCP address byte for byte.
// The transaction carries the link id (and whether it came by the root); a sign-in session of another link counts as none.
import { loginSecretHash, normalizeLogin } from "@memory/wire/common";
import { loginOpen } from "../settings.ts";
import type { LoginSession, LoginTx } from "../store/types.ts";
import { newUuid, rnd, TX_TTL_MS, type AsDeps, type RequestClient } from "./deps.ts";
import { withParams, type AuthorizeErrorCode } from "./errors.ts";
import { PARAM_LIMITS, parseParams } from "./params.ts";
import { challengeOk } from "./pkce.ts";
import { matchRedirect, type RedirectMode } from "./redirect.ts";
import { randomSecret } from "./tokens.ts";
import { COOKIE_SECRET, hostCookie, TX_COOKIE } from "../cookies.ts";
import type { LinkRefusalReason } from "@memory/edge-core";
import { linkScope } from "../link-scope.ts";
import { clientKind } from "./clients.ts";
import { anchorsResourceFor, rootLinkOfResource } from "./links.ts";

export { hostCookie, SESSION_COOKIE, TX_COOKIE } from "../cookies.ts";

export interface AuthorizeRequest {
  host: string;
  /** query string without "?" */
  query: string;
  /** value of the __Host-mls cookie, if sent */
  sessionCookie: string | null;
  client: RequestClient;
}

export type AuthorizeStep =
  /** page without a redirect: text by the error-codes.json code */
  | { kind: "page"; status: number; code: "link_invalid" | "login_retry" }
  /** redirect (or a page with a link for [::1]) */
  | { kind: "redirect"; location: string; mode: RedirectMode }
  /** sign-in or consent screen; setCookie — the transaction cookie */
  | { kind: "screen"; screen: "login" | "consent"; tx: LoginTx; setCookie: string[]; session: LoginSession | null }
  /** the uniform "not found" of the process (links.md 6): the reason goes only to the counter */
  | { kind: "not_found"; reason: LinkRefusalReason };


export async function authorize(d: AsDeps, r: AuthorizeRequest): Promise<AuthorizeStep> {
  const s = d.settings();
  const nowMs = d.now();
  const page = (why: string): AuthorizeStep => {
    d.events.emit("info", "oauth_refused", { error_code: "link_invalid", reason: why, ip_prefix: r.client.ipPrefix });
    return { kind: "page", status: 400, code: "link_invalid" };
  };
  const sc = linkScope();
  const notFound = (reason: LinkRefusalReason): AuthorizeStep => ({ kind: "not_found", reason });
  const p = parseParams(r.query, PARAM_LIMITS.text);
  // the root fallback: the link is named only by the resource (one read); a repeated resource names none
  let linkResource: string | null = null;
  if (sc.root) {
    const found = p.duplicated("resource") ? null : await rootLinkOfResource(d, d.site, p.get("resource"), r.client.ip, { browser: true });
    if (!found) return notFound("resource");
    sc.link = found.link;
    linkResource = found.resource;
  }
  const link = sc.link;
  if (!link) return notFound("no_link");
  const team = link.kind === "team";
  if (team && (p.problem === "too_long" || p.duplicated("client_id") || p.duplicated("redirect_uri"))) return notFound("client");
  // a team link: only an enabled client of its kind with its own redirect address, otherwise "not found" (no read)
  const clientId = p.get("client_id");
  const client = clientId ? d.site.client(clientId) : null;
  if (team && (!client || clientKind(client) !== link.clientKind || s.disabledClients.has(clientId!) || !matchRedirect(client, p.get("redirect_uri")).ok)) return notFound("client");
  // under a prefix: resource, when sent, is the link's MCP address byte for byte (it stands for the anchors' resource)
  if (!sc.root && (p.duplicated("resource") || p.get("resource") !== undefined)) {
    if (p.duplicated("resource")) return notFound("resource");
    linkResource = anchorsResourceFor(d.site, sc.prefix, p.get("resource"));
    if (!linkResource) return notFound("resource");
  }
  if (team && (await d.store.clientBlocked(clientId!))) return notFound("client");

  // the link is established: from here on the holder of the link is answered
  if (!d.limits.take("authorize", r.client.ip, s.ipLimits.authorizePerMin, s.natCidrs, s.ipLimits.natMultiplier)) {
    d.events.emit("warn", "oauth_limited", { kind: "authorize", ip_prefix: r.client.ipPrefix });
    return { kind: "page", status: 429, code: "login_retry" };
  }
  if (p.problem === "too_long" || p.duplicated("client_id") || p.duplicated("redirect_uri")) return page("params");
  const base = d.site.issuerOf(r.host);
  if (!base) return page("host");
  const issuer = sc.root ? base : `${base}${sc.prefix}`;

  // 2–3: client and redirect address — before any redirect
  if (!clientId || !client || s.disabledClients.has(clientId) || (!team && (await d.store.clientBlocked(clientId)))) return page("client");
  const redirect = matchRedirect(client, p.get("redirect_uri"));
  if (!redirect.ok) return page("redirect_uri");

  const state = p.get("state");
  const stateOk = state === undefined || state.length <= PARAM_LIMITS.state;
  const fail = (error: AuthorizeErrorCode): AuthorizeStep => {
    d.events.emit("info", "oauth_refused", { error_code: error, client_id: clientId, ip_prefix: r.client.ipPrefix });
    return { kind: "redirect", mode: redirect.mode, location: withParams(redirect.uri, { error, state: stateOk ? state : undefined, iss: issuer }) };
  };

  // 4: remaining errors — by redirect
  if (p.problem) return fail("invalid_request");
  const responseType = p.get("response_type");
  if (!responseType) return fail("invalid_request");
  if (responseType !== "code") return fail("unsupported_response_type");
  const challenge = p.get("code_challenge");
  if (!challengeOk(challenge, p.get("code_challenge_method"))) return fail("invalid_request");
  const resource = linkResource ?? d.site.defaultResource(r.host);
  if (!resource || !d.site.servesResource(resource)) return fail("invalid_target");
  if (!stateOk) return fail("invalid_request");
  if ((p.get("scope") ?? "").length > PARAM_LIMITS.scope) return fail("invalid_request");
  if (!loginOpen(s, nowMs)) return fail("temporarily_unavailable");

  // 5: sign-in transaction
  const hint = p.get("login_hint");
  const login = hint && hint.length <= PARAM_LIMITS.login_hint ? normalizeLogin(hint, s.loginDomain) : null;
  const cookie = randomSecret(rnd(d));
  const now = new Date(nowMs);
  const tx: LoginTx = {
    id: newUuid(d), cookieHash: loginSecretHash(cookie), host: r.host, clientId, redirectUri: redirect.uri, state: state ?? null,
    codeChallenge: challenge, resource, loginHint: login && login.length <= PARAM_LIMITS.login_hint ? login : null,
    // prompt is a space-separated list (OpenID Connect Core §3.1.2.1): "login consent" also requires the password again
    promptLogin: (p.get("prompt") ?? "").split(" ").includes("login"), csrf: Buffer.from(rnd(d)(32)), step: "login", personId: null, createdAt: now,
    expiresAt: new Date(nowMs + TX_TTL_MS), linkId: link.id, viaRoot: sc.root,
  };

  // 6: live session — consent, otherwise sign-in
  let session: LoginSession | null = null;
  if (!tx.promptLogin && r.sessionCookie && COOKIE_SECRET.test(r.sessionCookie)) session = await d.store.liveSession(loginSecretHash(r.sessionCookie), now);
  // a session made through another link gives nothing here (links.md 7); a personal link's session is its person's only
  if (session && (session.linkId !== link.id || (link.kind === "personal" && session.personId !== link.personId))) session = null;
  if (session) {
    tx.step = "consent";
    tx.personId = session.personId;
  }
  await d.store.createTx(tx);
  return { kind: "screen", screen: session ? "consent" : "login", tx, session, setCookie: [hostCookie(TX_COOKIE, cookie, TX_TTL_MS / 1000)] };
}
