// The sign-in step: screens after /oauth/authorize and POST /oauth/login.
//   GET /oauth/authorize — the core (as/authorize.ts) decides the screen: sign-in (e-mail and password) or consent with a live sign-in session;
//     the transaction cookie __Host-mlx is set in both cases.
//   POST /oauth/login — floor from the form intake on any outcome; this browser's transaction (step login or consent — a repeated
//     sign-in), CSRF and Origin — otherwise "the sign-in link is wrong"; then the password step (common.ts passwordCheck):
//       ok    → copy of the sign-in session, cookie __Host-mls, consent screen (200);
//       fail  → sign-in screen with the generic text "could not sign in" (200, no new cookies, the e-mail field holds only the
//               transaction's login_hint: the answers to any refusal are byte-identical except CSRF);
//       retry → sign-in screen with "try later" (200).
//     A double click on "Sign in" (the same POST of the same transaction while the first has not answered) — one request and the same answer to both
//     (flights.ts); another e-mail or password in the same transaction while the first is in flight — "try later" without a request.
// Second factor (routes/mfa-flow.ts): with optional and required, instead of the e-mail and password screen — e-mail → code →
// password as steps of the same transaction; an ok answer with next ≠ consent — "try later".
// A form with the field lang is the language switch (routes/language.ts), decided right after the form is read and before
// anything above: the screen the transaction is at, again, or a page without a step by its code.
import type { EdgeClient } from "@memory/edge-core";
import type { AuthorizeStep } from "../as/authorize.ts";
import { atFloor } from "../floor.ts";
import { consentPage } from "../pages/consent.ts";
import { linkInvalidPage } from "../pages/error.ts";
import { mfaPage } from "../pages/code.ts";
import { loginPage } from "../pages/login.ts";
import { retryPage } from "../pages/retry.ts";
import type { LoginTx } from "../store/types.ts";
import { flightKey, once } from "./flights.ts";
import { csrfValue, formOk, formSourcesFor, programTitle, readForm, textVars, txOf, txRedirect, type PagesDeps } from "./common.ts";
import { isSwitch, languageSwitch } from "./language.ts";
import { firstScreen, flowMode, flowStep, resetFlow, stageScreen, type FlowScreen } from "./mfa-flow.ts";

/** Sign-in screen of transaction tx: screen — which one (by default the first screen of the mode), a message (login_fail, login_retry…) or none. */
export function loginScreen(p: PagesDeps, tx: LoginTx, message: string | null, setCookie: readonly string[] = [], screen?: FlowScreen): Response {
  const mode = flowMode(p);
  const s: Parameters<typeof loginPage>[0] = { action: "/oauth/login", csrf: csrfValue(tx), loginHint: tx.loginHint, program: programTitle(p, tx.clientId), message,
    vars: textVars(p.as.settings()), setCookie, passwordSource: p.as.site.passwordSource };
  const which = screen ?? firstScreen(mode);
  return which === "first" ? loginPage(s) : mfaPage({ ...s, screen: which, optional: mode === "optional" });
}

/** Consent screen of transaction tx: form-action includes the source of its redirect address. */
export function consentScreen(p: PagesDeps, tx: LoginTx, message: string | null, setCookie: readonly string[] = []): Response {
  const r = txRedirect(p, tx);
  const s = p.as.settings();
  return consentPage({ csrf: csrfValue(tx), program: programTitle(p, tx.clientId), formSources: formSourcesFor(r.uri, r.mode), message, setCookie,
                       consent: s.consentVersion, actions: s.c2Actions });
}

/** Screen after /oauth/authorize. */
export function authorizeScreen(p: PagesDeps, step: Extract<AuthorizeStep, { kind: "screen" }>): Response {
  return step.screen === "consent" ? consentScreen(p, step.tx, null, step.setCookie) : loginScreen(p, step.tx, null, step.setCookie);
}

/** POST /oauth/login. */
export async function loginStep(p: PagesDeps, req: Request, client: EdgeClient): Promise<Response> {
  const s = p.as.settings();
  const startedAt = p.clock.now();
  return atFloor({ clock: p.clock, startedAt, floorMs: s.loginStepFloorMs, step: "password", events: p.as.events }, async () => {
    const key = flightKey(req);
    const form = await readForm(req);
    // the language switch (routes/language.ts): the same screen of the transaction again, never a step
    if (form !== null && isSwitch(form)) {
      return languageSwitch(p, req, client, form, { kind: "authorize", byCode: true,
        show: (tx, setCookie) => tx.step === "login" ? loginScreen(p, tx, null, setCookie, stageScreen(flowMode(p), tx))
          : tx.step === "consent" ? consentScreen(p, tx, null, setCookie) : null });
    }
    const fp = p.flights.fingerprint([form?.get("login"), form?.get("password"), form?.get("code"), form?.get("unenrolled")]);
    const joined = await p.flights.join("login", key, fp, (f) => formOk(req, form, f, f.issuer));
    if (joined) return joined;
    const tx = await txOf(p, req, client.ip);
    if (!key || !tx || (tx.step !== "login" && tx.step !== "consent")) return linkInvalidPage();
    const issuer = p.as.site.issuerOf(tx.host);
    if (!formOk(req, form, tx, issuer)) return linkInvalidPage();
    return p.flights.run({ step: "login", key, fp, floorUntil: startedAt + s.loginStepFloorMs, tx: { csrf: tx.csrf, issuer } }, async () => {
      const out = await flowStep(p, { tx, form, client, purpose: "login", s });
      if (out.kind === "screen") {
        const page = loginScreen(p, tx, out.message, [], out.screen);
        return out.retry ? once(page) : page;
      }
      // sign-in goes no further — the second-factor step is reset: the next attempt starts from the first screen
      if (out.answer.next !== undefined && out.answer.next !== "consent") return resetFlow(p, tx.id).then(() => once(loginScreen(p, tx, "login_retry")));
      const done = await p.core.completeLogin(tx, out.answer);
      if (done.kind !== "screen" || done.screen !== "consent") return resetFlow(p, tx.id).then(() => once(loginScreen(p, tx, "login_retry")));
      return consentScreen(p, done.tx, null, done.setCookie);
    }, () => loginScreen(p, tx, "login_retry", [], stageScreen(flowMode(p), tx)));
  }, () => retryPage(30));
}
