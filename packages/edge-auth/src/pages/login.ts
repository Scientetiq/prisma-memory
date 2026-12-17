// The sign-in screen (mode off): e-mail and password, "Sign in". Above the form — the step message (generic refusal or
// "try later"), below the form — which program is connecting and the phishing warning. The e-mail field is filled only from
// login_hint of the program's request (from the transaction), never from what the person typed: so the answers to any refusal
// are byte-identical except CSRF — the entered string never returns into the page on any error.
// One markup for two places: sign-in with a program connection (/oauth/login) and <sign-in>/account (/account/login).
// Second-factor screens (e-mail, code, password after the code) — the same page with another form (pages/code.ts).
// Texts — messages/pages/login.ts and messages/pages/common.ts. Without a directory (passwordSource "agents") the password
// field carries the label "Password for agents" and a hint; with a directory the field carries the
// label "Password" and no hint.
import { escapeHtml, csrfField, messageHtml, pageResponse, type TextVars } from "./layout.ts";
import { pageTitle } from "./error.ts";
import { fill, pageText } from "./catalog.ts";
import { COMMON_TEXT } from "../messages/pages/common.ts";
import { LOGIN_TEXT, type LoginKey } from "../messages/pages/login.ts";
import { linkScope, scopedPath } from "../link-scope.ts";
import type { PasswordSource } from "@memory/wire/common";

const t = (key: LoginKey): string => escapeHtml(pageText(LOGIN_TEXT, key));

export interface LoginScreen {
  /** where to send the form */
  action: "/oauth/login" | "/account/login";
  csrf: string;
  /** login_hint from the transaction (already normalized) or empty */
  loginHint: string | null;
  /** program name from the anchors (sign-in with a connection only) */
  program: string | null;
  /** message code: login_fail, login_retry or null */
  message: string | null;
  /** intro text above the form (account page: account_login) */
  intro?: string | null;
  title?: string;
  vars?: TextVars;
  setCookie?: readonly string[];
  /** a ready form instead of e-mail and password (second-factor screens, pages/code.ts); its substitutions are already escaped */
  form?: string;
  /** where the password is checked, by the anchors the external part verified (as/clients.ts); none — directory */
  passwordSource?: PasswordSource;
}

/**
 * The password field without a directory: the label "Password for agents" and one hint line tied to the input.
 * The same field, name and order as with a directory; only the words around it differ.
 */
export function agentsPasswordField(): string {
  return `<label for="password">${t("agents_password_label")}</label>`
    + `<p class="note" id="password-hint">${t("agents_password_hint")}</p>`
    + `<input id="password" name="password" type="password" autocomplete="current-password" aria-describedby="password-hint" required>`;
}

/** The form posts under the request's link (P + action); a personal link's form has no login field (links.md 4). */
export function loginForm(s: LoginScreen): string {
  const withLogin = linkScope().link?.kind !== "personal";
  return `<form method="post" action="${escapeHtml(scopedPath(s.action))}">${csrfField(s.csrf)}`
    + (withLogin ? `<label for="login">${t("email_label")}</label>`
      + `<input id="login" name="login" type="text" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" required`
      + `${s.loginHint ? ` value="${escapeHtml(s.loginHint)}"` : ""}>` : "")
    + (s.passwordSource === "agents" ? agentsPasswordField()
      : `<label for="password">${t("password_label")}</label>`
        + `<input id="password" name="password" type="password" autocomplete="current-password" required>`)
    + `<button type="submit">${t("sign_in")}</button></form>`;
}

export function loginPage(s: LoginScreen): Response {
  const title = s.title ?? pageTitle();
  const program = s.program
    ? `<p class="note">${escapeHtml(fill(pageText(COMMON_TEXT, "program_note"), { program: s.program }))} `
      + `${escapeHtml(pageText(COMMON_TEXT, "phishing_note"))}</p>`
    : `<p class="note">${escapeHtml(pageText(COMMON_TEXT, "phishing_note"))}</p>`;
  return pageResponse({
    status: 200, title, setCookie: s.setCookie, lang: { action: s.action, csrf: s.csrf },
    body: `<h1>${escapeHtml(title)}</h1>${s.intro ? `<p>${escapeHtml(s.intro)}</p>` : ""}${messageHtml(s.message, s.vars)}${s.form ?? loginForm(s)}${program}`,
  });
}
