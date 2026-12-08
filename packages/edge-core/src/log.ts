// Log of the edge processes by codes: one JSON line to stderr — time, level, process, code and fields
// of a closed name list (LOG_FIELDS of @memory/wire/common). Format and filter are shared with the bridge, see
// packages/wire/src/common/log-line.ts: fields not on the list, service keys, strings with spaces, @, token prefixes,
// long base64url pieces are dropped. The lines are collected by edge-logpump (journald).
//
// Second output: the edge database table edge_audit_events — async, batched, no bodies or queries. Codes only from
// contracts/edge/audit-codes.json (audit-codes.gen.ts), detail holds only the detail_keys of that code, values are the
// same safe ones as in the log line; connection_id, person_id, ip_prefix — own columns. The queue is bounded: when
// the database is down old rows are evicted, memory does not grow. Level metric events (build 404, 401, refusals)
// are capped per code: no scanner floods the log or database.
// Sign-in links (contracts/edge/links.md 10): every string field passes maskLinks before it is written, to the line and
// to the table alike: a link segment /k/<code> or /t/<code> becomes /k/* or /t/*. Every edge process writes through here.
import { logLine, safeLogFields, type LogFields, type LogLevel } from "@memory/wire/common";
import { EDGE_AUDIT_CODES } from "./audit-codes.gen.ts";
import { maskLinks } from "./links.ts";
import type { EdgeQueryable } from "./pools.ts";

export type { LogFields, LogLevel };

/** Filtered fields (no dropped counter) — for checks and tests. */
export function safeFields(fields: Record<string, unknown> = {}): LogFields {
  return safeLogFields(fields).fields;
}

export type LogSink = (line: string) => void;

/** The fields with every string value masked (maskLinks); other values as they are. */
export function maskedFields(fields: Record<string, unknown>): Record<string, unknown> {
  let out: Record<string, unknown> | null = null;
  for (const [k, v] of Object.entries(fields)) {
    if (typeof v !== "string") continue;
    const m = maskLinks(v);
    if (m !== v) (out ??= { ...fields })[k] = m;
  }
  return out ?? fields;
}

export function logEvent(proc: string, level: LogLevel, code: string, fields: Record<string, unknown> = {}, sink: LogSink = (l) => void process.stderr.write(l + "\n")): void {
  sink(logLine(proc, level, code, maskedFields(fields)));
}

// ---------------------------------------------------------------- edge_audit_events

/** An edge_audit_events row ready to insert. */
export interface EdgeAuditRow { code: string; connection_id: string | null; person_id: string | null; ip_prefix: string | null; detail: Record<string, string | number | boolean | null> }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const CIDR = /^[0-9a-f.:]{2,45}\/\d{1,3}$/;
/** Keys that are columns in edge_audit_events, not detail. */
const COLUMN_KEYS = ["connection_id", "person_id", "ip_prefix"];
/** detail limit (CHECK in e01): beyond it keys drop from the end. */
export const AUDIT_DETAIL_MAX_BYTES = 4096;

/** Table row from the event code and fields; a code outside the contract — null (not written to the table). */
export function auditRow(code: string, fields: Record<string, unknown>): EdgeAuditRow | null {
  const spec = EDGE_AUDIT_CODES[code];
  if (!spec) return null;
  const safe = safeLogFields(maskedFields(fields)).fields;
  const str = (k: string, re: RegExp): string | null => (typeof safe[k] === "string" && re.test(safe[k] as string) ? (safe[k] as string) : null);
  const detail: EdgeAuditRow["detail"] = {};
  for (const k of spec.detail) if (!COLUMN_KEYS.includes(k) && k in safe) detail[k] = safe[k]!;
  const keys = Object.keys(detail);
  while (keys.length && Buffer.byteLength(JSON.stringify(detail)) > AUDIT_DETAIL_MAX_BYTES) delete detail[keys.pop()!];
  return { code, connection_id: str("connection_id", UUID), person_id: str("person_id", UUID), ip_prefix: str("ip_prefix", CIDR), detail };
}

