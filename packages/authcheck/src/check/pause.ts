// Answer retry for all while the external login is paused (auth_pause). An endless pause — the export switch
// edge_kill writes until = 'infinity' (10-edge-export-control.sql) — livePauseUntil returns it as +∞ (earlier
// a non-number). A term to the pause end would not be a number, the answer would fail the contract check
// (sealAnswer throws), the request would go unanswered: the edge sees a timeout, the on-call hunts a bridge fault, not
// the switch. Hence an endless pause (or a non-number term) gets the cap, 10 minutes.
import { retryAll, type Answer } from "./answer.ts";

/** Retry answer term cap (as clampMs in answer.ts): used by an endless pause. */
export const PAUSE_RETRY_MAX_MS = 600_000;

/** Pause time left to until (ms); endless or non-number — PAUSE_RETRY_MAX_MS. */
export function pauseLeftMs(until: number, now: number): number {
  return Number.isFinite(until) ? until - now : PAUSE_RETRY_MAX_MS;
}

/** retry all until pause end. */
export function pauseRetry(until: number, now: number): Answer {
  return retryAll(pauseLeftMs(until, now));
}
