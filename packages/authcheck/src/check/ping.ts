// Answer to the edge liveness signal (a ping request; login-check.md, Liveness signal). The edge closes
// login for all while ping gets retry, so ping must answer retry all whenever it is known inside that
// the password step would answer so to any opted-in person — else such a person's first request after each hold would
// again differ from the general refusal to the rest (oracle: who opted in). No person's directory, budgets or locks:
//   1. external login pause (auth_pause) — retry all until its end; endless — 10 minutes (pause.ts);
//   2. overall directory limit spent (edge.global_binds_per_min, budget/global.ts) — retry for all for 10 s:
//      as the password step would; the edge sends no password step till the minute frees;
//   3. PDC down (core.directoryProblem pdc_unreachable, set by the password step or the directory sweep) and no
//      closed-when-unknown setting — retry all for 30 s (as the password step). Ping does not clear the mark: while it
//      holds, the service probes the PDC in the background, at most each DIRECTORY_PROBE_MS, as the password step
//      does before the account read: an ldap.servers address (directory.target) and PDC role via the
//      service account (directory.pdcRole, not Core's role memory). Holds the role: mark off, next ping ok; role at
//      another or unseen, address not in ldap.servers — pdc_not_emulator (the password step answers fail to all); no
//      answer — mark stays. No password of a person in the probe. Ping does not wait for it: else ping would pass the step
//      floor and edge answer term (a timeout keeps login closed 2 min after the directory is back). No probe: only the
//      sweep (each edge.ad_sweep_min) would clear it: no password steps while it is unhealthy;
//   4. service DB silent — retry all for RETRY_ONE_MS: the DB path is part of the check too.
// Else ok. Left: the service learns of a down directory from the first password request of an opted-in person or from
// the sweep: that request stands out by the failure; if the PDC answers service bind and role but account reads fail,
// the first request after each good probe (at most every 30 s) stands out as before the liveness signal.
import { LdapFailure } from "@memory/shared/ldap";
import { directoryFingerprint, pdcTrusted } from "../ad/directory.ts";
import { GLOBAL_CAP_RETRY_MS } from "../budget/global.ts";
import { livePauseUntil } from "../budget/spray.ts";
import type { Core } from "../core.ts";
import { RETRY_DIRECTORY_MS, RETRY_ONE_MS, retryAll, type Answer } from "./answer.ts";
import { pauseRetry } from "./pause.ts";

/** PDC probe period by liveness signal while the PDC is down: no more often than the password step hold. */
export const DIRECTORY_PROBE_MS = RETRY_DIRECTORY_MS;

interface ProbeState { at: number; running: Promise<void> | null }
/** Directory probe per service core: last start and whether one runs now. */
const probes = new WeakMap<Core, ProbeState>();

/** Did the started directory probe end (for tests; live, ping answers never wait for it). */
export function directoryProbeSettled(core: Core): Promise<void> {
  return probes.get(core)?.running ?? Promise.resolve();
}

/** Probe the PDC if due: one at a time, ≤ 1 per DIRECTORY_PROBE_MS. */
function kickProbe(core: Core, now: number): void {
  let st = probes.get(core);
  if (!st) probes.set(core, (st = { at: Number.NEGATIVE_INFINITY, running: null }));
  if (st.running || now - st.at < DIRECTORY_PROBE_MS) return;
  st.at = now;
  const state = st;
  state.running = probeDirectory(core).finally(() => { state.running = null; });
}

async function probeDirectory(core: Core): Promise<void> {
  const ldap = core.settings.ldap(), edge = core.settings.edge();
  const fp = directoryFingerprint(ldap, edge);
  const conclude = (problem: "pdc_not_emulator" | null, outcome: string): void => {
    // the password step or sweep learned more meanwhile, or directory settings reread — the probe is stale
    if (core.directoryProblem !== "pdc_unreachable" || directoryFingerprint(core.settings.ldap(), core.settings.edge()) !== fp) return;
    core.directoryProblem = problem;
    core.log.info("directory_probe", { outcome });
  };
  if (!pdcTrusted(ldap, edge.ad_pdc)) return conclude("pdc_not_emulator", "pdc_untrusted");
  try {
    const target = await core.directory.target(ldap, edge.ad_pdc);
    const role = await core.directory.pdcRole(ldap, target);
    conclude(role === "yes" ? null : "pdc_not_emulator", role === "yes" ? "back" : role === "no" ? "pdc_not_emulator" : "pdc_role_unknown");
  } catch (e) {
    core.warnEvery("directory_probe_failed", 10 * 60_000, { reason: e instanceof LdapFailure ? e.code : "directory_error" });
  }
}

/** Answer to ping (order — at the file top). */
export async function pingAnswer(core: Core, now: number): Promise<Answer> {
  let pauseUntil: number | null;
  try {
    pauseUntil = await livePauseUntil(core.db, core.instanceId, now);
  } catch (e) {
    core.log.error("check_failed", { kind: "ping", sqlstate: (e as { code?: string }).code ?? null, error: (e as Error)?.name ?? "error" });
    return retryAll(RETRY_ONE_MS);
  }
  if (pauseUntil !== null) return pauseRetry(pauseUntil, now);
  if (core.globalCap.used(now) >= core.settings.edge().global_binds_per_min) return retryAll(GLOBAL_CAP_RETRY_MS);
  if (core.directoryProblem === "pdc_unreachable" && !core.staticClosed()) {
    kickProbe(core, now);
    return retryAll(RETRY_DIRECTORY_MS);
  }
  return { verdict: "ok" };
}
