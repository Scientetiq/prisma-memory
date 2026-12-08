// Shared by the sign-in page routes: what they need from the process, the transaction by the __Host-mlx cookie, form parsing, CSRF
// (32 random bytes of the transaction, a hidden field, constant-time comparison) and Origin (absent or exactly https://<sign-in>),
// the client name from the anchors, the redirect address source for form-action and the password check step — shared by sign-in with
// a client connection and by <sign-in>/account. A repeat of the same form is joined by "single flight" (flights.ts).
import { timingSafeEqual } from "node:crypto";
import type { EdgeClient } from "@memory/edge-core";
import { loginSecretHash, normalizeLogin } from "@memory/wire/common";
import type { LoginAnswerPayload } from "@memory/wire/login-edge";
import type { AsCore } from "../as/core.ts";
import type { AsDeps } from "../as/deps.ts";
import { PARAM_LIMITS, parseParams, type Params } from "../as/params.ts";
import { matchRedirect, type RedirectMode } from "../as/redirect.ts";
import type { CheckClient } from "../check/client.ts";
import type { CheckHealth } from "../check/health.ts";
import type { CheckCommon, CheckRequest } from "../check/request.ts";
import { cookieSecret, TX_COOKIE } from "../cookies.ts";
import type { Clock } from "../floor.ts";
import { loginKey, type LoginLimits } from "../limits.ts";
import { supportText, type TextVars } from "../pages/layout.ts";
import { stepsOpen, type AsSettings } from "../settings.ts";
import type { LoginTx } from "../store/types.ts";
import type { StepFlights } from "./flights.ts";
import { rootLinkOk } from "../as/links.ts";
import { linkScope } from "../link-scope.ts";

/** What the sign-in pages need from the process. */
export interface PagesDeps {
  core: AsCore;
  as: AsDeps;
  check: Pick<CheckClient, "submit" | "reserve">;
  health: CheckHealth;
  loginLimits: LoginLimits;
  clock: Clock;
  /** "single flight" of a step by transaction: a double click — one request and one answer */
  flights: StepFlights;
}

/** The password as the edge sends it: not empty and at most 1024 bytes of UTF-8 (login-check.md). */
export const SECRET_MAX_BYTES = 1024;

/**
 * This browser's transaction by the __Host-mlx cookie (live), made through the request's sign-in link (links.md 7): a
 * transaction of another link counts as none (the cookie is per host, the link is not). At the root: a transaction the
 * root fallback started whose link is still an active team link of a root-discovery kind (a browser route: no source
 * rule); the link is then the request's. No cookie, wrong shape, expired — null.
 */
export async function txOf(p: PagesDeps, req: Request, ip: string | null = null): Promise<LoginTx | null> {
  const secret = cookieSecret(req.headers.get("cookie"), TX_COOKIE);
  if (!secret) return null;
  const tx = await p.as.store.txByCookie(loginSecretHash(secret), new Date(p.as.now()));
  if (!tx || !tx.linkId) return null;
  const sc = linkScope();
  if (sc.root) {
    if (!tx.viaRoot) return null;
    const link = rootLinkOk(p.as, await p.as.links.byId(tx.linkId), ip, { browser: true });
    if (!link) return null;
    sc.link = link;
    return tx;
  }
  return sc.link && !tx.viaRoot && tx.linkId === sc.link.id ? tx : null;
}

const isForm = (req: Request) => /^application\/x-www-form-urlencoded(\s*;|$)/i.test(req.headers.get("content-type") ?? "");

/** Form body; not a form — null. Repeats and control characters go into the parse problem (the caller decides). */
export async function readForm(req: Request): Promise<Params | null> {
  if (!isForm(req)) return null;
  return parseParams(await req.text(), PARAM_LIMITS.form);
}

/**
 * Form Origin: absent or exactly the origin of the host's issuer. The origin as the browser serializes it (without the
 * scheme's default port: issuer "https://name:443" in the anchors gives Origin "https://name"), as the edge-core hygiene compares it. "null"
 * (sandbox, data:, a foreign Referer policy) — no: the form pages send Referrer-Policy: same-origin, under which a
 * browser posts them with their own origin (pages/layout.ts).
 */
