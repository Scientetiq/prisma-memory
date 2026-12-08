// The consent screen. Version 1: "The program … will get access to memory on your behalf: to read the open data you see. It
// will not be able to write or delete. Allow?". Version 2 (writing from outside is on and some action is allowed,
// contracts/edge/calls.md 12.3): "… to read the open data you see and to write as you: <the allowed actions in plain words>
// …". "Allow" and "Cancel". The version shown goes into the form (consent) and is compared with the settings at "Allow":
// a version that changed in between shows the screen again, so the version sent inside is always the one the person saw.
// Consent is asked for every connection and is not remembered. The form ends with a redirect to the program, so form-action
// of the CSP also holds the exact origin of the checked redirect address (formSources). Texts — messages/pages/consent.ts
// and the contract (consent_read, consent_write).
import type { C2Action } from "@memory/edge-core";
import { scopedPath } from "../link-scope.ts";
import { pageText } from "./catalog.ts";
import { csrfField, escapeHtml, messageHtml, pageResponse, screenText } from "./layout.ts";
import { consentField } from "../settings.ts";
import { pageTitle } from "./error.ts";
import { CONSENT_TEXT, type ConsentActionKey, type ConsentKey } from "../messages/pages/consent.ts";

const t = (key: ConsentKey): string => escapeHtml(pageText(CONSENT_TEXT, key));

export interface ConsentScreen {
  csrf: string;
  program: string;
  /** origin of the redirect address for form-action (http://127.0.0.1:53682, cursor:); for [::1] — empty */
  formSources: readonly string[];
  /** code of the message above the form: login_retry or null */
  message: string | null;
  setCookie?: readonly string[];
  /** the consent version shown (1 — reading; 2 — reading and the actions below); absent — 1 */
  consent?: 1 | 2;
  /** version 2: the allowed actions, named in plain words in this order */
  actions?: readonly C2Action[];
}

/** The allowed actions in plain words, in the language of the page. */
export function actionsText(actions: readonly C2Action[]): string {
  return actions.map((a) => pageText(CONSENT_TEXT, `action_${a}` as ConsentActionKey)).join(pageText(CONSENT_TEXT, "list_separator"));
}

export function consentPage(s: ConsentScreen): Response {
  const v2 = s.consent === 2 && (s.actions?.length ?? 0) > 0;
  const text = v2 ? screenText("consent_write", { program: s.program, actions: actionsText(s.actions!) }) : screenText("consent_read", { program: s.program });
  return pageResponse({
    // the switch posts to the sign-in step's route, never to the decision's: it shows this screen again (routes/language.ts)
    status: 200, title: pageTitle(), formSources: s.formSources, setCookie: s.setCookie, lang: { action: "/oauth/login", csrf: s.csrf },
    body: `<h1>${t("heading")}</h1>${messageHtml(s.message)}<p>${escapeHtml(text)}</p>`
      + `<form method="post" action="${escapeHtml(scopedPath("/oauth/consent"))}">${csrfField(s.csrf)}<input type="hidden" name="consent" value="${consentField(v2 ? 2 : 1, v2 ? s.actions! : [])}">`
      + `<button type="submit" name="decision" value="allow">${t("allow")}</button>`
      + `<button type="submit" name="decision" value="deny" class="second">${t("cancel")}</button></form>`,
  });
}
