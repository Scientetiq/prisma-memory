// Edge state from edge_meta: enabled or not, the right schema version, the tunable settings clamped to the anchor bounds.
// A value outside a bound is replaced by the bound and raises meta_out_of_bounds (the value is not logged); no key —
// the default. The row is re-read every few seconds: freshness and revocation are checked by the gates on each call
// (edge_call_gate, edge_original_gate); here — only limits and switches.
import { clampEdgeMeta, clampValue, EDGE_META_FALLBACK_BOUNDS, EDGE_SCHEMA_VERSION, type EdgeBound, type EdgeBounds, type OutOfBounds } from "@memory/wire/common";
import { clampCallsSettings } from "./calls-settings.ts";
import type { EdgeEvents } from "./log.ts";
import type { EdgeQueryable } from "./pools.ts";

export interface EdgeMetaRow {
  enabled: boolean;
  schema_version: number;
  expected_schema_version: number | null;
  settings: Record<string, unknown>;
}

/**
 * Why the edge serves no data now: off from inside (or the bridge has not sent the expected schema version — never
 * enabled), schema versions differ, no database answer; null — working.
 */
export type EdgeOffReason = "disabled" | "schema" | "db_unavailable" | null;

/** Schema mismatch for schema_mismatch: have — the edge database version, want — the needed one (build or bridge). */
export interface SchemaMismatch { have: number; want: number }

export interface EdgeMetaSnapshot {
  off: EdgeOffReason;
  schemaOk: boolean;
  /** version mismatch; null — none (also while the bridge has not sent the expected version) */
  mismatch: SchemaMismatch | null;
  settings: Readonly<Record<string, unknown>>;
  outOfBounds: readonly OutOfBounds[];
}

/** Schema fits: the DB has the build version, the bridge wants it. */
export function schemaOk(row: Pick<EdgeMetaRow, "schema_version" | "expected_schema_version">): boolean {
  return row.schema_version === EDGE_SCHEMA_VERSION && row.expected_schema_version === EDGE_SCHEMA_VERSION;
}

/**
 * Which versions differ: edge DB not on the build version — {db, build}; the bridge wants another — {db, bridge}. The
 * bridge sent no expected version yet (NULL: fresh DB before the first bridge run) — no mismatch, the edge is off.
 */
export function schemaMismatch(row: Pick<EdgeMetaRow, "schema_version" | "expected_schema_version">): SchemaMismatch | null {
  if (row.schema_version !== EDGE_SCHEMA_VERSION) return { have: row.schema_version, want: EDGE_SCHEMA_VERSION };
  if (row.expected_schema_version !== null && row.expected_schema_version !== EDGE_SCHEMA_VERSION) return { have: row.schema_version, want: row.expected_schema_version };
  return null;
}

/** Snapshot of the edge_meta row: switches and clamped settings. No row — like no database answer. */
export function metaSnapshot(row: EdgeMetaRow | null, bounds: EdgeBounds): EdgeMetaSnapshot {
  if (!row) {
    const { settings } = clampEdgeMeta({}, bounds);
    clampCallsSettings(settings, bounds, []);
    return { off: "db_unavailable", schemaOk: false, mismatch: null, settings, outOfBounds: [] };
  }
  const ok = schemaOk(row);
  const mismatch = schemaMismatch(row);
  const { settings, outOfBounds } = clampEdgeMeta(row.settings, bounds);
  // the calls lane keys: numbers clamped, the switch only for true, unknown action names dropped (calls-settings.ts)
  clampCallsSettings(settings, bounds, outOfBounds);
  // ok is false without mismatch only at expected_schema_version = NULL: edge never enabled
  return { off: mismatch ? "schema" : !ok || !row.enabled ? "disabled" : null, schemaOk: ok, mismatch, settings, outOfBounds };
}

export async function readEdgeMeta(db: EdgeQueryable): Promise<EdgeMetaRow | null> {
  const { rows } = await db.query<{ enabled: boolean; schema_version: number; expected_schema_version: number | null; settings: Record<string, unknown> }>(
    "SELECT enabled, schema_version, expected_schema_version, settings FROM edge_meta WHERE id");
  return rows[0] ?? null;
}

/** Bound as log text: «60-600» or a list joined by «/». */
export const boundText = (b: EdgeBound): string => (b.length === 2 && typeof b[0] === "number" ? `${b[0]}-${b[1]}` : (b as readonly string[]).join("/"));

/**
 * Dead man's θ clamped by the anchor bounds: the edge database clamps it only to 60–600; the narrow anchor bounds
 * it does not know — the process applies them on every call and every block of an original.
 */
export function clampTheta(thetaSec: number | null | undefined, bounds: EdgeBounds): number {
  const b = bounds.deadman_theta_sec ?? EDGE_META_FALLBACK_BOUNDS.deadman_theta_sec!;
  return clampValue(typeof thetaSec === "number" ? thetaSec : 120, b)[0] as number;
}

/** Integer setting from the snapshot. */
export function metaInt(s: EdgeMetaSnapshot, key: string, fallback: number): number {
  const v = s.settings[key];
  return typeof v === "number" && Number.isInteger(v) ? v : fallback;
}

/** Edge state in the process: re-read every refreshMs and change events (edge_off_on/off, schema_mismatch, bounds). */
export class EdgeMeta {
  private snap: EdgeMetaSnapshot;
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastOff: EdgeOffReason | "start" = "start";
  private reportedBounds = new Set<string>();
  private schemaReported = false;

  constructor(private readonly db: EdgeQueryable, private readonly bounds: EdgeBounds, private readonly events: EdgeEvents, private readonly refreshMs = 5_000) {
    // until the first read the edge serves no data: state unknown
    this.snap = metaSnapshot(null, bounds);
  }

  current(): EdgeMetaSnapshot { return this.snap; }

  async refresh(): Promise<EdgeMetaSnapshot> {
    let row: EdgeMetaRow | null = null;
    try {
      row = await readEdgeMeta(this.db);
    } catch {
      row = null;
    }
    const s = metaSnapshot(row, this.bounds);
    this.observe(s);
    this.snap = s;
    return s;
  }

  private observe(s: EdgeMetaSnapshot): void {
    if (s.mismatch) {
      if (!this.schemaReported) this.events.emit("error", "schema_mismatch", { have: s.mismatch.have, want: s.mismatch.want });
      this.schemaReported = true;
    } else if (s.off !== "db_unavailable") this.schemaReported = false;
    if (s.off !== this.lastOff) {
      if (s.off) this.events.emit(s.off === "disabled" ? "warn" : "error", "edge_off_on", { reason: s.off });
      else if (this.lastOff !== "start") this.events.emit("info", "edge_off_off");
      this.lastOff = s.off;
    }
    const now = new Set<string>();
    for (const o of s.outOfBounds) {
      const k = `${o.key}:${boundText(o.bound)}`;
      now.add(k);
      if (!this.reportedBounds.has(k)) this.events.emit("error", "meta_out_of_bounds", { key: o.key, bound: boundText(o.bound) });
    }
    this.reportedBounds = now;
  }

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.refresh(), this.refreshMs);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}

/** Transitions «copy stale ↔ fresh» by the call gates: stale_on and stale_off only on a change. */
export class StaleTracker {
  private stale = false;
  constructor(private readonly events: EdgeEvents) {}
  observe(isStale: boolean, ageMs: number | null, thetaSec: number): void {
    if (isStale === this.stale) return;
    this.stale = isStale;
    if (isStale) this.events.emit("error", "stale_on", { age_ms: ageMs, theta_sec: thetaSec });
    else this.events.emit("info", "stale_off", { age_ms: ageMs });
  }
}
