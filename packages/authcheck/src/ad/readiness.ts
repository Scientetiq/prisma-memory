// Login-check readiness for the gate of the external perimeter: the service itself reports in its heartbeat whether it
// can check passwords from outside — whatever edge.login_enabled says and however many people have switched external
// access on. The login gate (externalGate, condition authcheck_not_ready) opens the login only when pdc_emulator = true
// and budgets_ok = true; missing fields mean "not confirmed".
//   pdc_emulator — whether the controller edge.ad_pdc holds the PDC emulator role: dsServiceName of the root DSE of
//     edge.ad_pdc against fSMORoleOwner of the domain root. true — it does; false — another controller holds the role,
//     or edge.ad_pdc is not one of ldap.servers; null — unknown (no PDC configured, the mode forbids the directory
//     channel, the controller did not answer, the attributes are missing, the service account was rejected).
//   budgets_ok — the attempt budget can be computed from the settings: the AD lockout threshold and window are set
//     (not −1) and leave a margin for the person (policy.ts budgetShape: a threshold ≤ 3 without a second factor leaves
//     no budget). PSO and domain policy: the password step, per account (the stricter wins); here — only what every check needs.
//   pdc_checked_age_sec — seconds since the role answer was received (null — no answer for the current settings). An
//     answer older than AUTHCHECK_PDC_MAX_AGE_SEC (10 min) gives pdc_emulator = null, even while a slow check is still
//     running: an earlier true does not outlive the limit, and the gate applies the same limit itself.
// The heartbeat carries no directory addresses and no accounts — only these flags.
//
// The service account's password. Readiness never binds to edge.ad_pdc: fSMORoleOwner is read with the service account
// from a controller of ldap.servers (the gateway lets that list change only with the password entered again), and from
// edge.ad_pdc only the root DSE is read, without a bind (AD serves it anonymously). When edge.ad_pdc is not one of
// ldap.servers (pdcTrusted), pdc_emulator = false without a single directory request: a planted address that repeats
// the DN of the role owner proves nothing, and the password step does not go to such an address either (one ad_closed
// alert with the reason pdc_untrusted per set of settings).
//
// Do not load the directory. The check runs on its own, not inside the heartbeat: the heartbeat waits for it no longer
// than HEARTBEAT_WAIT_MS and writes the last answer with its age. After an answer the next check comes in
// PDC_OK_EVERY_MS; after a failure in 5 min, then twice as long each time, up to 30 min. A rejected service account (49)
// is an ordinary pause too: serviceSession (shared/src/ldap.ts) holds the stop of the service bind for every service
// request of the process — readiness, the directory walk, the pre-check and the password step — so a check during the
// stop sends no password to the directory. A temporary refusal of the controller (51 busy, 52 unavailable, 53, 80) is
// ldap_unreachable: after the pause the role is read again, without a restart. A rejected service account raises one
// high ad_closed alert (reason ldap_service_bind_failed) per incident, and a successful check arms it again: stops such
// as 775 and 533 clear by themselves, so a second lockout of the same account would otherwise pass silently. The role is
// read from the first live controller of ldap.servers that accepts the service bind (anyTargets), even if others answer 51/52/53.
import { AUTHCHECK_PDC_MAX_AGE_SEC } from "@memory/shared/edge-settings";
import { LdapFailure, normalizeDn } from "@memory/shared/ldap";
import type { Core } from "../core.ts";
import { directoryFingerprint, pdcTrusted } from "./directory.ts";
import { budgetShape, type PolicySettings } from "./policy.ts";

export interface LoginReadiness {
  pdc_emulator: boolean | null;
  budgets_ok: boolean;
  pdc_checked_age_sec: number | null;
}

/** The attempt budget can be computed from the settings (no directory involved). */
export function budgetsOk(edge: PolicySettings): boolean {
  if (edge.ad_lockout_threshold === -1 || edge.ad_lockout_window_min === -1) return false;
  return budgetShape(edge.ad_lockout_threshold, edge.ad_lockout_window_min, edge).ok;
}

/** The log line "PDC role unknown" — at most once an hour. */
export const PDC_PROBLEM_EVERY_MS = 3_600_000;
/** After a role answer the next check comes no sooner than this. */
export const PDC_OK_EVERY_MS = 300_000;
/** The first pause after a directory failure; then doubled, up to PDC_BACKOFF_MAX_MS. */
export const PDC_BACKOFF_MIN_MS = 300_000;
export const PDC_BACKOFF_MAX_MS = 1_800_000;
/** How long the heartbeat waits for a running role check: a slow controller does not hold the heartbeat up. */
export const HEARTBEAT_WAIT_MS = 2_000;

interface PdcState {
  /** fingerprint of the settings that result was obtained with */
  fp: string | null;
  result: boolean | null;
  checkedAt: number | null;
  nextAt: number;
  backoffMs: number;
  /** the settings an ad_closed alert was already raised for (rejected service account, planted PDC) — one per incident */
  alertedFp: string | null;
  running: Promise<void> | null;
}
const states = new WeakMap<Core, PdcState>();
function stateOf(core: Core): PdcState {
  let s = states.get(core);
  if (!s) { s = { fp: null, result: null, checkedAt: null, nextAt: 0, backoffMs: 0, alertedFp: null, running: null }; states.set(core, s); }
  return s;
}

