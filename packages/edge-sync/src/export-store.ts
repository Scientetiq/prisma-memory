// Exporter access to the databases: only the gate views and narrow functions of memory_control and
// memory_open under the role memory_exporter. Apart from the exporter logic (exporter.ts): its unit tests substitute
// their own implementation, and this file is checked on a real Postgres (test/sync.pg.test.ts).
import { commitOrThrow } from "@memory/shared/db-pool";   // a COMMIT answered with ROLLBACK is an error
import { randomUUID } from "node:crypto";
import type pg from "pg";
import type { LoginLink } from "@memory/wire/common";
import { loginLinkOf } from "./serialize.ts";
import type { SweepResult } from "./lib/sweep.ts";
import { SQL_LOGIN_PAUSE, type LoginPause, type Meta1eSource } from "./exporter/meta-1e.ts";
import { policyOf, SQL_MFA_POLICY, type Meta1fSource, type MfaPolicy } from "./exporter/meta-1f.ts";

export type Db = "control" | "open";
export type Row = Record<string, unknown>;

/** A row of the queue edge_outbox[_control]. item is a RevokeItem element (control only, edge_enqueue_revoke). */
export interface PendingRow { db: Db; seq: string; kind: string; id: string; reason: string; item: Record<string, unknown> | null }
export interface ClaimRow { id: string; gen: number | null; ok: boolean; why: string | null }
export interface RecheckItem { kind?: string; id: string; gen: number; chain?: string[] }
export interface RecheckRow { id: string; ok: boolean; why: string | null }

/** A tree of records from memory_open in one snapshot (REPEATABLE READ). */
export interface TreeRead {
  trees: Row[];
  content: Map<string, Row>;
  chunks: Map<string, Row[]>;
  placements: Map<string, string[]>;
  people: Map<string, string[]>;
  entityRefs: Map<string, string[]>;
  chain: Map<string, string[]>;
}

export interface ExportState {
  enabled: boolean;
  killedAt: Date | null;
  killedReason: string | null;
  /** export was enabled at least once (the revoke lane is written) */
  revokeEverOn: boolean;
  instanceId: string | null;
  /** the last written watermark: after a restart sent_at starts above it (bridge-api.yaml) */
  watermarkSentAt?: Date | null;
}

export type { SweepResult };

export interface StatusWrite {
  watermarkSentAt: Date | null;
  revokeAgeMs: number | null;
  revokePending: number;
  publishPending: number;
  fullSyncAt: Date | null;
  result: Record<string, string | number | boolean | null | LinksStatus>;
}

/** How sign-in links reach the edge (the exporter's own pass; links.md, section 12). */
export interface LinksStatus {
  delivery: "ok" | "not_allowed" | "refused" | "failing";
  pending: number;
  age_ms: number;
  /** refused by the bridge or the edge and waiting for a resend, at most 20 ids; refused_count — all of them */
  refused: string[];
  refused_count: number;
  /** since when the calls login_links fail while rows wait (ISO time), or null */
  failing_since: string | null;
}

export type RefKindDb = "link" | "space" | "person" | "entity";

