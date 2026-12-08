// Parsing edge events at intake: a module of the /v1/logs/pull handler (intake.ts) and of the connection_created
// handler of the back channel (intake/edge-connections.ts, through the store wrapper withConnectionNetworks). Edge events
// go to the audit log as they are (event_type edge_event, details.code); their alerts are raised by the workers job
// alert_detectors from the log feed. Here is what the log cannot decide:
//   - connection networks: an event with a connection and an address prefix (connection_id, ip_prefix of the edge log)
//     becomes a connection_network_seen call: /16 for IPv4, /32 for IPv6, edge time. A new network of a connection is
//     raised by the workers detector as connection_new_network (the first network of a connection is no alert). No full
//     address: the edge sends only a prefix, the function coarsens it further. No ASN or country (no GeoIP database).
//     The first network comes from connection_created (ip_prefix of the edge sign-in page); the next ones from edge log
//     events that carry both fields (edge-mcp writes ip_prefix, /24 or /48, in mcp_call and mcp_refused);
//   - edge attempts to reach the network (egress_attempt): edge-logpump writes them to the edge log; they come as a plain
//     event.
// The edge is untrusted: a prefix or a time that the database would refuse skips only its own event. A failed network
// write does not stop intake (the events are already in the log, and a retry after a failed ack would double them): an
// error is a service log line, not an exception; a missing function (schema not applied) is one log line per start.
import { isIP } from "node:net";
import type { EdgeEventRow } from "../intake.ts";
import { errorCode, type Log } from "../lib/log.ts";
import type { EdgeConnStore } from "./edge-connections.ts";

