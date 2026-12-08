// Bridge loops: every 30 s — the edge schema version check, edge_purge(500) until the cleanup queue is empty
// (physical deletion of what was removed ≤ 10 min; the same function clears edge_batches batches older than 2 days, old tombstones and
// abandoned projection replacements) and the edge log term: log_gc('7 days') through pool «logs» (role edge_logship) deletes
// edge_audit_events older than 7 days even if intake did not take them (stopped, dark launch, failure) — person ids and
// address prefixes do not pile up on a DMZ host. What intake acknowledged log_ack deletes at once («exported + 1 day» comes down to this).
// The bridge log gets only the number of deleted rows.
import { pgErrorCode } from "./errors.ts";
import type { SchemaGuard } from "./meta.ts";
import type { BridgeDb } from "./pg.ts";
import type { RelayLog } from "./routes/types.ts";

export const PURGE_BATCH = 500;
export const LOOP_INTERVAL_MS = 30_000;
/** Term of the unacknowledged edge log; log_gc clamps it to 1–7 days. */
export const LOG_KEEP = "7 days";
/** At most this many rounds at a time: 20 × 500 = 10 000 rows, the rest next time. */
const MAX_ROUNDS = 20;

/** Cleanup until empty (or MAX_ROUNDS rounds). Returns the number of queue rows cleared. */
export async function purgeOnce(db: BridgeDb, log: RelayLog): Promise<number> {
  let total = 0;
  for (let i = 0; i < MAX_ROUNDS; i++) {
    const rows = await db.query<{ n: number | string }>("publish", "SELECT edge_purge($1::int) AS n", [PURGE_BATCH]);
    const n = Number(rows[0]?.n ?? 0);
    total += n;
    if (n < PURGE_BATCH) break;
  }
  if (total > 0) log("info", "relay_purged", { rows: total });
  return total;
}

/** Edge log term: log_gc deletes the unacknowledged older than LOG_KEEP (at most 10 000 rows per call). */
export async function logGcOnce(db: BridgeDb, log: RelayLog): Promise<number> {
  const rows = await db.query<{ n: number | string }>("logs", "SELECT log_gc($1::interval) AS n", [LOG_KEEP]);
  const n = Number(rows[0]?.n ?? 0);
  if (n > 0) log("info", "relay_log_gc", { rows: n });
  return n;
}

export interface Loops {
  stop(): Promise<void>;
}

/** Start the loops: at once and then every intervalMs; the next round only after the end of the previous one. */
export function startLoops(o: { db: BridgeDb; log: RelayLog; schema: SchemaGuard; intervalMs?: number }): Loops {
  const interval = o.intervalMs ?? LOOP_INTERVAL_MS;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running: Promise<void> | null = null;
  let stopped = false;
  const round = async (): Promise<void> => {
    try {
      await o.schema.refresh(o.db);
    } catch (e) {
      o.log("error", "relay_edge_pg_error", { call: "health", error_code: pgErrorCode(e) });
    }
    try {
      await purgeOnce(o.db, o.log);
    } catch (e) {
      o.log("warn", "relay_purge_failed", { call: "edge_purge", error_code: pgErrorCode(e) });
    }
    try {
      await logGcOnce(o.db, o.log);
    } catch (e) {
      o.log("warn", "relay_purge_failed", { call: "log_gc", error_code: pgErrorCode(e) });
    }
  };
  const tick = (): void => {
    if (stopped) return;
    running = round().finally(() => {
      running = null;
      if (!stopped) {
        timer = setTimeout(tick, interval);
        timer.unref?.();
      }
    });
  };
  tick();
  return {
    async stop() {
      stopped = true;
      if (timer) clearTimeout(timer);
      if (running) await running;
    },
  };
}
