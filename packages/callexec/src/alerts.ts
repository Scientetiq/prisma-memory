// The alerts of the executor (contracts/edge/calls.md 7 and 17). The executor holds no table right — its database role may
// only write its heartbeat and read its settings view — so an alert is a service log line and a count in the next
// heartbeat detail (`alerts: {code: count}` since the last heartbeat that was written). The detector of the panel turns
// a count into an alert of the panel. A captured bridge can make these by the thousand: the log lines are thinned (one a
// minute per code; the number held back goes into the next line), the counts are exact.
import type { Logger } from "./log.ts";

export const CALLEXEC_ALERTS = {
  call_wrong_key: "high",
  call_open_failed: "high",
  call_unsigned: "high",
  call_bad_payload: "high",
  call_body_bad: "high",
  call_edge_clock: "medium",
} as const;
export type CallexecAlert = keyof typeof CALLEXEC_ALERTS;

const LOG_EVERY_MS = 60_000;

export class Alerts {
  private counts = new Map<CallexecAlert, number>();
  private lastLog = new Map<CallexecAlert, number>();
  private held = new Map<CallexecAlert, number>();

  constructor(private readonly log: Logger, private readonly now: () => number = Date.now) {}

  raise(code: CallexecAlert, fields: Record<string, unknown> = {}): void {
    this.counts.set(code, (this.counts.get(code) ?? 0) + 1);
    const t = this.now(), last = this.lastLog.get(code);
    if (last !== undefined && t - last < LOG_EVERY_MS) { this.held.set(code, (this.held.get(code) ?? 0) + 1); return; }
    this.lastLog.set(code, t);
    const suppressed = this.held.get(code) ?? 0;
    this.held.delete(code);
    this.log.warn(code, { level_alert: CALLEXEC_ALERTS[code], ...fields, ...(suppressed ? { suppressed } : {}) });
  }

  /** The counts for the heartbeat; commit() after the heartbeat was written clears them. */
  snapshot(): Record<string, number> {
    return Object.fromEntries(this.counts);
  }

  commit(sent: Record<string, number>): void {
    for (const [k, n] of Object.entries(sent)) {
      const left = (this.counts.get(k as CallexecAlert) ?? 0) - n;
      if (left > 0) this.counts.set(k as CallexecAlert, left);
      else this.counts.delete(k as CallexecAlert);
    }
  }
}