interface Queryable { query: (sql: string, args?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const PREFIX = /^([0-9A-Fa-f.:]{2,45})\/(0|[1-9][0-9]{0,2})$/;

/**
 * The edge keeps its log at most 7 days: an edge time older than this before intake (or one the database cannot store)
 * is replaced by the intake time. A future time is clamped to now() by connection_network_seen.
 */
export const EDGE_TIME_MAX_AGE_MS = 8 * 86_400_000;

/** A row for connection_network_seen: instance, connection, prefix and edge time (none: intake time). */
export interface NetworkSeen { instance: string; connection: string; prefix: string; at: string }

/** Address bytes of a valid IPv4 or IPv6 text (node:net isIP has accepted it), or null. */
function addressBytes(address: string, family: 4 | 6): number[] | null {
  if (family === 4) return address.split(".").map(Number);
  let groups = address.toLowerCase();
  const tail: number[] = [];
  const v4 = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(groups);
  if (v4) {
    if (isIP(v4[1]!) !== 4) return null;
    tail.push(...v4[1]!.split(".").map(Number));
    groups = groups.slice(0, -v4[1]!.length);
    groups = groups.endsWith("::") ? groups : groups.slice(0, -1);
  }
  const [left, right] = groups.split("::") as [string, string | undefined];
  const parse = (part: string | undefined): number[] => (part ? part.split(":").map((g) => parseInt(g, 16)) : []);
  const head = parse(left), rest = parse(right);
  const missing = 8 - tail.length / 2 - head.length - rest.length;
  if (right === undefined ? missing !== 0 : missing < 1) return null;
  const words = [...head, ...Array<number>(right === undefined ? 0 : missing).fill(0), ...rest];
  return [...words.flatMap((w) => [w >> 8, w & 0xff]), ...tail];
}

/**
 * A prefix fits a connection network: a valid address by node:net isIP (no zone index, no leading zero in an IPv4 octet),
 * IPv4 /16 to /32, IPv6 /32 to /128, and every bit beyond the prefix length zero, as the cidr type demands. Anything
 * else is skipped with its event; it never reaches the batch statement.
 */
export function prefixOk(p: string): boolean {
  const m = PREFIX.exec(p);
  if (!m) return false;
  const address = m[1]!, len = Number(m[2]);
  const family = isIP(address);
  if (family !== 4 && family !== 6) return false;
  if (family === 4 ? len < 16 || len > 32 : len < 32 || len > 128) return false;
  const bytes = addressBytes(address, family);
  if (!bytes || bytes.length !== (family === 4 ? 4 : 16)) return false;
  return bytes.every((b, i) => {
    const keep = Math.max(0, Math.min(8, len - i * 8));
    return (b & (0xff >> keep)) === 0;
  });
}

/** Edge time when it is a time inside the edge log term before the intake time, else null. */
function edgeTime(v: unknown, intakeAt: number): string | null {
  if (typeof v !== "string") return null;
  const t = Date.parse(v);
  if (Number.isNaN(t) || t < intakeAt - EDGE_TIME_MAX_AGE_MS) return null;
  return new Date(t).toISOString();
}

/** Networks of an event batch: one row per (instance, connection, prefix), the earliest and the latest time. */
export function networkRows(rows: readonly EdgeEventRow[]): NetworkSeen[] {
  const by = new Map<string, { first: NetworkSeen; last: NetworkSeen }>();
  for (const r of rows) {
    const conn = r.details.connection_id, raw = r.details.ip_prefix;
    if (typeof conn !== "string" || !UUID.test(conn) || typeof raw !== "string" || !prefixOk(raw)) continue;
    const prefix = raw.toLowerCase();
    const intakeAt = Date.parse(r.at);
    const x: NetworkSeen = { instance: r.instanceId, connection: conn, prefix, at: edgeTime(r.details.edge_at, intakeAt) ?? r.at };
    const k = `${r.instanceId}|${conn}|${prefix}`;
    const cur = by.get(k);
    if (!cur) by.set(k, { first: x, last: x });
    else {
      if (Date.parse(x.at) < Date.parse(cur.first.at)) cur.first = x;
      if (Date.parse(x.at) > Date.parse(cur.last.at)) cur.last = x;
    }
  }
  return [...by.values()].flatMap((v) => (v.first.at === v.last.at ? [v.first] : [v.first, v.last]));
}

let missingLogged = false;

// Only connections that exist inside and are not revoked (edge_connection_owner): random connection ids from a captured
// edge do not grow the table or the new-network alerts. The prefix is taken as inet and passed as its network, so a
// value with set host bits cannot fail the statement even if it passed the check.
const NETWORKS_SQL =
  `SELECT count(*) FILTER (WHERE connection_network_seen(x.instance, x.connection, network(x.prefix), NULL, NULL, x.at))::int AS fresh
     FROM jsonb_to_recordset($1::jsonb) AS x(instance text, connection uuid, prefix inet, at timestamptz)
    WHERE EXISTS (SELECT 1 FROM edge_connection_owner(x.connection) o WHERE NOT o.revoked)`;

/** A database refusal of a value (data exception or constraint): retried row by row, so it costs only its own row. */
const DATA_ERROR = /^2[23][0-9A-Z]{3}$/;

/** Logs the missing function once per process; true if the error was that. */
function schemaMissing(e: unknown, log?: Log): boolean {
  const code = (e as { code?: string }).code;
  if (code !== "42883") return false;
  if (!missingLogged) { missingLogged = true; log?.("warn", "connection_networks_unavailable", { problem: "schema", error_code: code }); }
  return true;
}

/**
 * Writes network rows; returns how many connections got a new network. A connection absent inside or revoked: the row is
 * skipped. A data error of the batch statement: every row again in its own statement, a refused row is counted and
 * skipped. An error goes to the log, never as an exception.
 */
export async function writeNetworks(control: Queryable, seen: readonly NetworkSeen[], log?: Log): Promise<number> {
  if (!seen.length) return 0;
  const once = async (part: readonly NetworkSeen[]): Promise<number> => Number((await control.query(NETWORKS_SQL, [JSON.stringify(part)])).rows[0]?.fresh ?? 0);
  let fresh = 0;
  try {
    fresh = await once(seen);
  } catch (e) {
    if (schemaMissing(e, log)) return 0;
    const code = errorCode(e);
    if (!DATA_ERROR.test(code) || seen.length === 1) {
      log?.("warn", "connection_networks_failed", { error_code: code });
      return 0;
    }
    let failed = 0;
    for (const row of seen) {
      try {
        fresh += await once([row]);
      } catch (rowError) {
        if (schemaMissing(rowError, log)) return fresh;
        failed++;
      }
    }
    log?.("warn", "connection_networks_failed", { error_code: code, count: failed });
  }
  if (fresh) log?.("info", "connection_networks_new", { count: fresh });
  return fresh;
}

/** Writes the connection networks of a batch of edge events; returns how many connections got a new network. */
export async function edgeNetworksSeen(control: Queryable, rows: readonly EdgeEventRow[], log?: Log): Promise<number> {
  return writeNetworks(control, networkRows(rows), log);
}

/**
 * Network of a connection on creation: an accepted connection_created with a fit ip_prefix gives a connection_networks
 * row (the first network: the next are compared with it). Failure: to the log, the connection is kept. true: written.
 */
export async function connectionCreatedNetwork(control: Queryable, instanceId: string | null, p: Record<string, unknown>, log?: Log): Promise<boolean> {
  const conn = p.connection_id, prefix = typeof p.ip_prefix === "string" ? p.ip_prefix.toLowerCase() : null;
  if (!instanceId || typeof conn !== "string" || !UUID.test(conn) || !prefix || !prefixOk(prefix)) return false;
  const at = edgeTime(p.created_at, Date.now());
  try {
    await control.query("SELECT connection_network_seen($1, $2::uuid, network($3::inet), NULL, NULL, $4::timestamptz)", [instanceId, conn, prefix, at]);
    return true;
  } catch (e) {
    log?.("warn", "connection_networks_failed", { error_code: errorCode(e) });
    return false;
  }
}

/**
 * The back-channel store that also writes the first network of an accepted connection (one line in intake.ts wires it).
 * The rest of the store is unchanged.
 */
export function withConnectionNetworks(store: EdgeConnStore, control: Queryable, instanceId: () => Promise<string | null>, log?: Log): EdgeConnStore {
  const accept = store.accept.bind(store);
  const wrapped: EdgeConnStore = Object.create(store) as EdgeConnStore;
  wrapped.accept = async (p, notice) => {
    const r = await accept(p, notice);
    if (r.result === "accepted") await connectionCreatedNetwork(control, await instanceId().catch(() => null), p, log);
    return r;
  };
  return wrapped;
}