/**
 * Fingerprint of everything the role answer depends on (directoryFingerprint, in process memory only): directory addresses
 * and channel, the service account with its password and its version, base DN, edge.ad_pdc. A change voids answer and pause.
 */
function fingerprint(core: Core): string {
  return directoryFingerprint(core.settings.ldap(), core.settings.edge());
}

/** Whether a role check is due now; also resets the state when the settings change. "none" — nothing to check. */
function due(core: Core, s: PdcState): "now" | "wait" | "none" {
  const edge = core.settings.edge();
  if (!edge.ad_pdc || core.settings.channel().level === "refuse") { s.fp = null; s.result = null; s.checkedAt = null; return "none"; }
  const fp = fingerprint(core);
  if (fp !== s.fp) { s.fp = fp; s.result = null; s.checkedAt = null; s.nextAt = 0; s.backoffMs = 0; }
  if (s.running || core.now() < s.nextAt) return "wait";
  return "now";
}

async function check(core: Core, s: PdcState, fp: string): Promise<void> {
  const ldap = core.settings.ldap(), edge = core.settings.edge();
  if (!pdcTrusted(ldap, edge.ad_pdc)) {                                       // a planted address is never contacted
    s.result = false;
    s.checkedAt = core.now();
    s.nextAt = s.checkedAt + PDC_OK_EVERY_MS;
    s.backoffMs = 0;
    if (s.alertedFp !== fp) {
      s.alertedFp = fp;
      core.log.warn("readiness_pdc_untrusted", { reason: "pdc_untrusted" });
      await core.alerts.alert("ad_closed", { reason: "pdc_untrusted" }, { key: `readiness:${fp.slice(0, 16)}` }).catch(() => undefined);
    }
    return;
  }
  try {
    const owner = await core.directory.pdcOwner(ldap, await core.directory.anyTargets(ldap));     // ldap.servers: service bind
    const self = await core.directory.dsServiceName(ldap, await core.directory.target(ldap, edge.ad_pdc));  // edge.ad_pdc: no bind
    if (s.fp !== fp) return;                                                   // the settings changed during the check
    s.result = owner && self ? normalizeDn(owner) === normalizeDn(self) : null;
    if (owner && self) s.alertedFp = null;                                     // the directory answered: the next rejection alerts again
    s.checkedAt = core.now();
    s.nextAt = s.checkedAt + PDC_OK_EVERY_MS;
    s.backoffMs = 0;
    if (s.result === null) core.warnEvery("readiness_pdc_unknown", PDC_PROBLEM_EVERY_MS, { reason: "attributes_missing" });
  } catch (e) {
    if (s.fp !== fp) return;
    const reason = e instanceof LdapFailure ? e.code : "directory_error";
    s.result = null;
    s.checkedAt = null;
    s.backoffMs = s.backoffMs ? Math.min(s.backoffMs * 2, PDC_BACKOFF_MAX_MS) : PDC_BACKOFF_MIN_MS;
    s.nextAt = core.now() + s.backoffMs;
    if (reason === "ldap_service_bind_failed" && s.alertedFp !== fp) {
      s.alertedFp = fp;
      core.log.warn("readiness_service_bind_failed", { reason, subcode: e instanceof LdapFailure ? e.adSubcode ?? "none" : "none" });
      await core.alerts.alert("ad_closed", { reason }, { key: `readiness:${fp.slice(0, 16)}` }).catch(() => undefined);
      return;
    }
    core.warnEvery("readiness_pdc_unknown", PDC_PROBLEM_EVERY_MS, { reason, retry_sec: Math.round(s.backoffMs / 1000) });
  }
}

/** Starts the role check if one is due; returns the running check (or null when there is none). Never throws. */
export function refreshReadiness(core: Core): Promise<void> | null {
  const s = stateOf(core);
  if (due(core, s) !== "now") return s.running;
  const fp = s.fp!;
  s.running = check(core, s, fp).catch(() => undefined).finally(() => { s.running = null; });
  return s.running;
}

/**
 * Readiness for the heartbeat: starts the role check when it is due, waits for it no longer than waitMs and returns the
 * last answer for the current settings. If the directory did not answer, pdc_emulator is null; nothing is thrown.
 */
export async function loginReadiness(core: Core, o: { waitMs?: number } = {}): Promise<LoginReadiness> {
  const edge = core.settings.edge();
  const budgets_ok = budgetsOk(edge);
  const running = refreshReadiness(core);
  if (running) {
    const wait = o.waitMs ?? HEARTBEAT_WAIT_MS;
    let timer: NodeJS.Timeout | undefined;
    await Promise.race([running, new Promise<void>((resolve) => { timer = setTimeout(resolve, wait); })]);
    clearTimeout(timer);
  }
  const s = stateOf(core);
  due(core, s);                                                                // the settings may have changed during the wait
  const known = s.fp !== null && s.checkedAt !== null;
  const age = known ? Math.max(0, Math.round((core.now() - s.checkedAt!) / 1000)) : null;
  const fresh = age !== null && core.now() - s.checkedAt! <= AUTHCHECK_PDC_MAX_AGE_SEC * 1000;   // a stale answer means "unknown"
  return { pdc_emulator: fresh ? s.result : null, budgets_ok, pdc_checked_age_sec: age };
}