export function originOk(req: Request, issuer: string | null): boolean {
  const o = req.headers.get("origin");
  if (o === null) return true;
  if (o === "null" || issuer === null) return false;
  try {
    return o === new URL(issuer).origin;
  } catch {
    return false;
  }
}

/** The form's CSRF token matches the transaction (32 bytes, constant-time comparison). */
export function csrfOk(tx: Pick<LoginTx, "csrf">, value: string | undefined): boolean {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(value)) return false;
  const got = Buffer.from(value, "base64url");
  return got.length === 32 && tx.csrf.length === 32 && timingSafeEqual(got, tx.csrf);
}

/** Value of the hidden CSRF field. */
export const csrfValue = (tx: Pick<LoginTx, "csrf">): string => tx.csrf.toString("base64url");

/** The step form is valid: clean parse, own Origin, CSRF matched. */
export function formOk(req: Request, form: Params | null, tx: Pick<LoginTx, "csrf">, issuer: string | null): form is Params {
  return !!form && form.problem === null && originOk(req, issuer) && csrfOk(tx, form.get("csrf"));
}

/** Client name for the screen: title from the anchors, otherwise client_id. */
export function programTitle(p: PagesDeps, clientId: string): string {
  return p.as.site.client(clientId)?.title || clientId;
}

/**
 * Redirect address source for form-action of the consent screen: http(s) — the origin (http://127.0.0.1:53682), custom scheme —
 * "scheme:" (cursor:), [::1] (mode link) — nothing: a link leads there, not a redirect.
 */
export function formSourcesFor(uri: string, mode: RedirectMode): string[] {
  if (mode === "link") return [];
  try {
    const u = new URL(uri);
    if (mode === "custom") return [u.protocol];
    return u.origin && u.origin !== "null" ? [u.origin] : [];
  } catch {
    return [];
  }
}

/** Return mode of the transaction by the current anchors (for the consent screen CSP); no client — redirect by the address shape. */
export function txRedirect(p: PagesDeps, tx: LoginTx): { uri: string; mode: RedirectMode } {
  const c = p.as.site.client(tx.clientId);
  const m = c ? matchRedirect(c, tx.redirectUri) : null;
  return m && m.ok ? { uri: m.uri, mode: m.mode } : { uri: tx.redirectUri, mode: "redirect" };
}

/**
 * Text substitutions: {support} — the support contact from edge_meta.settings.support_contact (access.support_contact inside);
 * while it is not published to the edge — a generic text (supportFallback, the common page catalogue in the language of the request).
 */
export const textVars = (s: Pick<AsSettings, "supportContact">): TextVars =>
  s.supportContact ? { support: supportText(s.supportContact) } : {};

export type PasswordOutcome = { kind: "ok"; answer: LoginAnswerPayload } | { kind: "fail" } | { kind: "retry" };

/** What a step request checks: a password (no step; or "not set up", or with the code step ticket) or a code. */
export type StepAsk =
  | { kind: "password"; step?: "password_unenrolled" }
  | { kind: "password"; step: "password_ticket"; ticket: string }
  | { kind: "code" };

export interface StepCheckInput {
  tx: LoginTx;
  client: EdgeClient;
  purpose: "login" | "account";
  s: AsSettings;
  /** the login string as the form sent it (before normalization); on steps after the first screen — the e-mail from the transaction */
  rawLogin: string;
  /** password or code */
  secret: string;
  ask: StepAsk;
}

/**
 * The password step, strictly in order: address limit → retry; login string limit → fail; sign-in closed or the check
 * unhealthy → retry; normalization failed, password empty or longer than 1024 bytes → fail; no waiting slot → retry (the slot
 * is taken BEFORE the login lookup: with full slots the answer is the same for any login); a personal link whose person has
 * no "Access from outside" → fail WITHOUT a database write; otherwise a password request (purpose login or account). A team
 * link sends every typed login inside, known to the copy or not: the inside refuses an unknown login or a person without
 * access with no directory read and counts it on the link (links.md 8), and the answer is the wrong password's. An address failure is counted
 * in advance and returned if the outcome is not fail (limits.ts). The outcome does not tell at which step the refusal came: the page is the same.
 * The code step and the password after it (stepCheck) follow the same order: only the request changes.
 */
