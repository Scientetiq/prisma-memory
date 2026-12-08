// <sign-in>/account (edge.account_page_enabled): "My connections from outside".
//   GET  /account — page switched off → 404 "not available"; sign-in from outside off → "sign-in off"; this browser's
//        transaction at step account_ok → the list of own connections; otherwise a new transaction at step account and the
//        e-mail + password form (a live sign-in session is not used here: a fresh full sign-in is required).
//   POST /account/login — floor; the password step with purpose account (the same as sign-in: limits, "unhealthy", identical
//        refusals, a double click — one request and the same answer, flights.ts); ok → the old transaction is deleted and a NEW
//        one is issued (new cookie and CSRF — a cookie planted in advance does not become a sign-in) at step account_ok with person_id for
//        10 minutes. Second factor: with optional and required — the same e-mail → code → password steps as sign-in
//        (routes/mfa-flow.ts); an ok answer with next — "try later": the list does not open on a password alone.
//        A form with the field lang is the language switch (routes/language.ts): the screen of this browser's page
//        transaction again (its second-factor stage, or the list), never a step.
//   POST /account/revoke {connection_id | all=1} — only narrowing: one own connection — revoke it on the edge and
//        connection_revoked{account_page}; "Disconnect all" — all of the person's connections on the edge at once, their sign-in sessions,
//        unused codes and transactions (a page open in another browser closes too) are deleted, event
//        person_revoke_all (inside — one revocation for the person); the transaction is deleted. Wrong edge schema version — nothing
//        is written: "try later" (as /oauth/revoke).
// Client in the request: the page has no client of its own, and memory-authcheck accepts a request only from a client in the anchors
// (not disabled) — the first enabled client of the anchors is used.
import type { EdgeClient } from "@memory/edge-core";
import { loginSecretHash } from "@memory/wire/common";
import { newUuid, rnd, TX_TTL_MS } from "../as/deps.ts";
import type { Params } from "../as/params.ts";
import { randomSecret } from "../as/tokens.ts";
import { clearCookie, hostCookie, SESSION_COOKIE, TX_COOKIE } from "../cookies.ts";
import { atFloor } from "../floor.ts";
import { accountDisabledPage, accountListPage, accountLoginPage, accountRevokedPage, type AccountRow } from "../pages/account.ts";
import { accountMfaPage } from "../pages/code.ts";
import { linkInvalidPage } from "../pages/error.ts";
import { loginDisabledPage, retryPage } from "../pages/retry.ts";
import type { LoginTx } from "../store/types.ts";
import { linkScope } from "../link-scope.ts";
import { clientKind } from "../as/clients.ts";
import { csrfValue, formOk, programTitle, readForm, textVars, txOf, type PagesDeps } from "./common.ts";
import { flightKey, once } from "./flights.ts";
import { isSwitch, languageSwitch } from "./language.ts";
import { firstScreen, flowMode, flowStep, resetFlow, stageScreen, type FlowScreen } from "./mfa-flow.ts";

