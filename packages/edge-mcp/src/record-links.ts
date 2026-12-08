// Links to records for agents outside (edge.record_link_base → edge_meta.settings.record_link_base): the address of the
// workplace an administrator set, checked again here by the rule of the inside check (packages/shared/src/edge-settings.ts
// isRecordLinkBase; test/record-links.test.ts keeps the two equal over one corpus). One slash at the end is tolerated and
// dropped; anything else the inside check would refuse gives no address — agents then cite the path, as before the setting
// — and one meta_out_of_bounds line (key record_link_base, bound = the reason, count = the length; never the value).
// Empty or absent: no address, no line. The address served is the scheme, the host as the URL parser writes it (lower
// case, no default port) and the path prefix as written, without a slash at the end: the record's path follows it.
// linkBaseFor is the one source of memory_me and of the instructions of initialize: they cannot disagree.
import { clampTheta, parseIp, type EdgeMetaSnapshot } from "@memory/edge-core";
import type { Caller, EdgeMcpContext } from "./context.ts";
import { mfaLoginRequired } from "./mfa-grace.ts";

/** The longest address, as inside (RECORD_LINK_BASE_MAX). */
export const RECORD_LINK_BASE_MAX = 512;
/** The edge_meta.settings key. */
export const RECORD_LINK_KEY = "record_link_base";

const LINK_LABEL = "[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?";
const RECORD_LINK_RE = new RegExp(`^(https?)://(${LINK_LABEL}(?:\\.${LINK_LABEL})*|\\[[0-9A-Fa-f:.]+\\])(?::(\\d{1,5}))?`
  + "((?:/(?:[A-Za-z0-9._~-]|%[0-9A-Fa-f]{2})+)*)$");
const RECORD_LINK_HTTP_HOSTS: ReadonlySet<string> = new Set(["localhost", "127.0.0.1"]);
/** Characters an address may hold at all (the brackets of an IPv6 host and the colon of a port among them). */
const ALLOWED_CHARS = /^[A-Za-z0-9._~/%:[\]-]*$/;

/** Why a value gives no address (the bound of meta_out_of_bounds). */
export type RecordLinkRefusal = "not_string" | "too_long" | "credentials" | "query" | "fragment" | "character" | "scheme" | "form";

/** The address served, or none with the reason (null reason: empty or absent, nothing to report). */
export type RecordLinkBase = { base: string } | { base: null; reason: RecordLinkRefusal | null };

/** An IPv6 address as text (no brackets, no zone): the edge's own parser (the edge may not use node:net), the embedded
 *  IPv4 only in the last group — the answer of node:net isIP(s) === 6 that the inside check asks (the shared corpus). */
function isIpv6Text(s: string): boolean {
  const last = s.lastIndexOf(":");
  return last >= 0 && !s.slice(0, last).includes(".") && parseIp(s) !== null;
}

/** The address as the parser keeps it, or null: the same rule as isRecordLinkBase inside, on a value without a slash at the end. */
function served(s: string): string | null {
  if (s.length > RECORD_LINK_BASE_MAX) return null;
  const m = RECORD_LINK_RE.exec(s);
  if (!m) return null;
  const [, scheme, host, port, path] = m as unknown as [string, string, string, string | undefined, string];
  const v6 = host.startsWith("[");
  if (v6 && !isIpv6Text(host.slice(1, -1))) return null;
  if (port !== undefined && !(Number(port) >= 1 && Number(port) <= 65535)) return null;
  let u: URL;
  try { u = new URL(s); } catch { return null; }
  if (scheme === "http" && !RECORD_LINK_HTTP_HOSTS.has(u.hostname)) return null;
  if (!v6 && u.hostname !== host.toLowerCase()) return null;
  if (u.pathname !== (path || "/") || u.search !== "" || u.hash !== "" || u.username !== "" || u.password !== "") return null;
  return `${u.protocol}//${u.host}${path}`;
}

/** The value as the inside check sees it (no slash dropped): whether it passes. For the equality test with the inside rule. */
export const isRecordLinkBaseAtEdge = (s: string): boolean => served(s) !== null;

/** The address of a value from edge_meta.settings: empty or absent — none; one slash at the end dropped; otherwise the rule. */
export function recordLinkBase(v: unknown): RecordLinkBase {
  if (v === undefined || v === null || v === "") return { base: null, reason: null };
  if (typeof v !== "string") return { base: null, reason: "not_string" };
  if (v.length > RECORD_LINK_BASE_MAX + 1) return { base: null, reason: "too_long" };
  const s = v.endsWith("/") && !v.endsWith("//") ? v.slice(0, -1) : v;
  const base = served(s);
  if (base !== null) return { base };
  const reason: RecordLinkRefusal = s.length > RECORD_LINK_BASE_MAX ? "too_long"
    : s.includes("@") ? "credentials"
    : s.includes("?") ? "query"
    : s.includes("#") ? "fragment"
    : !ALLOWED_CHARS.test(s) ? "character"
    : !/^https?:\/\//.test(s) ? "scheme"
    : "form";
  return { base: null, reason };
}

/** The last reason reported per event sink: one line while the value stays the same kind of wrong. */
const reported = new WeakMap<object, RecordLinkRefusal>();

/**
 * The address of the snapshot, for memory_me and the instructions of a handshake. A value the rule refuses gives no address
 * and one meta_out_of_bounds line per kind of refusal (key, bound, length — never the value); a good or empty value clears it.
 */
export function recordLinks(snap: Pick<EdgeMetaSnapshot, "settings">, events: { emit(level: "error", code: string, fields: Record<string, unknown>): void }): string | null {
  const v = snap.settings["record_link_base"];
  const r = recordLinkBase(v);
  if (r.base !== null || r.reason === null) {
    reported.delete(events);
    return r.base;
  }
  const length = typeof v === "string" ? v.length : 0;
  if (reported.get(events) !== r.reason) events.emit("error", "meta_out_of_bounds", { key: RECORD_LINK_KEY, bound: r.reason, count: length });
  reported.set(events, r.reason);
  return null;
}

/**
 * The address for this caller now, for memory_me and the instructions of initialize alike: none where callTool (mcp.ts)
 * refuses every tool before it runs — a policy refusal, a copy that is off or stale (the test of callState, gate.ts, without
 * its mark of the fresh ↔ stale switch, since a handshake is not a call) and a connection whose second-factor grace is over
 * (mfaLoginRequired, the same function callTool asks) — otherwise the address of the snapshot (recordLinks). No database trip.
 */
export function linkBaseFor(ctx: Pick<EdgeMcpContext, "meta" | "view" | "events" | "now">,
                            c: Pick<Caller, "enabled" | "schemaOk" | "ageMs" | "thetaSec" | "mfaLevel"> & { refusal?: unknown }): string | null {
  const snap = ctx.meta.current();
  if (c.refusal || !c.enabled || !c.schemaOk || !snap.schemaOk) return null;
  const theta = clampTheta(c.thetaSec, ctx.view.bounds);
  if (c.ageMs === null || c.ageMs > theta * 1000) return null;
  if (mfaLoginRequired(ctx, c)) return null;
  return recordLinks(snap, ctx.events);
}
