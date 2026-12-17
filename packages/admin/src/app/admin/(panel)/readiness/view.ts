import { STATUS, FLAG_TITLES, VIEW_TEXT } from "../../../../messages/panel-readiness";
import type { SecurityMode } from "../security-mode/view";

export type CheckStatus = "ok" | "warn" | "fail";
export interface Check { id: string; status: CheckStatus; title: string; detail?: string; advanced_only?: boolean }
export interface ProfileKey {
  key: string; digest: string;
  secret?: boolean; value?: unknown; seed?: unknown; set?: boolean;
  changed_at?: string | null; changed_by?: string | null; changed_by_human?: boolean | null;
  risk?: string;
  /** basic: this key keeps the gate closed in basic too (the second factor); absent — advice in basic */
  holds?: boolean;
}
export interface GateWarning { id: string; title: string; detail?: string }
export interface GateRow { flag: string; open: boolean; failed: Array<{ reason: string; title: string }>; warnings?: GateWarning[]; profile?: ProfileKey[] }
export interface DryRun {
  flags: Array<{ key: string; before: unknown; after: unknown }>;
  system_keys: Array<{ id: string; prefix: string | null; last_used_at: string | null; last_ip: string | null }>;
  /** null — the gateway could not read the audit log: "no data", not 0. */
  would_require_30d: number | null;
  profile: Array<{ key: string; value: unknown; seed: unknown; digest?: string; changed_at?: string | null; changed_by?: string | null; changed_by_human?: boolean | null }>;
  scripts: Array<{ ip: string | null; client: string | null; calls: number; last_at: string | null }>;
  sessions: Array<{ login: string; auth_method: string; sessions: number }>;
}
export interface ReadinessView { checks: Check[]; mode: SecurityMode; gate: GateRow[]; target?: "advanced"; before?: Check[]; completion?: Check[]; dry_run?: DryRun }

export { STATUS };

export { FLAG_TITLES };

export function checkBadge(c: Pick<Check, "status" | "advanced_only">, mode: SecurityMode): { title: string; tone: "ok" | "warn" | "danger" | "muted" } {
  if (mode === "basic" && c.advanced_only && c.status !== "ok") return { title: VIEW_TEXT.requiredForAdvanced, tone: "muted" };
  return STATUS[c.status];
}

export function canEnableAdvanced(v: Pick<ReadinessView, "mode" | "before">): boolean {
  return v.mode === "basic" && Array.isArray(v.before) && v.before.length > 0 && v.before.every((c) => c.status === "ok");
}

export function valueText(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (v === true) return VIEW_TEXT.yes;
  if (v === false) return VIEW_TEXT.no;
  if (typeof v === "string") return v || VIEW_TEXT.empty;
  const s = JSON.stringify(v);
  return s.length > 80 ? `${s.slice(0, 77)}…` : s;
}

export const PROFILE_SHOWN_MAX = 1500;

export function shownValue(v: unknown): { text: string; cut: boolean } {
  const s = v === null || v === undefined ? VIEW_TEXT.notSet : v === true ? VIEW_TEXT.yes2 : v === false ? VIEW_TEXT.no2 : typeof v === "string" ? (v || VIEW_TEXT.empty2) : JSON.stringify(v);
  return s.length > PROFILE_SHOWN_MAX ? { text: `${s.slice(0, PROFILE_SHOWN_MAX)}…`, cut: true } : { text: s, cut: false };
}

export function profileView(k: ProfileKey): { now: string; cut: boolean; seed: string | null; who: string; machine: boolean } {
  const now = k.secret ? { text: k.set ? VIEW_TEXT.setValueHidden : VIEW_TEXT.notSet2, cut: false } : shownValue(k.value);
  const seed = k.secret ? null : shownValue(k.seed).text;
  const who = k.changed_by ?? VIEW_TEXT.lastEditorNotRecordedInTheAuditLog;
  return { now: now.text, cut: now.cut, seed, who, machine: k.changed_by_human !== true };
}

