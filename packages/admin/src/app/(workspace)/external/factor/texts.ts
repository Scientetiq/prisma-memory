export interface FactorState {
  mode: "off" | "optional" | "required";
  enrolled: boolean;
  label: string | null;
  activated_at: string | null;
  recovery_left: number;
  recovery_low: boolean;
  locked_until: string | null;
  /** The name a set-up makes for the line in the authenticator app. A line made earlier keeps the name it was made with,
   *  which may differ from this one. */
  issuer?: string;
}

/** A second-factor answer the pages understand: one of the three modes and a yes/no for "set up". Anything else (an empty
 *  body, a mode the panel does not know) counts as unknown, and the pages fail closed as for a failed read. */
export const knownFactor = (f: unknown): f is FactorState => {
  const x = f as Partial<FactorState> | null | undefined;
  return !!x && typeof x === "object" && (x.mode === "off" || x.mode === "optional" || x.mode === "required") && typeof x.enrolled === "boolean";
};
/** Mode `required` and no factor set up: no step is offered (an attempt would fail and count against the address). */
export const factorFirst = (f: FactorState | null): boolean => !!f && f.mode === "required" && !f.enrolled;
/** The second-factor gate of "Connect an agent": closed while the state is unknown or the factor is required and not set
 *  up. Nothing that connects an agent — steps, addresses, the person's own link — passes a closed gate. */
export const factorGateClosed = (f: unknown): boolean => !knownFactor(f) || factorFirst(f);

/** The two pages the set-up of the code for agents runs on. */
export type FactorPage = "connect" | "factor";
export const FACTOR_PATH = "/external/factor";
/** The address of each of the two pages. */
export const FACTOR_PAGE_PATH: Readonly<Record<FactorPage, string>> = Object.freeze({ connect: "/connect", factor: FACTOR_PATH });
/** The sign-in links these pages produce for a fresh sign-in: one fixed address per page, never taken from an answer, a
 *  form or the query string, so the pages produce only these two. /login itself accepts any return path that safeNext
 *  accepts (lib/login-return.ts); this list narrows what the pages produce, not what /login accepts. */
export const FRESH_LOGIN_HREF: Readonly<Record<FactorPage, string>> = Object.freeze({
  connect: "/login?fresh=1&next=/connect",
  factor: "/login?fresh=1&next=/external/factor",
});
export const freshLoginHref = (page: unknown): string => (page === "connect" ? FRESH_LOGIN_HREF.connect : FRESH_LOGIN_HREF.factor);
/** The sign-in link after an ended session: back to the page of the list above. */
export const endedLoginHref = (page: FactorPage): string => loginHref({ expired: true, next: FACTOR_PAGE_PATH[page] });

export { MODE_TEXT } from "@/messages/ws-external";

/** The minutes of the fresh sign-in window as the gateway reports them; anything else is not shown. */
const freshMinutes = (details: unknown): number | null => {
  const m = (details as { fresh_login_min?: unknown } | null | undefined)?.fresh_login_min;
  return typeof m === "number" && Number.isInteger(m) && m > 0 && m <= 1440 ? m : null;
};

export function factorRefusal(r: { status: number; code: string; message: string; details?: unknown }, page: FactorPage = "factor"): { message: string; lines: string[]; link?: { href: string; label: string } } {
  switch (r.code) {
    case "factor_fresh_login_required":
      return { message: WS_EXTERNAL_MESSAGES.signInAgainFirst, lines: [WS_EXTERNAL_MESSAGES.freshLoginText(freshMinutes(r.details))],
        link: { href: freshLoginHref(page), label: WS_EXTERNAL_MESSAGES.signInAgain } };
    case "factor_first_confirm_required": return { message: WS_EXTERNAL_MESSAGES.officeNetworkOrSupportConfirmation, lines: [WS_EXTERNAL_MESSAGES.firstConfirmText] };
    case "already_enrolled": return { message: WS_EXTERNAL_MESSAGES.secondFactorAlreadySetUp, lines: [WS_EXTERNAL_MESSAGES.toChangeYourPhoneSelect] };
    case "proof_required": return { message: WS_EXTERNAL_MESSAGES.codeNotAccepted, lines: [WS_EXTERNAL_MESSAGES.proofHint] };
    case "bad_code": return { message: WS_EXTERNAL_MESSAGES.codeNotAccepted2, lines: [WS_EXTERNAL_MESSAGES.checkThatTheTimeOn] };
    case "code_expired": return { message: WS_EXTERNAL_MESSAGES.setupTimeExpired, lines: [WS_EXTERNAL_MESSAGES.startSetupAgain2] };
    case "factor_locked": return { message: WS_EXTERNAL_MESSAGES.tooManyIncorrectCodes, lines: [WS_EXTERNAL_MESSAGES.tryAgainLaterIfYour] };
    case "factor_unavailable": return { message: WS_EXTERNAL_MESSAGES.secondFactorCurrentlyUnavailable, lines: [WS_EXTERNAL_MESSAGES.tryAgainLater] };
    default: return { message: r.message || WS_EXTERNAL_MESSAGES.couldNotCompleteTheAction, lines: [] };
  }
}

export function codesFileText(codes: readonly string[], when: Date = new Date()): string {
  return [WS_EXTERNAL_MESSAGES.companyMemorySecondFactorRecovery, WS_EXTERNAL_MESSAGES.issued(when.toISOString().slice(0, 10)),
    WS_EXTERNAL_MESSAGES.eachCodeCanBeUsed, "", ...codes, ""].join("\n");
}

export const qrImageSrc = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

import { loginHref } from "@/lib/login-return";
import { WS_EXTERNAL_MESSAGES } from "@/messages/ws-external";

export { WS_EXTERNAL_MESSAGES } from "@/messages/ws-external";
