// The authorization server core behind the AsCore interface: a minimal own core, without oidc-provider. This is the
// only point another implementation would replace: sign-in pages, the check-request client (check/*), redirect rules
// (redirect.ts), PKCE (pkce.ts), the store, the protocol contracts and tests stay the same.
// Narrow profile: authorization_code with PKCE S256 and refresh_token with rotation; public clients from the anchors;
// no CIMD, OIDC, offline_access; registration only as a lookup of an anchors client under a link (register.ts).
import type { LoginAnswerPayload, MfaLevel } from "@memory/wire/common";
import { loginSecretHash } from "@memory/wire/common";
import { loginOpen } from "../settings.ts";
import { registryMfaLevel } from "../store/mfa.ts";
import type { LoginSession, LoginTx } from "../store/types.ts";
import { authorize, hostCookie, SESSION_COOKIE, type AuthorizeRequest, type AuthorizeStep } from "./authorize.ts";
import { CODE_TTL_MS, type AsDeps } from "./deps.ts";
import { withParams } from "./errors.ts";
import { asMetadata } from "./metadata.ts";
import { matchRedirect, type RedirectMode } from "./redirect.ts";
import { revoke, type RevokeRequest } from "./revoke.ts";
import type { RefreshFlights } from "./refresh.ts";
import { token, type TokenRequest, type TokenResult } from "./token.ts";
import { CODE_PREFIX, newToken, sha256 } from "./tokens.ts";
import { linkScope } from "../link-scope.ts";
import { register, registrationOpen, type RegisterRequest, type RegisterResult } from "./register.ts";

/**
 * Permission from inside for one connection (memory-authcheck ok answer to an authorize request): grant_id, factor level and
 * person_id — the person whose session authcheck verified. It must match the person of the transaction: otherwise the
 * session in the browser changed between the screen and "Allow" (another person signed in), and the edge issues no code.
 */
/** A grant from inside; consentVersion — the version the person was shown and the authorize request carried (absent — 1). */
export interface Grant { grantId: string; mfaLevel: MfaLevel; personId: string; consentVersion?: 1 | 2 }

export type LoginOutcome = AuthorizeStep | { kind: "screen_error"; screen: "login"; code: "login_fail" | "login_retry"; tx: LoginTx };

export interface RedirectStep { kind: "redirect"; location: string; mode: RedirectMode }
/** Page without a redirect (transaction already taken, wrong step, client or redirect address no longer valid). */
export interface PageStep { kind: "page"; status: number; code: "link_invalid" }
export type ConsentStep = RedirectStep | PageStep;

/**
 * A taken consent transaction: it is already deleted (no second code from it), the client and the redirect address are
 * checked against the current anchors. Until the decision the page keeps it in memory; if there is no decision ("try
 * later", session not live) the transaction can be put back (restoreTx) and taken again.
 */
export interface ConsentTicket { tx: LoginTx & { personId: string }; issuer: string; redirectUri: string; mode: RedirectMode }

export interface AsCore {
  /** RFC 8414 metadata of a sign-in host under the request's link (issuer + P; bare at the root); not a sign-in host — null. */
  metadata(host: string): Record<string, unknown> | null;
  /** /oauth/authorize: client, address, PKCE, resource checks → transaction and screen (or an error). */
  authorize(req: AuthorizeRequest): Promise<AuthorizeStep>;
  /** After memory-authcheck answers the password request: sign-in session and consent screen, or sign-in again with a text. */
  completeLogin(tx: LoginTx, answer: LoginAnswerPayload): Promise<LoginOutcome>;
  /**
   * Decision on the consent screen: allow with a grant — code and return to the client; deny — access_denied. The
   * transaction is deleted first and once; the redirect address is checked again against the current anchors — if it
   * no longer fits, a page without a redirect.
   */
  consent(tx: LoginTx, decision: "allow" | "deny", grant?: Grant): Promise<ConsentStep>;
  /** Take the consent transaction before the authorize request (first and once) — or a page without a redirect. */
  claimConsent(tx: LoginTx): Promise<{ kind: "ticket"; ticket: ConsentTicket } | PageStep>;
  /** Decision on a taken transaction: deny — access_denied; allow with a grant — code and return to the client. */
  finishConsent(t: ConsentTicket, decision: "allow" | "deny", grant?: Grant): Promise<RedirectStep>;
  /** Put back a taken transaction (no decision was made): the same id, the same cookie, step step. */
  restoreTx(tx: LoginTx, step: "login" | "consent"): Promise<void>;
  /** /oauth/token: code and refresh. */
  token(req: TokenRequest): Promise<TokenResult>;
  /** /oauth/revoke. */
  revoke(req: RevokeRequest): Promise<Response>;
  /** P/oauth/register: a lookup of an anchors client (as/register.ts), never a new one. */
  register(req: RegisterRequest): Promise<RegisterResult>;
}

export class MinimalAsCore implements AsCore {
  private readonly flights: RefreshFlights = new Map();

  constructor(private readonly d: AsDeps) {}

  metadata(host: string): Record<string, unknown> | null {
    const issuer = this.d.site.issuerOf(host);
    const sc = linkScope();
    return issuer ? asMetadata(`${issuer}${sc.prefix}`, { registration: !sc.root && registrationOpen(this.d, sc.link) }) : null;
  }

  authorize(req: AuthorizeRequest): Promise<AuthorizeStep> {
    return authorize(this.d, req);
  }

