// Reconciler access to databases: own SQL (reconcile-sql.ts) as role memory_reconciler, results only by the function
// edge_reconcile_report, alarms by the event edge_alarm in memory_audit (code in details, no content).
import { recordPath } from "@memory/shared";
import type pg from "pg";
import { SQL_LOGIN_PAUSE } from "./exporter/meta-1e.ts";
import { expectedMeta, type MetaDriftKey } from "./reconciler/meta-drift.ts";
import * as Q from "./reconcile-sql.ts";
import { RECORD_ATTRS } from "./serialize.ts";

export type Row = Record<string, unknown>;
const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
const group = (rows: Row[]): Map<string, string[]> => {
  const m = new Map<string, string[]>();
  for (const r of rows) m.set(String(r.k), [...(m.get(String(r.k)) ?? []), String(r.v)]);
  return m;
};

export interface GenInfo { exported: number | null; tomb: number | null }
export interface ExpectedRecord extends GenInfo { spaceId: string; ownerId: string; slug: string; orgReview: string | null }
export interface ExpectedLink extends GenInfo { src: string; dst: string; relation: string; status: string }
/** paused: the pause of calls.md 13.2 as v_people_paused gives it (with outside access only); it enters the inventory hash. */
export interface ExpectedPerson extends GenInfo { displayName: string; active: boolean; external: boolean; loginLc: string | null; email: string | null; paused: boolean }
export interface ExpectedSpace extends GenInfo { slug: string; title: string; kind: string; description: string | null; readme: string | null }
export interface ExpectedEntity extends GenInfo { name: string; slug: string }
export interface ProjectionLine { space_id: string; can_read: boolean; can_write_open: boolean; until: Date | null }

/** What must be on the edge by its own SQL. */
export interface Expected {
  records: Map<string, ExpectedRecord>;
  links: Map<string, ExpectedLink>;
  people: Map<string, ExpectedPerson>;
  spaces: Map<string, ExpectedSpace>;
  entities: Map<string, ExpectedEntity>;
  /** person → projection rows (by space, no repeats) */
  projection: Map<string, ProjectionLine[]>;
  placements: Map<string, string[]>;
  participants: Map<string, string[]>;
  entityRefs: Map<string, string[]>;
  /** inside tombstones of all kinds: "kind:id" → tomb_gen */
  tombs: Map<string, number>;
}

export interface StatusRow {
  revokeAgeMs: number | null;
  lastFullSyncAt: Date | null;
  reconcileResult: Record<string, unknown> | null;
  killedAt: Date | null;
  killedReason: string | null;
  /** canary finding mark (only a clean marker search lifts it): while it stands, the search is needed every run */
  canaryTrippedAt: Date | null;
  watermarkSentAt: Date | null;
  /** exporter result: status_at, whitelist_violation_at, sweep…: codes, numbers, time */
  lastResult: Record<string, unknown> | null;
}

export interface TreeSource {
  records: Map<string, Row>;
  content: Map<string, Row>;
  chunks: Map<string, Row[]>;
  linkDetails: Map<string, Row>;
}

