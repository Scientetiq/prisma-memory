// "Allow" and "Cancel": POST /oauth/consent, floor from the form intake.
//   this browser's transaction at step consent, CSRF, Origin, decision ∈ {allow, deny} — otherwise "the sign-in link is wrong";
//   deny  → the transaction is taken (deleted) and 302 access_denied to the client;
//   allow → this browser's sign-in session (__Host-mls) is live and of the same person as the transaction — otherwise the session cookie is deleted
//           and the sign-in screen again; sign-in closed or the check unhealthy — the consent screen with "try later" (the transaction stays);
//           then the transaction is TAKEN BEFORE the authorize request (a double "Allow" does not yield a second grant from inside) and
//           the authorize request goes out (session, resource, SHA-256 of code_challenge):
//             ok    → code and 302 to the client (for [::1] — a page with a link), the transaction cookie is deleted;
//             fail  → the session is no longer live inside: the copy and the session cookie are deleted, the transaction returns to the sign-in step; with
//                     next: login (a session without a second factor while the mode requires one) — with the text "sign-in with a code needed";
//             retry → the transaction returns, the consent screen with "try later" and the same button.
// A double click (the same POST of the same transaction while the first has not answered, and REPLAY_MS after) — the same answer to both (flights.ts):
// the same 302 with the same code, one authorize request; otherwise the browser would show the second answer ("link is wrong") and the code
// from the first would be lost. Another decision on the same transaction while the first is in flight ("Cancel" right after "Allow") — "link
// is wrong": the code never reaches the client.
// Consent is not remembered: each connection gets its own "Allow" and its own grant from inside.
import type { EdgeClient } from "@memory/edge-core";
import { loginSecretHash } from "@memory/wire/common";
import type { RedirectStep } from "../as/core.ts";
import { challengeHash } from "../as/pkce.ts";
import { clearCookie, cookieSecret, SESSION_COOKIE, TX_COOKIE } from "../cookies.ts";
import { atFloor } from "../floor.ts";
import { linkInvalidPage } from "../pages/error.ts";
import { redirectResponse } from "../pages/layout.ts";
import { retryPage } from "../pages/retry.ts";
import { returnLinkPage } from "../pages/return-link.ts";
import { consentField, stepsOpen } from "../settings.ts";
import { registryMfaLevel } from "../store/mfa.ts";
import type { LoginTx } from "../store/types.ts";
import { linkScope } from "../link-scope.ts";
import { checkLink, formOk, programTitle, readForm, txOf, type PagesDeps } from "./common.ts";
import { flightKey, once } from "./flights.ts";
import { consentScreen, loginScreen } from "./login.ts";

/** Return to the client: 302 or (for [::1]) a page with a link. The transaction cookie is no longer needed. */
function back(p: PagesDeps, step: RedirectStep, clientId: string): Response {
  const done = [clearCookie(TX_COOKIE)];
  return step.mode === "link" ? returnLinkPage(step.location, programTitle(p, clientId), done) : redirectResponse(step.location, done);
}

/** POST /oauth/consent. */
export async function consentStep(p: PagesDeps, req: Request, client: EdgeClient): Promise<Response> {
  const s = p.as.settings();
  const startedAt = p.clock.now();
  return atFloor({ clock: p.clock, startedAt, floorMs: s.loginStepFloorMs, step: "consent", events: p.as.events }, async () => {
    const key = flightKey(req);
    const form = await readForm(req);
    const decision = form?.get("decision");
    const fp = p.flights.fingerprint([decision]);
    // the first "Allow" already took (deleted) the transaction: a repeat is recognised by the cookie and the flight's CSRF, not by a database transaction
    const joined = await p.flights.join("consent", key, fp, (f) => formOk(req, form, f, f.issuer));
    if (joined) return joined;
    const tx = await txOf(p, req, client.ip);
    if (!key || !tx || tx.step !== "consent" || !tx.personId) return linkInvalidPage();
    const issuer = p.as.site.issuerOf(tx.host);
    if (!formOk(req, form, tx, issuer)) return linkInvalidPage();
    if (decision !== "allow" && decision !== "deny") return linkInvalidPage();
    return p.flights.run({ step: "consent", key, fp, floorUntil: startedAt + s.loginStepFloorMs, tx: { csrf: tx.csrf, issuer } },
      () => decide(p, req, client, tx, decision, form), () => linkInvalidPage());
  }, () => retryPage(30));
}

async function decide(p: PagesDeps, req: Request, client: EdgeClient, tx: LoginTx, decision: "allow" | "deny", form: Awaited<ReturnType<typeof readForm>>): Promise<Response> {
  const s = p.as.settings();
  if (decision === "deny") {
    const claimed = await p.core.claimConsent(tx);
    if (claimed.kind !== "ticket") return linkInvalidPage();
    return back(p, await p.core.finishConsent(claimed.ticket, "deny"), tx.clientId);
  }

  const now = p.as.now();
  const secret = cookieSecret(req.headers.get("cookie"), SESSION_COOKIE);
  const session = secret ? await p.as.store.liveSession(loginSecretHash(secret), new Date(now)) : null;
  // a session of another link (or of none) counts as none: sign-in again (links.md 7)
  if (!secret || !session || session.personId !== tx.personId || session.linkId !== tx.linkId) {
    await p.as.store.updateTx(tx.id, "login", null);
    return loginScreen(p, { ...tx, step: "login", personId: null }, null, [clearCookie(SESSION_COOKIE)]);
  }
  if (!stepsOpen(s, now) || p.health.reason(s) !== null || !client.ip) return once(consentScreen(p, tx, "login_retry"));
  // the version sent inside is the one the person saw: a screen shown before the settings changed is shown again
  // (a form without the field is a screen of version 1)
  // the version and the action list the person saw must be those of the settings now (settings.ts consentField)
  if ((form?.get("consent") ?? "1") !== consentField(s.consentVersion, s.c2Actions)) return once(consentScreen(p, tx, null));

  const claimed = await p.core.claimConsent(tx);
  if (claimed.kind !== "ticket") return linkInvalidPage();
  // the request carries the link the transaction came through (links.md 9): the request's own (at the root, the root link)
  const link = linkScope().link;
  const r = await p.check.submit({ kind: "authorize", session: secret, resource: tx.resource, challengeHash: challengeHash(tx.codeChallenge), consent: s.consentVersion },
    { txId: tx.id, clientId: tx.clientId, ip: client.ip, host: tx.host, ...(link ? { link: checkLink(link) } : {}) }, s.loginCheckTimeoutSec * 1000);
  if (r.verdict === "ok") {
    const step = await p.core.finishConsent(claimed.ticket, "allow",
      { grantId: r.answer.grant_id!, personId: r.answer.person_id!, mfaLevel: registryMfaLevel(r.answer.mfa_level ?? session.mfaLevel), consentVersion: s.consentVersion });
    return back(p, step, tx.clientId);
  }
  if (r.verdict === "fail") {
    await p.as.store.deleteSession(loginSecretHash(secret));
    await p.core.restoreTx(tx, "login");
    return loginScreen(p, { ...tx, step: "login", personId: null }, r.answer.next === "login" ? "login_code_needed" : null, [clearCookie(SESSION_COOKIE)]);
  }
  await p.core.restoreTx(tx, "consent");
  return once(consentScreen(p, tx, "login_retry"));
}
