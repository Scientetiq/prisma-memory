// Sign-in steps with the second factor (login-check.md) — shared by sign-in with a client
// connection (/oauth/login) and by <sign-in>/account (/account/login). Mode — pages/mfa-policy.ts effectiveMode.
//   off      — one e-mail + password screen, a password request without a step;
//   optional, required — as steps of one transaction (login.tx.mfa_stage):
//     first screen (e-mail) → step code: the e-mail is normalized and kept in the transaction, nothing goes inside, there is no lookup —
//       any address sees the code screen; sign-in closed or the check unhealthy — the first screen with "try later";
//     code screen → a code request (limits and slots as for the password, common.ts stepCheck):
//       ok    — the ticket from the answer into the transaction (step password_ticket), the password screen;
//       fail  — the first screen again with the generic text "check your e-mail and code" (one for any reason);
//       retry — the same code screen and "try later";
//     "I have no second factor set up" (optional only) → step password_unenrolled, the password screen; in another mode —
//       the first screen with "try later";
//     password screen → a password request (password_ticket with the ticket or password_unenrolled): ok — sign-in (the caller issues
//       a session or opens the connection list); fail — the first screen, "could not sign in"; retry — the same password screen
//       (memory-authcheck spends the ticket only right before the directory password check: "try later" before that does not
//       spend the ticket; a ticket spent by a lost directory connection gives fail and the first screen on the next submit);
//     after "not set up" the mode became required (the edge got a new edge_meta while the person was on the password screen) — no request
//       goes inside: the first screen and "try later" (otherwise every submit would yield a refusal and a step mismatch
//       event, although the edge knows the mode).
// The transaction step is reset on any return to the first screen and on sign-in (store updateTx).
import { normalizeLogin } from "@memory/wire/common";
import type { EdgeClient } from "@memory/edge-core";
import type { LoginAnswerPayload } from "@memory/wire/login-edge";
import type { Params } from "../as/params.ts";
import type { MfaScreen } from "../pages/code.ts";
import { effectiveMode, type EdgeMfaMode } from "../pages/mfa-policy.ts";
import { stepsOpen, type AsSettings } from "../settings.ts";
import type { LoginTx } from "../store/types.ts";
import { passwordCheck, stepCheck, type PagesDeps, type StepAsk } from "./common.ts";
import { linkScope } from "../link-scope.ts";

/** A personal link signs in its own person: no e-mail screen and no login field (contracts/edge/links.md 4). */
const personal = (): boolean => linkScope().link?.kind === "personal";

/** Screen: first — e-mail and password on one screen (off); the others are second-factor screens (pages/code.ts). */
export type FlowScreen = "first" | MfaScreen;

/** Step result: sign-in (the password check answer) or a screen with a message; retry — a "try later" answer (not remembered). */
export type FlowOut =
  | { kind: "ok"; answer: LoginAnswerPayload }
  | { kind: "screen"; screen: FlowScreen; message: string | null; retry: boolean };

/** Current mode of the sign-in steps. */
export const flowMode = (p: PagesDeps): EdgeMfaMode => effectiveMode(p.as.settings(), p.as.site);

/** First screen of the mode. */
export const firstScreen = (mode: EdgeMfaMode): FlowScreen => (mode === "off" ? "first" : personal() ? "code" : "email");

/** Screen of the step the transaction is at (for "try later" without a request: a second click while the first is in flight). */
export const stageScreen = (mode: EdgeMfaMode, tx: Pick<LoginTx, "mfaStage">): FlowScreen =>
  !tx.mfaStage ? firstScreen(mode) : tx.mfaStage === "code" ? "code" : "password";

/** Reset the transaction's second-factor step (return to the first screen). */
export const resetFlow = (p: PagesDeps, txId: string): Promise<void> => p.as.store.setTxMfa(txId, { stage: null, login: null, ticket: null });

/** First-screen e-mail for the transaction: normalized and of the column's shape (3–254 characters), otherwise null. */
function txLogin(raw: string, domain: string): string | null {
  const l = raw.length <= 1024 ? normalizeLogin(raw, domain) : null;
  return l && l.length >= 3 && l.length <= 254 ? l : null;
}

/** POST step of the sign-in form (see the header). The caller has already checked the transaction, CSRF and Origin. */
export async function flowStep(p: PagesDeps, o: { tx: LoginTx; form: Params; client: EdgeClient; purpose: "login" | "account"; s: AsSettings }): Promise<FlowOut> {
  const mode = flowMode(p);
  // a personal link has no e-mail screen: its first step with a second factor is the code
  const stage = o.tx.mfaStage ?? (mode !== "off" && personal() ? "code" : null);
  const first = (message: string | null, retry = false): FlowOut => ({ kind: "screen", screen: firstScreen(mode), message, retry });
  const screen = (s: FlowScreen, message: string | null = null, retry = false): FlowOut => ({ kind: "screen", screen: s, message, retry });
  const reset = () => resetFlow(p, o.tx.id);
  const login = o.tx.mfaLogin ?? "";

  if (stage === null) {
    if (mode === "off") {
      const out = await passwordCheck(p, o);
      if (out.kind === "ok") return out;
      return out.kind === "fail" ? first("login_fail") : first("login_retry", true);
    }
    // e-mail screen: nothing goes inside — any address sees the code screen
    if (!stepsOpen(o.s, p.as.now()) || p.health.reason(o.s) !== null || !o.client.ip) return first("login_retry", true);
    await p.as.store.setTxMfa(o.tx.id, { stage: "code", login: txLogin(o.form.get("login") ?? "", o.s.loginDomain), ticket: null });
    return screen("code");
  }

  if (stage === "code") {
    if (o.form.get("unenrolled") === "1") {
      if (mode !== "optional") {
        await reset();
        return first("login_retry", true);
      }
      await p.as.store.setTxMfa(o.tx.id, { stage: "password_unenrolled", login: o.tx.mfaLogin ?? null, ticket: null });
      return screen("password");
    }
    const out = await stepCheck(p, { ...o, rawLogin: login, secret: o.form.get("code") ?? "", ask: { kind: "code" } });
    if (out.kind === "ok") {
      if (out.answer.next !== "password" || !out.answer.ticket) {
        await reset();
        return first("login_retry", true);
      }
      await p.as.store.setTxMfa(o.tx.id, { stage: "password_ticket", login: o.tx.mfaLogin ?? null, ticket: out.answer.ticket });
      return screen("password");
    }
    if (out.kind === "fail") {
      await reset();
      return first("login_code_fail");
    }
    return screen("code", "login_retry", true);
  }

  // password screen: after a correct code (ticket) or after "not set up"
  if ((stage === "password_ticket" && !o.tx.mfaTicket) || (stage === "password_unenrolled" && mode === "required")) {
    await reset();
    return first("login_retry", true);
  }
  const ask: StepAsk = stage === "password_ticket" ? { kind: "password", step: "password_ticket", ticket: o.tx.mfaTicket! } : { kind: "password", step: "password_unenrolled" };
  const out = await stepCheck(p, { ...o, rawLogin: login, secret: o.form.get("password") ?? "", ask });
  if (out.kind === "ok") return out;
  if (out.kind === "fail") {
    await reset();
    return first("login_fail");
  }
  return screen("password", "login_retry", true);
}