export interface ReconcileStore {
  status(): Promise<StatusRow>;
  exportEnabled(): Promise<{ enabled: boolean; instanceId: string | null }>;
  expected(): Promise<Expected>;
  /** ids in transit by queue rows; since: the time before reading the inventory (the window is a minute before it). */
  pending(since: Date): Promise<Set<string>>;
  /** Age of the oldest unprocessed revoke row in both databases and their count. */
  revokeLag(): Promise<{ ageMs: number; pending: number }>;
  canaryIds(): Promise<Set<string>>;
  canaryHashes(): Promise<string[]>;
  treeSource(ids: string[]): Promise<TreeSource>;
  revokeMark(kind: string, ids: string[], reason: string): Promise<Map<string, number>>;
  /**
   * A canary marker in edge records: sticky narrowing manual/canary_trip and tombstone (edge_canary_hold). Unlifted
   * findings with new ones over 16: a database refusal with code CANARY_HOLD_LIMIT_CODE (54000), nothing changes.
   */
  canaryHold(ids: string[]): Promise<Map<string, number>>;
  /** Records held now by a canary finding (edge_hold rows manual/canary_trip, not yet lifted). */
  canaryHeldIds(): Promise<Set<string>>;
  enqueuePublish(db: "control" | "open", kind: string, ids: string[], reason: string): Promise<void>;
  restoreHold(ids: string[]): Promise<number>;
  kill(reason: string): Promise<void>;
  report(kind: "light" | "full", canaryOk: boolean | null, result: Record<string, unknown>): Promise<void>;
  alarm(instanceId: string | null, code: string, level: string, details: Record<string, string | number | boolean | null>): Promise<void>;
  volume(): Promise<Record<string, number>>;
  heartbeat(version: string, runMode: string, detail: Row, instanceId: string | null): Promise<void>;
  /** Expected edge settings for their reconcile (reconciler/meta-drift.ts); none: no settings reconcile. */
  metaExpected?(instanceId: string | null): Promise<Record<MetaDriftKey, unknown>>;
  /**
   * service_heartbeats row for the edge ("edge") or bridge ("memory-relay"): anchors number and trust root from GET /v1/health
   * (service_heartbeat_edge_side, schema file 09): they have no heartbeats of their own inside. at: the row time:
   * for the edge the time of its last report (seen_at), else now.
   */
  edgeSideBeat(side: "edge" | "relay", serial: number, rootSha256: string, instanceId: string | null, at?: string | null): Promise<void>;
}

/** edge_canary_hold refusal: unlifted canary findings with new ones would be over 16 (program_limit_exceeded). */
export const CANARY_HOLD_LIMIT_CODE = "54000";

/** "Kind:id" of queue rows now in transit: the kind as in the inventory (record, link, person, space, entity, original, projection). */
const PENDING_KIND: Record<string, string> = { record: "record", link: "link", link_detail: "link", space: "space", person: "person",
                                                person_access: "person", entity: "entity", original: "original", projection: "projection" };

export class PgReconcileStore implements ReconcileStore {
  constructor(private readonly control: pg.Pool, private readonly open: pg.Pool, private readonly audit: pg.Pool) {}

  async status(): Promise<StatusRow> {
    const { rows: [r] } = await this.control.query(Q.SQL_EXPORT_STATUS);
    return { revokeAgeMs: num(r?.revoke_age_ms), lastFullSyncAt: r?.last_full_sync_at ?? null, reconcileResult: r?.reconcile_result ?? null, killedAt: r?.killed_at ?? null,
             killedReason: r?.killed_reason ?? null, canaryTrippedAt: r?.canary_tripped_at ?? null, watermarkSentAt: r?.watermark_sent_at ?? null, lastResult: r?.last_result ?? null };
  }

  async exportEnabled(): Promise<{ enabled: boolean; instanceId: string | null }> {
    const { rows } = await this.control.query("SELECT instance_id, value FROM v_edge_inner_settings WHERE path = 'edge.export_enabled' ORDER BY instance_id LIMIT 1");
    return { enabled: rows[0]?.value === true, instanceId: rows[0]?.instance_id ?? null };
  }

