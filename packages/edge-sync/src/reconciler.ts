// memory-reconciler: reconciles the edge copy with its own calculation.
//   - light (every edge.reconcile_light_min): sets of (id, generation) of records, links, people, spaces, entities;
//     projection hashes by person; GET /v1/health (whether the edge is on); canary ids ∉ inventory;
//   - full (at edge.reconcile_full_hour): the same plus row hashes (edge_inventory) against own calculation, originals;
//   - ids with rows in the queues (waiting or handled less than a minute ago) are not compared;
//   - edge extras (records, links, projection, originals) → POST /v1/revoke (generation: tombstone edge_revoke_mark) +
//     alarm reconcile_extra; two runs in a row → edge_kill('reconcile_extra_twice'); extra directories (people,
//     spaces, entities stay on the edge when records go) are cleaned by the same revoke without an alarm, a cleaned
//     space with a projection refresh row (its projection rows left the edge with it);
//   - missing → edge_enqueue_publish + reconcile_missing (the reconciler itself publishes nothing);
//   - a canary in the inventory or marker search → edge_kill('canary') + canary_trip and revoke of the finds: decoy ids
//     of the inventory by a tombstone; a record with a marker in title, text or fragment (edge_canary_scan gives the record
//     id for a fragment too) by STICKY narrowing edge_canary_hold (reason manual, source canary_trip; an admin lifts it
//     by edge_canary_hold_release, all at once by edge_canary_hold_release_since), so after the switch lift a full send
//     does not return the marked record. Edge findings are untrusted: only this run's inventory records are held, and
//     at most CANARY_HOLD_MAX unlifted findings IN ALL (not per run: with a finding, search runs each run); the rest:
//     non-sticky revoke and canary_scan_suspicious. The marker search (canary-scan) is due: daily (by a CLEAN search), on the first run after
//     the switch, after a new full sync and while a finding mark stands: only a clean search lifts it (a run
//     "inventory only" does not lift it, and without a finding marks "checked"). Fingerprints: at most 256 newest, as in the bridge list; search failed
//     (bridge, 503 canaries_stale): alarm canary_scan_failed, reconcile goes on, result with error_code; no canaries:
//     a canary_none row, not a clean search (the first watermark and the switch lift will not take that result);
//   - under the switch the reconcile runs too (light, every edge.reconcile_light_min and right after the switch), even
//     with export off and without a full sync (else the lift would jam): it only narrows: extras and
//     canaries are revoked, the missing is neither published nor alarmed, "twice in a row" is not counted; the first run
//     after the switch searches markers anew. By its result the admin plane decides whether the switch can be lifted
//     (edge_unkill_ready / edge_unkill_checked, schema file 10: "reconcile clean, canaries fresh");
//   - run order: count → alarms → "twice in a row" → result with revoke: "pending" → revoke (failed: revoke:
//     "failed" and alarm reconcile_revoke_failed) → publication rows for missing → result with revoke: "done" | "none";
//   - after a new exporter full sync the light reconcile runs at once and repeats every 30 s until a clean result
//     over it (full_sync_at in the result): it is the step "edge inventory → revoke extras" of the full sync; the first
//     watermark the exporter sends only after it (lib/sweep.ts);
//   - once a minute, regardless of enabling: export status (statusCheck): the switch (export_killed, except its own),
//     a whitelist breach at the exporter, the exporter silent (exporter_stale), the revoke lane age by its own query
//     (revoke_lag_warn, revoke_lag_alarm), the edge on with export off longer than θ (edge_enabled_mismatch); the bridge
//     does not answer twice: bridge_unreachable, another edge schema version: schema_mismatch.
//   - every 30 s with its own heartbeat: rows "memory-relay" and "edge" in service_heartbeats: anchors number and trust root
//     of the bridge and the edge from GET /v1/health (edgeSidesOnce).
// The full reconcile hour is by the process clock ("by server time", the setting label in 04-seed.sql).
// Result only by edge_reconcile_report; alarms by the event edge_alarm in memory_audit (a repeat at most once per 15 min).
// Subcommands: --once light|full, restore-rebase --since <copy time>, volume-report.
import {
  EDGE_SCHEMA_VERSION,
  entityInventorySha,
  linkInventorySha,
  personInventorySha,
  personProjectionSha,
  spaceInventorySha,
  treeInventorySha,
  type InventoryKind,
  type InventoryPage,
  type RevokeItem,
  type Tree,
} from "@memory/wire/common";
import { detectRunMode, poolMax } from "@memory/shared";
import type pg from "pg";
import { auditReplyInvalid, inventoryAll, type Bridge } from "./lib/bridge-client.ts";
import { sweepClean } from "./lib/sweep.ts";
import { boot, isMainModule, stopSignal, type BootDeps } from "./lib/boot.ts";
import { errorCode, type Log } from "./lib/log.ts";
import { runLoop } from "./lib/loop.ts";
import { META_CHECK_EVERY_MS, MetaDrift, type MetaDriftResult } from "./reconciler/meta-drift.ts";
import { makePool } from "./lib/pg.ts";
import { readInnerSettings, type InnerSettings } from "./lib/settings.ts";
import { agentFile, CANARY_HOLD_LIMIT_CODE, PgReconcileStore, recordPath, whitelistAttrs, type Expected, type ExpectedRecord, type ReconcileStore, type Row } from "./reconcile-store.ts";

