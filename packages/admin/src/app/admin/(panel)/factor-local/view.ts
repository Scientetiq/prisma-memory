// "Two-step sign-in" of the local administrator (the panel's half): who may open the page, what the
// gateway's state means, how its refusals read, and the small helpers of the set-up flow. Everything is decided by the
// gateway (routes /api/v1/admin/local-totp*: own session of admin@local only, `Cache-Control: no-store`); this
// module only says it in words, in the reader's language (area panel-factor-local). A plain module — the page, the
// actions and the client form all read it.
import type { Session } from "@/lib/session";
import { RECOVERY_CODES_MAX } from "@/lib/local-factor";
import { FACTOR_LOCAL_TEXT as TEXT } from "@/messages/panel-factor-local";

export { TEXT };

export const STATUS_PATH = "/api/v1/admin/local-totp";

/** State of the factor (GET /api/v1/admin/local-totp). */
export interface LocalTotpStatus {
  enrolled: boolean;
  pending: boolean;
  required: boolean;
  recovery_left: number;
  activated_at: string | null;
}

/** The answer is that state; anything else is not trusted (a gateway of another version, a proxy page). */
export function parseStatus(d: unknown): LocalTotpStatus | null {
  const o = (d ?? null) as Partial<Record<keyof LocalTotpStatus, unknown>> | null;
  if (!o || typeof o.enrolled !== "boolean" || typeof o.required !== "boolean") return null;
  const left = typeof o.recovery_left === "number" && Number.isInteger(o.recovery_left) ? Math.min(RECOVERY_CODES_MAX, Math.max(0, o.recovery_left)) : 0;
  return { enrolled: o.enrolled, pending: o.pending === true, required: o.required, recovery_left: left,
           activated_at: typeof o.activated_at === "string" && o.activated_at ? o.activated_at : null };
}

/** Ways a `mem_as_` session can be signed in by (`auth_method`) that belong to the local administrator. */
const LOCAL_METHODS = new Set(["local", "local_breakglass"]);

/**
 * The session is the local administrator's own: the legacy panel token `mem_adm_` (issued only by the admin@local sign-in)
 * or a `mem_as_` session signed in by login and password. A single sign-on administrator, a tool session and a session the
 * gateway did not describe are not — the page shows them a note and calls nothing.
 */
export function isLocalSession(s: Pick<Session, "token" | "authMethod"> | null): boolean {
  if (!s) return false;
  if (s.token.startsWith("mem_adm_")) return true;
  return s.token.startsWith("mem_as_") && LOCAL_METHODS.has(s.authMethod ?? "");
}

/** The browser opened the page over plain HTTP from another machine: the secret would cross the network unencrypted. */
export function plainHttpExposed(protocol: string, hostname: string): boolean {
  const h = hostname.toLowerCase();
  const loopback = h === "localhost" || h.endsWith(".localhost") || h === "[::1]" || h === "::1" || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h);
  return protocol === "http:" && !loopback;
}

/** QR from the gateway as a picture: the SVG goes into a data address of an <img>, never into the page markup. */
export const qrImageSrc = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** The secret as text in groups of four — easier to type into the app. */
export const groupedSecret = (s: string): string => s.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");

/** Text of the file with the recovery codes (made in the browser). */
export function codesFileText(login: string, codes: readonly string[], when: Date = new Date()): string {
  return [TEXT.codesFileTitle(login), TEXT.codesFileIssued(when.toISOString().slice(0, 10)), TEXT.codesFileOnce, "", ...codes, ""].join("\n");
}


/** A refusal of the gateway in words. `reason` first (answers keep the top-level codes and add a `reason`). */
export function refusalText(status: number, d: { code?: unknown; reason?: unknown; message?: unknown; retry_after?: unknown } | null): string {
  const reason = typeof d?.reason === "string" ? d.reason : "";
  switch (reason) {
    case "bad_password": return TEXT.badPassword;
    case "bad_code": return TEXT.badCode;
    case "code_expired": return TEXT.codeExpired;
    case "already_enrolled": return TEXT.alreadyEnrolled;
    case "required": return TEXT.requiredText;
    case "factor_locked": return TEXT.factorLocked;
    case "factor_unavailable": return TEXT.factorUnavailable;
  }
  if (status === 404) return TEXT.unavailable;
  if (status === 429) return TEXT.tooManyAttempts;
  return typeof d?.message === "string" && d.message ? d.message : TEXT.failed(status);
}

/** A 401 that is about what was typed (password or code), not about the session: the session stays, the form says why. */
export const typedRefusal = (status: number, d: { reason?: unknown } | null): boolean =>
  status === 401 && (d?.reason === "bad_password" || d?.reason === "bad_code");