export interface AuditSinkOptions { batch?: number; intervalMs?: number; maxQueue?: number }

/** Event queue into edge_audit_events: batch insert in one query, every intervalMs or when batch is collected. */
export class EdgeAuditSink {
  private queue: EdgeAuditRow[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private flushing: Promise<void> | null = null;
  /** Rows evicted by overflow or not inserted on a database error — for the process log. */
  dropped = 0;
  private readonly batch: number;
  private readonly intervalMs: number;
  private readonly maxQueue: number;

  constructor(private readonly db: EdgeQueryable, o: AuditSinkOptions = {}) {
    this.batch = o.batch ?? 200;
    this.intervalMs = o.intervalMs ?? 1000;
    this.maxQueue = o.maxQueue ?? 10_000;
  }

  push(row: EdgeAuditRow): void {
    this.queue.push(row);
    if (this.queue.length > this.maxQueue) {
      this.dropped += this.queue.length - this.maxQueue;
      this.queue.splice(0, this.queue.length - this.maxQueue);
    }
    if (this.queue.length >= this.batch) void this.flush();
  }

  get pending(): number { return this.queue.length; }

  /** Insert everything queued (batch rows per query). A database error loses the rows, counted in dropped. */
  flush(): Promise<void> {
    // The flag is cleared in .finally (a microtask, after the assignment). Before, `finally` in an async function on an empty
    // queue ran synchronously, BEFORE `??=`: the flag stayed a settled promise forever, and after the first empty
    // timer tick nothing went to the table (found in an acceptance rerun).
    this.flushing ??= this.drain().finally(() => { this.flushing = null; });
    return this.flushing;
  }

  private async drain(): Promise<void> {
    while (this.queue.length) {
      const part = this.queue.splice(0, this.batch);
      try {
        await this.db.query(
          `INSERT INTO edge_audit_events (code, connection_id, person_id, ip_prefix, detail)
           SELECT * FROM unnest($1::text[], $2::uuid[], $3::uuid[], $4::cidr[], $5::jsonb[])`,
          [part.map((r) => r.code), part.map((r) => r.connection_id), part.map((r) => r.person_id), part.map((r) => r.ip_prefix), part.map((r) => JSON.stringify(r.detail))]);
      } catch {
        this.dropped += part.length;
      }
    }
  }

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.flush(), this.intervalMs);
    this.timer.unref?.();
  }

  async stop(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    await this.flush();
  }
}

// ---------------------------------------------------------------- one point for process events

/** Events per minute for one metric-level code; the excess is counted and sent as count with the next one. */
export const METRIC_PER_MINUTE = 120;

/** Process events: a stderr line and (with a database) an edge_audit_events row. */
export class EdgeEvents {
  private audit: EdgeAuditSink | null = null;
  private readonly windows = new Map<string, { start: number; n: number; suppressed: number }>();

  constructor(readonly proc: string, private readonly sink?: LogSink, private readonly now: () => number = Date.now) {}

  /** Attach the table (after the pool is created). */
  attach(audit: EdgeAuditSink | null): void { this.audit = audit; }

  emit(level: LogLevel, code: string, fields: Record<string, unknown> = {}): void {
    const spec = EDGE_AUDIT_CODES[code];
    let out = fields;
    if (spec?.level === "metric") {
      const t = this.now();
      const w = this.windows.get(code);
      if (!w || t - w.start >= 60_000) this.windows.set(code, { start: t, n: 1, suppressed: 0 });
      else if (w.n >= METRIC_PER_MINUTE) { w.suppressed++; return; }
      else w.n++;
      // last window's suppressed: a count in the new window's first event
      if (w && t - w.start >= 60_000 && w.suppressed) out = { ...fields, count: w.suppressed + 1 };
    }
    logEvent(this.proc, level, code, out, this.sink);
    if (this.audit) {
      const row = auditRow(code, out);
      if (row) this.audit.push(row);
    }
  }
}