  async expected(): Promise<Expected> {
    const tombs = new Map<string, number>();
    const gen = (kind: string, id: string, r: Row): GenInfo => {
      const tomb = num(r.tomb_gen);
      if (tomb !== null) tombs.set(`${kind}:${id}`, tomb);
      return { exported: num(r.exported_gen), tomb };
    };
    const ctl = new Map((await this.control.query(Q.SQL_CONTROL_RECORDS)).rows.map((r) => [String(r.id), r]));
    const opn = (await this.open.query(Q.SQL_OPEN_RECORDS)).rows;
    const records = new Map<string, ExpectedRecord>();
    for (const o of opn) {
      const id = String(o.id), c = ctl.get(id);
      if (!c) continue;
      const g = gen("record", id, c);
      const chain = (o.chain as string[] | null) ?? [];
      if (!(o.ok_open === true && c.ok15 === true && c.ok9 === true && c.canary !== true && chain.every((a) => ctl.get(a)?.ok15 === true))) continue;
      records.set(id, { ...g, spaceId: String(c.space_id), ownerId: String(c.owner_id), slug: String(c.slug), orgReview: (c.org_review_state as string | null) ?? null });
    }
    for (const [id, c] of ctl) if (!records.has(id)) gen("record", id, c);
    const placements = group((await this.open.query(Q.SQL_OPEN_PLACEMENTS)).rows.filter((r) => records.has(String(r.k))));
    const participants = group((await this.open.query(Q.SQL_OPEN_PEOPLE)).rows.filter((r) => records.has(String(r.k))));
    const entityRefsAll = group((await this.open.query(Q.SQL_OPEN_ENTITIES)).rows.filter((r) => records.has(String(r.k))));

    const links = new Map<string, ExpectedLink>();
    for (const r of (await this.control.query(Q.SQL_CONTROL_LINKS)).rows) {
      const id = String(r.id), g = gen("link", id, r);
      if (records.has(String(r.src_id)) && records.has(String(r.dst_id)))
        links.set(id, { ...g, src: String(r.src_id), dst: String(r.dst_id), relation: String(r.relation), status: String(r.status) });
    }

    const wantPeople = new Set<string>([...[...records.values()].map((r) => r.ownerId), ...[...participants.values()].flat()]);
    const people = new Map<string, ExpectedPerson>();
    for (const r of (await this.control.query(Q.SQL_CONTROL_PEOPLE)).rows) {
      const id = String(r.id), g = gen("person", id, r);
      if (r.eligible !== true || !(r.external === true || wantPeople.has(id))) continue;
      const ext = r.external === true;
      people.set(id, { ...g, displayName: String(r.display_name), active: r.active === true, external: ext, loginLc: ext ? (r.login_lc as string) : null,
                       email: ext ? (r.email as string) : null, paused: ext && r.paused === true });
    }

    // spaces of a published record or placement, and an open project before its first record (calls.md 15): one that
    // is closed, archived or has lost its last member with outside access is no longer expected and is cleaned
    const wantSpaces = new Set<string>([...[...records.values()].map((r) => r.spaceId), ...[...placements.values()].flat()]);
    const spaces = new Map<string, ExpectedSpace>();
    for (const r of (await this.control.query(Q.SQL_CONTROL_SPACES)).rows) {
      const id = String(r.id), g = gen("space", id, r);
      if (r.eligible !== true || !(wantSpaces.has(id) || r.open_project === true)) continue;
      spaces.set(id, { ...g, slug: String(r.slug), title: String(r.name), kind: String(r.kind), description: (r.description as string | null) ?? null,
                       readme: (r.readme as string | null) ?? null });
    }

    const projectEntities = new Map<string, Row>();
    for (const r of (await this.control.query(Q.SQL_CONTROL_ENTITIES)).rows) {
      projectEntities.set(String(r.id), r);
      gen("entity", String(r.id), r);
    }
    const entityRefs = new Map<string, string[]>();
    for (const [rid, ids] of entityRefsAll) entityRefs.set(rid, ids.filter((e) => projectEntities.has(e)));
    const entities = new Map<string, ExpectedEntity>();
    for (const id of new Set([...entityRefs.values()].flat())) {
      const r = projectEntities.get(id)!;
      entities.set(id, { exported: num(r.exported_gen), tomb: num(r.tomb_gen), name: String(r.name), slug: String(r.slug) });
    }

    // projection: a row per (person, space); a repeated membership: open-ended outranks dated, else the later term
    const projection = new Map<string, ProjectionLine[]>();
    const seen = new Map<string, ProjectionLine>();
    for (const r of (await this.control.query(Q.SQL_CONTROL_PROJECTION)).rows) {
      const key = `${r.person_id}:${r.space_id}`;
      const until = (r.until as Date | null) ?? null;
      const prev = seen.get(key);
      if (prev) {
        if (prev.until !== null && (until === null || until > prev.until)) prev.until = until;
        continue;
      }
      const line: ProjectionLine = { space_id: String(r.space_id), can_read: true, can_write_open: r.can_write_open === true, until };
      seen.set(key, line);
      projection.set(String(r.person_id), [...(projection.get(String(r.person_id)) ?? []), line]);
    }
    return { records, links, people, spaces, entities, projection, placements, participants, entityRefs, tombs };
  }

