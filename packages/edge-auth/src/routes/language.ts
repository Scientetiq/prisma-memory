// The language switch at the bottom of the sign-in pages (pages/layout.ts langNav). No script runs on the pages and the
// front routes only the existing paths, so the switch is a POST form to an existing step route, told apart by its field
// `lang`; it never reaches the step itself (no password, code or decision is read, nothing goes inside, no limit of a
// sign-in step is counted, the flight of a step is not joined):
//   POST P/oauth/login   — the pages of a sign-in with a program (sign-in, e-mail, code, password, consent) and every page
//                          without a step (an error, "try later", "switched off", "all disconnected");
//   POST P/account/login — the pages of <sign-in>/account (sign-in, e-mail, code, password, the list).
// The answer, under the request's own link and nowhere else (no redirect, no address taken from the request):
//   - a step page: this browser's transaction (the __Host-mlx cookie, made through this link), at a step this route shows,
//     with the form's CSRF and the own Origin — the same step again (the screen of the transaction's second-factor stage,
//     consent, the list), now in the chosen language;
//   - a page without a step: a clean form with the code of a page this module knows, no CSRF field, the own Origin — the
//     same text again, in the chosen language;
//   - anything else — "the sign-in link is wrong", as a step with a foreign form gets, in the language of the request and
//     without a cookie.
// The choice is set (the __Host-mll cookie, cookies.ts) only with one of those two answers and only when the value is exactly
// one of the five codes; another value changes nothing and is never echoed. The per-address limit of the pages
// (authorize_per_min, as GET <sign-in>/account) is taken first; the answer-time floor of the route applies (the caller runs
// this inside it).
import type { EdgeClient } from "@memory/edge-core";
import type { Params } from "../as/params.ts";
import { langCookie } from "../cookies.ts";
import { langCode, pageLang, withPageLang } from "../pages/catalog.ts";
import { accountDisabledPage, accountRevokedPage } from "../pages/account.ts";
import { linkInvalidPage } from "../pages/error.ts";
import { loginDisabledPage, retryPage } from "../pages/retry.ts";
import type { LoginTx } from "../store/types.ts";
import { formOk, originOk, txOf, type PagesDeps } from "./common.ts";

/** The field of the switch form that names the language. */
export const LANG_FIELD = "lang";

/** The form is a switch form: it carries the field lang (a repeated one too: then it is refused as a switch, never read as a step). */
export function isSwitch(form: Params): boolean {
  return form.get(LANG_FIELD) !== undefined || form.duplicated(LANG_FIELD);
}

/** The pages without a step the switch shows again, by the code of their text (pages/error.ts textPage). */
const BY_CODE: Readonly<Record<string, (setCookie: readonly string[]) => Response>> = {
  link_invalid: (c) => linkInvalidPage(c),
  login_retry: (c) => retryPage(30, 503, c),
  login_disabled: (c) => loginDisabledPage(c),
  account_revoked: (c) => accountRevokedPage(c),
  account_disabled: (c) => accountDisabledPage(c),
};

/** The codes of the pages without a step the switch shows again. */
export const SWITCH_PAGES: readonly string[] = Object.keys(BY_CODE);

export interface SwitchRoute {
  /** the kind of the oauth_limited event when the per-address limit refuses */
  kind: "authorize" | "account";
  /** the step page of this browser's transaction, or null: the route does not show this transaction */
  show(tx: LoginTx, setCookie: readonly string[]): Response | null | Promise<Response | null>;
  /** whether a page without a step may be shown again through this route */
  byCode: boolean;
}

/** POST of a switch form (see the header). */
export async function languageSwitch(p: PagesDeps, req: Request, client: EdgeClient, form: Params, route: SwitchRoute): Promise<Response> {
  const s = p.as.settings();
  if (!p.as.limits.take("authorize", client.ip, s.ipLimits.authorizePerMin, s.natCidrs, s.ipLimits.natMultiplier)) {
    p.as.events.emit("warn", "oauth_limited", { kind: route.kind, ip_prefix: client.ipPrefix });
    return retryPage(60, 429);
  }
  const choice = langCode(form.get(LANG_FIELD));
  const setCookie = choice ? [langCookie(choice)] : [];
  const lang = choice ?? pageLang();
  const tx = await txOf(p, req, client.ip);
  if (tx && formOk(req, form, tx, p.as.site.issuerOf(tx.host))) {
    const page = await withPageLang(lang, () => route.show(tx, setCookie));
    if (page) return page;
    return linkInvalidPage();
  }
  const code = form.get("page");
  if (route.byCode && form.problem === null && form.get("csrf") === undefined && code !== undefined && Object.hasOwn(BY_CODE, code)
      && originOk(req, p.as.site.issuerOf(client.host))) {
    return withPageLang(lang, () => BY_CODE[code]!(setCookie));
  }
  return linkInvalidPage();
}
