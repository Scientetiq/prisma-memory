// The code from an authenticator app at the workspace sign-in by e-mail and password (the workspace's half; the gateway
// decides everything): the state that the sign-in actions and the "Code at sign-in" actions hand to their forms, and the
// small pure helpers both read. A plain module: server actions and client forms import it. Nothing here holds the
// password, the setup ticket or the confirmation handle: the ticket is spent inside one server action, the handle stays in
// an httpOnly cookie (lib/local-factor-setup.ts), and the password is never part of a state.
import { failState, okState, type ActionResult } from "./action-state";

/** Longest code the gateway takes in `otp` / `code` (raw, before spaces and dashes are dropped). */
export const OTP_INPUT_MAX = 64;
/** Longest password the forms send (the gateway's own limit is checked there again). */
export const PASSWORD_INPUT_MAX = 1024;
/** Longest sign-in name the gateway takes, in characters (LOGIN_MAX of packages/gateway/src/local-login.ts). */
export const LOGIN_INPUT_MAX = 200;

/** A new secret shown once: the QR code as a picture address, the key as text, and until when the setup waits. */
export interface FactorPending { qrSrc: string; secretText: string; expiresAt: string }

/** State of the sign-in form and of the "Code at sign-in" forms. */
export interface FactorFlowState extends ActionResult {
  /** Sign-in: the account has a code — the form shows the code field, first asked (`required`) or asked again (`retry`). */
  otp?: "required" | "retry";
  /** Sign-in: the e-mail as typed (never the password), so a page re-rendered without JavaScript fills it in again. */
  login?: string;
  /** `server_time` of a refusal of the code: the browser compares it with its own clock. */
  serverTime?: string;
  /** A setup waits for its first code. */
  pending?: FactorPending;
  /** The ten recovery codes, once. */
  codes?: string[];
  /** Sign-in: the setup cannot go on — the form goes back to the password. */
  restart?: boolean;
}
export type FactorFlow = FactorFlowState | null;

type FlowExtra = Partial<Omit<FactorFlowState, "ok" | "message" | "at">>;
export const flowFail = (message: string, extra: FlowExtra = {}): FactorFlowState => ({ ...failState(message), ...extra });
export const flowOk = (message: string, extra: FlowExtra = {}): FactorFlowState => ({ ...okState(message), ...extra });

/** The QR code from the gateway as a picture: the SVG goes into a data address of an <img>, never into the page markup. */
export const qrImageSrc = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** The key as text in groups of four — easier to type into the app. */
export const groupedSecret = (s: string): string => s.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");

/** `server_time` of a refusal, only when it is a real ISO time; anything else is dropped. */
export function serverTimeOf(v: unknown): string | null {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(v)) return null;
  return Number.isFinite(Date.parse(v)) ? v : null;
}

/** The browser's clock and the server's differ by more than a minute: the person's phone may be off too. */
export function clockSkewed(serverTime: string | null | undefined, nowMs: number): boolean {
  const at = serverTime ? Date.parse(serverTime) : NaN;
  return Number.isFinite(at) && Math.abs(nowMs - at) > 60_000;
}

/** Minutes of a wait from `retry_after` (seconds; body or header), at least one; unknown — the gateway's 15. */
export function waitMinutes(...seconds: unknown[]): number {
  const s = seconds.find((x): x is number => typeof x === "number" && Number.isFinite(x) && x > 0);
  return s === undefined ? 15 : Math.max(1, Math.ceil(s / 60));
}

/** The secret of a setup answer (POST …/factor/start, /me/local-factor/setup, /replace), or null when its shape is wrong. */
export function pendingOf(d: unknown): FactorPending | null {
  const o = (d ?? null) as { qr_svg?: unknown; secret_text?: unknown; expires_at?: unknown } | null;
  if (!o || typeof o.qr_svg !== "string" || !o.qr_svg || typeof o.secret_text !== "string" || !o.secret_text || typeof o.expires_at !== "string") return null;
  return { qrSrc: qrImageSrc(o.qr_svg), secretText: o.secret_text, expiresAt: o.expires_at };
}

/** Most recovery codes an answer may carry (the gateway decides how many; today ten). */
export const RECOVERY_CODES_MAX = 50;

/** The recovery codes of an answer — a non-empty list of short strings, however many the gateway made — or null. */
export function recoveryCodesOf(v: unknown): string[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > RECOVERY_CODES_MAX) return null;
  const codes = v.filter((c): c is string => typeof c === "string" && c.length > 0 && c.length <= OTP_INPUT_MAX);
  return codes.length === v.length ? codes : null;
}

/** GET /api/v1/me/local-factor. */
export interface LocalFactorStatus {
  available: boolean;
  enrolled: boolean;
  pending: boolean;
  required: boolean;
  recovery_left: number;
  activated_at: string | null;
}

/** The state answer; anything else (another gateway version, a proxy page) is not trusted. */
export function parseFactorStatus(d: unknown): LocalFactorStatus | null {
  const o = (d ?? null) as Partial<Record<keyof LocalFactorStatus, unknown>> | null;
  if (!o || typeof o.available !== "boolean" || typeof o.enrolled !== "boolean" || typeof o.required !== "boolean") return null;
  const left = typeof o.recovery_left === "number" && Number.isInteger(o.recovery_left) ? Math.min(RECOVERY_CODES_MAX, Math.max(0, o.recovery_left)) : 0;
  return { available: o.available, enrolled: o.enrolled, pending: o.pending === true, required: o.required, recovery_left: left,
           activated_at: typeof o.activated_at === "string" && o.activated_at ? o.activated_at : null };
}

export const LOCAL_FACTOR_PATH = "/api/v1/me/local-factor";