const short = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n)}…` : s);

export function profileConfirmText(k: ProfileKey): { question: string; change: string; undo: string } {
  const v = profileView(k);
  const change = k.secret
    ? VIEW_TEXT.secretConfirmation(k.set === true, k.changed_by ?? null)
    : VIEW_TEXT.valueConfirmation(short(v.now, 300), short(v.seed ?? "—", 120), k.changed_by ?? null);
  return { question: VIEW_TEXT.confirmValue1(k.key), change: k.risk ? `${change} ${k.risk}` : change, undo: VIEW_TEXT.confirmationRemainsInTheHistoryRestoreTheDefaultIn };
}

/**
 * Dry-run line about admin actions that would need a second signature: a number, or — when the gateway
 * could not read the audit log (null or a missing field) — "no data" with a warning, never a silent 0.
 */
export function wouldRequireLine(n: number | null | undefined): { count: number | null; unreadable: boolean } {
  return typeof n === "number" && Number.isFinite(n) ? { count: n, unreadable: false } : { count: null, unreadable: true };
}

/** The unconfirmed keys of a gate that keep it closed in the mode: every one in advanced; in basic those the gateway marks (holds). */
export function profileHolding(g: Pick<GateRow, "profile">, mode: SecurityMode): ProfileKey[] {
  return (g.profile ?? []).filter((p) => mode !== "basic" || p.holds === true);
}
/** In basic, the unconfirmed keys that are advice (contracts/edge/calls.md 12.2): every key the gateway does not mark. */
export function profileAdvice(g: Pick<GateRow, "profile">, mode: SecurityMode): ProfileKey[] {
  return mode === "basic" ? (g.profile ?? []).filter((p) => p.holds !== true) : [];
}
/**
 * What keeps a gate closed on this page: its failed requirements and its unconfirmed keys that hold it — every one in
 * advanced, in basic only those the gateway marks (the second factor). The others are advice in basic: shown with the
 * warnings, with their "Confirm", and not among what keeps the gate closed.
 */
export function gateKeptClosed(g: Pick<GateRow, "failed" | "profile">, mode: SecurityMode): boolean {
  return g.failed.length > 0 || profileHolding(g, mode).length > 0;
}

export function warningLines(g: Pick<GateRow, "warnings">): string[] {
  return (g.warnings ?? []).map((w) => (w.detail ? `${w.title}; ${w.detail}` : w.title));
}

/** Condition and warning ids of the gates that concern a directory (its channel, lockout, PDC, groups, sign-in). */
const DIRECTORY_GATE_IDS: ReadonlySet<string> = new Set(["ldap_channel", "ldaps", "require_ldaps", "lockout_threshold", "lockout_window", "pdc",
  "deny_admin_count", "login_groups", "admin_sso", "ldap_plain", "ldap_starttls"]);

/**
 * The core's answer names no directory condition: its `ldaps` item is the one of an installation without a directory
 * (ok, with no detail) or a gate warns that no personal administrator is confirmed, and no gate names a directory
 * condition or warning. The page then adds no directory wording of its own. Anything else (an older core, a directory
 * installation) — false, and the page shows its directory wording.
 */
export function noDirectoryInAnswer(v: Pick<ReadinessView, "checks" | "gate">): boolean {
  const checks = Array.isArray(v.checks) ? v.checks : [];
  const gate = Array.isArray(v.gate) ? v.gate : [];
  const marked = checks.some((c) => c?.id === "ldaps" && c.status === "ok" && (c.detail === undefined || c.detail === null || c.detail === ""))
    || gate.some((g) => (g?.warnings ?? []).some((w) => w?.id === "personal_admin"));
  const named = gate.some((g) => (g?.failed ?? []).some((f) => DIRECTORY_GATE_IDS.has(f?.reason)) || (g?.warnings ?? []).some((w) => DIRECTORY_GATE_IDS.has(w?.id)));
  return marked && !named;
}
