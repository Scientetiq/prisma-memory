// Second-factor settings of the service: only the settings table (the second-factor rows of 04-seed.sql), read from the same view
// as its other settings (AuthcheckSettings.get); the bounds are the panel's (@memory/shared/edge-settings). A value out
// of bounds gives way to the strict side (fewer attempts, shorter setup, longer window and lock); log: setting_out_of_range.
import { agentCodeIssuerOf, defaultAgentCodeIssuerOf, EDGE_RANGES, edgeSettingProblems, FRESH_LOGIN_MIN_DEFAULT, freshLoginMinutesOf, issuerLabelAccepted } from "@memory/shared/edge-settings";
import type { Logger } from "../log.ts";

export interface FactorConfig {
  /** edge.mfa_provider — as is: registry.ts handles a value outside the panel's list (totp and an event) */
  provider: string;
  /** edge.code_failures_per_window — wrong codes per window before sign-in by code is locked */
  codeFailuresPerWindow: number;
  /** edge.code_failures_window_min */
  codeFailuresWindowMin: number;
  /** edge.code_failures_per_day — per UTC day */
  codeFailuresPerDay: number;
  /** edge.code_lock_min — how long the lock lasts */
  codeLockMin: number;
  /** edge.mfa_pending_ttl_min — how long to wait for the first code during setup */
  pendingTtlMin: number;
  /** edge.mfa_fresh_login_min — how fresh the sign-in must be for setup (checked by the setup flow) */
  freshLoginMin: number;
  /** edge.mfa_issuer_label — the name shown in the authenticator app; empty — the name of the system (labelOfSystem) */
  issuerLabel: string;
  /** edge.recovery_low_threshold — when "few recovery codes left" is reported */
  recoveryLowThreshold: number;
}

/** Defaults — the same as in 04-seed.sql. */
export const FACTOR_DEFAULTS: Readonly<FactorConfig> = Object.freeze({
  provider: "totp", codeFailuresPerWindow: 5, codeFailuresWindowMin: 15, codeFailuresPerDay: 20, codeLockMin: 60,
  pendingTtlMin: 15, freshLoginMin: FRESH_LOGIN_MIN_DEFAULT, issuerLabel: "", recoveryLowThreshold: 2,
});

type NumKey = Exclude<keyof FactorConfig, "provider" | "issuerLabel" | "freshLoginMin">;

/** The setting key and the strict side of the bound, for numbers. */
const NUMBERS: ReadonlyArray<[NumKey, string, "min" | "max"]> = [
  ["codeFailuresPerWindow", "edge.code_failures_per_window", "min"],
  ["codeFailuresWindowMin", "edge.code_failures_window_min", "max"],
  ["codeFailuresPerDay", "edge.code_failures_per_day", "min"],
  ["codeLockMin", "edge.code_lock_min", "max"],
  ["pendingTtlMin", "edge.mfa_pending_ttl_min", "min"],
  ["recoveryLowThreshold", "edge.recovery_low_threshold", "max"],
];

export interface SettingsReader { get<T>(path: string, fallback: T): T }

/**
 * The label of an empty (or refused) edge.mfa_issuer_label (@memory/shared/edge-settings, defaultAgentCodeIssuerOf): the
 * name of the system — locale.product_name when it is accepted, else the software's name — followed by " (agents)". The
 * name must also pass the label's own rule (at most 40 UTF-16 units, no colon, one line); a name that does not is
 * replaced by the software's name, and a name too long to carry the mark is used alone.
 * The gateway tells the person the same name (GET /api/v1/me/external/factor, issuer).
 */
export function labelOfSystem(s: SettingsReader): string {
  return defaultAgentCodeIssuerOf(s);
}

/** The factor settings as of now. warn reports a value out of bounds (the caller throttles it: they are read on every code check). */
export function factorConfig(s: SettingsReader, warn?: (path: string) => void): FactorConfig {
  const out: FactorConfig = { ...FACTOR_DEFAULTS };
  const raw = (path: string): unknown => s.get<unknown>(path, undefined);
  for (const [k, path, side] of NUMBERS) {
    const v = raw(path);
    if (v === undefined || v === null) continue;
    if (typeof v === "number" && edgeSettingProblems(path, v).length === 0) { out[k] = v; continue; }
    const r = EDGE_RANGES[path];
    out[k] = r && r.type === "int" ? (side === "min" ? r.min : r.max) : FACTOR_DEFAULTS[k];
    warn?.(path);
  }
  // the freshness of the sign-in has one reading, shared with the gateway, which tells the person the same minutes
  out.freshLoginMin = freshLoginMinutesOf(s, () => warn?.("edge.mfa_fresh_login_min"));
  const label = raw("edge.mfa_issuer_label");
  if (!(typeof label === "string" && issuerLabelAccepted(label)) && label !== undefined && label !== null && label !== "") warn?.("edge.mfa_issuer_label");
  out.issuerLabel = agentCodeIssuerOf(s);
  // the provider is taken as is, even outside the list: registry.ts replaces it with totp and raises mfa_provider_unknown;
  // here it only gets a setting_out_of_range line, like any setting outside the panel's bounds
  const provider = raw("edge.mfa_provider");
  if (typeof provider === "string") {
    out.provider = provider;
    if (edgeSettingProblems("edge.mfa_provider", provider).length) warn?.("edge.mfa_provider");
  } else if (provider !== undefined && provider !== null) {
    out.provider = "";
    warn?.("edge.mfa_provider");
  }
  return out;
}

/** Throttled warning about a setting out of bounds: one log line per key at most once in `every` ms. */
export function outOfRangeWarner(log: Logger, every = 600_000, clock: () => number = Date.now): (path: string) => void {
  const last = new Map<string, number>();
  return (path) => {
    const now = clock(), prev = last.get(path);
    if (prev !== undefined && now - prev < every) return;
    last.set(path, now);
    log.warn("setting_out_of_range", { key: path });
  };
}