  async completeLogin(tx: LoginTx, answer: LoginAnswerPayload): Promise<LoginOutcome> {
    if (answer.verdict !== "ok" || !answer.person_id || !answer.session) {
      return { kind: "screen_error", screen: "login", code: answer.verdict === "fail" ? "login_fail" : "login_retry", tx };
    }
    // a personal link authenticates its person or nobody (links.md 4): an ok for anyone else makes no session
    const link = linkScope().link;
    if (link?.kind === "personal" && answer.person_id !== link.personId) {
      this.d.events.emit("error", "login_answer_bad", { reason: "person_mismatch" });
      return { kind: "screen_error", screen: "login", code: "login_retry", tx };
    }
    const now = this.d.now();
    const expiresAt = Date.parse(answer.session.expires_at);
    const session: LoginSession = {
      cookieHash: loginSecretHash(answer.session.secret), personId: answer.person_id, mfaLevel: registryMfaLevel(answer.session.mfa_level),
      authTime: new Date(answer.session.auth_time), expiresAt: new Date(expiresAt), linkId: tx.linkId ?? null,
    };
    await this.d.store.putSession(session);
    await this.d.store.updateTx(tx.id, "consent", answer.person_id);
    return {
      kind: "screen", screen: "consent", tx: { ...tx, step: "consent", personId: answer.person_id, mfaStage: null, mfaLogin: null, mfaTicket: null }, session,
      setCookie: [hostCookie(SESSION_COOKIE, answer.session.secret, (expiresAt - now) / 1000)],
    };
  }

  async consent(tx: LoginTx, decision: "allow" | "deny", grant?: Grant): Promise<ConsentStep> {
    const claimed = await this.claimConsent(tx);
    return claimed.kind === "ticket" ? this.finishConsent(claimed.ticket, decision, grant) : claimed;
  }

  async claimConsent(tx: LoginTx): Promise<{ kind: "ticket"; ticket: ConsentTicket } | PageStep> {
    const page = (reason: string): PageStep => {
      this.d.events.emit("info", "oauth_refused", { error_code: "link_invalid", reason, client_id: tx.clientId });
      return { kind: "page", status: 400, code: "link_invalid" };
    };
    // 1. the transaction is single-use: it is deleted first; if the delete fails another request already took it
    //    (double "Allow", form resubmission): one consent never yields a second code or a second grant from inside
    if (!(await this.d.store.deleteTx(tx.id))) return page("tx_used");
    // 2. consent only after this browser signed in
    if (tx.step !== "consent" || !tx.personId) return page("tx_step");
    // 3. client and redirect address against the current anchors and settings (within the 10 minutes of the transaction
    //    they may have been re-signed or the client disabled): if they no longer fit — a page without a redirect, as on /oauth/authorize
    const base = this.d.site.issuerOf(tx.host);
    // the issuer the client discovered: under the link's prefix (the request came through it: txOf checked), bare at the root
    const issuer = base && (tx.viaRoot ? base : `${base}${linkScope().prefix}`);
    const client = this.d.site.client(tx.clientId);
    if (!issuer || !client || this.d.settings().disabledClients.has(tx.clientId) || (await this.d.store.clientBlocked(tx.clientId))) return page("client");
    const m = matchRedirect(client, tx.redirectUri);
    if (!m.ok) return page("redirect_uri");
    return { kind: "ticket", ticket: { tx: { ...tx, personId: tx.personId }, issuer, redirectUri: m.uri, mode: m.mode } };
  }

  async finishConsent(t: ConsentTicket, decision: "allow" | "deny", grant?: Grant): Promise<RedirectStep> {
    const { tx } = t;
    const back = (params: Record<string, string | undefined>): RedirectStep =>
      ({ kind: "redirect", mode: t.mode, location: withParams(t.redirectUri, { ...params, state: tx.state ?? undefined, iss: t.issuer }) });
    if (decision === "deny") return back({ error: "access_denied" });
    const now = this.d.now();
    const s = this.d.settings();
    if (!grant || !loginOpen(s, now)) return back({ error: "temporarily_unavailable" });
    if (grant.personId !== tx.personId) {
      // authcheck granted a different person than the one whose session opened the consent screen: the browser session changed
      this.d.events.emit("error", "login_answer_bad", { reason: "person_mismatch", client_id: tx.clientId });
      return back({ error: "temporarily_unavailable" });
    }
    const code = newToken(CODE_PREFIX, this.d.random);
    await this.d.store.insertCode({
      hash: sha256(code), clientId: tx.clientId, redirectUri: tx.redirectUri, codeChallenge: tx.codeChallenge, resource: tx.resource,
      grantId: grant.grantId, personId: tx.personId, mfaLevel: registryMfaLevel(grant.mfaLevel), expiresAt: new Date(now + CODE_TTL_MS),
      linkId: tx.linkId ?? null,
      consentVersion: grant.consentVersion === 2 ? 2 : 1,
    });
    return back({ code });
  }

  async restoreTx(tx: LoginTx, step: "login" | "consent"): Promise<void> {
    // the second-factor step is not restored: sign-in starts again from the first screen
    await this.d.store.createTx({ ...tx, step, personId: step === "login" ? null : tx.personId, mfaStage: null, mfaLogin: null, mfaTicket: null });
  }

  token(req: TokenRequest): Promise<TokenResult> {
    return token(this.d, req, this.flights);
  }

  revoke(req: RevokeRequest): Promise<Response> {
    return revoke(this.d, req);
  }

  register(req: RegisterRequest): Promise<RegisterResult> {
    const sc = linkScope();
    return register(this.d, sc.root ? null : sc.link, req);
  }
}
