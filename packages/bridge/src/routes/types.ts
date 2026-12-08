// Shared by the bridge call handlers: what a handler gets and what it returns.
import type { LogLevel } from "@memory/wire/common";
import type { CanarySource } from "../canary-scan.ts";
import type { SchemaGuard } from "../meta.ts";
import { EdgeReplyInvalid } from "../errors.ts";
import type { BridgeDb } from "../pg.ts";

export type RelayLog = (level: LogLevel, code: string, fields?: Record<string, unknown>) => void;

export interface CallInput {
  /** the contract operation (operationId) */
  op: string;
  db: BridgeDb;
  /** the JSON body after the schema check (undefined for calls without a JSON body) */
  body: unknown;
  /** the raw body (an original — octet-stream) */
  raw: Buffer;
  /** path and query parameters after the check */
  params: Readonly<Record<string, string | number>>;
  /** the operation's headers after the check (names in lower case) */
  headers: Readonly<Record<string, string>>;
  schema: SchemaGuard;
  canaries: CanarySource;
  log: RelayLog;
  /**
   * The client broke the connection (the socket closed before the answer): a long poll (loginChecksPull) does not take requests into a closed answer —
   * otherwise a taken request would be lost until a retry. None — breaks are not tracked (tests, a direct call).
   */
  signal?: AbortSignal;
  /** serial and trust-root fingerprint of the anchors the bridge accepted at start — for GET /v1/health */
  anchors?: SelfAnchors;
}

/** Anchors accepted by the process: serial and trust-root fingerprint (rootFingerprint from @memory/wire/common). */
export interface SelfAnchors { serial: number; rootSha256: string }

export interface CallOutput {
  body: unknown;
  /** how many elements in the batch — for the relay_call log line */
  items?: number;
  /** how many were dropped as stale (skipped_stale) — for relay_stale_rejected */
  stale?: number;
}

export type Handler = (c: CallInput) => Promise<CallOutput>;

/** An edge function's result (column r) — no more than this: the longest by the contract is RevokeResult, 2000 ids of up to 256 characters. */
export const ONE_RESULT_MAX_BYTES = 768 * 1024;

/**
 * A JSON column from the edge: edge connections return json and jsonb as strings (edge-wire.ts, EDGE_TYPES) — parsed here,
 * only after the length check. Longer than max — EdgeReplyInvalid("field_size"); not JSON — EdgeReplyInvalid("json"). An already
 * parsed value (a fake database in tests) is checked by its JSON length. null and undefined — as is.
 */
export function jsonColumn(v: unknown, max: number): unknown {
  if (v === null || v === undefined) return v;
  if (typeof v === "string") {
    if (Buffer.byteLength(v, "utf8") > max) throw new EdgeReplyInvalid("field_size");
    try {
      return JSON.parse(v) as unknown;
    } catch {
      throw new EdgeReplyInvalid("json");
    }
  }
  let n: number;
  try {
    n = Buffer.byteLength(JSON.stringify(v) ?? "", "utf8");
  } catch {
    n = Infinity;
  }
  if (n > max) throw new EdgeReplyInvalid("field_size");
  return v;
}

/** The first row of an edge function's answer (column r — jsonb, as a string — edge-wire.ts). */
export async function one(db: BridgeDb, lane: "revoke" | "publish" | "logs", sql: string, values: readonly unknown[]): Promise<Record<string, unknown>> {
  const rows = await db.query<{ r: unknown }>(lane, sql, values);
  const r = jsonColumn(rows[0]?.r, ONE_RESULT_MAX_BYTES);
  // no result or not an object — the edge database reply is outside the contract: 502, not «retry»
  if (!r || typeof r !== "object" || Array.isArray(r)) throw new EdgeReplyInvalid("result_missing");
  return r as Record<string, unknown>;
}

export const len = (v: unknown): number => (Array.isArray(v) ? v.length : 0);
