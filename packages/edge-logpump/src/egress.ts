// Edge attempts to reach the network: the edge host kernel log → the event egress_attempt in the edge log
// (edge_audit_events), which the bridge pulls (/v1/logs/pull) and memory intake stores; the urgent alert comes from a
// workers job. No separate edge_os_log table: the edge_logpump role has no rights on the log table, only the function
// edge_egress_record (schema file e01): it writes only egress_attempt and egress_pump_alive codes, builds detail itself. The
// process cannot read or delete the edge log.
//
// The edge egress rule of the host firewall (chain output) writes to the kernel log a message that STARTS with
// «memory-edge-egress: », and refuses: the edge goes nowhere but the bridge and NTP. The kernel message:
//   memory-edge-egress: IN= OUT=eth0 SRC=192.0.2.5 DST=203.0.113.7 LEN=60 ... PROTO=TCP SPT=40000 DPT=443 ...
// From it only the destination (coarsened to /24 for IPv4, /48 for IPv6 — the edge ipPrefix), protocol and port are taken.
// The edge's own address (SRC) and other fields are skipped. The prefix counts only at the message start: audit
// and AppArmor records, where the kernel writes a file name someone chose, are not egress attempts; neither is DST twice.
// Attempts add up by minute: one log line per destination network a minute, count — attempts (a captured edge cannot
// flood the log); at most EGRESS_PREFIXES_PER_MIN networks a minute, the rest — one line without a network.
// Source: the journald stream in JSON (journalctl -k -f -o json) that the edge host writes into a named pipe (FIFO,
// --source <path>; the host preparation installs the unit). The edge code may not start programs (
// node:child_process is banned), and /dev/kmsg with CAP_SYSLOG in the edge container would loosen isolation (the whole
// host kernel log and addresses): the process does not read it. JSON records only with _TRANSPORT=kernel and no
// _AUDIT_TYPE. Text lines (the sample file --sample, tests) — in the short journalctl output form (… kernel: <message>).
import { ipPrefix } from "@memory/edge-core";

export const EGRESS_LOG_PREFIX = "memory-edge-egress: ";
export const EGRESS_CODE = "egress_attempt";
/** Liveness mark (every ALIVE_EVERY_MS while the source is open): without it the inside raises a silence alert. */
export const ALIVE_CODE = "egress_pump_alive";
/** Networks per minute on own lines; the rest — one line without a network. */
export const EGRESS_PREFIXES_PER_MIN = 50;
/** Rows per edge_egress_record call (function limit 200). */
export const EGRESS_CALL_ROWS = 200;
const MINUTE_US = 60_000_000;

/** Egress attempt of a kernel message: network, protocol, port. */
export interface EgressHit { prefix: string | null; proto: string | null; dport: number | null }

/** Row for edge_egress_record: a minute's attempts to a network, or a liveness mark. */
export type EgressRow = { code: typeof EGRESS_CODE; ip_prefix: string | null; count: number } | { code: typeof ALIVE_CODE };

/** A text line of short journalctl or dmesg output: «Oct 29 10:00:00 host kernel: <message>», «[  12.3] <message>». */
const TEXT_LEAD = /^(?:(?:\S+ ){0,4}kernel: |\[\s*\d+\.\d+\] )/;

/** Parse a kernel message; not an egress rule message (prefix not at the start, DST not once) — null. */
export function parseEgressLine(message: string): EgressHit | null {
  if (!message.startsWith(EGRESS_LOG_PREFIX)) return null;
  const rest = message.slice(EGRESS_LOG_PREFIX.length);
  if ((rest.match(/(?:^|\s)DST=/g) ?? []).length !== 1) return null;
  const field = (k: string): string | null => new RegExp(`(?:^|\\s)${k}=([^\\s]*)`).exec(rest)?.[1] ?? null;
  const dst = field("DST");
  const proto = field("PROTO");
  const dport = Number(field("DPT"));
  return {
    prefix: dst ? ipPrefix(dst) : null,
    proto: proto && /^[A-Za-z0-9]{1,16}$/.test(proto) ? proto.toLowerCase() : null,
    dport: Number.isInteger(dport) && dport > 0 && dport <= 65_535 ? dport : null,
  };
}

/**
 * Message of a source line: journald JSON — field MESSAGE (a string or a byte array, as journald writes non-UTF-8),
 * kernel only (_TRANSPORT=kernel, no _AUDIT_TYPE), with time __REALTIME_TIMESTAMP in microseconds; text — the message
 * after the short output prefix, without the time. Unfit — an empty message.
 */