export interface ExportStore extends Meta1eSource, Meta1fSource {
  exportState(): Promise<ExportState>;
  metaSettings(): Promise<{ key: string; value: unknown; version: number }[]>;
  /** retrieval_config.fts_configs of memory_open: the full-text configurations the core applied to the open records. */
  ftsConfigs?(): Promise<unknown>;
  setQueues(on: boolean): Promise<void>;
  /** Records and all their descendants in memory_open (edge_with_descendants, records_parent_idx); the records too. */
  descendants(ids: string[]): Promise<string[]>;
  /** Result of the last reconciler run: the first watermark after a full sync only after a clean reconciliation. */
  sweepResult(): Promise<SweepResult>;
  revokeBatch(db: Db, limit: number, fn: (rows: PendingRow[], batchId: string) => Promise<void>): Promise<number>;
  revokeMark(kind: string, ids: string[], reason: string, sticky: boolean): Promise<Map<string, number>>;
  projectionKeep(people: string[]): Promise<Map<string, string[]>>;
  takePublish(db: Db, limit: number, inflight: readonly string[]): Promise<{ batchId: string; rows: PendingRow[] } | null>;
  finishPublish(db: Db, batchId: string): Promise<void>;
  gateClaim(ids: string[]): Promise<ClaimRow[]>;
  refClaim(kind: RefKindDb, ids: string[]): Promise<ClaimRow[]>;
  readTrees(ids: string[]): Promise<TreeRead>;
  treeControlInfo(ids: string[], spaceIds: string[]): Promise<{ orgReview: Map<string, string | null>; slugs: Map<string, string> }>;
  recheck(items: RecheckItem[]): Promise<RecheckRow[]>;
  markExported(items: { kind?: string; id: string; gen: number }[]): Promise<void>;
  readLinks(ids: string[]): Promise<{ ctl: Map<string, Row>; detail: Map<string, Row>; endsOk: Set<string> }>;
  readRefs(kind: Exclude<RefKindDb, "link">, ids: string[]): Promise<Map<string, Row>>;
  originalsOf(ids: string[]): Promise<Map<string, { key: string; mime: string; bytes: number }>>;
  projectionSnapshot(): Promise<Row[]>;
  canaryHashes(): Promise<Set<string>>;
  kill(reason: string): Promise<void>;
  revokeAge(): Promise<{ ageMs: number; pending: number }>;
  publishPending(): Promise<number>;
  writeStatus(s: StatusWrite): Promise<void>;
  gc(): Promise<void>;
  heartbeat(version: string, runMode: string, detail: Row, instanceId: string | null): Promise<void>;
  eligibleRecords(): Promise<string[]>;
  eligibleLinks(): Promise<string[]>;
  externalPeople(): Promise<string[]>;
  /** Every space of v_edge_spaces: the full sync sends them, an open project without a record included (calls.md 15). */
  liveSpaces(): Promise<string[]>;
  /** Sign-in links as the edge holds them (v_edge_login_links): these ids, or every link (null, the full sync). */
  loginLinks?(ids: string[] | null): Promise<LoginLink[]>;
  /**
   * Pending rows of the revoke lane of kind login_link, at most limit, in a transaction of their own (revokeBatch never
   * takes them): fn gets the distinct link ids; fn throws — the rows stay pending. The number of rows taken.
   */
  loginLinkBatch?(limit: number, fn: (ids: string[]) => Promise<string[] | void>, held?: string[]): Promise<number>;
  /** Pending login_link rows: their number and the age of the oldest (they are not part of revokeAge). */
  loginLinkLag?(): Promise<{ ageMs: number; pending: number }>;
}

/** The revoke-lane kind of a sign-in link: sent by the call login_links in a pass of its own, never in a revoke batch. */
export const LOGIN_LINK_KIND = "login_link";

const TABLE: Record<Db, string> = { control: "edge_outbox_control", open: "edge_outbox" };
const n = (v: unknown): number => Number(v);
const group = (rows: { k: string; v: string }[]): Map<string, string[]> => {
  const m = new Map<string, string[]>();
  for (const r of rows) m.set(r.k, [...(m.get(r.k) ?? []), r.v]);
  return m;
};

/** Implementation on two pools of the role memory_exporter. */
export class PgExportStore implements ExportStore {
  constructor(private readonly control: pg.Pool, private readonly open: pg.Pool) {}

  private pool(db: Db): pg.Pool {
    return db === "control" ? this.control : this.open;
  }

