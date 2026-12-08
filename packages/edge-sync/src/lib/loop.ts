// Service loops: polling with an interval that pg_notify (LISTEN) wakes up, and a pause between retries after a refusal
// 250 ms → 500 ms → 1 s → 2 s (the revoke lane). Stop on a signal (SIGTERM).

/** Loop alarm clock: wake() before or during the wait interrupts it. */
export class Waker {
  private resolve: (() => void) | null = null;
  private pending = false;

  wake(): void {
    this.pending = true;
    this.resolve?.();
  }

  wait(ms: number, signal?: AbortSignal): Promise<void> {
    if (this.pending || signal?.aborted) {
      this.pending = false;
      return Promise.resolve();
    }
    return new Promise((res) => {
      const done = (): void => {
        clearTimeout(t);
        signal?.removeEventListener("abort", done);
        this.resolve = null;
        this.pending = false;
        res();
      };
      const t = setTimeout(done, ms);
      this.resolve = done;
      signal?.addEventListener("abort", done, { once: true });
    });
  }
}

export const sleep = (ms: number, signal?: AbortSignal): Promise<void> => new Waker().wait(ms, signal);

/** Pause before retry number attempt (from zero): 250 ms, 500 ms, 1 s, then 2 s. */
export function backoffMs(attempt: number): number {
  return Math.min(2_000, 250 * 2 ** Math.max(0, attempt));
}

export interface LoopOpts {
  /** pause after a successful pass */
  intervalMs: number | (() => number);
  waker?: Waker;
  signal: AbortSignal;
  /** the pass did a full portion: the next one at once */
  again?: (result: unknown) => boolean;
  onError: (e: unknown, attempt: number) => void;
}

/** Loop until stop: a pass, a pause (or none if again), after a refusal the retry pause. */
export async function runLoop(fn: () => Promise<unknown>, o: LoopOpts): Promise<void> {
  let attempt = 0;
  while (!o.signal.aborted) {
    try {
      const r = await fn();
      attempt = 0;
      if (o.again?.(r)) continue;
      await (o.waker ?? new Waker()).wait(typeof o.intervalMs === "function" ? o.intervalMs() : o.intervalMs, o.signal);
    } catch (e) {
      o.onError(e, attempt);
      await sleep(backoffMs(attempt++), o.signal);
    }
  }
}
