// A person's lockout policy and the attempt budget (ad/policy.ts).
//   T, W — AD lockout threshold and window of the account: PSO if assigned (unreadable — closed); else settings
//          edge.ad_lockout_threshold and edge.ad_lockout_window_min. A readable domain policy STRICTER than these
//          is taken and the alert ad_policy_mismatch raised (stricter: lower threshold or on at setting 0, longer window).
//   R    — person reserve: max(edge.badpwd_reserve_min, ⌈T/3⌉);
//   B    — outside failures in a row: min(edge.password_failures_per_window, T − R); T = 0 (no lockout) — panel limit;
//   W_eff — budget-run window: max(W, edge.password_window_min).
// T ≤ 3 without a second factor — no budget: no password check without enrollment (no factor — refusal).
// Pure module: the caller has directory and DB.
import type { AdLockoutPolicy } from "@memory/shared/ldap-account";

export interface PolicySettings {
  ad_lockout_threshold: number;
  ad_lockout_window_min: number;
  badpwd_reserve_min: number;
  password_failures_per_window: number;
  password_window_min: number;
}

export interface Mismatch { setting: "ad_lockout_threshold" | "ad_lockout_window_min"; configured: number; directory: number }

export type PolicyResult =
  | { ok: true; threshold: number; windowMin: number; source: "pso" | "settings" | "domain"; mismatch: Mismatch[] }
  | { ok: false; reason: "threshold_unknown" | "window_unknown" | "pso_unreadable" };

const minutes = (ms: number): number => Math.max(1, Math.ceil(ms / 60_000));

/** Threshold and window of a person. pso: undefined — none; { policy: null } — assigned, unreadable. */
export function effectivePolicy(s: PolicySettings, pso: { policy: AdLockoutPolicy | null } | null, domain: AdLockoutPolicy | null): PolicyResult {
  if (s.ad_lockout_threshold === -1) return { ok: false, reason: "threshold_unknown" };
  if (s.ad_lockout_window_min === -1) return { ok: false, reason: "window_unknown" };
  if (pso) {
    if (!pso.policy) return { ok: false, reason: "pso_unreadable" };
    return { ok: true, threshold: pso.policy.threshold, windowMin: minutes(pso.policy.windowMs), source: "pso", mismatch: [] };
  }
  let threshold = s.ad_lockout_threshold, windowMin = s.ad_lockout_window_min, source: "settings" | "domain" = "settings";
  const mismatch: Mismatch[] = [];
  if (domain) {
    const dT = domain.threshold, dW = minutes(domain.windowMs);
    if (dT > 0 && (threshold === 0 || dT < threshold)) {
      mismatch.push({ setting: "ad_lockout_threshold", configured: threshold, directory: dT });
      threshold = dT; source = "domain";
    }
    if (dT > 0 && dW > windowMin) {
      mismatch.push({ setting: "ad_lockout_window_min", configured: windowMin, directory: dW });
      windowMin = dW; source = "domain";
    }
  }
  return { ok: true, threshold, windowMin, source, mismatch };
}

export type BudgetShape =
  | { ok: true; threshold: number; reserve: number; budget: number; windowEffMin: number }
  | { ok: false; reason: "needs_factor" | "no_budget" };

/** R, B, W_eff by threshold T, window W (min). */
export function budgetShape(threshold: number, windowMin: number, s: PolicySettings): BudgetShape {
  const windowEffMin = Math.max(windowMin, s.password_window_min);
  if (threshold === 0) return { ok: true, threshold: 0, reserve: 0, budget: s.password_failures_per_window, windowEffMin };
  if (threshold <= 3) return { ok: false, reason: "needs_factor" };
  const reserve = Math.max(s.badpwd_reserve_min, Math.ceil(threshold / 3));
  const budget = Math.min(s.password_failures_per_window, threshold - reserve);
  if (budget <= 0) return { ok: false, reason: "no_budget" };
  return { ok: true, threshold, reserve, budget, windowEffMin };
}

/** Margin for service/PDC clock drift: the counter stays live this long past window W. */
export const CLOCK_MARGIN_MS = 5 * 60_000;

/**
 * AD bad-password count with the window: badPasswordTime older than window W — the count is void (AD resets it
 * on the next failure, MS-SAMR), counts as 0. badPasswordTime is PDC time, now is service time: the window
 * is over only after W + 5 min (a service clock ahead does not eat the person's reserve).
 */
export function effectiveBadPwd(counters: { badPwdCount: number; badPasswordTimeMs: number | null }, windowMin: number, now: number): number {
  if (counters.badPwdCount <= 0) return 0;
  if (counters.badPasswordTimeMs === null) return counters.badPwdCount;
  return now - counters.badPasswordTimeMs > windowMin * 60_000 + CLOCK_MARGIN_MS ? 0 : counters.badPwdCount;
}

/** Enough reserve before AD lockout: effective counter < T − R. Threshold 0 — no lockout, always enough. */
export function counterAllows(effective: number, shape: { threshold: number; reserve: number }): boolean {
  return shape.threshold === 0 || effective < shape.threshold - shape.reserve;
}
