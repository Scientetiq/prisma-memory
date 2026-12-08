// The bridge call table: a contract route (BRIDGE_ROUTES from @memory/wire/common) → body limit, lane,
// the publication flag (refused with a foreign edge schema version) and the handler. Routes whose bodies are not implemented in this build are in the table but have
// no handler — «not implemented». Sign-in check calls (requests, the back channel) are in relay/login-checks.ts, calls from outside
// (inbox) in relay/calls.ts.
import { BRIDGE_ROUTES, type BridgeCall, type BridgeRoute } from "@memory/wire/common";
import { canaryScan } from "../canary-scan.ts";
import { CALLS_BODY_LIMITS, CALLS_HANDLERS } from "../relay/calls.ts";
import { LOGIN_BODY_LIMITS, LOGIN_HANDLERS } from "../relay/login-checks.ts";
import { BRIDGE_OPS, type OpSpec } from "../schemas.gen.ts";
import * as pub from "./publish.ts";
import * as read from "./read.ts";
import * as rev from "./revoke.ts";
import type { Handler } from "./types.ts";

const KiB = 1024;
const MiB = 1024 * KiB;

/** Body limits by the contract schema descriptions; 0 — no body. */
export const BODY_LIMITS: Readonly<Record<string, number>> = {
  revoke: 1 * MiB,
  // sign-in links (links.md, section 12): ≤ 2000 rows, a row with 64 networks is under 2 KiB
  putLoginLinks: 4 * MiB,
  applyTree: 16 * MiB,
  removeRecords: 1 * MiB,
  putLinks: 4 * MiB,
  removeLinks: 4 * MiB,
  putSpaces: 4 * MiB,
  putPeople: 4 * MiB,
  putEntities: 4 * MiB,
  projectionBegin: 4 * KiB,
  projectionChunk: 4 * MiB,
  projectionCommit: 4 * KiB,
  // the exact limit is edge_meta.settings.originals_max_mib (1–20 MiB), held by edge_put_original
  putOriginal: 20 * MiB,
  deleteOriginal: 0,
  putMetaSettings: 64 * KiB,
  watermark: 1 * KiB,
  logsPull: 64 * KiB,
  logsAck: 64 * KiB,
  inventory: 0,
  canaryScan: 16 * KiB,
  health: 0,
  ...LOGIN_BODY_LIMITS,
  ...CALLS_BODY_LIMITS,
};

/** Calls refused with a foreign edge schema version: they write published data. */
export const PUBLICATION_OPS: ReadonlySet<string> = new Set([
  "applyTree", "removeRecords", "putLinks", "removeLinks", "putSpaces", "putPeople", "putEntities",
  "projectionBegin", "projectionChunk", "projectionCommit", "putOriginal", "putMetaSettings",
]);

const canary: Handler = async (c) => {
  const r = await canaryScan(c.db, c.canaries, (c.body as { markers_sha256: string[] }).markers_sha256, c.log);
  return { body: { hits: r.hits }, items: r.matched };
};

export const HANDLERS: Readonly<Record<string, Handler>> = {
  revoke: rev.revoke,
  putLoginLinks: rev.putLoginLinks,
  watermark: rev.watermark,
  applyTree: pub.applyTree,
  removeRecords: pub.removeRecords,
  putLinks: pub.putLinks,
  removeLinks: pub.removeLinks,
  putSpaces: pub.putSpaces,
  putPeople: pub.putPeople,
  putEntities: pub.putEntities,
  projectionBegin: pub.projectionBegin,
  projectionChunk: pub.projectionChunk,
  projectionCommit: pub.projectionCommit,
  putOriginal: pub.putOriginal,
  deleteOriginal: pub.deleteOriginal,
  putMetaSettings: pub.putMetaSettings,
  logsPull: read.logsPull,
  logsAck: read.logsAck,
  inventory: read.inventory,
  canaryScan: canary,
  health: read.health,
  ...LOGIN_HANDLERS,
  ...CALLS_HANDLERS,
};

export interface RouteEntry {
  route: BridgeRoute;
  call: BridgeCall;
  op: OpSpec;
  limit: number;
  handler: Handler | null;
  /** path parts: a string — literally, null — a parameter (the name is in names) */
  parts: (string | null)[];
  names: string[];
}

function compile(r: BridgeRoute): RouteEntry {
  const op = BRIDGE_OPS[r.operationId];
  if (!op) throw new Error(`the bridge schemas do not know operation ${r.operationId} — node packages/bridge/scripts/gen-schemas.mjs`);
  const segs = r.path.split("/").slice(1);
  const names: string[] = [];
  const parts = segs.map((s) => {
    const m = /^\{([a-z_]+)\}$/.exec(s);
    if (m) {
      names.push(m[1]!);
      return null;
    }
    return s;
  });
  const handler = op.body === "stage" ? null : (HANDLERS[r.operationId] ?? null);
  return { route: r, call: r.call, op, limit: BODY_LIMITS[r.operationId] ?? 0, handler, parts, names };
}

export const ROUTES: readonly RouteEntry[] = BRIDGE_ROUTES.map(compile);

export type Match = { kind: "ok"; entry: RouteEntry; values: Record<string, string> } | { kind: "method"; call: BridgeCall } | { kind: "none" };

/** Find a route by method and path (without the query). The path exists, the method does not — «method». */
export function match(method: string, pathname: string): Match {
  const segs = pathname.split("/").slice(1);
  let pathOnly: BridgeCall | null = null;
  for (const e of ROUTES) {
    if (e.parts.length !== segs.length) continue;
    const values: Record<string, string> = {};
    let ok = true;
    let n = 0;
    for (let i = 0; i < segs.length; i++) {
      const p = e.parts[i];
      if (p === null) {
        let v: string;
        try {
          v = decodeURIComponent(segs[i]!);
        } catch {
          ok = false;
          break;
        }
        if (!v) {
          ok = false;
          break;
        }
        values[e.names[n++]!] = v;
      } else if (p !== segs[i]) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    if (e.route.method === method) return { kind: "ok", entry: e, values };
    pathOnly ??= e.call;
  }
  return pathOnly ? { kind: "method", call: pathOnly } : { kind: "none" };
}
