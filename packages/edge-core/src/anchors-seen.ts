// The edge's report of accepted anchors: the anchors serial and the fingerprint of the trust root they were accepted by,
// to edge_meta by edge_anchors_seen() (e01-replica.sql), beside anchors_serial_seen. The bridge sends them
// inside in /v1/health with the report time; the reconciler writes the "edge" row to service_heartbeats: there the outer
// perimeter gate sees the edge's serial, the readiness view its root, a detector its swap (anchors_signers_root_changed).
// The report repeats every 30 s (AnchorsSeenReporter): the database may not answer yet at start, and the last report time
// is a sign the edge process lives (the "edge" row ages when silent). A database failure does not stop it: the edge
// works, and a failed report is one log line edge_anchors_seen_failed per change of cause (not per retry).
// startedAt — the process start time: the database accepts a lower serial only from a process started after the last
// report (a restart after a captured or old process), and an old process still alive cannot move the serial back.
import type { EdgeEvents } from "./log.ts";
import type { EdgeQueryable } from "./pools.ts";

const HEX64 = /^[0-9a-f]{64}$/;

/** Report period of the edge process (the reconciler writes the "edge" row every 30 s; fresh 120 s). */
export const ANCHORS_SEEN_INTERVAL_MS = 30_000;

/** Report outcome: ok — written; refused — not accepted (serial below the stored one); db_error — no answer; invalid — bad serial or fingerprint. */
export type AnchorsSeenResult = "ok" | "refused" | "db_error" | "invalid";

/** One report: edge_anchors_seen(serial, fingerprint, process start time). */
export async function reportAnchorsSeenResult(db: EdgeQueryable, serial: number, rootSha256: string, startedAt?: Date | null): Promise<AnchorsSeenResult> {
  if (!Number.isSafeInteger(serial) || serial < 1 || !HEX64.test(rootSha256)) return "invalid";
  const started = startedAt instanceof Date && Number.isFinite(startedAt.getTime()) ? startedAt.toISOString() : null;
  try {
    const r = await db.query<{ ok: boolean | null }>("SELECT edge_anchors_seen($1, $2, $3::timestamptz) AS ok", [serial, rootSha256, started]);
    return r.rows[0]?.ok === true ? "ok" : "refused";
  } catch {
    return "db_error";
  }
}

/** true — accepted; false — refused: serial below the stored one, or a malformed fingerprint. */
export async function reportAnchorsSeen(db: EdgeQueryable, serial: number, rootSha256: string, startedAt?: Date | null): Promise<boolean> {
  return (await reportAnchorsSeenResult(db, serial, rootSha256, startedAt)) === "ok";
}

export interface AnchorsSeenReporterOptions {
  /** process events: report failure — warn edge_anchors_seen_failed {reason, serial} */
  events?: Pick<EdgeEvents, "emit">;
  /** process start time (default: the moment of creation) */
  startedAt?: Date;
  intervalMs?: number;
  setInterval?: (fn: () => void, ms: number) => unknown;
  clearInterval?: (t: unknown) => void;
}

/**
 * Repeating report of the edge anchors: once() — now (at start), start() — every intervalMs, stop() — stop.
 * A failure is logged once per change of cause; after a good report the next failure is logged again.
 */
export class AnchorsSeenReporter {
  private timer: unknown = null;
  private failing: AnchorsSeenResult | null = null;
  private inFlight: Promise<boolean> | null = null;
  private readonly startedAt: Date;

  constructor(private readonly db: EdgeQueryable, private readonly serial: number, private readonly rootSha256: string, private readonly o: AnchorsSeenReporterOptions = {}) {
    this.startedAt = o.startedAt ?? new Date();
  }

  /** One report; at most one runs at a time (a slow database builds no queue). */
  once(): Promise<boolean> {
    this.inFlight ??= (async () => {
      try {
        const r = await reportAnchorsSeenResult(this.db, this.serial, this.rootSha256, this.startedAt);
        if (r === "ok") {
          this.failing = null;
          return true;
        }
        if (this.failing !== r) {
          this.failing = r;
          this.o.events?.emit("warn", "edge_anchors_seen_failed", { reason: r, serial: this.serial });
        }
        return false;
      } finally {
        this.inFlight = null;
      }
    })();
    return this.inFlight;
  }

  start(): void {
    if (this.timer !== null) return;
    const set = this.o.setInterval ?? ((fn: () => void, ms: number) => {
      const t = setInterval(fn, ms);
      t.unref?.();
      return t;
    });
    this.timer = set(() => void this.once(), this.o.intervalMs ?? ANCHORS_SEEN_INTERVAL_MS);
  }

  stop(): void {
    if (this.timer === null) return;
    (this.o.clearInterval ?? ((t: unknown) => clearInterval(t as ReturnType<typeof setInterval>)))(this.timer);
    this.timer = null;
  }
}
