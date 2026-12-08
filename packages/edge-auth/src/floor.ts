// Time floor of a sign-in step: each step (password, "Allow", sign-in on <sign-in>/account) answers
// no earlier than edge.login_step_floor_ms after the form intake — on any outcome, including a refusal by the edge itself ("no such
// login among those who opted in" — without a database write), on "try later" and on a failure. Otherwise the answer time would show
// whether the password check was reached. The floor sets a minimum, not an equal distribution: a step longer than the floor raises the event
// login_check_slow (a metric); the floor value is set from the measured p99 of real checks.
// Clock and sleep are test seams (stub clocks); in production — Date.now and setTimeout. The sleep repeats until the clock reaches
// the deadline: a Node timer may fire a millisecond early.
import type { EdgeEvents } from "@memory/edge-core";

export interface Clock {
  now(): number;
  sleep(ms: number): Promise<void>;
}

export const realClock: Clock = {
  now: Date.now,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

export type FloorStep = "password" | "consent" | "account";

/**
 * Run a step and answer no earlier than floorMs after startedAt. A step exception gives the answer fallback() (also after the floor).
 * A step longer than the floor — login_check_slow {step, ms}.
 */
export async function atFloor(
  o: { clock: Clock; startedAt: number; floorMs: number; step: FloorStep; events: Pick<EdgeEvents, "emit"> },
  work: () => Promise<Response>,
  fallback: () => Response,
): Promise<Response> {
  let res: Response;
  try {
    res = await work();
  } catch {
    res = fallback();
  }
  const deadline = o.startedAt + o.floorMs;
  const took = o.clock.now() - o.startedAt;
  if (took > o.floorMs) o.events.emit("info", "login_check_slow", { step: o.step, ms: took });
  for (let left = deadline - o.clock.now(); left > 0; left = deadline - o.clock.now()) await o.clock.sleep(left);
  return res;
}
