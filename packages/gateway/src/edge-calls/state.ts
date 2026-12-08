// Whether this gateway process opened the `calls` listener (contracts/edge/calls.md 8.3): a unix socket and a token
// verifier, both required. Health and the readiness of edge.c2_enabled read it.
import { tr } from "@memory/i18n/context";
import { H } from "../messages/health.ts";

let open = false;

/** Set once by index.ts after the listener started. */
export function noteCallsListener(opened: boolean): void { open = opened; }
export const callsListenerOpen = (): boolean => open;

/** The health line of the lane: information only, the status of the gateway does not change. */
export function callsLaneHealth(): { ok: true; detail: string } {
  return { ok: true, detail: tr(open ? H.callsLaneOn : H.callsLaneOff) };
}