  async pending(since: Date): Promise<Set<string>> {
    const out = new Set<string>();
    const records: string[] = [];
    for (const r of [...(await this.control.query(Q.SQL_PENDING_CONTROL, [since])).rows, ...(await this.open.query(Q.SQL_PENDING_OPEN, [since])).rows]) {
      const k = PENDING_KIND[String(r.kind)];
      if (k) out.add(`${k}:${r.id}`);
      if (k === "record") records.push(String(r.id));
      if (r.kind === "projection") out.add("projection:*");
    }
    // a record row (hold, move, head removal) changes the descendants too: the exporter revokes and publishes them with it
    if (records.length) for (const r of (await this.open.query(Q.SQL_OPEN_DESCENDANTS, [records])).rows) out.add(`record:${r.id}`);
    return out;
  }

  async revokeLag(): Promise<{ ageMs: number; pending: number }> {
    const a = (await this.control.query(Q.SQL_REVOKE_LAG_CONTROL)).rows[0] ?? {};
    const b = (await this.open.query(Q.SQL_REVOKE_LAG_OPEN)).rows[0] ?? {};
    return { ageMs: Math.max(Number(a.age_ms ?? 0), Number(b.age_ms ?? 0)), pending: Number(a.pending ?? 0) + Number(b.pending ?? 0) };
  }

  async canaryIds(): Promise<Set<string>> {
    return new Set((await this.control.query(Q.SQL_CANARY_IDS)).rows.map((r) => String(r.id)));
  }

  async canaryHashes(): Promise<string[]> {
    return (await this.control.query(Q.SQL_CANARY_HASHES)).rows.map((r) => String(r.marker_sha256));
  }

  async treeSource(ids: string[]): Promise<TreeSource> {
    const out: TreeSource = { records: new Map(), content: new Map(), chunks: new Map(), linkDetails: new Map() };
    if (ids.length) {
      for (const r of (await this.open.query(Q.SQL_OPEN_RECORD_ROWS, [ids])).rows) out.records.set(String(r.id), r);
      for (const r of (await this.open.query(Q.SQL_OPEN_CONTENT, [ids])).rows) out.content.set(String(r.id), r);
      for (const r of (await this.open.query(Q.SQL_OPEN_CHUNKS, [ids])).rows)
        out.chunks.set(String(r.record_id), [...(out.chunks.get(String(r.record_id)) ?? []), r]);
    }
    for (const r of (await this.open.query(Q.SQL_OPEN_LINK_DETAILS)).rows) out.linkDetails.set(String(r.id), r);
    return out;
  }

  async revokeMark(kind: string, ids: string[], reason: string): Promise<Map<string, number>> {
    if (!ids.length) return new Map();
    const { rows } = await this.control.query("SELECT id::text AS id, tomb_gen::text AS g FROM edge_revoke_mark($1, $2::uuid[], $3, false)", [kind, ids, reason]);
    return new Map(rows.map((r) => [String(r.id), Number(r.g)]));
  }

  async canaryHold(ids: string[]): Promise<Map<string, number>> {
    if (!ids.length) return new Map();
    const { rows } = await this.control.query("SELECT id::text AS id, tomb_gen::text AS g FROM edge_canary_hold($1::uuid[])", [ids]);
    return new Map(rows.map((r) => [String(r.id), Number(r.g)]));
  }

  async canaryHeldIds(): Promise<Set<string>> {
    const { rows } = await this.control.query("SELECT record_id::text AS id FROM edge_hold WHERE reason = 'manual' AND source = 'canary_trip'");
    return new Set(rows.map((r) => String(r.id)));
  }