  async exportState(): Promise<ExportState> {
    const { rows: [r] } = await this.control.query(`
      SELECT COALESCE((SELECT value FROM v_edge_export_settings WHERE key = 'export_enabled' ORDER BY instance_id LIMIT 1), 'false'::jsonb) AS enabled,
             s.killed_at, s.killed_reason, COALESCE(q.revoke_enabled, false) AS revoke_ever, s.watermark_sent_at,
             (SELECT instance_id FROM v_edge_export_settings ORDER BY instance_id LIMIT 1) AS instance_id
        FROM edge_export_status s LEFT JOIN edge_outbox_control_state q ON q.one WHERE s.one`);
    return { enabled: r?.enabled === true, killedAt: r?.killed_at ?? null, killedReason: r?.killed_reason ?? null, revokeEverOn: r?.revoke_ever === true,
             instanceId: r?.instance_id ?? null, watermarkSentAt: r?.watermark_sent_at ?? null };
  }

  async descendants(ids: string[]): Promise<string[]> {
    if (!ids.length) return [];
    const { rows } = await this.open.query("SELECT unnest(edge_with_descendants($1::uuid[]))::text AS id", [ids]);
    return rows.map((r) => r.id as string);
  }

  async sweepResult(): Promise<SweepResult> {
    const { rows: [r] } = await this.control.query("SELECT reconcile_result FROM edge_export_status WHERE one");
    return (r?.reconcile_result as SweepResult) ?? null;
  }

  async metaSettings(): Promise<{ key: string; value: unknown; version: number }[]> {
    const { rows } = await this.control.query(`SELECT key, value, version FROM v_edge_export_settings WHERE key <> 'export_enabled' ORDER BY instance_id, key`);
    return rows.map((r) => ({ key: r.key, value: r.value, version: n(r.version) }));
  }

  async ftsConfigs(): Promise<unknown> {
    const { rows: [r] } = await this.open.query("SELECT fts_configs FROM retrieval_config LIMIT 1");
    return r?.fts_configs ?? null;
  }

  /** Sign-in pause for edge_meta (key 1e login_paused_until, exporter/meta-1e.ts). */
  async loginPause(instanceId: string | null): Promise<LoginPause> {
    const { rows: [r] } = await this.control.query(SQL_LOGIN_PAUSE, [instanceId]);
    return { until: typeof r?.until === "string" ? r.until : null, changedMs: r?.changed_ms == null ? null : n(r.changed_ms) };
  }

  /** Second-factor mode and grace for edge_meta (key 1f mfa, exporter/meta-1f.ts). */
  async mfaPolicy(instanceId: string): Promise<MfaPolicy | null> {
    const { rows: [r] } = await this.control.query(SQL_MFA_POLICY, [instanceId]);
    return policyOf(r);
  }

  async setQueues(on: boolean): Promise<void> {
    // the open database first when enabling (records publication), control first when disabling: so neither database
    // keeps publication enabled without the other
    const order: Db[] = on ? ["open", "control"] : ["control", "open"];
    for (const db of order) await this.pool(db).query("SELECT edge_outbox_set($1)", [on]);
  }

  async revokeBatch(db: Db, limit: number, fn: (rows: PendingRow[], batchId: string) => Promise<void>): Promise<number> {
    const t = TABLE[db];
    const c = await this.pool(db).connect();
    try {
      await c.query("BEGIN");
      const { rows } = await c.query(
        `SELECT seq::text AS seq, kind, id::text AS id, reason, ${db === "control" ? "item" : "NULL::jsonb AS item"}
           FROM ${t} WHERE lane = 'revoke' AND processed_at IS NULL AND kind <> '${LOGIN_LINK_KIND}' ORDER BY seq LIMIT $1 FOR UPDATE SKIP LOCKED`, [limit]);
      if (!rows.length) {
        await commitOrThrow(c);
        return 0;
      }
      const seqs = rows.map((r) => r.seq);
      const batchId = randomUUID();
      await c.query(`UPDATE ${t} SET batch_id = $1 WHERE seq = ANY($2::bigint[])`, [batchId, seqs]);
      await fn(rows.map((r) => ({ db, seq: r.seq, kind: r.kind, id: r.id, reason: r.reason, item: r.item ?? null })), batchId);
      await c.query(`UPDATE ${t} SET processed_at = clock_timestamp() WHERE seq = ANY($1::bigint[])`, [seqs]);
      await commitOrThrow(c);
      return rows.length;
    } catch (e) {
      await c.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      c.release();
    }
  }

