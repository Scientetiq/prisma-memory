// Second-factor screens: with mode optional and required sign-in runs through three screens of one
// transaction — e-mail → code → password. The markup is the sign-in page (pages/login.ts) with another form: the title,
// the step message, the program and the phishing warning stay the same. Texts — messages/pages/code.ts.
//   e-mail   — the e-mail field (filled only from the transaction's login_hint) and "Continue"; nothing goes inside;
//   code     — one field "Code from the app or a recovery code" and "Continue"; with optional, below it a button "I have no
//              second factor set up" (a POST form: without JavaScript a link cannot submit it) → the password screen without a code;
//   password — the password field and "Sign in" (after a correct code or after "not set up").
// The code screen is the same for any e-mail, byte for byte except CSRF: the entered e-mail is not echoed into the page and
// nobody looks it up. A refusal comes only after the code step (or after the password with "not set up").
import type { PasswordSource } from "@memory/wire/common";
import { scopedPath } from "../link-scope.ts";
import { accountTitle } from "./account.ts";
import { pageText } from "./catalog.ts";
import { csrfField, escapeHtml, screenText, type TextVars } from "./layout.ts";
import { agentsPasswordField, loginPage, type LoginScreen } from "./login.ts";
import { CODE_TEXT, type CodeKey } from "../messages/pages/code.ts";

const t = (key: CodeKey): string => escapeHtml(pageText(CODE_TEXT, key));

export type MfaScreen = "email" | "code" | "password";

export interface MfaScreenInput extends Omit<LoginScreen, "form"> {
  screen: MfaScreen;
  /** mode optional: the code screen has "I have no second factor set up" */
  optional: boolean;
}

/** Form of the e-mail screen. */
export function emailForm(s: Pick<LoginScreen, "action" | "csrf" | "loginHint">): string {
  return `<form method="post" action="${escapeHtml(scopedPath(s.action))}">${csrfField(s.csrf)}`
    + `<label for="login">${t("email_label")}</label>`
    + `<input id="login" name="login" type="text" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" required`
    + `${s.loginHint ? ` value="${escapeHtml(s.loginHint)}"` : ""}>`
    + `<button type="submit">${t("continue")}</button></form>`;
}

/** Form of the code screen; with optional — a second form "not set up". */
export function codeForm(s: Pick<LoginScreen, "action" | "csrf">, optional: boolean): string {
  const code = `<form method="post" action="${escapeHtml(scopedPath(s.action))}">${csrfField(s.csrf)}`
    + `<label for="code">${t("code_label")}</label>`
    + `<input id="code" name="code" type="text" autocomplete="one-time-code" autocapitalize="none" spellcheck="false" maxlength="64" required>`
    + `<button type="submit">${t("continue")}</button></form>`;
  const skip = optional
    ? `<form method="post" action="${escapeHtml(scopedPath(s.action))}">${csrfField(s.csrf)}<input type="hidden" name="unenrolled" value="1">`
      + `<button type="submit" class="second">${t("no_factor")}</button></form>`
    : "";
  return code + skip;
}

/** Form of the password screen (after the code or after "not set up"); without a directory — the field labelled "Password for agents". */
export function passwordForm(s: Pick<LoginScreen, "action" | "csrf" | "passwordSource">): string {
  return `<form method="post" action="${escapeHtml(scopedPath(s.action))}">${csrfField(s.csrf)}`
    + (s.passwordSource === "agents" ? agentsPasswordField()
      : `<label for="password">${t("password_label")}</label>`
        + `<input id="password" name="password" type="password" autocomplete="current-password" required>`)
    + `<button type="submit">${t("sign_in")}</button></form>`;
}

/** Page of a second-factor screen. */
export function mfaPage(s: MfaScreenInput): Response {
  const form = s.screen === "email" ? emailForm(s) : s.screen === "code" ? codeForm(s, s.optional) : passwordForm(s);
  return loginPage({ ...s, form });
}

/** Second-factor screen of the <sign-in>/account page: title and intro as on its sign-in form (pages/account.ts). */
export function accountMfaPage(o: { csrf: string; screen: MfaScreen; optional: boolean; message: string | null; vars?: TextVars; setCookie?: readonly string[];
                                    passwordSource?: PasswordSource }): Response {
  return mfaPage({ action: "/account/login", csrf: o.csrf, loginHint: null, program: null, message: o.message, intro: screenText("account_login"),
    title: accountTitle(), vars: o.vars, setCookie: o.setCookie, screen: o.screen, optional: o.optional, passwordSource: o.passwordSource });
}