  async enqueuePublish(db: "control" | "open", kind: string, ids: string[], reason: string): Promise<void> {
    if (ids.length) await (db === "control" ? this.control : this.open).query("SELECT edge_enqueue_publish($1::uuid[], $2, $3)", [ids, reason, kind]);
  }

  async restoreHold(ids: string[]): Promise<number> {
    if (!ids.length) return 0;
    return Number((await this.control.query("SELECT edge_restore_hold($1::uuid[]) AS n", [ids])).rows[0]?.n ?? 0);
  }

  async kill(reason: string): Promise<void> {
    await this.control.query("SELECT edge_kill($1)", [reason]);
  }

  async report(kind: "light" | "full", canaryOk: boolean | null, result: Record<string, unknown>): Promise<void> {
    await this.control.query("SELECT edge_reconcile_report($1, $2, $3::jsonb)", [kind, canaryOk, JSON.stringify(result)]);
  }

  async alarm(instanceId: string | null, code: string, level: string, details: Record<string, string | number | boolean | null>): Promise<void> {
    await this.audit.query(
      `INSERT INTO audit_events (instance_id, event_type, principal_type, details) VALUES ($1, 'edge_alarm', 'system', $2::jsonb)`,
      [instanceId ?? "core", JSON.stringify({ ...details, code, level })]);
  }

  async volume(): Promise<Record<string, number>> {
    const { rows: [r] } = await this.open.query(Q.SQL_VOLUME);
    return { records: Number(r?.records ?? 0), text_bytes: Number(r?.text_bytes ?? 0), originals: Number(r?.originals ?? 0) };
  }

  async heartbeat(version: string, runMode: string, detail: Row, instanceId: string | null): Promise<void> {
    await this.control.query("SELECT service_heartbeat('reconciler', $1, $2, $3::jsonb, $4)", [version, runMode, JSON.stringify(detail), instanceId]);
  }

  /**
   * Expected edge settings: disabled programs: the raw setting value (as the exporter reads it, before normalizing), sign-in
   * pause by the same query as the exporter (rights: schema file 10: auth_pause terms for the reconciler).
   */
  async metaExpected(instanceId: string | null): Promise<Record<MetaDriftKey, unknown>> {
    const { rows: [s] } = await this.control.query(
      "SELECT value FROM v_edge_inner_settings WHERE path = 'edge.disabled_clients' AND instance_id = COALESCE($1, instance_id) ORDER BY instance_id LIMIT 1", [instanceId]);
    const { rows: [p] } = await this.control.query(SQL_LOGIN_PAUSE, [instanceId]);
    return expectedMeta(s?.value ?? null, { until: typeof p?.until === "string" ? p.until : null });
  }

  async edgeSideBeat(side: "edge" | "relay", serial: number, rootSha256: string, instanceId: string | null, at: string | null = null): Promise<void> {
    await this.control.query("SELECT service_heartbeat_edge_side($1, $2, $3, $4, $5::timestamptz)", [side, serial, rootSha256, instanceId, at]);
  }
}

/** Record attrs by the whitelist (as v_edge_trees). */
export function whitelistAttrs(attrs: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (attrs && typeof attrs === "object" && !Array.isArray(attrs))
    for (const [k, v] of Object.entries(attrs as Row)) if ((RECORD_ATTRS as readonly string[]).includes(k)) out[k] = v;
  return out;
}

/** File for agents (as AGENT_FILE, CLOSED_FILE_SQL): extraction not partial/unavailable, not original_closed, agent_file not false. */
export function agentFile(attrs: unknown): boolean {
  const a = (attrs && typeof attrs === "object" ? attrs : {}) as Row;
  const conv = (a.conversion && typeof a.conversion === "object" ? a.conversion : {}) as Row;
  const ex = typeof conv.extraction_state === "string" ? conv.extraction_state : "";
  const af = conv.agent_file === undefined || conv.agent_file === null ? "" : String(conv.agent_file);
  return !["partial", "unavailable"].includes(ex) && !Object.hasOwn(a, "original_closed") && af !== "false";
}

export { recordPath };
