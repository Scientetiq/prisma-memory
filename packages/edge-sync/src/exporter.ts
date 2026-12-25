// memory-exporter: publishes what is open to the edge through the bridge.
// Loops:
//   0. enabling: every 5 s (and on pg_notify edge_kill): v_edge_export_settings, the switch and the start mode (under
//      user units export is not enabled); enabled: the queues of both databases (edge_outbox_set), first the
//      accumulated revoke lane, then a full sync (all that passes the gate, links, people with "Access from outside",
//      the spaces of v_edge_spaces, projection, settings); the first watermark only after a clean reconciler pass over this full sync
//      (step "edge inventory → revoke extras": only the reconciler reads the edge inventory, the exporter certificate
//      has no inventory call); disabled or the switch: mark enabled=false (the edge goes edge_off at once), the queues
//      of publication are off; the mark enabled=false repeats every 5 s until the edge accepts it;
//   1. revoke: LISTEN edge_outbox_revoke + a poll every 1 s: rows in a transaction FOR UPDATE SKIP LOCKED (≤ 500),
//      the tombstone edge_revoke_mark (sticky for the open database by reason; narrowing a tree head in memory_control:
//      all its descendants from memory_open too), POST /v1/revoke (agent "revoke"), processed_at. The revoke lane works
//      with export off and with the switch (from the first enabling): revoke only narrows, delivering it is always safe;
//   2. publication: LISTEN edge_outbox_publish + a poll every 2 s, ≤ 100 rows: edge_gate_claim → reading the tree in
//      REPEATABLE READ → serialization by the whitelist → canary marker search → edge_gate_recheck → POST /v1/trees →
//      edge_mark_exported (invariant I1); those failing the gate: /v1/remove; originals: PUT /v1/originals; a record row
//      from memory_control (hold lifted, move, curators) publishes the record together with its descendants;
//   3. links and directories: /v1/links, /v1/spaces, /v1/people, /v1/entities (issue: edge_ref_claim);
//   4. projection: begin before reading the snapshot, parts, commit (version: microseconds, sha256: projectionSha256);
//   5. settings: every 60 s or on a meta row: sign-in pause and disabled clients (exporter/meta-1e.ts:
//      login_paused_until, disabled_clients), second-factor mode and grace period (exporter/meta-1f.ts: mfa; at least the floor mfa_mode_min
//      of its own edge anchors while the gateway has not written it: no grace and warn mfa_floor_unrecorded), fts_configs
//      (the full-text configurations the core applied to the open records; the edge builds its search with them), the clamp
//      to the anchor bounds (clampEdgeMeta), meta_out_of_bounds, the version by commit order;
//   6. watermark: every 10 s after a full sync and a clean reconcile: the age of the oldest revoke row in both
//      databases; marks (enabled and disabled) go one at a time, sent_at strictly grows, also after a restart;
//   7. status: every 10 s into edge_export_status (status_at: the time of the measure; by it the gateway judges revoke
//      confirmation, the reconciler the exporter liveness), revoke_lag_warn into the log;
//   8. cleanup: hourly edge_outbox_gc('7 days').
// Heartbeat service_heartbeat('exporter', …) every 30 s; its details hold the number and the trust root fingerprint of
// the active anchors (anchors_serial, anchors_root_sha256). The exporter does not write to memory_audit: its alarms
// (switch, whitelist breach, long refusals) are raised by the reconciler from edge_export_status (divergence 10).
import { clampEdgeMeta, projectionSha256, type EdgeBounds, type EdgeLink, type EdgeSpace, type EdgePerson, type EdgeEntity, type LoginLink, type LoginLinksResult, type RemoveItem, type RevokeItem, type Tree } from "@memory/wire/common";
import { detectRunMode, ftsConfigsSettingProblem, poolMax, recordPath } from "@memory/shared";
import type pg from "pg";
import { BridgeError, type Bridge, type RefKind } from "./lib/bridge-client.ts";
import { boot, isMainModule, s3ReadKey, stopSignal, type BootDeps } from "./lib/boot.ts";
import { errorCode, type Log } from "./lib/log.ts";
import { runLoop, Waker } from "./lib/loop.ts";
import { s3OriginalsSource, type OriginalsSource } from "./lib/originals.ts";
import { Listener, makePool } from "./lib/pg.ts";
import { readInnerSettings, type InnerSettings } from "./lib/settings.ts";
import { sweepClean } from "./lib/sweep.ts";
import { PgExportStore, type Db, type ExportStore, type PendingRow, type RefKindDb, type Row } from "./export-store.ts";
import { canaryHits, chunkOf, contentOf, entityOf, linkOf, personOf, projectionRowOf, recordOf, spaceOf, WhitelistViolation } from "./serialize.ts";
import { meta1e, MetaOrder } from "./exporter/meta-1e.ts";
import { meta1f, type MfaFloorUnrecorded, type MfaMode } from "./exporter/meta-1f.ts";

export const PROCESS = "memory-exporter";
export const SERVICE = "exporter";
export const ROLE = "memory_exporter";
export const VERSION = "1b";

/** Reasons of a record revoke in the open database that make the narrowing sticky. */
export const STICKY_REASONS: ReadonlySet<string> = new Set(["deleted", "hidden", "held", "audience_people"]);
export const REVOKE_BATCH = 500;
export const PUBLISH_BATCH = 100;
/** Bridge revoke batch: ≤ 2000 items and body ≤ 1 MiB (bridge-api.yaml): cut with a margin by count and by bytes. */
export const REVOKE_ITEMS_MAX = 2000;
/** Sign-in links per login_links call (the bridge takes ≤ 2000 and ≤ 1 MiB; a row with 64 networks is under 2 KiB). */
export const LOGIN_LINKS_BATCH = 400;
/** "Links cannot reach the edge" goes to the service log at most this often while it lasts. */
export const LINKS_WARN_EVERY_MS = 3_600_000;
/** Links named in the export status as refused by the bridge (the log names every one). */
export const LINKS_REFUSED_SHOWN = 20;
/** Calls login_links failing this long with rows waiting: the delivery is "failing" (Readiness red, the reconciler alarms). */
export const LINKS_STUCK_MS = 5 * 60_000;
/** A refused link is sent again after this, doubled at each refusal of the same generation, up to LINKS_RETRY_MAX_MS. */
export const LINKS_RETRY_MIN_MS = 60_000;
export const LINKS_RETRY_MAX_MS = 3_600_000;
export { LOGIN_LINK_KIND } from "./export-store.ts";
export const REVOKE_BYTES_MAX = 900 * 1024;
/** Reason to revoke descendants of a tree head narrowed in memory_control (not sticky: the chain check holds them). */
export const ANCESTOR_REASON = "ancestor_narrowed";
/** Tree batch ≤ 16 MiB (bridge-api.yaml): cut with a margin. */
export const TREES_MAX_BYTES = 15 * 1024 * 1024;
export const PROJECTION_CHUNK_ROWS = 5000;
export const REMOVE_CHUNK = 2000;
/** Anchor floor not written: a log line at most once per this many ms while it holds. */
export const FLOOR_WARN_EVERY_MS = 10 * 60_000;
export const INTERVAL = { enable: 5_000, revoke: 1_000, publish: 2_000, meta: 60_000, watermark: 10_000, status: 10_000, gc: 3_600_000, heartbeat: 30_000,
                          projectionMin: 10_000 } as const;

