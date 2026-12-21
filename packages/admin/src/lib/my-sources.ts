// "My sources": the read model of GET /api/v1/me/connectors and the paths of its operations. The gateway decides who
// owns what; the workspace only forwards the person's own session.
export const MY_SOURCES_API = "/api/v1/me/connectors";
export const SOURCE_NAME_MAX = 200;

export type MySourceStatus = "draft" | "active" | "paused" | "error" | "needs_reconfirm" | "revoked";
export interface MySource {
  id: string; name: string; status: MySourceStatus; hook_path: string; fingerprint: string | null;
  consent: "current" | "outdated"; previous_valid_until: string | null; last_error: string | null;
  created_at: string; updated_at: string; consent_at: string | null;
  next_run_at: string | null; last_run_at: string | null; last_ok_at: string | null;
}
export interface MySources {
  sources: MySource[];
  consent: { version: string; text: string };
  receiving: boolean;
  limit: number;
}
export interface MySourceCreated { id: string; hook_path: string; webhook_secret: string }
export interface MySourceRotated { webhook_secret: string; previous_valid_until: string }

export const SOURCE_OPS = ["pause", "resume", "rotate", "remove", "reconfirm"] as const;
export type SourceOp = (typeof SOURCE_OPS)[number];
export const isSourceOp = (s: string): s is SourceOp => (SOURCE_OPS as readonly string[]).includes(s);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The gateway path and method of one operation on one source; null for an id that is not a source id. */
export function sourceOpPath(id: string, op: SourceOp): { path: string; method: "POST" | "DELETE" } | null {
  if (!UUID.test(id)) return null;
  const base = `${MY_SOURCES_API}/${id}`;
  if (op === "remove") return { path: base, method: "DELETE" };
  return { path: op === "rotate" ? `${base}/webhook-secret/rotate` : `${base}/${op}`, method: "POST" };
}

/** Which actions a source offers in its state (the gateway refuses the others). */
export function sourceActions(s: Pick<MySource, "status" | "consent">): { pause: boolean; resume: boolean; rotate: boolean; reconfirm: boolean } {
  const live = s.status !== "revoked";
  return {
    pause: s.status === "active" || s.status === "error",
    resume: s.status === "paused",
    rotate: live,
    reconfirm: live && (s.consent === "outdated" || s.status === "needs_reconfirm"),
  };
}

// ---------------------------------------------------------------- the sources a person connects with their own account

/** The second part of the page: GET /api/v1/me/meeting-sources and the paths of its operations. */
export const MEETING_SOURCES_API = "/api/v1/me/meeting-sources";
/** The return route of a provider's sign-in, under /auth on purpose (the sign-in gives no return address for it). */
export const SOURCE_OAUTH_CALLBACK = "/auth/sources/callback";
/** The path of the attempt cookies: the browser sends them to this path and every path under it, the return route among them. */
export const SOURCE_OAUTH_COOKIE_PATH = "/auth/sources";
/** How long an attempt cookie lives: 10 minutes. */
export const SOURCE_OAUTH_COOKIE_SEC = 600;
/** The longest query parameter of the return route, and the longest state or code, in characters (code points). */
export const SOURCE_PARAM_MAX = 2048;

/**
 * The field of the meeting forms that carries the consent version the page showed. A browser does not send a field's text
 * as the page wrote it: its reading of the page makes every CR and CRLF a LF, and the form's serialization makes every
 * line break a CRLF. The version travels as the hexadecimal digits of its UTF-16 units, which neither step changes, and
 * the action decodes it back to the listing's very text.
 */
export const CONSENT_VERSION_FIELD = "consent_version_hex";

/** A text as four lower-case hexadecimal digits per UTF-16 unit. */
export const encodeFormText = (s: string): string => {
  let out = "";
  for (let i = 0; i < s.length; i++) out += s.charCodeAt(i).toString(16).padStart(4, "0");
  return out;
};