  async revokeMark(kind: string, ids: string[], reason: string, sticky: boolean): Promise<Map<string, number>> {
    if (!ids.length) return new Map();
    const { rows } = await this.control.query("SELECT id::text AS id, tomb_gen::text AS g FROM edge_revoke_mark($1, $2::uuid[], $3, $4)", [kind, ids, reason, sticky]);
    return new Map(rows.map((r) => [r.id, n(r.g)]));
  }

  async projectionKeep(people: string[]): Promise<Map<string, string[]>> {
    if (!people.length) return new Map();
    const { rows } = await this.control.query(
      `SELECT person_id::text AS k, space_id::text AS v FROM v_edge_projection
        WHERE person_id = ANY($1::uuid[]) AND (until IS NULL OR until > now())`, [people]);
    return group(rows);
  }

  async takePublish(db: Db, limit: number, inflight: readonly string[]): Promise<{ batchId: string; rows: PendingRow[] } | null> {
    const t = TABLE[db];
    const batchId = randomUUID();
    const { rows } = await this.pool(db).query(
      `WITH picked AS (SELECT seq FROM ${t}
                        WHERE lane = 'publish' AND processed_at IS NULL AND (batch_id IS NULL OR NOT (batch_id = ANY($2::uuid[])))
                        ORDER BY seq LIMIT $1 FOR UPDATE SKIP LOCKED)
       UPDATE ${t} q SET batch_id = $3 FROM picked WHERE q.seq = picked.seq
       RETURNING q.seq::text AS seq, q.kind, q.id::text AS id, q.reason`, [limit, [...inflight], batchId]);
    if (!rows.length) return null;
    return { batchId, rows: rows.map((r) => ({ db, seq: r.seq, kind: r.kind, id: r.id, reason: r.reason, item: null })) };
  }

  async finishPublish(db: Db, batchId: string): Promise<void> {
    await this.pool(db).query(`UPDATE ${TABLE[db]} SET processed_at = clock_timestamp() WHERE batch_id = $1 AND processed_at IS NULL`, [batchId]);
  }

  async gateClaim(ids: string[]): Promise<ClaimRow[]> {
    if (!ids.length) return [];
    const { rows } = await this.control.query("SELECT id::text AS id, gen::text AS gen, ok, why FROM edge_gate_claim($1::uuid[])", [ids]);
    return rows.map((r) => ({ id: r.id, gen: r.gen === null ? null : n(r.gen), ok: r.ok === true, why: r.why ?? null }));
  }

  async refClaim(kind: RefKindDb, ids: string[]): Promise<ClaimRow[]> {
    if (!ids.length) return [];
    const { rows } = await this.control.query("SELECT id::text AS id, gen::text AS gen, ok, why FROM edge_ref_claim($1, $2::uuid[])", [kind, ids]);
    return rows.map((r) => ({ id: r.id, gen: r.gen === null ? null : n(r.gen), ok: r.ok === true, why: r.why ?? null }));
  }

