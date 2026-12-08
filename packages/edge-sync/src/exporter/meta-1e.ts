// edge_meta keys of 1e and the order of edge settings versions: plugged in by one line
// into the exporter edge_meta builder (exporter.ts, metaOnce), before the clamp to the anchor bounds.
//   - login_paused_until: derived, not a setting: the latest term of an active sign-in pause (auth_pause: not lifted,
//     until in the future; the edge_kill switch is "no end", 9999-12-31) or null. A pause change (start, lift) raises
//     the version: the edge accepts settings only with a version strictly above its own;
//   - disabled_clients: the setting value in the form of edge-meta.schema.json: only client_id by the anchors pattern,
//     no repeats, in order, at most 50 (else the bridge refuses the whole settings set and the edge keeps the old one);
//   - version order (MetaOrder): a version is the time of the settings rows edit (transaction start), so a snapshot made
//     before a long edit committed could go with the same version as the one after it, and the edge would skip the edit.
//     Changed content: a version strictly above the last sent. The edge above our version after an exporter restart:
//     the same snapshot goes again with a version above the edge. The first snapshot of a process answered with the same
//     version also goes again with +1: a new process does not remember what went under that version, and part of the
//     content (second-factor grace term) changes without a row version change: while the exporter stood, the edge would
//     refuse a new snapshot at an equal version, and the answer looks like "accepted". Cost: one extra write per start.
// There is and will be no security mode here: the edge does not receive the mode.

/** client_id pattern, as in the anchors (anchors.schema.json clients[].client_id) and in edge-meta.schema.json. */
export const CLIENT_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;
/** At most this many disabled programs go to the edge (edge-meta.schema.json maxItems). */
export const DISABLED_CLIENTS_MAX = 50;
/** "No end" in a date string (switch pause until = infinity). */
export const PAUSE_FOREVER = "9999-12-31T23:59:59.000Z";

/** Sign-in pause now: term (ISO) or null, and the time of the last pause rows change (epoch ms) or null. */
export interface LoginPause { until: string | null; changedMs: number | null }

/** Pause source: an exporter without it (tests, rollback) does not send the key login_paused_until. */
export interface Meta1eSource {
  loginPause?(instanceId: string | null): Promise<LoginPause>;
}

/** auth_pause of the instance (schema file 09, SELECT for memory_exporter): only terms, no reasons, no who set it. */
export const SQL_LOGIN_PAUSE = `
SELECT CASE WHEN max(p.until) FILTER (WHERE p.lifted_at IS NULL AND p.until > now()) = 'infinity'::timestamptz THEN '${PAUSE_FOREVER}'
            ELSE to_char(max(p.until) FILTER (WHERE p.lifted_at IS NULL AND p.until > now()) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') END AS until,
       floor(extract(epoch FROM max(greatest(p.started_at, COALESCE(p.lifted_at, p.started_at)))) * 1000)::bigint AS changed_ms
  FROM auth_pause p
 WHERE p.instance_id = COALESCE($1, p.instance_id)`;

/** disabled_clients to the schema form: not an array gives empty; only fit client_id, no repeats, in order, ≤ 50. */
export function normalizeDisabledClients(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const ids = new Set(v.filter((x): x is string => typeof x === "string" && CLIENT_ID.test(x)));
  return [...ids].sort().slice(0, DISABLED_CLIENTS_MAX);
}

/** 1e keys in raw settings (before the clamp) and the version with the pause change. No disabled_clients key: none. */
export async function meta1e(src: Meta1eSource, instanceId: string | null, raw: Record<string, unknown>, version: number):
  Promise<{ raw: Record<string, unknown>; version: number }> {
  const out: Record<string, unknown> = { ...raw };
  if (Object.hasOwn(out, "disabled_clients")) out.disabled_clients = normalizeDisabledClients(out.disabled_clients);
  if (!src.loginPause) return { raw: out, version };
  const p = await src.loginPause(instanceId);
  out.login_paused_until = p.until;
  return { raw: out, version: Math.max(version, p.changedMs ?? 0) };
}

/** A JSON string with keys in order: the same content gives the same string. */
export function stableJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(",")}]`;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${stableJson(o[k])}`).join(",")}}`;
  }
  return JSON.stringify(v ?? null);
}

/** Version order of edge settings by commit (see the header). */
export class MetaOrder {
  private last: { version: number; content: string } | null = null;

  /** Version to send: computed; changed content: not below the last sent + 1. */
  next(computed: number, settings: Record<string, unknown>): number {
    if (!this.last) return computed;
    const changed = stableJson(settings) !== this.last.content;
    return Math.max(computed, changed ? this.last.version + 1 : this.last.version);
  }

  /** Edge answer: its version above the sent one: the snapshot was refused and goes again above it (retry); the first
   *  snapshot of a process (nothing sent yet) with the same version also goes again with +1 (see the header). */
  retry(sent: number, edgeVersion: unknown): number | null {
    if (typeof edgeVersion !== "number" || !Number.isSafeInteger(edgeVersion)) return null;
    return edgeVersion > sent || (this.last === null && edgeVersion === sent) ? edgeVersion + 1 : null;
  }

  sent(version: number, settings: Record<string, unknown>): void {
    this.last = { version, content: stableJson(settings) };
  }
}
