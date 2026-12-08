// Decoy. Decoy accounts (edge.decoy_guids, objectGUID) look like ordinary employees; nobody logs in
// with them. An external login by such an account signals guessing over an account list (for example,
// from a captured edge): at password and code steps, right after the AD account is found and before external access,
// budgets, directory:
//   - general fail, as for a wrong password (the edge holds the time floor);
//   - no directory call at all: no bind, no reads (0 binds by the simulator counter);
//   - high alert decoy_attempt {step, ip_prefix} (step — password or code).
// Thinned alert: first at once, then at most once per DECOY_ALERT_EVERY_MS per service, not keyed by network: the
// network comes in the request, and a captured edge would change it each attempt. Else an edge holding the signing key
// would flood the audit_spool queue and the log (like request_*). Refused every time; alerts dropped —
// as suppressed in the service log line of the next written one.
import type { Core } from "../core.ts";
import { acctTag } from "../log.ts";
import { FAIL, type Answer } from "./answer.ts";

export type DecoyStep = "password" | "code";
/** Decoy alert — at most once a minute per service. */
export const DECOY_ALERT_EVERY_MS = 60_000;

/** Decoy alerts dropped since the last written one — per service core. */
const skipped = new WeakMap<Core, number>();

/** objectGUID in the decoy list (ignoring case and spaces at the ends). */
export function isDecoy(decoyGuids: readonly string[], guid: string): boolean {
  const g = guid.trim().toLowerCase();
  return g !== "" && decoyGuids.some((d) => d.trim().toLowerCase() === g);
}

/** Decoy — alert (thinned) and general refusal; not a decoy — null, the check goes on. */
export async function decoyCheck(core: Core, step: DecoyStep, guid: string, ipPrefix: string | null): Promise<Answer | null> {
  if (!isDecoy(core.settings.edge().decoy_guids, guid)) return null;
  const written = await core.alerts.alert("decoy_attempt", { step, ip_prefix: ipPrefix }, { every: DECOY_ALERT_EVERY_MS });
  const before = skipped.get(core) ?? 0;
  if (written) skipped.delete(core);
  else skipped.set(core, before + 1);
  core.log.info(`${step}_refused`, { reason: "decoy", acct: acctTag(guid), alert: written, ...(written && before ? { suppressed: before } : {}) });
  return FAIL;
}
