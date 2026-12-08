// Return to a program on [::1]: an origin with an IPv6 address apparently cannot be written into form-action of the CSP,
// and Chrome would cancel the redirect after the form. So instead of 302 — a 200 page with the link "Return to the
// program". The link address is the checked redirect address from the anchors with code (or error), state and iss; it is escaped like any
// substitution. The text depends on the outcome the address itself carries:
//   code  — "Done. Go back to the program … — the connection is complete" (return_link);
//   error — without "Done": temporarily_unavailable — "Sign-in is not possible right now…" (login_retry), other errors
//           (access_denied after "Cancel", request errors) — only the link: the program itself will say what is wrong.
// The link is http(s) only: the address comes from matchRedirect (mode link — only http://[::1]), but the page does not rely on
// that and never outputs another scheme (javascript:, data: and the like) as a link. Texts — messages/pages/return-link.ts and
// the contract.
import { escapeHtml, pageResponse, screenText } from "./layout.ts";
import { pageTitle } from "./error.ts";
import { pageText } from "./catalog.ts";
import { RETURN_LINK_TEXT } from "../messages/pages/return-link.ts";

/** Text above the link by the outcome in the redirect address; null — no text. */
function outcomeText(u: URL | null, program: string): string | null {
  const error = u?.searchParams.get("error") ?? null;
  if (error === null) return u?.searchParams.has("code") ? screenText("return_link", { program }) : null;
  return error === "temporarily_unavailable" ? screenText("login_retry") : null;
}

export function returnLinkPage(location: string, program: string, setCookie: readonly string[] = []): Response {
  let u: URL | null;
  try {
    u = new URL(location);
  } catch {
    u = null;
  }
  const linkOk = u !== null && (u.protocol === "http:" || u.protocol === "https:");
  const text = outcomeText(u, program);
  // no language switch here: the page is shown once, after the sign-in is over, and the switch would lead away from the
  // one link that carries the answer to the program (it cannot be shown again: nothing of it is kept)
  return pageResponse({
    status: 200, title: pageTitle(), setCookie, lang: null,
    body: `<h1>${escapeHtml(pageTitle())}</h1>${text ? `<p>${escapeHtml(text)}</p>` : ""}`
      + (linkOk ? `<p><a href="${escapeHtml(location)}">${escapeHtml(pageText(RETURN_LINK_TEXT, "back_to_program"))}</a></p>` : ""),
  });
}