  async readTrees(ids: string[]): Promise<TreeRead> {
    const out: TreeRead = { trees: [], content: new Map(), chunks: new Map(), placements: new Map(), people: new Map(), entityRefs: new Map(), chain: new Map() };
    if (!ids.length) return out;
    const c = await this.open.connect();
    try {
      await c.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
      out.trees = (await c.query("SELECT * FROM v_edge_trees WHERE id = ANY($1::uuid[]) ORDER BY id", [ids])).rows;
      for (const r of (await c.query("SELECT * FROM v_edge_content WHERE record_id = ANY($1::uuid[])", [ids])).rows) out.content.set(String(r.record_id), r);
      for (const r of (await c.query("SELECT * FROM v_edge_chunks WHERE record_id = ANY($1::uuid[]) ORDER BY record_id, ordinal, id", [ids])).rows)
        out.chunks.set(String(r.record_id), [...(out.chunks.get(String(r.record_id)) ?? []), r]);
      out.placements = group((await c.query("SELECT record_id::text AS k, space_id::text AS v FROM v_edge_placements WHERE record_id = ANY($1::uuid[])", [ids])).rows);
      out.people = group((await c.query("SELECT record_id::text AS k, person_id::text AS v FROM v_edge_people WHERE record_id = ANY($1::uuid[])", [ids])).rows);
      out.entityRefs = group((await c.query("SELECT record_id::text AS k, entity_id::text AS v FROM v_edge_entity_refs WHERE record_id = ANY($1::uuid[])", [ids])).rows);
      for (const r of (await c.query("SELECT record_id::text AS id, chain::text[] AS chain FROM v_edge_gate WHERE record_id = ANY($1::uuid[]) AND ok_open", [ids])).rows)
        out.chain.set(r.id, r.chain ?? []);
      await commitOrThrow(c);
      return out;
    } catch (e) {
      await c.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      c.release();
    }
  }

  async treeControlInfo(ids: string[], spaceIds: string[]): Promise<{ orgReview: Map<string, string | null>; slugs: Map<string, string> }> {
    const orgReview = new Map<string, string | null>();
    const slugs = new Map<string, string>();
    if (ids.length)
      for (const r of (await this.control.query("SELECT record_id::text AS id, org_review_state FROM v_edge_gate_control WHERE record_id = ANY($1::uuid[])", [ids])).rows)
        orgReview.set(r.id, r.org_review_state ?? null);
    if (spaceIds.length)
      for (const r of (await this.control.query("SELECT space_id::text AS id, slug FROM v_edge_spaces WHERE space_id = ANY($1::uuid[])", [spaceIds])).rows)
        slugs.set(r.id, r.slug);
    return { orgReview, slugs };
  }

  async recheck(items: RecheckItem[]): Promise<RecheckRow[]> {
    if (!items.length) return [];
    const { rows } = await this.control.query("SELECT id::text AS id, ok, why FROM edge_gate_recheck($1::jsonb)", [JSON.stringify(items)]);
    return rows.map((r) => ({ id: r.id, ok: r.ok === true, why: r.why ?? null }));
  }

  async markExported(items: { kind?: string; id: string; gen: number }[]): Promise<void> {
    if (items.length) await this.control.query("SELECT edge_mark_exported($1::jsonb)", [JSON.stringify(items)]);
  }

  async readLinks(ids: string[]): Promise<{ ctl: Map<string, Row>; detail: Map<string, Row>; endsOk: Set<string> }> {
    const ctl = new Map<string, Row>(), detail = new Map<string, Row>(), endsOk = new Set<string>();
    if (!ids.length) return { ctl, detail, endsOk };
    for (const r of (await this.control.query(
      "SELECT id::text AS id, src_id::text AS src_id, dst_id::text AS dst_id, relation, status FROM v_edge_links_control WHERE id = ANY($1::uuid[])", [ids])).rows)
      ctl.set(r.id, r);
    for (const r of (await this.open.query(
      "SELECT id::text AS id, src_quote, dst_quote, rationale FROM v_edge_link_details WHERE id = ANY($1::uuid[])", [ids])).rows)
      detail.set(r.id, r);
    const ends = [...new Set([...ctl.values()].flatMap((r) => [String(r.src_id), String(r.dst_id)]))];
    if (ends.length)
      for (const r of (await this.open.query("SELECT record_id::text AS id FROM v_edge_gate WHERE record_id = ANY($1::uuid[]) AND ok_open", [ends])).rows)
        endsOk.add(r.id);
    return { ctl, detail, endsOk };
  }