export const PROCESS = "memory-reconciler";
export const SERVICE = "reconciler";
export const ROLE = "memory_reconciler";
export const VERSION = "1b";
export const ZERO_UUID = "00000000-0000-0000-0000-000000000000";
const DAY_MS = 86_400_000;
const LAG_REPEAT_MS = 15 * 60_000;
/** /v1/revoke batch: ≤ 2000 items and body ≤ 1 MiB (bridge-api.yaml), with a margin by bytes. */
const REVOKE_CHUNK = 2000;
const REVOKE_BYTES = 900 * 1024;
/** The exporter writes its status every 10 s; silent longer: alarm. */
export const EXPORTER_STALE_MS = 120_000;
/** A switch or whitelist breach older than this before the reconciler start is no news (alarm raised or not needed). */
const BACKLOG_MS = 10 * 60_000;
/** Switches the reconciler itself raises an alarm about at the moment of turning off. */
const OWN_KILLS = new Set(["canary", "reconcile_extra_twice"]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/**
 * Limit of unlifted canary findings held by a sticky narrowing: IN ALL, not per run. A real
 * marker leak is a few records, while a captured edge could call the whole exported corpus findings: while a finding
 * stands, the marker search runs every run, and with 16 new records per run it would hold all. Over the limit: revoke
 * without stickiness and alarm canary_scan_suspicious (the switch set anyway); a marked record on send is caught again
 * by the exporter check (canary_pre_send). edge_canary_hold (schema file 10) checks the same limit: refusal 54000.
 */
export const CANARY_HOLD_MAX = 16;
/** Revoke order: content and links before directories and projection. */
const REVOKE_ORDER: Record<string, number> = { record: 0, original: 0, link: 1, person_projection: 2, space: 3, person: 3, entity: 3 };

type InvRow = InventoryPage["rows"][number];
export type Mode = "light" | "full";
/** Kinds whose extras raise an alarm (content and rights); directories: cleanup only. */
const ALARM_KINDS = new Set(["record", "link", "projection", "original"]);

export interface ReconcileResult {
  mode: Mode;
  skipped?: string;
  extra: number;
  missing: number;
  canary: number;
  cleaned: number;
  rows: number;
  kinds: Record<string, number>;
  error_code?: string;
  /** exporter full sync time (ms) the run went by; by it the exporter knows "its" reconcile */
  full_sync_at?: number | null;
  started_at?: string;
  /** run under the switch (narrows only) */
  killed?: boolean;
  /** last successful marker search of this process (ISO) or null */
  scan_at?: string | null;
  /** revoke of extras: nothing, sending, sent, failed */
  revoke?: "none" | "pending" | "done" | "failed";
}

export interface ReconcilerDeps {
  store: ReconcileStore;
  bridge: (url: string) => Bridge;
  settings: () => Promise<InnerSettings>;
  log: Log;
  now?: () => number;
  runMode?: () => string;
}

export class Reconciler {
  private bridgeUrl = "";
  private bridgeInst: Bridge | null = null;
  private healthFails = 0;
  private lastLightAt = -Infinity;
  private lastFullDay = "";
  /** last CLEAN marker search (0 findings): only it sets the switch lift mark, not a run with a finding */
  private lastCleanScanAt = -Infinity;
  /** full sync time a marker search was already done for: a new one gives one forced search */
  private scannedFullSync: number | null = null;
  private seenKill: number | null = null;
  private seenFullSync: number | null = null;
  private lag: { level: "ok" | "warn" | "alarm"; at: number } = { level: "ok", at: 0 };
  private instanceId: string | null = null;
  private settingsNow: InnerSettings | null = null;
  private readonly startedAt: number;
  private killSeen: number | null = null;
  private whitelistSeen: number | null = null;
  private enabledSeenAt: number | null = null;
  private mismatchSince: number | null = null;
  private readonly repeatAt = new Map<string, number>();
  private readonly metaDrift = new MetaDrift();

  constructor(private readonly d: ReconcilerDeps) {
    this.startedAt = this.now();
  }

  private now(): number {
    return (this.d.now ?? Date.now)();
  }

  private bridge(): Bridge {
    const url = this.settingsNow?.str("edge.bridge_url") ?? "";
    if (!url) throw Object.assign(new Error("bridge_not_configured"), { code: "bridge_not_configured" });
    if (!this.bridgeInst || url !== this.bridgeUrl) {
      this.bridgeInst?.close();
      this.bridgeInst = this.d.bridge(url);
      this.bridgeUrl = url;
    }
    return this.bridgeInst;
  }

  private async alarm(code: string, level: string, details: Record<string, string | number | boolean | null>): Promise<void> {
    this.d.log(level === "page" || level === "high" ? "error" : "warn", code, details);
    await this.d.store.alarm(this.instanceId, code, level, details).catch((e) => this.d.log("warn", "alarm_write_failed", { error_code: errorCode(e) }));
  }

  /** Alarm about a lasting state: the same again at most once per 15 min; the state passed: clear(code). */
  private async repeat(code: string, level: string, details: Record<string, string | number | boolean | null>): Promise<void> {
    const now = this.now();
    if (now - (this.repeatAt.get(code) ?? -Infinity) < LAG_REPEAT_MS) return;
    this.repeatAt.set(code, now);
    await this.alarm(code, level, details);
  }

  private clear(code: string): void {
    this.repeatAt.delete(code);
  }

  /**
   * Reconcile now if: export on, the exporter finished a full sync, the bridge address set. The switch does not stop
   * the reconcile (killedAt: the run only narrows).
   */
  async active(): Promise<{ ok: boolean; why?: string; fullSyncAt: number | null; watermarkSentAt: number | null; previous: Record<string, unknown> | null;
                            killedAt: number | null; canaryTrippedAt: number | null }> {
    this.settingsNow = await this.d.settings();
    const st = await this.d.store.status();
    const en = await this.d.store.exportEnabled();
    this.instanceId = en.instanceId ?? this.settingsNow.instanceId;
    const fullSyncAt = st.lastFullSyncAt ? st.lastFullSyncAt.getTime() : null;
    const killedAt = st.killedAt ? st.killedAt.getTime() : null;
    const base = { fullSyncAt, watermarkSentAt: st.watermarkSentAt ? st.watermarkSentAt.getTime() : null, previous: st.reconcileResult,
                   killedAt, canaryTrippedAt: st.canaryTrippedAt ? st.canaryTrippedAt.getTime() : null };
    // The bridge address is always needed. Under the switch reconcile runs even with export off and no full sync (it
    // only narrows), else lifting the switch from the state "restore from a copy" or "switch in the first full
    // sync" would jam: no run would pass and edge_unkill_ready would never become clean.
    if (!this.settingsNow.str("edge.bridge_url")) return { ok: false, why: "bridge_not_configured", ...base };
    if (killedAt === null) {
      if (!en.enabled) return { ok: false, why: "export_disabled", ...base };
      if (fullSyncAt === null) return { ok: false, why: "no_full_sync", ...base };
    }
    return { ok: true, ...base };
  }

  /** One reconcile run. */
  async reconcile(mode: Mode): Promise<ReconcileResult> {
    const t0 = new Date(this.now());
    const res: ReconcileResult = { mode, extra: 0, missing: 0, canary: 0, cleaned: 0, rows: 0, kinds: {}, started_at: t0.toISOString() };
    const act = await this.active();
    res.full_sync_at = act.fullSyncAt;
    if (!act.ok) {
      res.skipped = act.why;
      return res;
    }
    const killed = act.killedAt !== null;
    if (killed) res.killed = true;
    const b = this.bridge();
    try {
      const h = await b.health();
      this.healthFails = 0;
      if (h.schema_version !== EDGE_SCHEMA_VERSION) {
        res.kinds.schema_mismatch = 1;
        await this.repeat("schema_mismatch", "high", { have: h.schema_version, want: EDGE_SCHEMA_VERSION });
      } else this.clear("schema_mismatch");
    } catch (e) {
      this.healthFails++;
      if (this.healthFails >= 2) await this.alarm("bridge_unreachable", "high", { service: "relay", error_code: errorCode(e) });
      res.error_code = errorCode(e);
      await this.d.store.report(mode, null, { ...res, kinds: { ...res.kinds } });
      return res;
    }
    const inv: Partial<Record<InventoryKind, InvRow[]>> = {};
    for (const k of ["records", "links", "people", "spaces", "entities", "projection", ...(mode === "full" ? ["originals"] as const : [])] as InventoryKind[])
      inv[k] = await inventoryAll(b, k);
    const exp = await this.d.store.expected();
    // the "in transit" window: a minute before the inventory read starts: a row handled mid-read is no false divergence
    const pending = await this.d.store.pending(t0);
    const canaries = await this.d.store.canaryIds();
    res.rows = Object.values(inv).reduce((a, rows) => a + (rows?.length ?? 0), 0);

    // canaries: no decoy id on the edge; what is found is revoked (export is already off by the switch).
    // canaryOk (mark canary_checked_at / canary_tripped_at in edge_reconcile_report):
    //   false — in this run a canary is on the edge;
    //   true  — check clean: no decoys in the inventory and no earlier finding mark, or a clean marker search below
    //           lifted the earlier finding. A run "inventory only" with no earlier finding gives true too, else the mark
    //           "checked" would stand until the daily search, and the switch lift condition ("canaries fresh", window 2 ×
    //           reconcile_light_min + 5 min) 35 min after the first clean search answers canary_stale for almost a day;
    //   null  — an earlier finding stands and no clean search in this run (failed, no fingerprints): the mark is left.
    //           A run "inventory only" does not lift an earlier finding: only a clean search lifts it; with a
    //           finding the search runs every run anyway (outstandingTrip).
    const canaryRevoke = new Set<string>();     // non-sticky revoke: inventory decoys, findings over the limit
    const canaryHold = new Set<string>();       // sticky narrowing of a finding (edge_canary_hold, an admin lifts it)
    const trippedIds = (inv.records ?? []).filter((r) => canaries.has(r.id)).map((r) => r.id);
    let canaryOk: boolean | null = trippedIds.length ? false : act.canaryTrippedAt === null ? true : null;
    if (trippedIds.length) {
      res.canary = trippedIds.length;
      for (const id of trippedIds) canaryRevoke.add(id);
      await this.trip("inventory", trippedIds.length, killed);
    }
    // The marker search is needed: once a day (by a clean search), on the first run after the switch, after a new full
    // sync (the corpus went to the edge again: the marker may be back) and while an earlier finding stands (only a clean
    // search lifts it). A finding is a record id (title, text, fragment).
    const freshSync = act.fullSyncAt !== null && act.fullSyncAt !== this.scannedFullSync;
    const outstandingTrip = act.canaryTrippedAt !== null;
    const scanDue = this.now() - this.lastCleanScanAt >= DAY_MS || (killed && this.lastCleanScanAt < act.killedAt!) || freshSync || outstandingTrip;
    if (canaryOk !== false && scanDue) {
      const hashes = await this.d.store.canaryHashes();
      if (!hashes.length) {
        // no canaries: the search cannot count as passed (else "canaries fresh" would hold for nothing, fail open):
        // the clean search mark is not set, the switch lift gate gives canary_none by the canary count
        this.d.log("warn", "canary_none", { mode });
      } else {
        try {
          const scan = await b.canaryScan(hashes);
          this.clear("canary_scan_failed");
          this.scannedFullSync = act.fullSyncAt;
          const ids = [...new Set(scan.hits.map((h) => h.id).filter((id) => UUID_RE.test(id)))];
          if (ids.length) {
            res.canary += ids.length;
            canaryOk = false;
            // Edge findings are untrusted data (a captured edge knows the ids of all exported): a sticky narrowing only for
            // records this run itself saw in the edge inventory; ids outside the inventory are neither revoked nor held
            // (a record sent to the edge between inventory and search is caught by the next run: with a finding the search
            // runs every run). Unlifted findings with new ones over CANARY_HOLD_MAX, IN ALL, not per run (else the edge,
            // naming 16 new records per run, would hold the whole corpus): no stickiness, only a tombstone revoke. In
            // both cases: alarm canary_scan_suspicious, the switch is set anyway.
            const seen = new Set((inv.records ?? []).map((r) => r.id));
            const onEdge = ids.filter((id) => seen.has(id));
            const ghost = ids.length - onEdge.length;
            const heldBefore = await this.d.store.canaryHeldIds();
            const fresh = onEdge.filter((id) => !heldBefore.has(id));
            const over = heldBefore.size + fresh.length > CANARY_HOLD_MAX;
            for (const id of onEdge) (over ? canaryRevoke : canaryHold).add(id);
            await this.trip("scan", ids.length, killed);
            // count: findings, seen: those in the edge inventory, holds: unlifted after the run (keys from the white
            // list of the alarm feed, schema file 13)
            if (over || ghost) await this.alarm("canary_scan_suspicious", "high", { count: ids.length, seen: onEdge.length,
                                                                                   holds: heldBefore.size + (over ? 0 : fresh.length) });
          } else {
            this.lastCleanScanAt = this.now();          // only a clean search moves "canaries fresh"
            if (canaryOk === null) canaryOk = true;
          }
        } catch (e) {
          // search failed (bridge list stale: 503 canaries_stale, bridge down): the rest goes on, the result
          // has an error: neither the first watermark nor the switch lift takes it as clean
          if (canaryOk !== false) canaryOk = null;
          res.error_code = "canary_scan_failed";
          res.kinds.canary_scan_failed = 1;
          await this.repeat("canary_scan_failed", "high", { error_code: errorCode(e) });
        }
      }
    }
    res.scan_at = Number.isFinite(this.lastCleanScanAt) ? new Date(this.lastCleanScanAt).toISOString() : null;

    const extra: Record<string, string[]> = {}, missing: Record<string, string[]> = {};
    const push = (m: Record<string, string[]>, k: string, id: string): void => void (m[k] ??= []).push(id);
    const compare = (kind: string, rows: InvRow[] | undefined, want: Map<string, { exported: number | null }>, pendKey = kind): void => {
      const onEdge = new Set<string>();
      for (const r of rows ?? []) {
        onEdge.add(r.id);
        if (canaries.has(r.id) || pending.has(`${pendKey}:${r.id}`)) continue;
        const e = want.get(r.id);
        if (!e) push(extra, kind, r.id);
        else if (e.exported !== null && r.generation !== null && r.generation < e.exported) push(missing, kind, r.id);
      }
      for (const id of want.keys()) if (!onEdge.has(id) && !pending.has(`${pendKey}:${id}`)) push(missing, kind, id);
    };
    compare("record", inv.records, exp.records);
    compare("link", inv.links, exp.links);
    compare("person", inv.people, exp.people);
    compare("space", inv.spaces, exp.spaces);
    compare("entity", inv.entities, exp.entities);
    const narrow: { id: string; keep: string[] }[] = [];
    if (!pending.has("projection:*")) {
      const onEdge = new Set<string>();
      for (const r of inv.projection ?? []) {
        onEdge.add(r.id);
        if (pending.has(`person:${r.id}`)) continue;
        const lines = exp.projection.get(r.id);
        if (!lines) push(extra, "projection", r.id);
        else if (personProjectionSha(lines) !== r.sha256) {
          narrow.push({ id: r.id, keep: lines.map((l) => l.space_id) });
          push(missing, "projection", r.id);
        }
      }
      for (const id of exp.projection.keys()) if (!onEdge.has(id) && !pending.has(`person:${id}`)) push(missing, "projection", id);
    }
    if (mode === "full") await this.fullCompare(inv, exp, pending, canaries, extra, missing);

    // 1. count
    for (const [k, ids] of Object.entries(extra)) {
      res.kinds[`extra_${k}`] = ids.length;
      if (ALARM_KINDS.has(k)) res.extra += ids.length;
      else res.cleaned += ids.length;
    }
    for (const [k, ids] of Object.entries(missing)) {
      res.kinds[`missing_${k}`] = ids.length;
      res.missing += ids.length;
    }
    // 2. alarms before the revoke: a failed revoke does not hide a divergence
    for (const k of Object.keys(extra).filter((k) => ALARM_KINDS.has(k)))
      await this.alarm("reconcile_extra", "page", { mode, kind: k, count: extra[k]!.length });
    // under the switch export stands: the missing is expected, no alarm about it and no publish (after the lift: a full send)
    if (!killed) for (const k of Object.keys(missing)) await this.alarm("reconcile_missing", "medium", { mode, kind: k, count: missing[k]!.length });
    // 3. extras a second run in a row: the switch (already set: not set again)
    const prevExtra = Number((act.previous as { extra?: unknown } | null)?.extra ?? 0);
    if (!killed && res.extra > 0 && prevExtra > 0) await this.kill("reconcile_extra_twice");

    // 4. result before revoke: "extras found" is written even if revoke is lost (the exporter takes it as not clean)
    const extraCount = Object.values(extra).reduce((a, ids) => a + ids.length, 0) + narrow.length + canaryRevoke.size + canaryHold.size;
    res.revoke = extraCount ? "pending" : "none";
    if (extraCount) await this.d.store.report(mode, canaryOk, { ...res, kinds: { ...res.kinds } });

    // 5. revoke of extras; directories: cleanup without an alarm; found canaries
    if (extraCount) {
      try {
        const items: RevokeItem[] = [];
        for (const kind of ["record", "link", "space", "person", "entity"]) {
          const ids = extra[kind] ?? [];
          if (!ids.length) continue;
          const tombs = await this.d.store.revokeMark(kind, ids, "reconcile_extra");
          for (const id of ids) items.push({ type: kind as RevokeItem["type"], id, generation: tombs.get(id), reason: "reconcile_extra" });
        }
        const notExtra = (id: string): boolean => !(extra.record ?? []).includes(id);
        const plain = [...canaryRevoke].filter(notExtra);
        if (plain.length) {
          // inventory decoys (the gate stops them anyway) and findings over the limit: tombstone without stickiness
          const tombs = await this.d.store.revokeMark("record", plain, "canary_trip");
          for (const id of plain) items.push({ type: "record", id, generation: tombs.get(id), reason: "canary_trip" });
        }
        const hold = [...canaryHold].filter(notExtra);
        if (hold.length) {
          // a marker in a record on the edge: sticky narrowing (edge_hold: reason manual, source canary_trip): after
          // the switch lift a full send will not return the marked record until the administrator reviews and lifts it
          // (edge_canary_hold_release; a separate source and lift path). The database itself holds the limit
          // of unlifted findings: refusal 54000: non-sticky revoke of the same records and alarm canary_scan_suspicious
          let tombs: Map<string, number>;
          try {
            tombs = await this.d.store.canaryHold(hold);
          } catch (e) {
            if ((e as { code?: unknown } | null)?.code !== CANARY_HOLD_LIMIT_CODE) throw e;
            tombs = await this.d.store.revokeMark("record", hold, "canary_trip");
            await this.alarm("canary_scan_suspicious", "high", { count: res.canary, seen: hold.length, holds: (await this.d.store.canaryHeldIds()).size });
          }
          for (const id of hold) items.push({ type: "record", id, generation: tombs.get(id), reason: "canary_trip" });
        }
        for (const id of extra.projection ?? []) items.push({ type: "person_projection", id, reason: "reconcile_extra", keep: [] });
        for (const n of narrow) items.push({ type: "person_projection", id: n.id, reason: "reconcile_narrow", keep: n.keep });
        const origGen = new Map((inv.originals ?? []).map((r) => [r.id, r.generation ?? undefined]));
        for (const id of extra.original ?? []) items.push({ type: "original", id, generation: origGen.get(id), reason: "reconcile_extra" });
        await this.sendRevoke(b, items);
        res.revoke = "done";
      } catch (e) {
        // no immediate switch: the extras stay in the second run too, and "twice in a row" fires
        res.revoke = "failed";
        res.error_code = errorCode(e);
        await this.alarm("reconcile_revoke_failed", "page", { mode, count: extraCount, error_code: errorCode(e) });
      }
    }

    // 6. missing: only a publication row (the reconciler itself publishes nothing)
    const pub: [string, "control" | "open", string][] = [["record", "control", "record"], ["link", "control", "link"], ["space", "control", "space"],
                                                         ["person", "control", "person"], ["entity", "control", "entity"], ["original", "open", "original"]];
    if (!killed) {
      for (const [k, db, kind] of pub) if (missing[k]?.length) await this.d.store.enqueuePublish(db, kind, missing[k]!, "reconcile_missing");
      if (missing.projection?.length) await this.d.store.enqueuePublish("control", "projection", [ZERO_UUID], "reconcile_missing");
      // a cleaned space took its projection rows off the edge (edge_remove_one): a refresh puts them back before the
      // next run, which would else see the person's projection hash differ
      else if (res.revoke === "done" && extra.space?.length) await this.d.store.enqueuePublish("control", "projection", [ZERO_UUID], "reconcile_extra");
    }

    if (!res.extra && !res.missing && !res.canary) this.d.log("info", "reconcile_ok", { mode, rows: res.rows });
    // 7. final result
    await this.d.store.report(mode, canaryOk, { ...res, kinds: { ...res.kinds } });
    return res;
  }

  /** Revoke in batches within the bridge bounds: by count and by bytes, content and links first. */
  private async sendRevoke(b: Bridge, items: RevokeItem[]): Promise<void> {
    const sorted = [...items].sort((x, y) => (REVOKE_ORDER[x.type] ?? 4) - (REVOKE_ORDER[y.type] ?? 4));
    let part: RevokeItem[] = [], size = 0;
    for (const it of sorted) {
      const n = Buffer.byteLength(JSON.stringify(it)) + 1;
      if (part.length && (part.length >= REVOKE_CHUNK || size + n > REVOKE_BYTES)) {
        await b.revoke(part);
        part = [];
        size = 0;
      }
      part.push(it);
      size += n;
    }
    if (part.length) await b.revoke(part);
  }

  /** Full reconcile: row hashes against own calculation; a divergence at an expected one: publish again; originals. */
  private async fullCompare(inv: Partial<Record<InventoryKind, InvRow[]>>, exp: Expected, pending: Set<string>, canaries: Set<string>,
                            extra: Record<string, string[]>, missing: Record<string, string[]>): Promise<void> {
    const push = (m: Record<string, string[]>, k: string, id: string): void => {
      if (!(m[k] ??= []).includes(id)) m[k]!.push(id);
    };
    const skip = (k: string, id: string): boolean => canaries.has(id) || pending.has(`${k}:${id}`) || (extra[k] ?? []).includes(id) || (missing[k] ?? []).includes(id);
    const src = await this.d.store.treeSource([...exp.records.keys()]);
    for (const r of inv.records ?? []) {
      const e = exp.records.get(r.id), rec = src.records.get(r.id);
      if (!e || !rec || skip("record", r.id)) continue;
      if (this.treeSha(r.id, e, rec, src.content.get(r.id), src.chunks.get(r.id) ?? [], exp) !== r.sha256) push(missing, "record", r.id);
    }
    for (const r of inv.links ?? []) {
      const e = exp.links.get(r.id);
      if (!e || skip("link", r.id)) continue;
      const d = src.linkDetails.get(r.id);
      const sha = linkInventorySha({ id: r.id, src_id: e.src, dst_id: e.dst, relation: e.relation as never, status: e.status as never,
                                     src_quote: (d?.src_quote as string | null) ?? null, dst_quote: (d?.dst_quote as string | null) ?? null, rationale: (d?.rationale as string | null) ?? null });
      if (sha !== r.sha256) push(missing, "link", r.id);
    }
    for (const r of inv.people ?? []) {
      const e = exp.people.get(r.id);
      if (!e || skip("person", r.id)) continue;
      const sha = personInventorySha({ person_id: r.id, display_name: e.displayName, active: e.active, external_access: e.external, login_lc: e.loginLc, email: e.email,
                                       paused: e.paused });
      if (sha !== r.sha256) push(missing, "person", r.id);
    }
    for (const r of inv.spaces ?? []) {
      const e = exp.spaces.get(r.id);
      if (!e || skip("space", r.id)) continue;
      const sha = spaceInventorySha({ space_id: r.id, slug: e.slug, title: e.title, kind: e.kind as never, description: e.description, readme: e.readme });
      if (sha !== r.sha256) push(missing, "space", r.id);
    }
    for (const r of inv.entities ?? []) {
      const e = exp.entities.get(r.id);
      if (!e || skip("entity", r.id)) continue;
      if (entityInventorySha({ entity_id: r.id, kind: "project", name: e.name, slug: e.slug }) !== r.sha256) push(missing, "entity", r.id);
    }
    // originals: on the edge only for an expected record with an agent file and the same generation as the edge record
    const recGen = new Map((inv.records ?? []).map((r) => [r.id, r.generation]));
    for (const r of inv.originals ?? []) {
      if (pending.has(`original:${r.id}`) || pending.has(`record:${r.id}`)) continue;
      const rec = src.records.get(r.id), c = src.content.get(r.id);
      const allowed = exp.records.has(r.id) && !!rec && agentFile(rec.attrs) && c?.has_original === true;
      if (!allowed) push(extra, "original", r.id);
      else if (recGen.get(r.id) !== r.generation) push(missing, "original", r.id);
    }
  }

  /** Record tree hash by its own calculation (the same field order as edge_inventory 'records'). */
  treeSha(id: string, e: ExpectedRecord, rec: Row, content: Row | undefined, chunks: Row[], exp: Expected): string {
    const tree = {
      record: {
        id, type: rec.type, event_kind: rec.event_kind ?? null, space_id: rec.space_id, title: rec.title ?? null, summary_line: rec.summary_line ?? null,
        occurred_at: rec.occurred_at, ingested_at: rec.ingested_at, updated_at: rec.updated_at, owner_id: rec.owner_id, origin: rec.origin, method: rec.method,
        confirmed: rec.confirmed === true, parent_id: rec.parent_id ?? null, locator: rec.locator ?? null, version: Number(rec.version),
        is_current: rec.is_current === true, domain_tags: (rec.domain_tags as string[] | null) ?? [],
        path: recordPath(e.slug, String(rec.type), rec.occurred_at as Date, id), org_review_state: e.orgReview, attrs: whitelistAttrs(rec.attrs),
        agent_file: agentFile(rec.attrs),
      },
      content: content ? { markdown: String(content.text), pages: content.pages ?? null, duration_sec: content.duration_sec ?? null, language: content.language ?? null } : null,
      chunks: chunks.map((c) => ({ id: String(c.id), ordinal: Number(c.ordinal), text: String(c.text) })),
      placements: exp.placements.get(id) ?? [],
      people: exp.participants.get(id) ?? [],
      entities: exp.entityRefs.get(id) ?? [],
    };
    return treeInventorySha(tree as unknown as Tree);
  }

  /** Canary on the edge: the switch (already set: no new turn-off message) and an alarm. */
  private async trip(where: string, count: number, alreadyKilled = false): Promise<void> {
    await this.d.store.kill("canary");
    await this.alarm("canary_trip", "page", { kind: where, count });
    if (!alreadyKilled) await this.alarm("export_killed", "page", { reason: "canary" });
  }

  private async kill(reason: string): Promise<void> {
    await this.d.store.kill(reason);
    await this.alarm("export_killed", "page", { reason });
  }

  /**
   * Export status once a minute, also with export off: alarms the exporter does not write to the audit log itself
   * (switch, whitelist breach), exporter liveness, revoke lane age by its own query, the edge on with
   * export off.
   */
  async statusCheck(): Promise<void> {
    this.settingsNow = await this.d.settings();
    const st = await this.d.store.status();
    const en = await this.d.store.exportEnabled();
    this.instanceId = en.instanceId ?? this.settingsNow.instanceId;
    const now = this.now();
    const lr = st.lastResult ?? {};
    const since = this.startedAt - BACKLOG_MS;

    // switch: about its own (canary, "twice in a row") the reconciler wrote at the moment of turning off
    const killedMs = st.killedAt ? st.killedAt.getTime() : null;
    if (killedMs !== null && killedMs > (this.killSeen ?? since)) {
      if (!OWN_KILLS.has(st.killedReason ?? "")) await this.alarm("export_killed", "page", { reason: st.killedReason ?? "unknown" });
    }
    if (killedMs !== null) this.killSeen = Math.max(this.killSeen ?? killedMs, killedMs);

    // whitelist breach at the exporter (the record did not go; a field not on the list: a gate or view error)
    const wv = typeof lr.whitelist_violation_at === "string" ? Date.parse(lr.whitelist_violation_at) : NaN;
    if (Number.isFinite(wv) && wv > (this.whitelistSeen ?? since)) {
      this.whitelistSeen = wv;
      await this.alarm("export_whitelist_violation", "page", { count: Number(lr.whitelist_violations ?? 0) || 1 });
    }

    const on = en.enabled && killedMs === null;
    if (!on) {
      this.enabledSeenAt = null;
      this.clear("exporter_stale");
      this.lag = { level: "ok", at: 0 };
    } else {
      this.enabledSeenAt ??= now;
      // the exporter writes its status every 10 s: silent means export stands, the revoke does not arrive
      const statusAt = typeof lr.status_at === "string" ? Date.parse(lr.status_at) : NaN;
      const ref = Number.isFinite(statusAt) ? statusAt : this.enabledSeenAt;
      if (now - ref > EXPORTER_STALE_MS) await this.repeat("exporter_stale", "high", { age_ms: now - ref });
      else this.clear("exporter_stale");
      // revoke lane: by its own query to the queues of both databases
      const { ageMs, pending } = await this.d.store.revokeLag();
      const warn = this.settingsNow.int("edge.revoke_lag_warn_sec") * 1000, alarm = this.settingsNow.int("edge.revoke_lag_alarm_sec") * 1000;
      const level = pending && ageMs > alarm ? "alarm" : pending && ageMs > warn ? "warn" : "ok";
      if (level !== "ok" && (level !== this.lag.level || now - this.lag.at >= LAG_REPEAT_MS)) {
        await this.alarm(level === "alarm" ? "revoke_lag_alarm" : "revoke_lag_warn", level === "alarm" ? "page" : "medium", { age_ms: ageMs, pending });
        this.lag = { level, at: now };
      } else if (level === "ok") this.lag = { level, at: 0 };
    }

    // sign-in links that do not reach the edge: calls failing for minutes while rows wait, or links refused (the exporter
    // sends them again with a back-off); a freeze, a pause end or a reissue is not in force there until they arrive
    const ll = (lr.links ?? null) as { delivery?: unknown; pending?: unknown; age_ms?: unknown; refused_count?: unknown } | null;
    if (ll && (ll.delivery === "failing" || ll.delivery === "refused"))
      await this.repeat("login_links_undelivered", "high", { delivery: String(ll.delivery), pending: Number(ll.pending) || 0,
                                                             age_ms: Number(ll.age_ms) || 0, refused_count: Number(ll.refused_count) || 0 });
    else this.clear("login_links_undelivered");

    // edge on with export off (or the switch) longer than θ + a minute: mark enabled=false did not arrive, "dead hand" did not fire
    const url = this.settingsNow.str("edge.bridge_url");
    if (!on && st.lastFullSyncAt && url) {
      let edgeOn: boolean | null = null;
      try {
        edgeOn = (await this.bridge().health()).enabled === true;
      } catch {
        edgeOn = null;    // bridge unreachable: nothing to judge
      }
      if (edgeOn === true) {
        this.mismatchSince ??= now;
        const theta = this.settingsNow.int("edge.deadman_theta_sec") * 1000;
        if (now - this.mismatchSince >= theta + 60_000)
          await this.repeat("edge_enabled_mismatch", "page", { reason: killedMs !== null ? "killed" : "export_disabled", age_ms: now - this.mismatchSince });
      } else if (edgeOn === false) {
        this.mismatchSince = null;
        this.clear("edge_enabled_mismatch");
      }
    } else {
      this.mismatchSince = null;
      this.clear("edge_enabled_mismatch");
    }
  }

  /**
   * What to run now: the full one at its hour once a day; the light one by term, right after a new full sync and every
   * 30 s while there is no clean result over it (the exporter waits for it for the first watermark).
   */
  async tick(): Promise<ReconcileResult | null> {
    const act = await this.active();
    if (!act.ok) return null;
    const now = this.now();
    // under the switch only the light one: right after a new switch and then by term
    if (act.killedAt !== null) {
      if (act.killedAt !== this.seenKill || now - this.lastLightAt >= this.settingsNow!.int("edge.reconcile_light_min") * 60_000) {
        this.seenKill = act.killedAt;
        this.lastLightAt = now;
        return this.reconcile("light");
      }
      return null;
    }
    const d = new Date(now);
    const day = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (d.getHours() === this.settingsNow!.int("edge.reconcile_full_hour") && this.lastFullDay !== day) {
      this.lastFullDay = day;
      this.lastLightAt = now;
      return this.reconcile("full");
    }
    const freshSync = act.fullSyncAt !== null && act.fullSyncAt !== this.seenFullSync;
    const awaiting = act.fullSyncAt !== null && (act.watermarkSentAt === null || act.watermarkSentAt < act.fullSyncAt) && !sweepClean(act.previous, act.fullSyncAt);
    if (freshSync || awaiting || now - this.lastLightAt >= this.settingsNow!.int("edge.reconcile_light_min") * 60_000) {
      this.seenFullSync = act.fullSyncAt;
      this.lastLightAt = now;
      return this.reconcile("light");
    }
    return null;
  }

  /** restore-rebase: edge record tombstones newer than the copy point → edge_restore_hold (sticky restore_tomb). */
  async restoreRebase(sinceMs: number): Promise<{ tombstones: number; holds: number }> {
    this.settingsNow = await this.d.settings();
    const rows = await inventoryAll(this.bridge(), "tombstones");
    const since = sinceMs * 1000;    // generations are epoch microseconds (edge_next_gen), close to the revoke time
    const ids = rows.filter((r) => r.id.startsWith("record:") && (r.generation ?? 0) > since).map((r) => r.id.slice("record:".length));
    const holds = await this.d.store.restoreHold(ids);
    await this.alarm("restore_rebase", "high", { tombstones: ids.length, holds });
    return { tombstones: ids.length, holds };
  }

  /** Edge settings reconcile: disabled programs and sign-in pause on the edge and inside (reconciler/meta-drift.ts). */
  async metaCheck(): Promise<MetaDriftResult> {
    return this.metaDrift.once({ active: () => this.active(), instanceId: () => this.instanceId, bridge: () => this.bridge(),
      expected: this.d.store.metaExpected?.bind(this.d.store), repeat: (c, l, x) => this.repeat(c, l, x), clear: (c) => this.clear(c), log: this.d.log });
  }

  async heartbeatOnce(): Promise<void> {
    await this.d.store.heartbeat(VERSION, (this.d.runMode ?? (() => detectRunMode()))(), {}, this.instanceId);
    await this.edgeSidesOnce();
  }

  /**
   * Trust roots of the edge and the bridge: no heartbeats of their own inside; the anchors number and root fingerprint
   * come from GET /v1/health (anchors) and go to rows "memory-relay" and "edge". No bridge address yet (settings not
   * read or empty): silent; no bridge answer: the same: reconcile and statusCheck raise bridge_unreachable, the rows
   * stay as they were and age. The edge has not reported yet (anchors.edge = null): no "edge" row: "Readiness" shows that.
   * Time of the "edge" row: the last report of the edge process (seen_at; the database sets it ≤ now()): edge process
   * fell silent: the row ages even while the bridge answers (the outer contour gates require a fresh one).
   */
  async edgeSidesOnce(): Promise<void> {
    if (!this.settingsNow?.str("edge.bridge_url")) return;
    let anchors;
    try {
      anchors = (await this.bridge().health()).anchors;
    } catch {
      return;
    }
    if (!anchors) return;
    await this.d.store.edgeSideBeat("relay", anchors.relay.serial, anchors.relay.root_sha256, this.instanceId);
    if (anchors.edge) await this.d.store.edgeSideBeat("edge", anchors.edge.serial, anchors.edge.root_sha256, this.instanceId, anchors.edge.seen_at ?? null);
  }

  async run(signal: AbortSignal): Promise<void> {
    const err = (name: string) => (e: unknown): void => this.d.log("warn", `${name}_failed`, { error_code: errorCode(e) });
    await Promise.all([
      runLoop(() => this.tick(), { intervalMs: 30_000, signal, onError: err("reconcile") }),
      runLoop(() => this.statusCheck(), { intervalMs: 60_000, signal, onError: err("status") }),
      runLoop(() => this.heartbeatOnce(), { intervalMs: 30_000, signal, onError: err("heartbeat") }),
      runLoop(() => this.metaCheck(), { intervalMs: META_CHECK_EVERY_MS, signal, onError: err("meta_check") }),
    ]);
    this.bridgeInst?.close();
  }
}

export interface MainDeps extends BootDeps {
  signal?: AbortSignal;
  stdout?: (line: string) => void;
}

export async function main(deps: MainDeps = {}): Promise<number> {
  const b = boot(PROCESS, ROLE, deps);
  if (!b.ok) return b.exitCode;
  const { log, config, password, rest } = b.boot;
  const pools: pg.Pool[] = [];
  const pool = (name: "control" | "open" | "audit"): pg.Pool => {
    const p = makePool({ host: config.pg.host, port: config.pg.port, database: `memory_${name}`, user: ROLE, password, max: poolMax("reconciler", name), application: PROCESS }, log);
    pools.push(p);
    return p;
  };
  const control = pool("control");
  const open = pool("open"), audit = pool("audit");
  // 502 edge_reply_invalid of the bridge, also as a log event: the worker raises the alarm with mail
  b.boot.onReplyInvalid(auditReplyInvalid(audit, async () => (await readInnerSettings(control)).instanceId));
  const r = new Reconciler({ store: new PgReconcileStore(control, open, audit), bridge: b.boot.makeBridge,
                             settings: () => readInnerSettings(control), log });
  const out = deps.stdout ?? ((l: string) => void process.stdout.write(l + "\n"));
  try {
    if (rest[0] === "--once") {
      const mode = rest[1] === "full" ? "full" : "light";
      out(JSON.stringify(await r.reconcile(mode)));
      return 0;
    }
    if (rest[0] === "restore-rebase") {
      const i = rest.indexOf("--since");
      const since = i >= 0 ? Date.parse(rest[i + 1] ?? "") : NaN;
      if (!Number.isFinite(since)) {
        log("error", "config_invalid", { process: PROCESS, problem: "since_required" });
        return 64;
      }
      out(JSON.stringify(await r.restoreRebase(since)));
      return 0;
    }
    if (rest[0] === "volume-report") {
      out(JSON.stringify(await new PgReconcileStore(control, pools[1]!, pools[2]!).volume()));
      return 0;
    }
    await r.run(deps.signal ?? stopSignal());
    return 0;
  } catch (e) {
    log("error", "reconcile_failed", { error_code: errorCode(e) });
    return 1;
  } finally {
    await Promise.all(pools.map((p) => p.end().catch(() => undefined)));
  }
}

if (isMainModule(import.meta.url)) main().then((code) => { process.exitCode = code; });
