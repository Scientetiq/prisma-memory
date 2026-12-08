// Second-factor mode of the edge sign-in steps: effectiveMode = the stricter of the edge_meta mode
// (settings.ts: mfa_mode and the derived mfa.mode) and the mfa_mode_min bound of its verified anchors (as/clients.ts; absent —
// required). It selects the screens: off — e-mail and password on one screen, optional and required — e-mail → code →
// password; with optional the code screen has "I have no second factor set up". Inside, memory-authcheck checks the step against
// its own mode: an edge that missed a mode change gets "try later", not a sign-in without a code.
// The grace of connections without a factor on token refresh — the same rule as in edge-mcp (@memory/edge-core graceOver).
import { graceOver, strongerMode, type EdgeMfaMode } from "@memory/edge-core";
import type { AuthSite } from "../as/clients.ts";
import type { AsSettings } from "../settings.ts";

export type { EdgeMfaMode };

/** Mode of the sign-in steps: the stricter of edge_meta and the anchor bound. */
export function effectiveMode(s: Pick<AsSettings, "mfaMode">, site: Pick<AuthSite, "mfaModeMin">): EdgeMfaMode {
  return strongerMode(s.mfaMode, site.mfaModeMin);
}

/** The grace of a connection without a factor is over (mode and grace end from edge_meta, as in edge-mcp). */
export function refreshGraceOver(s: Pick<AsSettings, "mfaMode" | "mfaGraceUntil">, mfaLevel: string | null | undefined, now: number): boolean {
  return graceOver(s.mfaMode, s.mfaGraceUntil, mfaLevel ?? "none", now);
}
