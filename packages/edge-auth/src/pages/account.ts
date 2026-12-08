// The <sign-in>/account page: "My connections from outside" — only after a fresh full sign-in (e-mail and
// password; a live sign-in session is not used here, no consent is needed). The list of own connections: program, when
// created, when last used; "Disconnect" for each and "Disconnect all". Only narrowing: nothing can be switched on or
// configured here. Times are shown in UTC: the edge does not know the person's time zone. Texts — messages/pages/account.ts.
import type { PasswordSource } from "@memory/wire/common";
import { scopedPath } from "../link-scope.ts";
import type { AccountConnection } from "../store/types.ts";
import { pageText } from "./catalog.ts";
import { csrfField, escapeHtml, pageResponse, screenText, type TextVars } from "./layout.ts";
import { loginPage } from "./login.ts";
import { textPage } from "./error.ts";
import { ACCOUNT_TEXT, type AccountKey } from "../messages/pages/account.ts";

const t = (key: AccountKey): string => pageText(ACCOUNT_TEXT, key);

/** Title of the account pages, in the language of the request. */
export const accountTitle = (): string => t("heading");

/** "2030-01-15 12:05 UTC". */
export function utcTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())} ${t("time_zone")}`;
}

/** Sign-in form of the connections page. */
export function accountLoginPage(o: { csrf: string; message: string | null; vars?: TextVars; setCookie?: readonly string[]; passwordSource?: PasswordSource }): Response {
  return loginPage({ action: "/account/login", csrf: o.csrf, loginHint: null, program: null, message: o.message, intro: screenText("account_login"),
    title: accountTitle(), vars: o.vars, setCookie: o.setCookie, passwordSource: o.passwordSource });
}

export interface AccountRow extends AccountConnection { program: string }

/** The person's connections with the "Disconnect" and "Disconnect all" buttons. */
export function accountListPage(o: { csrf: string; rows: readonly AccountRow[]; setCookie?: readonly string[] }): Response {
  const rows = o.rows.map((r) => `<tr><td>${escapeHtml(r.program)}</td><td>${escapeHtml(utcTime(r.createdAt))}</td>`
    + `<td>${escapeHtml(r.lastUsedAt ? utcTime(r.lastUsedAt) : t("never_used"))}</td>`
    + `<td><form method="post" action="${escapeHtml(scopedPath("/account/revoke"))}">${csrfField(o.csrf)}<input type="hidden" name="connection_id" value="${escapeHtml(r.connectionId)}">`
    + `<button type="submit" class="second">${escapeHtml(t("disconnect"))}</button></form></td></tr>`).join("");
  const table = o.rows.length
    ? `<table><thead><tr><th>${escapeHtml(t("col_program"))}</th><th>${escapeHtml(t("col_connected"))}</th><th>${escapeHtml(t("col_last_used"))}</th><th></th></tr></thead><tbody>${rows}</tbody></table>`
      + `<form method="post" action="${escapeHtml(scopedPath("/account/revoke"))}">${csrfField(o.csrf)}<input type="hidden" name="all" value="1">`
      + `<button type="submit">${escapeHtml(t("disconnect_all"))}</button></form>`
      + `<p class="note">${escapeHtml(t("disconnect_all_note"))}</p>`
    : `<p>${escapeHtml(t("none"))}</p>`;
  // the switch posts to the page's sign-in route, never to the revocation's: it shows the list again (routes/language.ts)
  return pageResponse({ status: 200, title: accountTitle(), setCookie: o.setCookie, body: `<h1>${escapeHtml(accountTitle())}</h1>${table}`,
    lang: { action: "/account/login", csrf: o.csrf } });
}

/** After "Disconnect all". */
export const accountRevokedPage = (setCookie: readonly string[] = []): Response => textPage("account_revoked", { status: 200, title: accountTitle(), setCookie });

/** The page is switched off (edge.account_page_enabled = false): 404 by the contract. */
export const accountDisabledPage = (setCookie: readonly string[] = []): Response => textPage("account_disabled", { title: accountTitle(), setCookie });