/** The batch did not go: export turned off by the switch mid-pass. */
export class ExportStopped extends Error {
  readonly code = "export_stopped";
}

export interface ExporterDeps {
  store: ExportStore;
  makeBridge: (url: string) => Bridge;
  settings: () => Promise<InnerSettings>;
  log: Log;
  bounds: EdgeBounds;
  originals: OriginalsSource | null;
  /**
   * Active edge anchors for the heartbeat: number (anchors_serial: the outer contour gate checks it with the applied) and
   * trust root fingerprint (anchors_root_sha256: "Readiness" and the alarm anchors_signers_root_changed). None: null in
   * the heartbeat. mfaModeMin: the second-factor floor from these anchors: the edge mode is not weaker than it, even
   * if the gateway did not write the floor to the database (exporter/meta-1f.ts); none: no floor.
   */
  anchors?: { serial: number; rootSha256: string; mfaModeMin?: MfaMode; calls?: readonly string[] };
  now?: () => number;
  runMode?: () => string;
}

const uniq = (xs: Iterable<string>): string[] => [...new Set(xs)];
const chunks = <T>(xs: readonly T[], n: number): T[][] => {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
  return out;
};
const REF_PLURAL: Record<Exclude<RefKindDb, "link">, RefKind> = { space: "spaces", person: "people", entity: "entities" };

export class Exporter {
  on = false;
  fullSyncDone = false;
  /** the reconciler passed clean over this full sync: the watermark enabled=true may go */
  sweepDone = false;
  /** the revoke lane is delivered: export was on at least once and the bridge address is set (also with export off) */
  revokeLane = false;
  /** the edge may have stayed enabled (mark enabled=true went, enabled=false not yet accepted) */
  edgeMaybeEnabled = false;
  /** enabling number: a full sync pass of a previous enabling stops */
  private epoch = 0;
  private bridgeUrl = "";
  private bridgeInst: Bridge | null = null;
  private settingsNow: InnerSettings | null = null;
  private instanceId: string | null = null;
  private lastSentAt = 0;
  private watermarkSentAt: Date | null = null;
  private fullSyncAt: Date | null = null;
  private projectionVersion = 0;
  private lastProjectionAt = -Infinity;
  private projectionWanted = false;
  private lastMetaAt = -Infinity;
  /** Anchor floor stricter than the stored mode: what and when was last written to the service log. */
  private floorWarned: { key: string; at: number } | null = null;
  private readonly metaOrder = new MetaOrder();
  private lastError: string | null = null;
  private whitelistViolationAt: number | null = null;
  private whitelistViolations = 0;
  private revokeFull = false;
  private startupChecked = false;
  private wmFailLoggedAt = -Infinity;
  /** enabling number for which "waiting for reconcile" is already written */
  private awaitLoggedEpoch = -1;
  private sync: Promise<void> | null = null;
  /** watermark marks strictly one at a time (a race of "enabled" after "disabled" is impossible) */
  private wmChain: Promise<unknown> = Promise.resolve();
  private loggedOnce = new Set<string>();
  /** sign-in links: another pass at once (a full batch); refused by the bridge (id → code); "not allowed" last logged at */
  private linksFull = false;
  private readonly linksRefused = new Map<string, { code: string; generation: number; attempts: number; nextAt: number }>();
  private linksWarnedAt = -Infinity;
  /** since when the calls login_links fail while rows wait (null: the last pass delivered or nothing waited) */
  private linksFailingSince: number | null = null;
  private readonly inflight: Record<Db, Set<string>> = { control: new Set(), open: new Set() };
  readonly wake = { enable: new Waker(), revoke: new Waker(), links: new Waker(), publish: new Waker() };

  constructor(private readonly d: ExporterDeps) {}

  private now(): number {
    return (this.d.now ?? Date.now)();
  }

  private runMode(): string {
    return (this.d.runMode ?? (() => detectRunMode()))();
  }