/** Sign-in screen of the page: the first screen of the mode or a second-factor screen. */
function accountScreen(p: PagesDeps, tx: LoginTx, screen: FlowScreen, message: string | null, setCookie?: readonly string[]): Response {
  const vars = textVars(p.as.settings());
  const passwordSource = p.as.site.passwordSource;
  if (screen === "first") return accountLoginPage({ csrf: csrfValue(tx), message, vars, setCookie, passwordSource });
  return accountMfaPage({ csrf: csrfValue(tx), screen, optional: flowMode(p) === "optional", message, vars, setCookie, passwordSource });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Client for the page's request: the first from the anchors that is enabled there and not disabled by setting or block row. */
async function accountClient(p: PagesDeps): Promise<string | null> {
  const s = p.as.settings();
  // a team link: only a client of the link's kind (inside checks the request's client against the link)
  const link = linkScope().link;
  for (const id of p.as.site.clientIds()) {
    const c = p.as.site.client(id);
    if (!c || s.disabledClients.has(id) || (link?.kind === "team" && clientKind(c) !== link.clientKind)) continue;
    if (!(await p.as.store.clientBlocked(id))) return id;
  }
  return null;
}

/** New page transaction: step account (before sign-in) or account_ok (after sign-in, with the person). The cookie goes into the response. */
async function newAccountTx(p: PagesDeps, host: string, clientId: string, step: "account" | "account_ok", personId: string | null): Promise<{ tx: LoginTx; cookie: string }> {
  const issuer = p.as.site.issuerOf(host)!;
  const cookie = randomSecret(rnd(p.as));
  const now = p.as.now();
  const tx: LoginTx = {
    id: newUuid(p.as), cookieHash: loginSecretHash(cookie), host, clientId,
    // the page has no return to a client and no PKCE: these transaction fields hold service values and are never used
    redirectUri: `${issuer}/account`, state: null, codeChallenge: Buffer.from(rnd(p.as)(32)).toString("base64url"),
    resource: p.as.site.defaultResource(host) ?? `${issuer}/mcp`, loginHint: null, promptLogin: false, csrf: Buffer.from(rnd(p.as)(32)),
    step, personId, createdAt: new Date(now), expiresAt: new Date(now + TX_TTL_MS), linkId: linkScope().link?.id ?? null, viaRoot: false,
  };
  await p.as.store.createTx(tx);
  return { tx, cookie: hostCookie(TX_COOKIE, cookie, TX_TTL_MS / 1000) };
}

async function listPage(p: PagesDeps, tx: LoginTx, setCookie: readonly string[] = []): Promise<Response> {
  const conns = await p.as.store.personConnections(tx.personId!, new Date(p.as.now()));
  const rows: AccountRow[] = conns.map((c) => ({ ...c, program: programTitle(p, c.clientId) }));
  return accountListPage({ csrf: csrfValue(tx), rows, setCookie });
}

/** The page is closed: switched off by setting, or sign-in from outside is off. */
function closedPage(p: PagesDeps, setCookie: readonly string[] = []): Response | null {
  const s = p.as.settings();
  if (!s.accountPageEnabled) return accountDisabledPage(setCookie);
  if (!s.edgeOn || !s.loginEnabled) return loginDisabledPage(setCookie);
  return null;
}

/** GET /account. */
export async function accountGet(p: PagesDeps, req: Request, client: EdgeClient): Promise<Response> {
  const closed = closedPage(p);
  if (closed) return closed;
  const s = p.as.settings();
  if (!p.as.limits.take("authorize", client.ip, s.ipLimits.authorizePerMin, s.natCidrs, s.ipLimits.natMultiplier)) {
    p.as.events.emit("warn", "oauth_limited", { kind: "account", ip_prefix: client.ipPrefix });
    return retryPage(60, 429);
  }
  const tx = await txOf(p, req, client.ip);
  if (tx && tx.step === "account_ok" && tx.personId && tx.host === client.host) return listPage(p, tx);
  const clientId = await accountClient(p);
  if (!clientId) return loginDisabledPage();
  const fresh = await newAccountTx(p, client.host, clientId, "account", null);
  return accountScreen(p, fresh.tx, firstScreen(flowMode(p)), null, [fresh.cookie]);
}

/** POST /account/login. */
export async function accountLogin(p: PagesDeps, req: Request, client: EdgeClient): Promise<Response> {
  const s = p.as.settings();
  const startedAt = p.clock.now();
  return atFloor({ clock: p.clock, startedAt, floorMs: s.loginStepFloorMs, step: "account", events: p.as.events }, async () => {
    const key = flightKey(req);
    const form = await readForm(req);
    // the language switch (routes/language.ts): the same screen of the page transaction again, never a step
    if (form !== null && isSwitch(form)) {
      return languageSwitch(p, req, client, form, { kind: "account", byCode: false,
        show: (tx, setCookie) => {
          if (tx.host !== client.host || (tx.step !== "account" && (tx.step !== "account_ok" || !tx.personId))) return null;
          return closedPage(p, setCookie) ?? (tx.step === "account" ? accountScreen(p, tx, stageScreen(flowMode(p), tx), null, setCookie) : listPage(p, tx, setCookie));
        } });
    }
    const fp = p.flights.fingerprint([form?.get("login"), form?.get("password"), form?.get("code"), form?.get("unenrolled")]);
    // a successful sign-in deletes the transaction and issues a new one: a repeat is recognised by the old cookie and the flight's CSRF
    const joined = await p.flights.join("account", key, fp, (f) => formOk(req, form, f, f.issuer));
    if (joined) return joined;
    const tx = await txOf(p, req, client.ip);
    if (!key || !tx || tx.step !== "account" || tx.host !== client.host) return linkInvalidPage();
    const issuer = p.as.site.issuerOf(tx.host);
    if (!formOk(req, form, tx, issuer)) return linkInvalidPage();
    const closed = closedPage(p);
    if (closed) return closed;
    const screen = (message: string) => accountScreen(p, tx, firstScreen(flowMode(p)), message);
    return p.flights.run({ step: "account", key, fp, floorUntil: startedAt + s.loginStepFloorMs, tx: { csrf: tx.csrf, issuer } }, async () => {
      const out = await flowStep(p, { tx, form, client, purpose: "account", s });
      if (out.kind === "screen") {
        const page = accountScreen(p, tx, out.screen, out.message);
        return out.retry ? once(page) : page;
      }
      if (out.answer.next !== undefined || !out.answer.person_id) return resetFlow(p, tx.id).then(() => once(screen("login_retry")));
      // a personal link authenticates its person or nobody (links.md 4)
      const link = linkScope().link;
      if (link?.kind === "personal" && out.answer.person_id !== link.personId) {
        p.as.events.emit("error", "login_answer_bad", { reason: "person_mismatch" });
        return resetFlow(p, tx.id).then(() => once(screen("login_retry")));
      }
      // a fresh transaction for the person: the old transaction cookie opens nothing any more
      if (!(await p.as.store.deleteTx(tx.id))) return linkInvalidPage();
      const ok = await newAccountTx(p, tx.host, tx.clientId, "account_ok", out.answer.person_id!);
      return listPage(p, ok.tx, [ok.cookie]);
    }, () => accountScreen(p, tx, stageScreen(flowMode(p), tx), "login_retry"));
  }, () => retryPage(30));
}

/** POST /account/revoke. A double click on "Disconnect all" — the same answer (the first already deleted the transaction). */
export async function accountRevoke(p: PagesDeps, req: Request, client: EdgeClient): Promise<Response> {
  const key = flightKey(req);
  const form = await readForm(req);
  const fp = p.flights.fingerprint([form?.get("connection_id"), form?.get("all")]);
  const joined = await p.flights.join("account_revoke", key, fp, (f) => formOk(req, form, f, f.issuer));
  if (joined) return joined;
  const tx = await txOf(p, req, client.ip);
  if (!key || !tx || tx.step !== "account_ok" || !tx.personId || tx.host !== client.host) return linkInvalidPage();
  const issuer = p.as.site.issuerOf(tx.host);
  if (!formOk(req, form, tx, issuer)) return linkInvalidPage();
  return p.flights.run({ step: "account_revoke", key, fp, floorUntil: p.clock.now(), tx: { csrf: tx.csrf, issuer } },
    () => revokeStep(p, client, tx, form), () => retryPage(30));
}

async function revokeStep(p: PagesDeps, client: EdgeClient, tx: LoginTx, form: Params): Promise<Response> {
  const s = p.as.settings();
  if (!s.accountPageEnabled) return accountDisabledPage();
  // wrong edge schema version: no writes to the database (as /oauth/revoke) — the person will retry
  if (s.schemaOff) {
    p.as.events.emit("warn", "oauth_refused", { error_code: "temporarily_unavailable", reason: "schema", ip_prefix: client.ipPrefix });
    return once(retryPage(30));
  }
  const personId = tx.personId!;
  const now = new Date(p.as.now());
  const one = form.get("connection_id");
  const all = form.get("all") === "1";
  if (all === (one !== undefined) || (one !== undefined && !UUID.test(one))) return linkInvalidPage();

  if (one !== undefined) {
    const revoked = await p.as.store.tx(async (t) => {
      if ((await t.connectionOwner(one)) !== personId) return false;
      if (!(await t.revokeConnection(one, "account_page", now))) return false;
      await t.backchannel({ kind: "connection_revoked", body: { connection_id: one, reason: "account_page" } });
      return true;
    });
    if (revoked) p.as.events.emit("info", "connection_revoked", { connection_id: one, person_id: personId, reason: "account_page", ip_prefix: client.ipPrefix });
    return listPage(p, tx);
  }

  const ids = await p.as.store.tx(async (t) => {
    const out = await t.revokePersonConnections(personId, "account_page", now);
    await t.dropPersonSessions(personId);
    await t.backchannel({ kind: "person_revoke_all", body: { person_id: personId } });
    return out;
  });
  for (const id of ids) p.as.events.emit("info", "connection_revoked", { connection_id: id, person_id: personId, reason: "account_page", ip_prefix: client.ipPrefix });
  await p.as.store.deleteTx(tx.id);
  return accountRevokedPage([clearCookie(TX_COOKIE), clearCookie(SESSION_COOKIE)]);
}