  async readRefs(kind: Exclude<RefKindDb, "link">, ids: string[]): Promise<Map<string, Row>> {
    if (!ids.length) return new Map();
    const sql = {
      space: "SELECT space_id::text AS space_id, slug, title, kind, description, readme FROM v_edge_spaces WHERE space_id = ANY($1::uuid[])",
      // directory data term and the pause (calls.md 13.2): only for people with outside access enabled, others get NULL and the field does not go
      person: `SELECT m.person_id::text AS person_id, m.display_name, m.active, m.external_access, m.login_lc, m.email, a.ad_ok_until, z.paused
                 FROM v_people_min m LEFT JOIN v_people_ad_until a USING (person_id) LEFT JOIN v_people_paused z USING (person_id)
                WHERE m.person_id = ANY($1::uuid[])`,
      entity: "SELECT entity_id::text AS entity_id, kind, name, slug FROM v_edge_entities_control WHERE entity_id = ANY($1::uuid[])",
    }[kind];
    const key = { space: "space_id", person: "person_id", entity: "entity_id" }[kind];
    return new Map((await this.control.query(sql, [ids])).rows.map((r) => [String(r[key]), r]));
  }

  async originalsOf(ids: string[]): Promise<Map<string, { key: string; mime: string; bytes: number }>> {
    const out = new Map<string, { key: string; mime: string; bytes: number }>();
    if (!ids.length) return out;
    const { rows } = await this.open.query(
      `SELECT c.record_id::text AS id, c.original_key, c.original_mime, c.original_bytes
         FROM v_edge_content c JOIN v_edge_trees t ON t.id = c.record_id AND t.original_ok
        WHERE c.record_id = ANY($1::uuid[]) AND c.original_key IS NOT NULL`, [ids]);
    for (const r of rows) out.set(r.id, { key: r.original_key, mime: r.original_mime || "application/octet-stream", bytes: n(r.original_bytes ?? 0) });
    return out;
  }

  async projectionSnapshot(): Promise<Row[]> {
    return (await this.control.query("SELECT person_id::text AS person_id, space_id::text AS space_id, can_read, can_write_open, until FROM v_edge_projection")).rows;
  }

  async canaryHashes(): Promise<Set<string>> {
    return new Set((await this.control.query("SELECT marker_sha256 FROM v_edge_canary_hashes")).rows.map((r) => String(r.marker_sha256)));
  }

  async kill(reason: string): Promise<void> {
    await this.control.query("SELECT edge_kill($1)", [reason]);
  }

  async revokeAge(): Promise<{ ageMs: number; pending: number }> {
    let ageMs = 0, pending = 0;
    // a plain SELECT without SKIP LOCKED: rows held by another exporter instance are visible too (cycle 6)
    for (const db of ["control", "open"] as Db[]) {
      const { rows: [r] } = await this.pool(db).query(
        `SELECT count(*)::int AS n, COALESCE(floor(extract(epoch FROM clock_timestamp() - min(created_at)) * 1000), 0)::bigint AS age
           FROM ${TABLE[db]} WHERE lane = 'revoke' AND processed_at IS NULL AND kind <> '${LOGIN_LINK_KIND}'`);
      pending += n(r?.n ?? 0);
      ageMs = Math.max(ageMs, Math.max(0, n(r?.age ?? 0)));
    }
    return { ageMs, pending };
  }

  async publishPending(): Promise<number> {
    let total = 0;
    for (const db of ["control", "open"] as Db[])
      total += n((await this.pool(db).query(`SELECT count(*)::int AS n FROM ${TABLE[db]} WHERE lane = 'publish' AND processed_at IS NULL`)).rows[0]?.n ?? 0);
    return total;
  }

  async writeStatus(s: StatusWrite): Promise<void> {
    await this.control.query(
      `UPDATE edge_export_status SET watermark_sent_at = COALESCE($1, watermark_sent_at), revoke_age_ms = $2, revoke_pending = $3, publish_pending = $4,
              last_full_sync_at = COALESCE($5, last_full_sync_at), last_result = $6::jsonb, updated_at = now() WHERE one`,
      [s.watermarkSentAt, s.revokeAgeMs, s.revokePending, s.publishPending, s.fullSyncAt, JSON.stringify(s.result)]);
  }