  /** Bridge calls with a watermark: one at a time, in queue order. */
  private serial<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.wmChain.then(fn, fn);
    this.wmChain = run.catch(() => undefined);
    return run;
  }

  private once(code: string, level: "warn" | "error" | "info" = "warn"): void {
    if (this.loggedOnce.has(code)) return;
    this.loggedOnce.add(code);
    this.d.log(level, code);
  }

  /** The bridge at the current address from the settings; address changed: a new client. */
  private bridge(): Bridge {
    const url = this.settingsNow?.str("edge.bridge_url") ?? "";
    if (!url) throw new BridgeError("bridge_not_configured");
    if (!this.bridgeInst || url !== this.bridgeUrl) {
      this.bridgeInst?.close();
      this.bridgeInst = this.d.makeBridge(url);
      this.bridgeUrl = url;
    }
    return this.bridgeInst;
  }

  // ---------------------------------------------------------------- 0. enabling
  async checkEnabled(): Promise<void> {
    const st = await this.d.store.exportState();
    this.instanceId = st.instanceId;
    this.settingsNow = await this.d.settings();
    const url = this.settingsNow.str("edge.bridge_url");
    if (!this.startupChecked) {
      // after a restart: sent_at above the last written mark (the edge accepts only newer ones), and the edge
      // may have stayed enabled by an earlier mark if export was enabled at least once
      if (st.watermarkSentAt) this.lastSentAt = Math.max(this.lastSentAt, new Date(st.watermarkSentAt).getTime());
      this.edgeMaybeEnabled = this.edgeMaybeEnabled || st.revokeEverOn;
    }
    this.revokeLane = st.revokeEverOn && !!url;
    // under user units export is not enabled (the database flag is held by a trigger, here by the process itself)
    const userMode = this.runMode() === "user";
    if (userMode && st.enabled && st.killedAt === null) this.once("run_mode_user_refused", "error");
    const want = st.enabled && st.killedAt === null && !userMode;
    const reason = st.killedAt ? "killed" : "export_disabled";
    let justDisabled = false;
    if (want && !this.on) {
      if (!url) {
        this.once("bridge_not_configured", "error");
        this.startupChecked = true;
        return;
      }
      await this.enable();
    } else if (!want && this.on) {
      await this.disable(reason);
      justDisabled = true;
    } else if (!want && !this.startupChecked && st.revokeEverOn) {
      // restart with export off: the publication queues are off (the revoke lane stays: edge_outbox_set)
      await this.d.store.setQueues(false);
    }
    this.startupChecked = true;
    // mark enabled=false until the edge accepts it (bridge refusal, race, restart): else the edge would answer until θ
    if (!want && !justDisabled && this.edgeMaybeEnabled && url) await this.sendDisabled(reason).catch((e) => this.watermarkFailed(e));
    if (this.revokeLane && !this.on) { this.wake.revoke.wake(); this.wake.links.wake(); }
  }

  /** A mark refusal goes to the log at most once a minute (repeat every 5 s while the bridge is down). */
  private watermarkFailed(e: unknown): void {
    const now = this.now();
    if (now - this.wmFailLoggedAt < 60_000) return;
    this.wmFailLoggedAt = now;
    this.d.log("warn", "watermark_failed", { error_code: errorCode(e) });
  }

  async enable(): Promise<void> {
    this.bridge();
    await this.d.store.setQueues(true);
    this.on = true;
    this.revokeLane = true;
    this.fullSyncDone = false;
    this.sweepDone = false;
    const epoch = ++this.epoch;
    this.d.log("info", "export_enabled");
    this.wake.revoke.wake();
    this.wake.links.wake();
    this.sync = this.fullSync(epoch).catch((e) => {
      if (e instanceof ExportStopped) return;
      this.lastError = errorCode(e);
      this.d.log("error", "full_sync_failed", { error_code: errorCode(e) });
      // the next pass of the enabling loop repeats the full sync
      if (this.epoch === epoch) this.on = false;
    });
  }

  /** Wait for the current full sync (stop). */
  async settled(): Promise<void> {
    await this.sync;
  }

  /** Mark enabled=false; accepted: the edge is surely off. Not accepted (a newer mark exists): the next one higher. */
  private sendDisabled(reason: "export_disabled" | "killed"): Promise<void> {
    return this.serial(async () => {
      const { ageMs } = await this.d.store.revokeAge();
      const r = await this.bridge().watermark({ age_ms: ageMs, sent_at: this.nextSentAt(), enabled: false, reason });
      if (r.applied) this.edgeMaybeEnabled = false;
      else this.rejected(false);
    });
  }

  private rejected(enabled: boolean): void {
    // the edge already accepted a mark not older than this one (clock back, restart): the next one a second higher
    this.d.log("warn", "watermark_rejected", { status: enabled ? "enabled" : "disabled" });
    this.lastSentAt += 1000;
  }

  async disable(reason: "export_disabled" | "killed"): Promise<void> {
    this.on = false;
    this.fullSyncDone = false;
    this.sweepDone = false;
    this.epoch++;
    try {
      await this.sendDisabled(reason);
    } catch (e) {
      // retry: the next pass of the enabling loop (edgeMaybeEnabled); until then the edge is held by the "dead hand"
      this.wmFailLoggedAt = -Infinity;
      this.watermarkFailed(e);
    }
    await this.d.store.setQueues(false);
    this.d.log("warn", "export_disabled", { reason });
  }

  private nextSentAt(): string {
    this.lastSentAt = Math.max(this.now(), this.lastSentAt + 1);
    return new Date(this.lastSentAt).toISOString();
  }

  private guard(epoch: number): void {
    if (!this.on || this.epoch !== epoch) throw new ExportStopped();
  }

  /** Full sync (loop 0): after draining the revoke lane. The reconciler removes edge extras (the exporter has no inventory). */
  async fullSync(epoch = this.epoch): Promise<void> {
    const t0 = this.now();
    while ((await this.revokeOnce()) > 0) this.guard(epoch);
    // every sign-in link: the edge learns the links it missed (a restart, a newer edge, rows refused one by one)
    await this.sendLoginLinks(null);
    this.guard(epoch);
    // settings before the first tree: a changed fts_configs list is applied while the copy is still empty
    await this.metaOnce(true);
    this.guard(epoch);
    const ids = await this.d.store.eligibleRecords();
    for (const part of chunks(ids, PUBLISH_BATCH)) {
      this.guard(epoch);
      await this.publishRecords(part);
    }
    for (const part of chunks(await this.d.store.eligibleLinks(), 500)) {
      this.guard(epoch);
      await this.publishLinks(part);
    }
    for (const part of chunks(await this.d.store.externalPeople(), 1000)) {
      this.guard(epoch);
      await this.publishRefs("person", part);
    }
    // spaces of the copy that no tree brought: an open project before its first record (calls.md 15); after an
    // upgrade, a copy turned on again or an empty edge database they are there before the reconciler compares
    for (const part of chunks(await this.d.store.liveSpaces(), 1000)) {
      this.guard(epoch);
      await this.publishRefs("space", part);
    }
    this.guard(epoch);
    await this.projectionOnce(true);
    await this.metaOnce(true);
    this.guard(epoch);
    this.fullSyncDone = true;
    this.fullSyncAt = new Date(this.now());
    // last_full_sync_at signals the reconciler: it runs a light reconcile (edge inventory → revoke extras) over this sync,
    // and only after its clean result the first watermark goes (watermarkOnce)
    await this.statusOnce();
    this.d.log("info", "full_sync_done", { count: ids.length, ms: this.now() - t0 });
    await this.watermarkOnce();
  }

  // ---------------------------------------------------------------- 1. revoke
  /** One pass of the revoke lane over both databases; the number of rows sent. */
  async revokeOnce(): Promise<number> {
    if (!this.on && !this.revokeLane) return 0;
    let total = 0, full = false;
    for (const db of ["control", "open"] as Db[]) {
      const n = await this.d.store.revokeBatch(db, REVOKE_BATCH, async (rows, batchId) => {
        await this.sendRevoke(await this.revokeItems(db, rows), batchId);
      });
      total += n;
      if (n >= REVOKE_BATCH) full = true;
    }
    // another pass at once only if at least one database gave a full batch (else the queue is drained)
    this.revokeFull = full;
    return total;
  }

  /** /v1/revoke batches in bridge bounds (≤ 2000 items, body ≤ 1 MiB); the first carries the batch_id of queue rows. */
  private async sendRevoke(items: RevokeItem[], batchId: string): Promise<void> {
    if (!items.length) return;
    const b = this.bridge();
    let part: RevokeItem[] = [], size = 0, first = true;
    const flush = async (): Promise<void> => {
      if (!part.length) return;
      await b.revoke(part, first ? batchId : b.batchId());
      first = false;
      part = [];
      size = 0;
    };
    for (const it of items) {
      const n = Buffer.byteLength(JSON.stringify(it)) + 1;
      if (part.length && (part.length >= REVOKE_ITEMS_MAX || size + n > REVOKE_BYTES_MAX)) await flush();
      part.push(it);
      size += n;
    }
    await flush();
  }

  // ---------------------------------------------------------------- 1a. sign-in links
  /** The anchors let this exporter make the call login_links (an edge without it cannot take the rows). */
  private linksAllowed(): boolean {
    return !!this.d.anchors?.calls?.includes("login_links");
  }

  /**
   * How sign-in links reach the edge: ok; not_allowed (the anchors do not allow the call: rows wait); refused (the bridge
   * or the edge refused a link: it is sent again with a back-off); failing (the calls have failed for LINKS_STUCK_MS
   * while rows wait).
   */
  linksDelivery(): "ok" | "not_allowed" | "refused" | "failing" {
    if (!this.linksAllowed()) return "not_allowed";
    if (this.linksRefused.size) return "refused";
    return this.linksFailingSince !== null && this.now() - this.linksFailingSince >= LINKS_STUCK_MS ? "failing" : "ok";
  }

  /** A link the bridge or the edge refused: kept pending, sent again after a back-off that grows while its generation stays. */
  private linkRefused(r: LoginLink, code: string): void {
    const prev = this.linksRefused.get(r.link_id);
    const attempts = prev && prev.generation === r.generation ? prev.attempts + 1 : 1;
    const wait = Math.min(LINKS_RETRY_MIN_MS * 2 ** (attempts - 1), LINKS_RETRY_MAX_MS);
    this.linksRefused.set(r.link_id, { code, generation: r.generation, attempts, nextAt: this.now() + wait });
    this.d.log("error", "login_link_refused", { link_id: r.link_id, error_code: code, attempts, retry_in_ms: wait });
  }

  /**
   * Refused links whose back-off is not over and whose row has not changed since: the lane pass leaves their rows
   * pending and does not send them. A newer generation is sent at once; a link no longer in the view is forgotten.
   */
  private async linksHeld(): Promise<string[]> {
    if (!this.linksRefused.size) return [];
    const now = this.now();
    const current = new Map((await this.d.store.loginLinks!([...this.linksRefused.keys()])).map((r) => [r.link_id, r.generation]));
    const held: string[] = [];
    for (const [id, e] of this.linksRefused) {
      const g = current.get(id);
      if (g === undefined) this.linksRefused.delete(id);
      else if (g <= e.generation && now < e.nextAt) held.push(id);
    }
    return held;
  }

  /**
   * One pass over the login_link rows of the revoke lane (links.md, section 12), in a transaction of its own: a refused
   * or failed call never holds a revocation of a connection, a session or a record. The current row of each link is
   * read when sent. Not allowed by the anchors: the rows stay pending (they go when the anchors allow the call) and the
   * service log gets an error at most once an hour while rows wait.
   */
  async linksOnce(): Promise<number> {
    this.linksFull = false;
    if ((!this.on && !this.revokeLane) || !this.d.store.loginLinkBatch || !this.d.store.loginLinks) return 0;
    if (!this.linksAllowed()) {
      const { pending } = (await this.d.store.loginLinkLag?.()) ?? { pending: 0 };
      if (pending > 0 && this.now() - this.linksWarnedAt >= LINKS_WARN_EVERY_MS) {
        this.linksWarnedAt = this.now();
        this.d.log("error", "login_links_not_allowed", { pending });
      }
      return 0;
    }
    const held = await this.linksHeld();
    const sent = new Set<string>();
    let n: number;
    try {
      n = await this.d.store.loginLinkBatch(LOGIN_LINKS_BATCH, async (ids) => {
        ids.forEach((id) => sent.add(id));
        return (await this.sendLinkRows(ids)).refused;
      }, held);
      // a refused link with no row in the lane (refused in a full sync) whose back-off is over: sent from here
      const due = [...this.linksRefused.keys()].filter((id) => !held.includes(id) && !sent.has(id));
      if (due.length) await this.sendLinkRows(due);
    } catch (e) {
      this.linksFailingSince ??= this.now();
      throw e;
    }
    this.linksFailingSince = null;
    this.linksFull = n >= LOGIN_LINKS_BATCH;
    return n;
  }

  /** Every link (the full sync); not allowed by the anchors — an error in the log, nothing sent. */
  async sendLoginLinks(ids: string[] | null): Promise<number> {
    if (!this.d.store.loginLinks) return 0;
    if (!this.linksAllowed()) {
      this.linksWarnedAt = this.now();
      this.d.log("error", "login_links_not_allowed", { pending: (await this.d.store.loginLinkLag?.())?.pending ?? 0 });
      return 0;
    }
    return (await this.sendLinkRows(ids)).count;
  }

  /**
   * The rows by login_links in parts. A part the bridge refuses as malformed (400, 422) is sent again row by row. A link
   * the bridge refuses, or the edge names under refused in its answer, is not delivered: it is named at error level and
   * in the export status, its lane row stays pending and it is sent again after a back-off (linkRefused), until it is
   * applied or a newer generation of it is. Any other failure throws: the rows stay pending.
   */
  private async sendLinkRows(ids: string[] | null): Promise<{ count: number; refused: string[] }> {
    const rows = await this.d.store.loginLinks!(ids);
    const b = this.bridge();
    const refusal = (e: unknown): boolean => e instanceof BridgeError && (e.status === 400 || e.status === 422);
    const refused: string[] = [];
    const settle = (part: LoginLink[], answer: LoginLinksResult) => {
      const bad = new Map((answer?.refused ?? []).map((x) => [x.link_id, x.problem]));
      for (const r of part) {
        if (bad.has(r.link_id)) { this.linkRefused(r, `edge_${bad.get(r.link_id)}`.slice(0, 64)); refused.push(r.link_id); }
        else this.linksRefused.delete(r.link_id);
      }
    };
    for (const part of chunks(rows, LOGIN_LINKS_BATCH)) {
      try {
        settle(part, await b.loginLinks(part));
      } catch (e) {
        if (!refusal(e)) throw e;
        for (const r of part) {
          try {
            settle([r], await b.loginLinks([r]));
          } catch (e1) {
            if (!refusal(e1)) throw e1;
            this.linkRefused(r, errorCode(e1));
            refused.push(r.link_id);
          }
        }
      }
    }
    return { count: rows.length, refused };
  }

  /** RevokeItem of one database rows: revoke generation = the edge_revoke_mark tombstone (above any issued publication). */
  async revokeItems(db: Db, rows: PendingRow[]): Promise<RevokeItem[]> {
    const out: RevokeItem[] = [];
    // by kind and reason: one function per group
    const groups = new Map<string, { type: string; markKind: string | null; reason: string; sticky: boolean; rows: PendingRow[] }>();
    for (const r of rows) {
      let type = r.kind, markKind: string | null = r.kind, sticky = false;
      if (db === "open") {
        if (r.kind === "record") sticky = STICKY_REASONS.has(r.reason);
        else if (r.kind === "link_detail") { type = "link"; markKind = "link"; }
        else if (r.kind === "original") { type = "original"; markKind = "record"; }
      } else if (r.kind === "person_access") {
        type = "person_projection";
        markKind = r.item?.external_access_off === true ? "person" : null;
      } else if (!["record", "link", "space", "person", "entity"].includes(r.kind)) {
        // connection, client and session revocations: the item as queued, without an inside generation
        markKind = null;
        type = typeof r.item?.type === "string" ? (r.item.type as string) : r.kind;
      }
      const key = `${type}|${markKind}|${r.reason}|${sticky}`;
      const g = groups.get(key) ?? { type, markKind, reason: r.reason, sticky, rows: [] };
      g.rows.push(r);
      groups.set(key, g);
    }
    if (db === "control") {
      // narrowing a record in memory_control (hold, move, curators) closes its descendants too: the gate checks the
      // ancestor chain (chain), and nobody queued rows for the descendants in memory_control
      const heads = uniq(rows.filter((r) => r.kind === "record").map((r) => r.id));
      if (heads.length) {
        const own = new Set(heads);
        const extra = (await this.d.store.descendants(heads)).filter((id) => !own.has(id));
        if (extra.length) {
          const tombs = await this.d.store.revokeMark("record", extra, ANCESTOR_REASON, false);
          for (const id of extra) {
            const item: RevokeItem = { type: "record", id, reason: ANCESTOR_REASON };
            const g = tombs.get(id);
            if (typeof g === "number") item.generation = g;
            out.push(item);
          }
        }
      }
    }
    for (const g of groups.values()) {
      const tombs = g.markKind ? await this.d.store.revokeMark(g.markKind, uniq(g.rows.map((r) => r.id)), g.reason, g.sticky) : new Map<string, number>();
      const keep = g.type === "person_projection"
        ? await this.d.store.projectionKeep(g.rows.filter((r) => r.item?.external_access_off !== true).map((r) => r.id))
        : new Map<string, string[]>();
      for (const r of g.rows) {
        const it = r.item ?? {};
        const item: RevokeItem = { type: g.type as RevokeItem["type"], id: typeof it.id === "string" ? it.id : r.id, reason: r.reason };
        const gens = [tombs.get(r.id), typeof it.generation === "number" ? it.generation : undefined].filter((x): x is number => typeof x === "number");
        if (gens.length) item.generation = Math.max(...gens);
        if (typeof it.before === "string") item.before = it.before;
        // disabling "Access from outside" also arrives as a person item (person_login, edge_revoke_person_do): the edge
        // removes the login, mail and "Access from outside" from the card
        if (g.type === "person" && it.external_access_off === true) item.external_access_off = true;
        if (g.type === "person_projection") {
          if (it.external_access_off === true) item.external_access_off = true;
          else {
            const now = keep.get(r.id) ?? [];
            const asked = Array.isArray(it.keep) ? new Set((it.keep as unknown[]).map(String)) : null;
            item.keep = asked ? now.filter((s) => asked.has(s)) : now;
          }
        }
        out.push(item);
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- 2–3. publication
  /** One pass of the publication lane over both databases; the number of rows. */
  async publishOnce(): Promise<number> {
    if (!this.on) return 0;
    let total = 0;
    for (const db of ["control", "open"] as Db[]) {
      const got = await this.d.store.takePublish(db, PUBLISH_BATCH, [...this.inflight[db]]);
      if (!got) continue;
      this.inflight[db].add(got.batchId);
      try {
        await this.handlePublish(got.rows);
        await this.d.store.finishPublish(db, got.batchId);
      } finally {
        // a good batch is closed; a failed one is open again to the next pass (rows with this batch_id are taken anew)
        this.inflight[db].delete(got.batchId);
      }
      total += got.rows.length;
    }
    return total;
  }

  async handlePublish(rows: PendingRow[]): Promise<void> {
    const records: string[] = [], links: string[] = [], heads: string[] = [];
    const refs: Record<"space" | "person" | "entity", string[]> = { space: [], person: [], entity: [] };
    for (const r of rows) {
      // a record row from memory_control (hold lifted, move to open, curators): the record with its descendants
      if (r.kind === "record" && r.db === "control") heads.push(r.id);
      else if (r.kind === "record" || r.kind === "original") records.push(r.id);
      else if (r.kind === "link" || r.kind === "link_detail") links.push(r.id);
      else if (r.kind === "space" || r.kind === "person" || r.kind === "entity") refs[r.kind].push(r.id);
      else if (r.kind === "projection") this.projectionWanted = true;
      else if (r.kind === "meta") this.lastMetaAt = -Infinity;
    }
    if (heads.length) records.push(...(await this.d.store.descendants(uniq(heads))));
    for (const part of chunks(uniq(records), PUBLISH_BATCH)) await this.publishRecords(part);
    await this.publishLinks(uniq(links));
    for (const k of ["space", "person", "entity"] as const) await this.publishRefs(k, uniq(refs[k]));
    if (this.projectionWanted) await this.projectionOnce(false);
    if (this.lastMetaAt === -Infinity) await this.metaOnce(true);
  }

  /** Records with a tree by invariant I1: issue → read → recheck → send → confirm. */
  async publishRecords(ids: string[]): Promise<{ applied: string[]; removed: string[] }> {
    if (!ids.length) return { applied: [], removed: [] };
    const s = this.d.store;
    const claims = await s.gateClaim(ids);
    // canaries never go out, neither as a tree nor as a removal: a decoy id must never be on the edge
    const bad = claims.filter((c) => !c.ok && c.why !== "canary").map((c) => c.id);
    const claimed = claims.filter((c) => c.ok && c.gen !== null);
    const read = await s.readTrees(claimed.map((c) => c.id));
    const byId = new Map(read.trees.map((r) => [String(r.id), r]));
    const present = claimed.filter((c) => byId.has(c.id));
    for (const c of claimed) if (!byId.has(c.id)) bad.push(c.id);
    const info = await s.treeControlInfo(present.map((c) => c.id), uniq(present.map((c) => String(byId.get(c.id)!.space_id))));
    const ents = await s.refClaim("entity", uniq(present.flatMap((c) => read.entityRefs.get(c.id) ?? [])));
    const entOk = new Set(ents.filter((e) => e.ok).map((e) => e.id));
    const built: { tree: Tree; chain: string[] }[] = [];
    for (const c of present) {
      const r = byId.get(c.id)!;
      const slug = info.slugs.get(String(r.space_id));
      if (!slug) {
        bad.push(c.id);
        continue;
      }
      try {
        const content = read.content.get(c.id);
        const tree: Tree = {
          record: recordOf(r, recordPath(slug, String(r.type), r.occurred_at as Date | string, c.id), info.orgReview.get(c.id) ?? null),
          content: content ? contentOf(content) : null,
          chunks: (read.chunks.get(c.id) ?? []).map(chunkOf),
          placements: uniq(read.placements.get(c.id) ?? []).sort(),
          people: uniq(read.people.get(c.id) ?? []).sort(),
          entities: uniq((read.entityRefs.get(c.id) ?? []).filter((e) => entOk.has(e))).sort(),
          generation: c.gen!,
        };
        built.push({ tree, chain: read.chain.get(c.id) ?? [] });
      } catch (e) {
        if (!(e instanceof WhitelistViolation)) throw e;
        // the record does not go; the queue row is closed: a retry would give the same error
        this.whitelistHit();
        this.d.log("error", "export_whitelist_violation", { kind: e.kind, key: e.field, record_id: c.id });
      }
    }
    await this.canaryCheck(JSON.stringify(built.map((b) => b.tree)));
    const rc = await s.recheck(built.map((b) => ({ id: b.tree.record.id, gen: b.tree.generation, chain: b.chain })));
    const send: Tree[] = [];
    built.forEach((b, i) => {
      if (rc[i]?.ok) send.push(b.tree);
      else if (rc[i] && rc[i]!.why !== "c6" && rc[i]!.why !== "canary") bad.push(b.tree.record.id);
    });
    const applied = await this.sendTrees(send);
    const gen = new Map(send.map((t) => [t.record.id, t.generation]));
    await s.markExported(applied.map((id) => ({ id, gen: gen.get(id)! })));
    const done = send.filter((t) => applied.includes(t.record.id));
    await this.publishRefs("space", uniq(done.flatMap((t) => [t.record.space_id, ...t.placements])));
    await this.publishRefs("person", uniq(done.flatMap((t) => [t.record.owner_id, ...t.people])));
    await this.publishRefs("entity", uniq(done.flatMap((t) => t.entities)));
    await this.sendOriginals(done.filter((t) => t.record.agent_file).map((t) => ({ id: t.record.id, gen: t.generation })));
    const removed = await this.removeRefs("record", uniq(bad), "gate_closed");
    return { applied, removed };
  }

  /** Whitelist breach: time and counter go to last_result; the reconciler raises the alarm in the audit log. */
  private whitelistHit(): void {
    this.whitelistViolationAt = this.now();
    this.whitelistViolations++;
  }

  /** A canary marker in a batch: the batch does not go, the switch canary_pre_send and turning off. */
  private async canaryCheck(text: string): Promise<void> {
    const hits = canaryHits(text, await this.d.store.canaryHashes());
    if (!hits) return;
    this.d.log("error", "canary_pre_send", { count: hits });
    await this.d.store.kill("canary_pre_send");
    await this.disable("killed");
    throw new ExportStopped();
  }

  private async sendTrees(trees: Tree[]): Promise<string[]> {
    const applied: string[] = [];
    let part: Tree[] = [], size = 0;
    const flush = async (): Promise<void> => {
      if (!part.length) return;
      const res = await this.bridge().trees(part);
      applied.push(...res.applied);
      part = [];
      size = 0;
    };
    for (const t of trees) {
      const n = Buffer.byteLength(JSON.stringify(t));
      if (part.length && size + n > TREES_MAX_BYTES) await flush();
      part.push(t);
      size += n;
    }
    await flush();
    return applied;
  }

  /** Originals: only if there is a source, agents are allowed and not over edge.originals_max_mib. */
  private async sendOriginals(items: { id: string; gen: number }[]): Promise<void> {
    if (!items.length) return;
    if (!this.d.originals) {
      this.once("originals_source_missing", "info");
      return;
    }
    const bound = this.d.bounds.originals_max_mib;
    const hi = Array.isArray(bound) && typeof bound[1] === "number" ? bound[1] : 20;
    const maxBytes = Math.min(this.settingsNow?.int("edge.originals_max_mib") ?? 20, hi) * 1024 * 1024;
    const meta = await this.d.store.originalsOf(items.map((i) => i.id));
    for (const it of items) {
      const m = meta.get(it.id);
      if (!m || m.bytes > maxBytes) continue;
      try {
        const data = await this.d.originals.get(m.key, maxBytes);
        await this.bridge().putOriginal(it.id, it.gen, data, m.mime);
      } catch (e) {
        this.d.log("warn", "original_put_failed", { record_id: it.id, error_code: errorCode(e) });
      }
    }
  }

  /** Remove from the edge without hurry (publication lane): inside tombstone, then /v1/remove (or /v1/links/remove). */
  private async removeRefs(kind: "record" | "space" | "person" | "entity" | "link", ids: string[], reason: string): Promise<string[]> {
    if (!ids.length) return [];
    const tombs = await this.d.store.revokeMark(kind, ids, reason, false);
    const items = ids.filter((id) => tombs.has(id));
    for (const part of chunks(items, REMOVE_CHUNK)) {
      if (kind === "link") await this.bridge().linksRemove(part.map((id) => ({ id, generation: tombs.get(id)! })));
      else await this.bridge().remove(part.map((id): RemoveItem => ({ type: kind, id, generation: tombs.get(id)!, reason })));
    }
    return items;
  }

  /** Links: both ends passed the gate of control (the view) and of the open database (v_edge_gate); details from it. */
  async publishLinks(ids: string[]): Promise<void> {
    if (!ids.length) return;
    const s = this.d.store;
    const claims = await s.refClaim("link", ids);
    const okc = claims.filter((c) => c.ok && c.gen !== null);
    const { ctl, detail, endsOk } = await s.readLinks(okc.map((c) => c.id));
    const links: EdgeLink[] = [];
    const bad = claims.filter((c) => !c.ok).map((c) => c.id);
    for (const c of okc) {
      const k = ctl.get(c.id);
      if (!k || !endsOk.has(String(k.src_id)) || !endsOk.has(String(k.dst_id))) {
        bad.push(c.id);
        continue;
      }
      try {
        links.push(linkOf(k, detail.get(c.id) ?? null, c.gen!));
      } catch (e) {
        if (!(e instanceof WhitelistViolation)) throw e;
        this.whitelistHit();
        this.d.log("error", "export_whitelist_violation", { kind: e.kind, key: e.field });
      }
    }
    await this.canaryCheck(JSON.stringify(links));
    const rc = await s.recheck(links.map((l) => ({ kind: "link", id: l.id, gen: l.generation })));
    const send = links.filter((_, i) => rc[i]?.ok);
    links.forEach((l, i) => { if (rc[i] && !rc[i]!.ok && rc[i]!.why !== "c6") bad.push(l.id); });
    for (const part of chunks(send, 1000)) {
      const res = await this.bridge().links(part);
      const gen = new Map(part.map((l) => [l.id, l.generation]));
      await s.markExported(res.applied.map((id) => ({ kind: "link", id, gen: gen.get(id)! })));
    }
    await this.removeRefs("link", uniq(bad), "link_down");
  }

  /** Directory (spaces, people, entities): issue a generation, a row from the view, recheck, send. */
  async publishRefs(kind: "space" | "person" | "entity", ids: string[]): Promise<void> {
    if (!ids.length) return;
    const s = this.d.store;
    const claims = await s.refClaim(kind, ids);
    const okc = claims.filter((c) => c.ok && c.gen !== null);
    const rows = await s.readRefs(kind, okc.map((c) => c.id));
    const bad = claims.filter((c) => !c.ok).map((c) => c.id);
    const out: { id: string; gen: number; row: EdgeSpace | EdgePerson | EdgeEntity }[] = [];
    for (const c of okc) {
      const r = rows.get(c.id);
      if (!r) {
        bad.push(c.id);
        continue;
      }
      try {
        out.push({ id: c.id, gen: c.gen!, row: kind === "space" ? spaceOf(r, c.gen!) : kind === "person" ? personOf(r, c.gen!) : entityOf(r, c.gen!) });
      } catch (e) {
        if (!(e instanceof WhitelistViolation)) throw e;
        this.whitelistHit();
        this.d.log("error", "export_whitelist_violation", { kind: e.kind, key: e.field });
      }
    }
    await this.canaryCheck(JSON.stringify(out.map((o) => o.row)));
    const rc = await s.recheck(out.map((o) => ({ kind, id: o.id, gen: o.gen })));
    const send = out.filter((_, i) => rc[i]?.ok);
    out.forEach((o, i) => { if (rc[i] && !rc[i]!.ok && rc[i]!.why !== "c6") bad.push(o.id); });
    for (const part of chunks(send, 1000)) {
      const res = await this.bridge().refs(REF_PLURAL[kind], part.map((o) => o.row) as never[]);
      if (res.applied > 0) {
        const stale = new Set(res.skipped_stale);
        await s.markExported(part.filter((o) => !stale.has(o.id)).map((o) => ({ kind, id: o.id, gen: o.gen })));
      }
    }
    await this.removeRefs(kind, uniq(bad), `${kind}_down`);
  }

  // ---------------------------------------------------------------- 4. projection
  /** Full projection replace: by the term edge.projection_refresh_sec, on a projection row at most once per 10 s. */
  async projectionOnce(force: boolean): Promise<boolean> {
    if (!this.on) return false;
    const now = this.now();
    const refresh = (this.settingsNow?.int("edge.projection_refresh_sec") ?? 300) * 1000;
    const due = force || now - this.lastProjectionAt >= refresh || (this.projectionWanted && now - this.lastProjectionAt >= INTERVAL.projectionMin);
    if (!due) return false;
    const b = this.bridge();
    const { txid } = await b.projectionBegin();          // before reading the snapshot
    const rows = (await this.d.store.projectionSnapshot()).map(projectionRowOf);
    const version = Math.max(this.projectionVersion + 1, Math.floor(this.now() * 1000));
    let seq = 0;
    for (const part of chunks(rows, PROJECTION_CHUNK_ROWS)) await b.projectionChunk(txid, seq++, part);
    await b.projectionCommit({ txid, version, ...projectionSha256(rows) });
    this.projectionVersion = version;
    this.lastProjectionAt = now;
    this.projectionWanted = false;
    return true;
  }

  // ---------------------------------------------------------------- 5. settings
  async metaOnce(force: boolean): Promise<boolean> {
    if (!this.on) return false;
    const now = this.now();
    if (!force && now - this.lastMetaAt < INTERVAL.meta) return false;
    const rows = await this.d.store.metaSettings();
    let raw: Record<string, unknown> = {};
    let version = 1;
    for (const r of rows) {
      if (!(r.key in raw)) raw[r.key] = r.value;
      version = Math.max(version, r.version);
    }
    ({ raw, version } = await meta1e(this.d.store, this.instanceId, raw, version));   // sign-in pause and disabled clients
    // second-factor mode and grace period, not weaker than the floor of its own edge anchors
    const f1 = await meta1f(this.d.store, this.instanceId, raw, version, this.d.anchors?.mfaModeMin ?? "off");
    ({ raw, version } = f1);
    this.noteFloorUnrecorded(f1.unrecorded ?? null, now);
    const fts = await this.appliedFtsConfigs();
    if (fts) raw.fts_configs = fts;
    const { settings, outOfBounds } = clampEdgeMeta(raw, this.d.bounds);
    for (const o of outOfBounds) this.d.log("warn", "meta_out_of_bounds", { key: o.key, reason: o.reason });
    // version by commit order: changed content goes higher; the edge on a newer version (restart): higher again
    version = this.metaOrder.next(version, settings);
    const again = this.metaOrder.retry(version, (await this.bridge().meta({ version, settings })).version);
    if (again !== null) await this.bridge().meta({ version: (version = again), settings });
    this.metaOrder.sent(version, settings);
    this.lastMetaAt = now;
    return true;
  }

  /**
   * The applied full-text configurations of the open records for the edge, or null: the key is then left out and the
   * edge keeps the list it has. A read error or a value out of form is logged, it does not hold the other settings back.
   */
  private async appliedFtsConfigs(): Promise<string[] | null> {
    if (!this.d.store.ftsConfigs) return null;
    let v: unknown;
    try {
      v = await this.d.store.ftsConfigs();
    } catch (e) {
      this.d.log("warn", "fts_configs_unread", { error_code: errorCode(e) });
      return null;
    }
    if (v === null || v === undefined) return null;
    if (!Array.isArray(v) || !v.length || ftsConfigsSettingProblem(v) !== null) {
      this.d.log("warn", "fts_configs_invalid", {});
      return null;
    }
    return [...(v as string[])];
  }

  /**
   * Anchor floor above the stored mode: warn mfa_floor_unrecorded when it appears and changes, while it holds once per
   * 10 minutes; once written: an info line. authcheck raises the hourly alarm (same code); here only the service log.
   */
  private noteFloorUnrecorded(u: MfaFloorUnrecorded | null, now: number): void {
    if (!u) {
      if (this.floorWarned) this.d.log("info", "mfa_floor_recorded");
      this.floorWarned = null;
      return;
    }
    const key = `${u.from ?? "none"}>${u.to}`;
    if (this.floorWarned?.key === key && now - this.floorWarned.at < FLOOR_WARN_EVERY_MS) return;
    this.floorWarned = { key, at: now };
    this.d.log("warn", "mfa_floor_unrecorded", { from: u.from, to: u.to });
  }

  // ---------------------------------------------------------------- 6. watermark
  async watermarkOnce(): Promise<boolean> {
    if (!this.on || !this.fullSyncDone) return false;
    const epoch = this.epoch;
    if (!this.sweepDone) {
      // the step "edge inventory → revoke extras" is done by the reconciler: wait for its clean result over this full sync
      this.sweepDone = sweepClean(await this.d.store.sweepResult(), this.fullSyncAt?.getTime() ?? null);
      if (!this.sweepDone) {
        if (this.awaitLoggedEpoch !== epoch) {
          this.awaitLoggedEpoch = epoch;
          this.d.log("info", "awaiting_reconcile");
        }
        return false;
      }
    }
    return this.serial(async () => {
      // switch or turn-off between the check and the mark queue: the "enabled" mark does not go after "disabled"
      if (!this.on || !this.fullSyncDone || !this.sweepDone || this.epoch !== epoch) return false;
      const t0 = this.now();
      const { ageMs } = await this.d.store.revokeAge();
      const sentAt = this.nextSentAt();
      this.edgeMaybeEnabled = true;
      // age at sending: the measure in the database plus the time from the measure to sending
      const r = await this.bridge().watermark({ age_ms: Math.max(0, Math.round(ageMs + (this.lastSentAt - t0))), sent_at: sentAt, enabled: true });
      if (!r.applied) {
        this.rejected(true);
        return false;
      }
      this.watermarkSentAt = new Date(sentAt);
      return true;
    });
  }

  // ---------------------------------------------------------------- 7. status
  async statusOnce(): Promise<void> {
    // status_at: the queue measure time: all queued for revoke earlier (status_at − revoke_age_ms) the edge confirmed
    const at = this.now();
    const { ageMs, pending } = await this.d.store.revokeAge();
    const pub = await this.d.store.publishPending();
    const links = (await this.d.store.loginLinkLag?.()) ?? { ageMs: 0, pending: 0 };
    await this.d.store.writeStatus({
      watermarkSentAt: this.watermarkSentAt, revokeAgeMs: pending ? ageMs : 0, revokePending: pending, publishPending: pub, fullSyncAt: this.fullSyncAt,
      result: {
        state: this.on ? "on" : "off", full_sync_done: this.fullSyncDone, error_code: this.lastError, status_at: new Date(at).toISOString(),
        sweep: this.on && this.fullSyncDone ? (this.sweepDone ? "done" : "waiting") : null, revoke_lane: this.revokeLane,
        whitelist_violation_at: this.whitelistViolationAt === null ? null : new Date(this.whitelistViolationAt).toISOString(),
        whitelist_violations: this.whitelistViolations,
        links: { delivery: this.linksDelivery(), pending: links.pending, age_ms: links.pending ? links.ageMs : 0,
                 refused: [...this.linksRefused.keys()].slice(0, LINKS_REFUSED_SHOWN), refused_count: this.linksRefused.size,
                 failing_since: this.linksFailingSince === null ? null : new Date(this.linksFailingSince).toISOString() },
      },
    });
    const warn = (this.settingsNow?.int("edge.revoke_lag_warn_sec") ?? 30) * 1000;
    if (this.on && ageMs > warn) this.d.log("warn", "revoke_lag_warn", { age_ms: ageMs, pending });
  }

  async heartbeatOnce(): Promise<void> {
    await this.d.store.heartbeat(VERSION, this.runMode(), { on: this.on, full_sync_done: this.fullSyncDone, links_delivery: this.linksDelivery(),
      anchors_serial: this.d.anchors?.serial ?? null, anchors_root_sha256: this.d.anchors?.rootSha256 ?? null }, this.instanceId);
  }

  /** All loops until stop. */
  async run(signal: AbortSignal): Promise<void> {
    const err = (name: string) => (e: unknown): void => {
      if (e instanceof ExportStopped) return;
      this.lastError = errorCode(e);
      this.d.log("warn", `${name}_failed`, { error_code: errorCode(e) });
    };
    const loops = [
      runLoop(() => this.checkEnabled(), { intervalMs: INTERVAL.enable, waker: this.wake.enable, signal, onError: err("enable") }),
      runLoop(() => this.revokeOnce(), { intervalMs: INTERVAL.revoke, waker: this.wake.revoke, signal, again: () => this.revokeFull, onError: err("revoke") }),
      runLoop(() => this.linksOnce(), { intervalMs: INTERVAL.revoke, waker: this.wake.links, signal, again: () => this.linksFull, onError: err("links") }),
      runLoop(() => (this.fullSyncDone ? this.publishOnce() : Promise.resolve(0)), { intervalMs: INTERVAL.publish, waker: this.wake.publish, signal,
                                                                                    again: (n) => (n as number) > 0, onError: err("publish") }),
      runLoop(async () => { if (this.fullSyncDone) { await this.projectionOnce(false); await this.metaOnce(false); } }, { intervalMs: 1_000, signal, onError: err("refresh") }),
      runLoop(() => this.watermarkOnce(), { intervalMs: INTERVAL.watermark, signal, onError: err("watermark") }),
      runLoop(() => this.statusOnce(), { intervalMs: INTERVAL.status, signal, onError: err("status") }),
      runLoop(() => this.heartbeatOnce(), { intervalMs: INTERVAL.heartbeat, signal, onError: err("heartbeat") }),
      runLoop(() => (this.on ? this.d.store.gc() : Promise.resolve()), { intervalMs: INTERVAL.gc, signal, onError: err("gc") }),
    ];
    await Promise.all(loops);
    this.bridgeInst?.close();
  }
}

export interface MainDeps extends BootDeps {
  signal?: AbortSignal;
}

/** Resolves once the signal is set, at once when it is set already. */
function aborted(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) resolve();
    else signal.addEventListener("abort", () => resolve(), { once: true });
  });
}

