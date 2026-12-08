// Settings of the "External access" section for the internal services: the view v_edge_inner_settings in memory_control
// exposes the non-secret rows of the edge category, locale.language and locale.product_name — the installation language
// and the name of the system (service roles have no rights on the settings table). A value outside
// EDGE_RANGES (@memory/shared) is replaced by the seed default, so a corrupted row cannot run the reconciliation every second.
import { EDGE_RANGES, edgeSettingProblems } from "@memory/shared";

export interface Queryable {
  query<R = Record<string, unknown>>(sql: string, args?: unknown[]): Promise<{ rows: R[] }>;
}

/** Seed defaults (04-seed.sql). */
export const EDGE_DEFAULTS: Readonly<Record<string, number | string | boolean>> = {
  "edge.export_enabled": false,
  "edge.deadman_theta_sec": 120,
  "edge.revoke_lag_warn_sec": 30,
  "edge.revoke_lag_alarm_sec": 120,
  "edge.reconcile_light_min": 15,
  "edge.reconcile_full_hour": 3,
  "edge.projection_refresh_sec": 300,
  "edge.originals_max_mib": 20,
  "edge.bridge_url": "",
};

export class InnerSettings {
  constructor(readonly instanceId: string | null, private readonly values: ReadonlyMap<string, unknown>) {}

  /** The value if it is within its bounds, otherwise the default. */
  get(path: string): unknown {
    const v = this.values.get(path);
    if (v === undefined || v === null || (EDGE_RANGES[path] && edgeSettingProblems(path, v).length)) return EDGE_DEFAULTS[path] ?? null;
    return v;
  }

  int(path: string): number {
    const v = this.get(path);
    return typeof v === "number" ? v : Number(EDGE_DEFAULTS[path] ?? 0);
  }

  str(path: string): string {
    const v = this.get(path);
    return typeof v === "string" ? v : "";
  }

  bool(path: string): boolean {
    return this.get(path) === true;
  }
}

let last: InnerSettings | null = null;

/** Settings of one instance: rows of several instances are not expected — the first by name is taken. */
export async function readInnerSettings(db: Queryable): Promise<InnerSettings> {
  const { rows } = await db.query<{ instance_id: string; path: string; value: unknown }>(
    "SELECT instance_id, path, value FROM v_edge_inner_settings ORDER BY instance_id, path");
  const inst = rows[0]?.instance_id ?? null;
  return (last = new InnerSettings(inst, new Map(rows.filter((r) => r.instance_id === inst).map((r) => [r.path, r.value]))));
}

/**
 * The installation language (locale.language) and the name of the system (locale.product_name) of the last read, for
 * registerInstanceLocale and registerInstanceProduct: the texts a process writes for people (notice e-mails) are
 * rendered after a read of the settings. Before the first read, no row or a value that is not a string — the fallback
 * (English; the software's name). The readers of @memory/shared apply their own rules to the value.
 */
export const innerLocaleSettings = {
  get<T>(path: string, fallback: T): T {
    if (path !== "locale.language" && path !== "locale.product_name") return fallback;
    const v = last?.get(path);
    return typeof v === "string" ? (v as T) : fallback;
  },
};
