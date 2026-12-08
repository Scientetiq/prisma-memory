// Second-factor mode at the edge and the grace rule — one for edge-auth and edge-mcp.
//   Mode from edge_meta.settings: stronger of mfa_mode (the setting as is) and mfa.mode (derived inside, mfa_policy():
//   bounded by the applied anchors). No keys — off (as in 04-seed.sql); a malformed value — required (the closed
//   side). Stronger still: mfa_mode_min of its own anchors — the login step runner (edge-auth) adds it.
//   Grace end — mfa.grace_until (a date string); none or not a date — no grace.
//   Grace is over (graceOver): mode required, a connection without a factor (mfa_level none or unknown) and (no grace or
//   now is past its end). Then a token refresh gets invalid_grant, an MCP call a refusal with mfa_login_required (not 401).
export type EdgeMfaMode = "off" | "optional" | "required";

const ORDER: readonly EdgeMfaMode[] = ["off", "optional", "required"];

const asMode = (v: unknown, missing: EdgeMfaMode): EdgeMfaMode =>
  v === undefined || v === null ? missing : (ORDER as readonly unknown[]).includes(v) ? (v as EdgeMfaMode) : "required";

/** Stronger of two modes. */
export const strongerMode = (a: EdgeMfaMode, b: EdgeMfaMode): EdgeMfaMode => (ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b);

/** Mode from edge_meta.settings, see above. */
export function metaMfaMode(settings: Readonly<Record<string, unknown>>): EdgeMfaMode {
  const raw = settings.mfa;
  const derived = raw === undefined || raw === null ? "off"
    : typeof raw === "object" && !Array.isArray(raw) ? asMode((raw as Record<string, unknown>).mode, "off") : "required";
  return strongerMode(asMode(settings.mfa_mode, "off"), derived);
}

/** Grace end (ms); none or bad date — null. */
export function metaGraceUntil(settings: Readonly<Record<string, unknown>>): number | null {
  const raw = settings.mfa;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const v = (raw as Record<string, unknown>).grace_until;
  const t = typeof v === "string" ? Date.parse(v) : Number.NaN;
  return Number.isFinite(t) ? t : null;
}

/** No-factor connection grace is over (see above). */
export function graceOver(mode: EdgeMfaMode, graceUntil: number | null, mfaLevel: string | null | undefined, now: number): boolean {
  if (mode !== "required") return false;
  if (typeof mfaLevel === "string" && mfaLevel !== "none") return false;
  return graceUntil === null || now > graceUntil;
}
