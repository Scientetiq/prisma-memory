// Error page without a step form (only the language switch): "the sign-in link is wrong" — an unknown program or redirect address,
// a foreign or expired transaction, a wrong CSRF or Origin (without a redirect: otherwise sign-in would be an open redirect);
// "page not available" — <sign-in>/account is switched off. The text and the status come from contracts/edge/error-codes.json.
import { EDGE_AUTH_TEXTS } from "../texts.gen.ts";
import { pageText } from "./catalog.ts";
import { escapeHtml, pageResponse, screenText } from "./layout.ts";
import { COMMON_TEXT } from "../messages/pages/common.ts";

/** Title of the sign-in pages, in the language of the request. */
export const pageTitle = (): string => pageText(COMMON_TEXT, "page_title");

/**
 * A page with one text from the contract. status — by the contract (http) unless the caller sets its own. Its language switch
 * posts the code; routes/language.ts shows the pages it knows by code again.
 */
export function textPage(code: string, o: { status?: number; headers?: Record<string, string>; setCookie?: readonly string[]; title?: string } = {}): Response {
  const title = o.title ?? pageTitle();
  return pageResponse({
    status: o.status ?? EDGE_AUTH_TEXTS[code]?.http ?? 200, title, headers: o.headers, setCookie: o.setCookie, lang: { page: code },
    body: `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(screenText(code))}</p>`,
  });
}

/** The sign-in link is wrong (400): start again from the program. */
export const linkInvalidPage = (setCookie: readonly string[] = []): Response => textPage("link_invalid", { setCookie });
