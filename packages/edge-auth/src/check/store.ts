// What the sign-in check client needs from the edge database: login.checks — sealed requests and answers,
// the untaken queue and the copy age (dead man's switch) — for the "unhealthy" flag, cleanup. Implementations: PgAsStore (role
// edge_auth) and the in-memory store of the tests. The client does not wait for answers here but by LISTEN login_answer (pending.ts).

/** Snapshot for the "unhealthy" flag: untaken requests and the effective age of the edge copy (null — no watermark yet). */
export interface CheckHealthSample { queue: number; ageMs: number | null }

export interface CheckStore {
  /** Write a request (a trigger wakes the bridge's long poll: NOTIFY login_check). */
  insertCheck(id: string, kind: number, blob: Buffer): Promise<void>;
  /** Withdraw a request if the bridge has not taken it yet (timeout or close: nobody waits for the answer). */
  withdrawCheck(id: string): Promise<void>;
  /**
   * Probe write of a request without a trace (the row is inserted and rolled back): after a write failure the "unhealthy"
   * flag (store) stays until it passes. Throws if writing is impossible.
   */
  probeWrite(): Promise<void>;
  /** The answer to a request if it is already there; otherwise null. */
  checkAnswer(id: string): Promise<Buffer | null>;
  /** Untaken request queue (younger than 30 s — older ones the cleanup removes) and copy age in one query. */
  checkHealth(): Promise<CheckHealthSample>;
  /** Request cleanup: answered older than 60 s, untaken older than 30 s, taken without an answer older than 60 s. Number deleted. */
  gcChecks(now: Date): Promise<number>;
}