  async gc(): Promise<void> {
    for (const db of ["control", "open"] as Db[]) await this.pool(db).query("SELECT edge_outbox_gc(interval '7 days')");
  }

  async heartbeat(version: string, runMode: string, detail: Row, instanceId: string | null): Promise<void> {
    await this.control.query("SELECT service_heartbeat('exporter', $1, $2, $3::jsonb, $4)", [version, runMode, JSON.stringify(detail), instanceId]);
  }

  async eligibleRecords(): Promise<string[]> {
    return (await this.control.query("SELECT record_id::text AS id FROM v_edge_gate_control WHERE ok ORDER BY record_id")).rows.map((r) => r.id);
  }

  async eligibleLinks(): Promise<string[]> {
    return (await this.control.query("SELECT id::text AS id FROM v_edge_links_control ORDER BY id")).rows.map((r) => r.id);
  }

  async externalPeople(): Promise<string[]> {
    return (await this.control.query("SELECT person_id::text AS id FROM v_people_min WHERE external_access ORDER BY person_id")).rows.map((r) => r.id);
  }

  async liveSpaces(): Promise<string[]> {
    return (await this.control.query("SELECT space_id::text AS id FROM v_edge_spaces ORDER BY space_id")).rows.map((r) => r.id);
  }

  /**
   * One pass over the pending login_link rows, oldest first, leaving out the links in `held` (refused, back-off not
   * over). `fn` sends them and answers the links that were not delivered (refused): their rows stay pending; the others
   * are marked processed in the same transaction.
   */
  async loginLinkBatch(limit: number, fn: (ids: string[]) => Promise<string[] | void>, held: string[] = []): Promise<number> {
    const c = await this.control.connect();
    try {
      await c.query("BEGIN");
      const { rows } = await c.query(
        `SELECT seq::text AS seq, id::text AS id FROM edge_outbox_control
          WHERE lane = 'revoke' AND kind = '${LOGIN_LINK_KIND}' AND processed_at IS NULL AND NOT (id::text = ANY($2::text[]))
          ORDER BY seq LIMIT $1 FOR UPDATE SKIP LOCKED`, [limit, held]);
      if (!rows.length) {
        await commitOrThrow(c);
        return 0;
      }
      const kept = new Set((await fn([...new Set(rows.map((r) => r.id as string))])) ?? []);
      const seqs = rows.filter((r) => !kept.has(r.id as string)).map((r) => r.seq);
      if (seqs.length) await c.query("UPDATE edge_outbox_control SET processed_at = clock_timestamp() WHERE seq = ANY($1::bigint[])", [seqs]);
      await commitOrThrow(c);
      return rows.length;
    } catch (e) {
      await c.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      c.release();
    }
  }

  async loginLinkLag(): Promise<{ ageMs: number; pending: number }> {
    const { rows: [r] } = await this.control.query(
      `SELECT count(*)::int AS n, COALESCE(floor(extract(epoch FROM clock_timestamp() - min(created_at)) * 1000), 0)::bigint AS age
         FROM edge_outbox_control WHERE lane = 'revoke' AND kind = '${LOGIN_LINK_KIND}' AND processed_at IS NULL`);
    return { ageMs: Math.max(0, n(r?.age ?? 0)), pending: n(r?.n ?? 0) };
  }

  async loginLinks(ids: string[] | null): Promise<LoginLink[]> {
    const { rows } = await this.control.query(
      `SELECT link_id::text AS link_id, kind, code_hash, state, person_id::text AS person_id, client_kind, source_networks, generation
         FROM v_edge_login_links ${ids ? "WHERE link_id = ANY($1::uuid[])" : ""} ORDER BY link_id`, ids ? [ids] : []);
    return rows.map((r) => loginLinkOf(r));
  }
}
