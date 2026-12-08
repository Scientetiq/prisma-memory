// Small edge-mcp helpers without I/O: ids, tokens, memory paths, filter dates. Paths and the token estimate follow the same
// rules as the gateway (packages/shared/src/ids.ts): @memory/shared is forbidden on the edge (tools/edge/allowed-deps.json),
// so the rules are repeated here, and tests keep them the same (test/util.test.ts has the gateway's examples).
import { createHash, randomBytes } from "node:crypto";
import { invalid } from "@memory/mcp-core";

export const sha256 = (b: Uint8Array | string): Buffer => createHash("sha256").update(b).digest();
export const sha256hex = (b: Uint8Array | string): string => createHash("sha256").update(b).digest("hex");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: unknown): s is string => typeof s === "string" && UUID.test(s);

/** UUIDv7 (RFC 9562): 48 bits of time in ms, version 7, variant 10, the rest random. */
export function newId(nowMs: number = Date.now()): string {
  const b = randomBytes(16);
  const t = BigInt(Math.max(0, Math.floor(nowMs)));
  for (let i = 0; i < 6; i++) b[i] = Number((t >> BigInt(8 * (5 - i))) & 0xffn);
  b[6] = (b[6]! & 0x0f) | 0x70;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = b.toString("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Token estimate as at the gateway (the chunker's reference): ≈ 4 code points per token; empty: 0. */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  let n = 0;
  for (const _ of text) n++;
  return Math.max(1, Math.ceil(n / 4));
}

// ---------------------------------------------------------------- paths: computed, not stored
export const RECORD_TYPES = ["document", "transcript", "event", "summary", "profile", "note"] as const;

export function recordPath(slug: string, type: string, occurredAt: Date | string, id: string): string {
  const d = new Date(occurredAt);
  return `/spaces/${slug}/${type}/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${id}`;
}

export type ParsedPath =
  | { kind: "root" }
  | { kind: "spaces" }
  | { kind: "space"; slug: string; type?: string; year?: number; month?: number }
  | { kind: "record"; slug: string; type: string; id: string }
  | { kind: "entity"; key: string }
  | { kind: "person"; login: string; part?: "meetings" }
  | { kind: "folder"; name: "entities" | "people" };

/** Path parsing, as parsePath of the gateway; the caller expands `/me` and `/org`. Unparsable: null (not_found). */
export function parsePath(raw: string): ParsedPath | null {
  const parts = raw.trim().replace(/\/+$/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { kind: "root" };
  const [head, ...rest] = parts;
  if (head === "spaces") {
    if (rest.length === 0) return { kind: "spaces" };
    const [slug, type, year, month, id] = rest;
    if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug!)) return null;
    if (type !== undefined && !(RECORD_TYPES as readonly string[]).includes(type)) return null;
    if (id !== undefined) return rest.length === 5 && isUuid(id) ? { kind: "record", slug: slug!, type: type!, id } : null;
    if (year !== undefined && !/^\d{4}$/.test(year)) return null;
    if (month !== undefined && !/^(0[1-9]|1[0-2])$/.test(month)) return null;
    return { kind: "space", slug: slug!, type, year: year ? Number(year) : undefined, month: month ? Number(month) : undefined };
  }
  if (head === "entities") return rest.length === 0 ? { kind: "folder", name: "entities" } : { kind: "entity", key: rest.join("/") };
  if (head === "people") {
    if (rest.length === 0) return { kind: "folder", name: "people" };
    if (rest.length === 1) return { kind: "person", login: rest[0]!.toLowerCase() };
    return rest.length === 2 && rest[1] === "meetings" ? { kind: "person", login: rest[0]!.toLowerCase(), part: "meetings" } : null;
  }
  return null;
}

// ---------------------------------------------------------------- filter period
export interface DateBound { at: Date; strict: boolean }

const dayExists = (day: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const t = Date.parse(`${day}T00:00:00Z`);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === day;
};
const WALL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?$/;
const ZONED = /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

/**
 * A period bound as at the gateway, but by UTC: the edge has no memory time zone (the instance setting does not reach the edge).
 * A day is a UTC day: from is from midnight, to is until the next midnight (strict); a date-time without a zone is UTC; with Z or
 * an offset, as it is. null: not a date.
 */
export function parseDateBound(value: string, side: "from" | "to"): DateBound | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    if (!dayExists(value)) return null;
    const t = Date.parse(`${value}T00:00:00Z`);
    return side === "to" ? { at: new Date(t + 86_400_000), strict: true } : { at: new Date(t), strict: false };
  }
  const w = WALL.exec(value);
  if (w) {
    if (!dayExists(`${w[1]}-${w[2]}-${w[3]}`)) return null;
    const [h, mi, s] = [Number(w[4]), Number(w[5]), Number(w[6] ?? 0)];
    if (h > 23 || mi > 59 || s > 59) return null;
    const ms = Number((w[7] ?? "").padEnd(3, "0").slice(0, 3));
    return { at: new Date(Date.UTC(Number(w[1]), Number(w[2]) - 1, Number(w[3]), h, mi, s, ms)), strict: false };
  }
  const z = ZONED.exec(value);
  if (!z || !dayExists(z[1]!)) return null;
  const t = Date.parse(value);
  return Number.isFinite(t) ? { at: new Date(t), strict: false } : null;
}

/** A reversed period: the end before the start; for a strict end, not after the start. */
export const reversedRange = (from: DateBound, to: DateBound): boolean =>
  to.strict ? to.at.getTime() <= from.at.getTime() : to.at.getTime() < from.at.getTime();

/** Search filter bounds; a wrong date or an end before the start is invalid_argument (the gateway's texts). */
export function dateFilter(f: { from?: string; to?: string }): { from?: Date; to?: DateBound } {
  const from = f.from ? parseDateBound(f.from, "from") : undefined, to = f.to ? parseDateBound(f.to, "to") : undefined;
  if (from === null || to === null) throw invalid("Invalid date in the filter");
  if (from && to && reversedRange(from, to)) throw invalid("The date «to» is earlier than «from»");
  return { from: from?.at, to };
}

/** Query parameters in order: bind(value) → "$N". */
export const binder = (args: unknown[]) => (v: unknown): string => {
  args.push(v);
  return `$${args.length}`;
};
export type Bind = ReturnType<typeof binder>;
