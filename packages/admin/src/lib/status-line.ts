// The one status line above every panel page: which parts it shows and its tone. Pure.
// An alarm (the gateway unreachable, or refusing requests) is never folded into the line: it keeps its own full banner,
// and the line then carries only the setup-mode and security-mode parts, if there are any.

export interface StatusLineInput {
  health: { reachable: boolean; status?: string };
  /** Setup mode is open (with a closing moment). */
  setupOpen: boolean;
  /** The security mode answer: null when there is none (no separate admin plane) or it did not load; warn — a pending return to basic. */
  mode: { warn: boolean } | null;
}

export interface StatusLineState {
  /** The full health banner stays, as it is. */
  alarm: boolean;
  /** The gateway part of the line; null in an alarm (the banner says it). */
  gateway: "ok" | "degraded" | null;
  /** Whether the line is shown at all. */
  line: boolean;
  /** The worst state of the parts the line shows. */
  tone: "ok" | "warn";
}

export function statusLineState(i: StatusLineInput): StatusLineState {
  const status = i.health.reachable ? i.health.status : undefined;
  const gateway = status === "ok" || status === "degraded" ? status : null;
  const alarm = gateway === null;
  const line = !alarm || i.setupOpen || i.mode !== null;
  const tone = gateway === "degraded" || i.setupOpen || i.mode?.warn === true ? "warn" : "ok";
  return { alarm, gateway, line, tone };
}
