// Probe settings from the panel: views v_probe_settings and v_probe_connect in memory_control
// (non-secret rows; the settings table is closed to memory_probe). v_probe_connect: shared proxy external listener
// (edge.probe_connect_addr), names for negative checks (edge.probe_inner_hosts) and trusted proxies
// (access.trusted_proxies, column category). A value outside EDGE_RANGES (@memory/shared) is not applied: the probe takes
// the seed default (04-seed.sql): off, no addresses.
import { channelSettingProblems, edgeSettingProblems } from "@memory/shared";

export interface Queryable {
  query<R = Record<string, unknown>>(sql: string, args?: unknown[]): Promise<{ rows: R[] }>;
}

export interface ProbeSettings {
  instanceId: string | null;
  probeEnabled: boolean;
  baseUrl: string;
  /** edge.probe_connect_addr: external listener of the shared proxy (IP or name, :port); empty: no probe, no sign-in */
  connect: string;
  /** edge.probe_inner_hosts: names that must not be on the external listener */
  innerHosts: string[];
  /** access.trusted_proxies: the connect address may not be in these networks (outside a test setup) */
  trustedProxies: string[];
  probeIntervalMin: number;
  syntheticEnabled: boolean;
  account: string;
  syntheticIntervalMin: number;
}

/** Seed defaults: probe and synthetic sign-in off, no addresses and no account. */
export const PROBE_DEFAULTS: Readonly<Record<string, boolean | string | number | readonly string[]>> = {
  probe_enabled: false, probe_base_url: "", probe_connect_addr: "", probe_inner_hosts: [], probe_interval_min: 5,
  synthetic_login_enabled: false, synthetic_login_account: "", synthetic_login_interval_min: 60,
};

const strings = (v: unknown): string[] => (Array.isArray(v) && v.every((x) => typeof x === "string") ? [...v] : []);

/** values: rows of category edge by key; trustedProxies: the value of access.trusted_proxies (wrong: an empty list). */
export function probeSettingsOf(instanceId: string | null, values: ReadonlyMap<string, unknown>, trustedProxies: unknown = []): ProbeSettings {
  const get = (key: string): unknown => {
    const v = values.get(key);
    return v === undefined || v === null || edgeSettingProblems(`edge.${key}`, v).length ? PROBE_DEFAULTS[key] : v;
  };
  return {
    instanceId,
    probeEnabled: get("probe_enabled") === true,
    baseUrl: String(get("probe_base_url")),
    connect: String(get("probe_connect_addr")),
    innerHosts: strings(get("probe_inner_hosts")),
    trustedProxies: channelSettingProblems("access.trusted_proxies", trustedProxies).length ? [] : strings(trustedProxies),
    probeIntervalMin: Number(get("probe_interval_min")),
    syntheticEnabled: get("synthetic_login_enabled") === true,
    account: String(get("synthetic_login_account")),
    syntheticIntervalMin: Number(get("synthetic_login_interval_min")),
  };
}

/** Settings of one instance: rows of several instances must not be; the first by name is taken. */
export async function readProbeSettings(db: Queryable): Promise<ProbeSettings> {
  const { rows } = await db.query<{ instance_id: string; category: string; key: string; value: unknown }>(
    `SELECT instance_id, 'edge' AS category, key, value FROM v_probe_settings
     UNION ALL SELECT instance_id, category, key, value FROM v_probe_connect
     ORDER BY instance_id, category, key`);
  const inst = rows.find((r) => r.category === "edge")?.instance_id ?? rows[0]?.instance_id ?? null;
  const mine = rows.filter((r) => r.instance_id === inst);
  return probeSettingsOf(inst, new Map(mine.filter((r) => r.category === "edge").map((r) => [r.key, r.value])),
                         mine.find((r) => r.category === "access" && r.key === "trusted_proxies")?.value ?? []);
}