export function journalMessage(line: string): { text: string; atUs: number | null } {
  const t = line.trim();
  if (!t.startsWith("{")) {
    const m = TEXT_LEAD.exec(t);
    return { text: m ? t.slice(m[0].length) : t, atUs: null };
  }
  try {
    const o = JSON.parse(t) as Record<string, unknown>;
    if (o._TRANSPORT !== "kernel" || o._AUDIT_TYPE !== undefined) return { text: "", atUs: null };
    const m = o.MESSAGE;
    const text = typeof m === "string" ? m : Array.isArray(m) && m.every((x) => typeof x === "number") ? Buffer.from(m as number[]).toString("utf8") : "";
    const us = typeof o.__REALTIME_TIMESTAMP === "string" && /^\d{1,17}$/.test(o.__REALTIME_TIMESTAMP) ? Number(o.__REALTIME_TIMESTAMP) : null;
    return { text, atUs: us !== null && Number.isSafeInteger(us) ? us : null };
  } catch {
    return { text: "", atUs: null };
  }
}

/** Attempts by minute and destination network; per minute the time of its last record (the resume mark). */
export class EgressAggregator {
  private readonly buckets = new Map<number, { nets: Map<string, number>; maxUs: number }>();

  /** An attempt at atUs (minute by the journald record time, else by the parse time). */
  add(hit: EgressHit, atUs: number): void {
    const minute = Math.floor(atUs / MINUTE_US) * MINUTE_US;
    let b = this.buckets.get(minute);
    if (!b) this.buckets.set(minute, (b = { nets: new Map(), maxUs: 0 }));
    if (atUs > b.maxUs) b.maxUs = atUs;
    const key = hit.prefix ?? "";
    if (!b.nets.has(key) && key !== "" && b.nets.size >= EGRESS_PREFIXES_PER_MIN) {
      b.nets.set("", (b.nets.get("") ?? 0) + 1);
      return;
    }
    b.nets.set(key, (b.nets.get(key) ?? 0) + 1);
  }

  /**
   * Rows of finished minutes (before nowUs) or all (all — process stop, sample file end) and the mark: the time
   * of the last record of those minutes (after a good write, resume from it after a restart; none — null).
   */
  flush(nowUs: number, all = false): { rows: EgressRow[]; markUs: number | null } {
    const cur = Math.floor(nowUs / MINUTE_US) * MINUTE_US;
    const rows: EgressRow[] = [];
    let markUs: number | null = null;
    for (const [minute, b] of [...this.buckets].sort((x, y) => x[0] - y[0])) {
      if (!all && minute >= cur) continue;
      for (const [prefix, count] of [...b.nets].sort((x, y) => x[0].localeCompare(y[0])))
        rows.push({ code: EGRESS_CODE, ip_prefix: prefix || null, count });
      markUs = Math.max(markUs ?? 0, b.maxUs);
      this.buckets.delete(minute);
    }
    return { rows, markUs };
  }

  get pending(): number {
    let n = 0;
    for (const b of this.buckets.values()) for (const c of b.nets.values()) n += c;
    return n;
  }
}

/** Minimum of the edge-pg pool: query (tests use a fake). */
export interface EgressDb { query(text: string, values?: readonly unknown[]): Promise<{ rows?: Array<Record<string, unknown>>; rowCount: number | null }> }

/** Write rows to the edge log by edge_egress_record (batches up to EGRESS_CALL_ROWS); returns how many. */
export async function insertEgress(db: EgressDb, rows: readonly EgressRow[]): Promise<number> {
  let n = 0;
  for (let i = 0; i < rows.length; i += EGRESS_CALL_ROWS) {
    const part = rows.slice(i, i + EGRESS_CALL_ROWS);
    const r = await db.query("SELECT edge_egress_record($1::jsonb) AS n", [JSON.stringify(part)]);
    n += Number(r.rows?.[0]?.n ?? part.length);
  }
  return n;
}

/**
 * Parse lines: attempts go to the counter; journald records not newer than afterUs (last run's mark or start time) —
 * skipped: the host stream re-sends the log tail on a restart. How many egress rule lines were found.
 */
export function feedLines(agg: EgressAggregator, lines: Iterable<string>, nowUs: number, afterUs: number | null = null): number {
  let n = 0;
  for (const line of lines) {
    const m = journalMessage(line);
    if (m.atUs !== null && afterUs !== null && m.atUs <= afterUs) continue;
    const hit = parseEgressLine(m.text);
    if (!hit) continue;
    agg.add(hit, m.atUs ?? nowUs);
    n++;
  }
  return n;
}

/** Source lines by read chunks: a line break between chunks is joined; an unterminated line over 64 KiB is junk. */
export async function* sourceLines(chunks: AsyncIterable<string | Buffer>): AsyncGenerator<string> {
  let rest = "";
  for await (const chunk of chunks) {
    rest += typeof chunk === "string" ? chunk : chunk.toString("utf8");
    let i: number;
    while ((i = rest.indexOf("\n")) >= 0) {
      const line = rest.slice(0, i);
      rest = rest.slice(i + 1);
      if (line) yield line;
    }
    if (rest.length > 65_536) rest = "";
  }
  if (rest) yield rest;
}
