// The calls lane follows the switches edge.c2_enabled and edge.search_semantic at run time (contracts/edge/calls.md 9, 12.1):
// it runs while either is on (writing from outside, or memory_search in modes hybrid and semantic carried inside). The switch
// of the lane is only the transport: the offer of write tools and the write gate read edge.c2_enabled alone (calls/gate.ts).
// edge-mcp re-reads edge_meta every 5 s, so the lane is switched on and off without a restart; its own resources follow it:
//   - on: the LISTEN call_answer connection is taken from the pool and the deadline timer of the lane starts (the rows the
//     last run left queued or waiting for a body are withdrawn first, as at process start);
//   - off: once nothing of the lane is in flight (no waiter, no upload link, no PUT being written), the timer stops and the
//     LISTEN connection goes back to the pool; a call that was already running finishes first. Then one statement expires
//     and wipes every row the deadlines of 9.4 would still have to reach (wipe): with the timer stopped, nothing of a call
//     stays on the edge while the lane is off. With both switches off from the start the process holds no LISTEN connection
//     and runs no sweep query at all.
// The switch counts as running only once up() succeeded: a start that failed is tried again at the next look.
// The switch is looked at once a second (an in-memory read of the last edge_meta snapshot) and once at start, after the first
// edge_meta read, so a process that starts with the lane on is ready before it listens.
import { realTimer, type Timer } from "./waiters.ts";

/** How often the switch is looked at, ms. */
export const LANE_SWITCH_EVERY_MS = 1_000;

export interface LaneSwitchDeps {
  /** the lane is wanted now (edge.c2_enabled or edge.search_semantic of the last edge_meta snapshot) */
  enabled(): boolean;
  /** nothing of the lane is in flight: it may stop without cutting a call */
  idle(): boolean;
  /** take the LISTEN connection and start the lane's timer */
  up(): Promise<void>;
  /** stop the lane's timer and give the LISTEN connection back */
  down(): Promise<void>;
  /** after a switch-off: expire and wipe every row of the lane still alive (calls.md 9.4); retried at each look until done */
  wipe?(): Promise<void>;
  timer?: Timer;
  everyMs?: number;
}

export class CallsLaneSwitch {
  private running = false;
  private stopped = false;
  /** a switch-off whose wipe has not succeeded yet */
  private wipeDue = false;
  private cancel: (() => void) | null = null;
  /** one change at a time: a look waits for the previous one */
  private turn: Promise<void> = Promise.resolve();

  constructor(private readonly d: LaneSwitchDeps) {}

  /** The lane's resources are held now. */
  get on(): boolean { return this.running; }

  /** One look at the switch: on and not running — up; off, running and idle — down. A failure is retried at the next look. */
  check(): Promise<void> {
    const next = this.turn.then(async () => {
      if (this.stopped) return;
      const want = this.d.enabled();
      if (want && !this.running) {
        this.wipeDue = false;
        await this.d.up();
        this.running = true;
      } else if (!want && this.running && this.d.idle()) {
        this.running = false;
        this.wipeDue = true;
        await this.d.down();
      }
      if (!want && !this.running && this.wipeDue && this.d.wipe) {
        await this.d.wipe();
        this.wipeDue = false;
      }
    }).catch(() => undefined);
    this.turn = next;
    return next;
  }

  /** The first look, then one a second until stop. */
  async start(): Promise<void> {
    if (this.stopped || this.cancel) return;
    await this.check();
    const tick = (): void => {
      if (this.stopped) return;
      void this.check().finally(() => {
        if (!this.stopped) this.cancel = (this.d.timer ?? realTimer)(tick, this.d.everyMs ?? LANE_SWITCH_EVERY_MS);
      });
    };
    if (!this.stopped) this.cancel = (this.d.timer ?? realTimer)(tick, this.d.everyMs ?? LANE_SWITCH_EVERY_MS);
  }

  /** Process stop: no more looks; the lane's resources go whatever is in flight (the waiters are closed by the caller). */
  async stop(): Promise<void> {
    this.stopped = true;
    this.cancel?.();
    this.cancel = null;
    await this.turn;
    if (this.running) {
      this.running = false;
      await this.d.down().catch(() => undefined);
    }
  }
}