export async function main(deps: MainDeps = {}): Promise<number> {
  const b = boot(PROCESS, ROLE, deps);
  if (!b.ok) return b.exitCode;
  const { log, config, credsDir, anchors, password } = b.boot;
  const pools: pg.Pool[] = [];
  const pool = (name: "control" | "open"): pg.Pool => {
    const p = makePool({ host: config.pg.host, port: config.pg.port, database: `memory_${name}`, user: ROLE, password, max: poolMax("exporter", name), application: PROCESS }, log);
    pools.push(p);
    return p;
  };
  const control = pool("control"), open = pool("open");
  const key = s3ReadKey(credsDir);
  const originals = config.originals && key ? s3OriginalsSource({ ...config.originals, ...key }) : null;
  const exporter = new Exporter({ store: new PgExportStore(control, open), makeBridge: b.boot.makeBridge, settings: () => readInnerSettings(control), log,
                                  bounds: anchors.bounds, originals, anchors: { serial: anchors.serial, rootSha256: anchors.rootSha256, mfaModeMin: anchors.mfaModeMin,
                                                                             calls: anchors.clientCalls?.[PROCESS] ?? [] } });
  const signal = deps.signal ?? stopSignal();
  const base = { host: config.pg.host, port: config.pg.port, user: ROLE, password, application: PROCESS };
  const onNotify = (ch: string): void => {
    if (ch === "edge_outbox_revoke") { exporter.wake.revoke.wake(); exporter.wake.links.wake(); }
    else if (ch === "edge_outbox_publish") exporter.wake.publish.wake();
    else if (ch === "edge_kill") exporter.wake.enable.wake();
  };
  const listeners = [
    new Listener({ ...base, database: "memory_control" }, ["edge_outbox_revoke", "edge_outbox_publish", "edge_kill"], onNotify, log),
    new Listener({ ...base, database: "memory_open" }, ["edge_outbox_revoke", "edge_outbox_publish"], onNotify, log),
  ];
  let keepListening: ReturnType<typeof setInterval> | undefined;
  try {
    // The reconnect timer is set before the first starts: how soon a subscription that failed at its first start is
    // tried again does not depend on how long the other listener takes to start. A tick that finds a start under way
    // returns at once. The first starts end early on a shutdown signal. The finally block clears the timer and stops
    // the listeners, which ends a start in progress and waits for its close, so a first start that rejects leaves no
    // timer behind. The exporter's loops start once the first starts have resolved.
    keepListening = setInterval(() => { for (const l of listeners) void l.poll(); }, 5_000);
    const started = Promise.all(listeners.map((l) => l.start())).then(() => "started" as const);
    if (await Promise.race([started, aborted(signal).then(() => "stopped" as const)]) === "started") {
      await exporter.run(signal);
    }
  } finally {
    clearInterval(keepListening);
    await Promise.all(listeners.map((l) => l.stop()));
    await Promise.all(pools.map((p) => p.end().catch(() => undefined)));
  }
  return 0;
}

if (isMainModule(import.meta.url)) main().then((code) => { process.exitCode = code; });
