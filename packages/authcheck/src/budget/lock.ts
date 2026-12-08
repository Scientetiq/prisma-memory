// AD account lock: the budget, directory, bind and outcome steps of one account run strictly one after another.
//   1. In the process — a queue per key: requests of one account do not hold pool connections while they wait.
//   2. In the database — a session-level pg_advisory_lock(hashtextextended('authcheck:' || guid, 0)) on a dedicated
//      connection: the lock is held across autocommitted writes too (the reservation before the bind, the outcome
//      after it), not only inside one transaction. The reservation must be committed before the password goes to the
//      directory, and a transaction holding the lock would keep it uncommitted. A dropped connection releases the
//      lock by itself; if the unlock fails, the connection is destroyed instead of returning to the pool with the lock.
// Everything done under the lock goes through the connection passed in: no second pool connection is taken under the
// lock (otherwise, with a busy pool, the lock owner would wait for a connection held by those waiting for its lock).
// Waiting is bounded: waitMs is the total deadline for the in-process queue and for pg_advisory_lock (lock_timeout is
// the rest of the deadline). The password step waits LOCK_WAIT_MS; the code step waits briefly (mfa-steps.ts
// CODE_STEP_WAIT_MS): a busy lock must not stretch its overall refusal beyond the floor. A caller that runs out of time
// gets LockTimeout; it gives up its place in the queue only after the one ahead of it, so the order of the others holds.
import type pg from "pg";
import { LockConnectionLost, watchLock } from "@memory/shared";

export const LOCK_WAIT_MS = 15_000;

export class KeyedMutex {
  private tails = new Map<string, Promise<void>>();

  /** fn strictly in the queue of key; waitMs — how long to wait for its turn (absent — no limit), longer — LockTimeout. */
  async run<T>(key: string, fn: () => Promise<T>, waitMs?: number): Promise<T> {
    const prev = this.tails.get(key) ?? Promise.resolve();
    let release!: () => void;
    const mine = new Promise<void>((r) => { release = r; });
    const tail = prev.then(() => mine);
    this.tails.set(key, tail);
    const drop = () => { if (this.tails.get(key) === tail) this.tails.delete(key); };
    if (waitMs === undefined) {
      await prev;
    } else if (!(await waitFor(prev, waitMs))) {
      // out of time: the place goes to the next caller, but only once the one ahead releases it
      void prev.then(() => { release(); drop(); });
      throw new LockTimeout();
    }
    try {
      return await fn();
    } finally {
      release();
      drop();
    }
  }

  get size(): number { return this.tails.size; }
}

export class LockTimeout extends Error {
  constructor() { super("account lock not acquired in time"); this.name = "LockTimeout"; }
}

/** Wait for p at most ms: true — it settled, false — out of time. */
async function waitFor(p: Promise<void>, ms: number): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([p.then(() => true), new Promise<boolean>((r) => { timer = setTimeout(() => r(false), Math.max(0, ms)); })]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Run fn under the account lock on a dedicated pool connection. waitMs is the total wait deadline (in-process queue,
 * connection, pg_advisory_lock); LOCK_WAIT_MS by default. Out of time — LockTimeout.
 */
export async function withAccountLock<T>(pool: pg.Pool, mutex: KeyedMutex, guid: string, fn: (c: pg.PoolClient) => Promise<T>,
                                         waitMs: number = LOCK_WAIT_MS): Promise<T> {
  const deadline = Date.now() + waitMs;
  return mutex.run(guid, async () => {
    const c = await pool.connect();
    let broken: Error | undefined;
    let watch: ReturnType<typeof watchLock> | undefined;
    try {
      const left = Math.ceil(deadline - Date.now());
      if (left < 1) throw new LockTimeout();
      await c.query(`SET lock_timeout = ${left}`);
      try {
        await c.query("SELECT pg_advisory_lock(hashtextextended($1, 0))", [`authcheck:${guid}`]);
      } catch (e) {
        if ((e as { code?: string }).code === "55P03") throw new LockTimeout();
        throw e;
      }
      watch = watchLock(c);
      try {
        const result = await fn(c);
        if (watch.lost()) {
          broken = new LockConnectionLost();
          throw broken;
        }
        return result;
      } finally {
        if (!watch.lost()) {
          try {
            await c.query("SELECT pg_advisory_unlock(hashtextextended($1, 0))", [`authcheck:${guid}`]);
          } catch (e) {
            broken = e as Error;
          }
        }
      }
    } finally {
      try { if (!broken && !watch?.lost()) await c.query("RESET lock_timeout"); } catch (e) { broken = e as Error; }
      if (watch?.lost() && !(broken instanceof LockConnectionLost)) broken = new LockConnectionLost();
      watch?.done();
      c.release(broken);
    }
  }, waitMs);
}