export async function passwordCheck(p: PagesDeps, o: { tx: LoginTx; form: Params; client: EdgeClient; purpose: "login" | "account"; s: AsSettings }): Promise<PasswordOutcome> {
  // a personal link accepts no login field: a form with one is refused at once, nothing goes inside (links.md 4)
  if (linkScope().link?.kind === "personal" && o.form.get("login") !== undefined) {
    p.loginLimits.failure(o.client.ip);
    return { kind: "fail" };
  }
  return stepCheck(p, { tx: o.tx, client: o.client, purpose: o.purpose, s: o.s, rawLogin: o.form.get("login") ?? "", secret: o.form.get("password") ?? "",
    ask: { kind: "password" } });
}

/** A check step with the given login, secret and request kind (see passwordCheck). */
export async function stepCheck(p: PagesDeps, o: StepCheckInput): Promise<PasswordOutcome> {
  const { s, client } = o;
  const link = linkScope().link;
  // a personal link: the person is the link's, there is no login; the per-login limit counts the link instead
  const raw = link?.kind === "personal" ? `link:${link.id}` : o.rawLogin;
  const login = link?.kind === "personal" ? null : raw.length <= 1024 ? normalizeLogin(raw, s.loginDomain) : null;
  const limit = p.loginLimits.step(client.ip, loginKey(login, raw.slice(0, 1024)), s.ipLimits, s.natCidrs);
  if (limit === "ip") {
    p.as.events.emit("warn", "oauth_limited", { kind: "login_ip", ip_prefix: client.ipPrefix });
    return { kind: "retry" };
  }
  if (limit === "login") {
    p.as.events.emit("warn", "oauth_limited", { kind: "login_string", ip_prefix: client.ipPrefix });
    p.loginLimits.failure(client.ip);
    return { kind: "fail" };
  }
  let out: PasswordOutcome = { kind: "retry" };
  try {
    out = await checkStep(p, o, login);
    return out;
  } finally {
    // the address failure was counted in advance; ok and "try later" (and a failure) return it
    if (out.kind !== "fail") limit.release();
  }
}

async function checkStep(p: PagesDeps, o: StepCheckInput, login: string | null): Promise<PasswordOutcome> {
  const { s, client } = o;
  if (!stepsOpen(s, p.as.now()) || p.health.reason(s) !== null || !client.ip) return { kind: "retry" };
  const secret = o.secret;
  const link = linkScope().link;
  if (!link || (!login && link.kind !== "personal") || secret === "" || Buffer.byteLength(secret, "utf8") > SECRET_MAX_BYTES) return { kind: "fail" };
  const slot = p.check.reserve();
  if (!slot) return { kind: "retry" };
  try {
    // a team link does not look the login up in the copy: only inside is a refusal counted on the link
    if (link.kind === "personal" && !(await p.as.store.enabledPersonById(link.personId ?? ""))) return { kind: "fail" };
    // the request carries the link (links.md 9); a personal link sends no login — the person is the link's
    const common: CheckCommon = { txId: o.tx.id, clientId: o.tx.clientId, ip: client.ip, host: o.tx.host, link: checkLink(link) };
    const who = login ? { login } : {};
    const request: CheckRequest = o.ask.kind === "code" ? { kind: "code", ...who, secret }
      : o.ask.step === "password_ticket" ? { kind: "password", ...who, secret, purpose: o.purpose, step: "password_ticket", ticket: o.ask.ticket }
        : { kind: "password", ...who, secret, purpose: o.purpose, ...(o.ask.step ? { step: o.ask.step } : {}) };
    const r = await p.check.submit(request, common, s.loginCheckTimeoutSec * 1000, slot);
    if (r.verdict === "ok") return { kind: "ok", answer: r.answer };
    if (r.verdict === "fail") return { kind: "fail" };
    return { kind: "retry" };
  } finally {
    slot.release();
  }
}

/** The link of a sign-in check request: the link's id and kind (links.md 9). */
export const checkLink = (link: { id: string; kind: "personal" | "team" }): { id: string; kind: "personal" | "team" } => ({ id: link.id, kind: link.kind });
