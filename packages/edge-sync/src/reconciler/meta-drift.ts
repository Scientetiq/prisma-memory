// Edge settings reconcile: whether the switches that memory sets match on the edge: disabled
// programs (disabled_clients) and sign-in pause (login_paused_until). The exporter sends them in edge_meta each minute
// (exporter/meta-1e.ts); a captured or broken edge may "forget" them: then a disabled program signs in again.
// Every META_CHECK_EVERY_MS the reconciler reads the bridge meta inventory (GET /v1/inventory?kind=meta, edge function
// edge_inventory_meta: key, version, SHA-256 of the jsonb value text) and compares hashes with expected inside values:
//   - disabled_clients: the raw value of edge.disabled_clients, normalized as the exporter does (normalizeDisabledClients);
//   - login_paused_until: the sign-in pause term from auth_pause by the same query as the exporter (SQL_LOGIN_PAUSE).
// No key on the edge equals null or an empty list: an edge without the key disables nothing, and the empty expected matches.
// Divergence two passes in a row (in between the exporter manages to resend the edit): alarm meta_drift (high, reason:
// the first diverged key, count: how many keys), at most once per 15 minutes until it matches. No reconcile while
// the reconciler is not active (export off, no full sync) and with the switch (the exporter then sends no settings).
// A bridge or database failure: a service log line, no effect on the main reconcile. But it is not silent: a failure
// of META_FAIL_STRIKES passes in a row (15 minutes: edge_inventory_meta missing, rolled back by an e01 rollback or removed,
// the bridge answers errors) raises the same meta_drift alarm, reason check_failed, count: passes in a row; lifted only
// by a good reconcile without divergence.
import { createHash } from "node:crypto";
import { pgJsonText } from "@memory/wire/common";
import { normalizeDisabledClients, type LoginPause } from "../exporter/meta-1e.ts";
import { inventoryAll, type Bridge } from "../lib/bridge-client.ts";
import { errorCode, type Log } from "../lib/log.ts";

/** edge_meta keys that are reconciled (the memory switches). */
export const META_DRIFT_KEYS = ["disabled_clients", "login_paused_until"] as const;
export type MetaDriftKey = typeof META_DRIFT_KEYS[number];
/** How often the settings reconcile runs. */
export const META_CHECK_EVERY_MS = 300_000;
/** How many passes in a row with a divergence raise the alarm. */
export const META_DRIFT_STRIKES = 2;
/** How many passes in a row with a reconcile failure raise the alarm (the reconcile went blind). */
export const META_FAIL_STRIKES = 3;

/** Hash of a value as the edge computes it: SHA-256 of the jsonb text. */
export const metaHash = (v: unknown): string => createHash("sha256").update(pgJsonText(v), "utf8").digest("hex");

/** Expected inside values: raw edge.disabled_clients (as the exporter reads it, before normalizing) and the pause term. */
export function expectedMeta(disabledRaw: unknown, pause: Pick<LoginPause, "until">): Record<MetaDriftKey, unknown> {
  return { disabled_clients: normalizeDisabledClients(disabledRaw), login_paused_until: pause.until ?? null };
}

/** Empty value: a key without a value on the edge equals it. */
const empty = (v: unknown): boolean => v === null || v === undefined || (Array.isArray(v) && v.length === 0);

/** Which keys diverged: inventory rows {id: key, sha256}. */
export function metaDiff(expected: Record<MetaDriftKey, unknown>, rows: ReadonlyArray<{ id: string; sha256?: string | null }>): MetaDriftKey[] {
  const edge = new Map(rows.map((r) => [r.id, r.sha256 ?? null]));
  return META_DRIFT_KEYS.filter((k) => {
    const have = edge.get(k);
    if (have === undefined || have === null) return !empty(expected[k]);
    return have !== metaHash(expected[k]) && !(empty(expected[k]) && have === metaHash(null));
  });
}

export interface MetaDriftDeps {
  /** Whether the reconciler is active now (Reconciler.active): also refreshes the instance and the bridge address. */
  active(): Promise<{ ok: boolean; killedAt: number | null }>;
  instanceId(): string | null;
  bridge(): Bridge;
  /** Expected inside values (ReconcileStore.metaExpected); none: the settings reconcile does not run. */
  expected?(instanceId: string | null): Promise<Record<MetaDriftKey, unknown>>;
  /** An alarm about a lasting state (Reconciler.repeat) and its lifting (Reconciler.clear). */
  repeat(code: string, level: string, details: Record<string, string | number | boolean | null>): Promise<void>;
  clear(code: string): void;
  log: Log;
}

export interface MetaDriftResult { checked: boolean; skipped?: string; drift: MetaDriftKey[]; strikes: number; failures?: number; alarmed?: boolean }

/** Settings reconcile: state "how many passes in a row diverge" lives in the object (one per reconciler process). */
export class MetaDrift {
  private strikes = 0;
  private failures = 0;

  async once(d: MetaDriftDeps): Promise<MetaDriftResult> {
    if (!d.expected) return { checked: false, skipped: "no_source", drift: [], strikes: this.strikes };
    const act = await d.active();
    if (!act.ok) return { checked: false, skipped: "inactive", drift: [], strikes: this.strikes };
    if (act.killedAt !== null) return { checked: false, skipped: "killed", drift: [], strikes: this.strikes };
    let drift: MetaDriftKey[];
    try {
      const want = await d.expected(d.instanceId());
      const rows = (await inventoryAll(d.bridge(), "meta")) as Array<{ id: string; sha256?: string | null }>;
      drift = metaDiff(want, rows);
    } catch (e) {
      this.failures++;
      d.log("warn", "meta_check_failed", { error_code: errorCode(e), count: this.failures });
      if (this.failures < META_FAIL_STRIKES) return { checked: false, skipped: "error", drift: [], strikes: this.strikes, failures: this.failures };
      await d.repeat("meta_drift", "high", { reason: "check_failed", count: this.failures });
      return { checked: false, skipped: "error", drift: [], strikes: this.strikes, failures: this.failures, alarmed: true };
    }
    this.failures = 0;
    if (!drift.length) {
      this.strikes = 0;
      d.clear("meta_drift");
      return { checked: true, drift, strikes: 0 };
    }
    this.strikes++;
    if (this.strikes < META_DRIFT_STRIKES) {
      d.log("info", "meta_drift_seen", { reason: drift[0], count: drift.length });
      return { checked: true, drift, strikes: this.strikes };
    }
    await d.repeat("meta_drift", "high", { reason: drift[0]!, count: drift.length });
    return { checked: true, drift, strikes: this.strikes, alarmed: true };
  }
}