/** The text `encodeFormText` gave, or null for a value it cannot have given (empty, of another length, another digit). */
export const decodeFormText = (hex: string): string | null => {
  if (!hex || hex.length % 4 !== 0 || !/^[0-9a-f]+$/.test(hex)) return null;
  let out = "";
  for (let i = 0; i < hex.length; i += 4) out += String.fromCharCode(Number.parseInt(hex.slice(i, i + 4), 16));
  return out;
};

/** More than `max` characters, counted as code points (a character outside the basic plane is one), as the gateway counts them. */
export const overChars = (v: string, max: number): boolean => v.length > max && (v.length > 2 * max || [...v].length > max);

/** Whether a path is the return route, in any spelling of it (letter case, repeated slashes, a trailing slash). */
export const isSourceOAuthReturn = (path: string): boolean =>
  path.toLowerCase().replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1") === SOURCE_OAUTH_CALLBACK;

export interface MeetingKind { kind: string; title: string; available: boolean; verified: "live" | "mock_only" }
export interface MeetingSource {
  id: string; kind: string; name: string; status: MySourceStatus; last_error: string | null; problem: string | null;
  language: string | null; consent: boolean; created_at: string; updated_at: string; consent_at: string | null;
  last_run_at: string | null; last_ok_at: string | null; next_run_at: string | null;
  skipped: Array<{ reason: string; count: number }>;
}
export interface MeetingSources {
  kinds: MeetingKind[];
  sources: MeetingSource[];
  consent: { version: string; text: string };
  limit: number;
}
export interface OAuthStarted { authorization_url: string; state: string; expires_in: number }

export const MEETING_OPS = ["connect", "pause", "resume", "reconfirm", "remove"] as const;
export type MeetingOp = (typeof MEETING_OPS)[number];
export const isMeetingOp = (s: string): s is MeetingOp => (MEETING_OPS as readonly string[]).includes(s);

/** The gateway path and method of one operation on one connection; null for an id that is not a connection id. */
export function meetingOpPath(id: string, op: MeetingOp): { path: string; method: "POST" | "DELETE" } | null {
  if (!UUID.test(id)) return null;
  const base = `${MEETING_SOURCES_API}/${id}`;
  if (op === "remove") return { path: base, method: "DELETE" };
  return { path: op === "connect" ? `${base}/oauth/start` : `${base}/${op}`, method: "POST" };
}

/**
 * The actions of a connection: the page's rule for every personal source (sourceActions), fed the consent as the word it
 * tests (this listing gives a Boolean); a `draft` offers "Connect account", every other connection that is not
 * `revoked` "Reconnect". A connection has no secret to change.
 */
export function meetingActions(s: Pick<MeetingSource, "status" | "consent">): { connect: boolean; reconnect: boolean; pause: boolean; resume: boolean; reconfirm: boolean } {
  const { pause, resume, reconfirm } = sourceActions({ status: s.status, consent: s.consent ? "current" : "outdated" });
  return { connect: s.status === "draft", reconnect: s.status !== "draft" && s.status !== "revoked", pause, resume, reconfirm };
}

/**
 * The closed list of the reasons the page shows for a provider's sign-in and for the start of one. The return route
 * writes no other value: a gateway reason outside the list becomes `oauth_failed`. The page shows no text for a value
 * of its parameter outside the list.
 */
export const OAUTH_REASONS = [
  "oauth_session_lost", "oauth_denied", "oauth_state_mismatch", "oauth_pending_absent", "oauth_exchange_refused", "oauth_provider_unavailable",
  "oauth_other_address", "oauth_app_missing", "oauth_scope_missing", "consent_outdated", "oauth_failed", "status_conflict",
] as const;
export type OAuthReason = (typeof OAUTH_REASONS)[number];
export const isOAuthReason = (s: unknown): s is OAuthReason => typeof s === "string" && (OAUTH_REASONS as readonly string[]).includes(s);

/** The statuses a completed sign-in can leave: the only values of the return route's `oauth_done`. */
export const OAUTH_DONE = ["active", "needs_reconfirm", "error"] as const;
export type OAuthDone = (typeof OAUTH_DONE)[number];
export const isOAuthDone = (s: unknown): s is OAuthDone => typeof s === "string" && (OAUTH_DONE as readonly string[]).includes(s);
