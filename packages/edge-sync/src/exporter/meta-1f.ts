// edge_meta key of 1f: derived mfa = {mode, grace_until} from mfa_policy(), plugged in
// by one line into the exporter edge_meta builder (exporter.ts, metaOnce) next to the 1e keys, before the anchor clamp.
//   - mode        — the effective instance mode (the stricter of edge.mfa_mode and the bound of the applied anchors);
//   - grace_until — grace end of no-second-factor connections (required_since + edge.mfa_required_grace_days), null:
//                   mode not required or start unknown (no grace). The grace days setting does not go to the edge
//                   (it stays inside): the edge knows only the date.
// By them the edge picks sign-in screens (mail → code → password), refuses token refresh to connections without a factor
// after the grace and answers mfa_login_required to an MCP call. Start of mode required raises the version: the edge
// takes a snapshot with a new grace date even with unchanged rows (a grace days change changes the content: the
// version order MetaOrder raises it; changed while the exporter stood: the first snapshot of a new process gets +1).
// Instance not known: no key; mfa_policy(NULL) would answer required, and that would close sign-in
// without a code by an instance lookup error, not by the administrator's choice; the edge then lives by mfa_mode of the rows.
// Second-factor floor from the exporter's own edge anchors (as authcheck does, core.ts mfaMode): mfa_policy()
// knows only the floor the gateway wrote to anchors_applied (applyEdgeFloor). The owner raised mfa_mode_min by 2 of 3, but
// the write failed (no command line socket, a database error, a number rollback): the edge and cleanup keep the old mode,
// and connections without a second factor read data forever. So the edge mode is the stricter of mfa_policy().mode and
// the floor of the exporter's checked anchors; until the floor is written there is no grace (grace_until: null) and the
// service log gets warn mfa_floor_unrecorded. Mode transition (change log, ending sessions, grace from the write): only
// by the gateway. The edge protocol does not change: the same key mfa.

export type MfaMode = "off" | "optional" | "required";

/** Mode and grace: a date string (ISO, UTC) or null; start time of required (epoch ms) or null. */
export interface MfaPolicy { mode: MfaMode; graceUntil: string | null; sinceMs: number | null }

/** Mode source: an exporter without it (tests, rollback) does not send the key mfa. */
export interface Meta1fSource {
  mfaPolicy?(instanceId: string): Promise<MfaPolicy | null>;
}

/** mfa_policy (schema file 09, EXECUTE for memory_exporter): mode, grace end and start of required, no people, no log. */
export const SQL_MFA_POLICY = `
SELECT p.mode,
       to_char(p.grace_until AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS grace_until,
       floor(extract(epoch FROM p.required_since) * 1000)::bigint AS since_ms
  FROM mfa_policy($1) p`;

const MODES: readonly string[] = ["off", "optional", "required"];

/** An mfa_policy row to the key form; off the form gives null (the key does not go: the edge gets no garbage). */
export function policyOf(r: { mode?: unknown; grace_until?: unknown; since_ms?: unknown } | undefined): MfaPolicy | null {
  if (!r || typeof r.mode !== "string" || !MODES.includes(r.mode)) return null;
  const grace = typeof r.grace_until === "string" && Number.isFinite(Date.parse(r.grace_until)) ? r.grace_until : null;
  const since = r.since_ms == null ? null : Number(r.since_ms);
  return { mode: r.mode as MfaMode, graceUntil: r.mode === "required" ? grace : null, sinceMs: since !== null && Number.isSafeInteger(since) ? since : null };
}

const RANK: Readonly<Record<MfaMode, number>> = { off: 0, optional: 1, required: 2 };

/** Floor from exporter anchors stricter than the stored mode: from is the mfa_policy mode (null: no row), to: floor. */
export interface MfaFloorUnrecorded { from: MfaMode | null; to: MfaMode }

/**
 * 1f key in raw settings (before the clamp) and the version with the start of required. floor: second-factor floor of
 * exporter edge anchors (header): stricter than stored mode (or no mfa_policy row): mfa = {mode: floor, grace_until: null}
 * and unrecorded; floor off and no row: no key, as before.
 */
export async function meta1f(src: Meta1fSource, instanceId: string | null, raw: Record<string, unknown>, version: number, floor: MfaMode = "off"):
  Promise<{ raw: Record<string, unknown>; version: number; unrecorded?: MfaFloorUnrecorded }> {
  if (!src.mfaPolicy || instanceId === null) return { raw, version };
  const p = await src.mfaPolicy(instanceId);
  if (p && RANK[p.mode] >= RANK[floor]) return { raw: { ...raw, mfa: { mode: p.mode, grace_until: p.graceUntil } }, version: Math.max(version, p.sinceMs ?? 0) };
  if (floor === "off") return { raw, version };
  return { raw: { ...raw, mfa: { mode: floor, grace_until: null } }, version, unrecorded: { from: p?.mode ?? null, to: floor } };
}
