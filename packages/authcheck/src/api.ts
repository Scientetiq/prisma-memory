// Local service socket for the gateway (contracts/edge/authcheck-socket.yaml): Hono over HTTP/1.1 in a
// unix socket $RUNTIME_DIRECTORY/api.sock (set by systemd or compose; fallback path /run/memory-authcheck/api.sock),
// rights 0660 — trust boundary: socket rights, no key. Routes:
//   GET  /v1/status          — is the login check open and why closed; no directory call (service reasons beyond the
//                              contract — closed.ts contractReason);
//   POST /v1/sweep/run       — sweep now, only with access.test_sessions (stand), else 404.
// /v1/factor/*, /v1/recovery/issue — second factor (factor/enroll-api.ts: setup from inside and reset by support).
// No revoking via socket.
import { chmodSync, existsSync, mkdirSync, rmSync } from "node:fs";
import type { Server } from "node:http";
import { dirname, join } from "node:path";
import { createAdaptorServer } from "@hono/node-server";
import { Hono, type Context } from "hono";
import { livePauseUntil } from "./budget/spray.ts";
import { contractReason } from "./closed.ts";
import type { Core } from "./core.ts";
import { registerFactorApi } from "./factor/enroll-api.ts";

export const SOCKET_FALLBACK = "/run/memory-authcheck/api.sock";
const BODY_MAX = 4096;

/** Socket path: the service runtime folder, else fallback. */
export function socketPath(runtimeDirectory: string | null | undefined): string {
  return runtimeDirectory && runtimeDirectory.trim() ? join(runtimeDirectory.trim(), "api.sock") : SOCKET_FALLBACK;
}

export interface ApiDeps {
  core: Core;
  /** start sweep in background; false — already on */
  startSweep: () => boolean;
}

const err = (c: Context, status: 400 | 404, code: string) => c.json({ code }, status);

/** Request body: a JSON object up to 4 KiB; else null. */
async function jsonBody(c: Context): Promise<Record<string, unknown> | null> {
  const len = Number(c.req.header("content-length") ?? "0");
  if (len > BODY_MAX) return null;
  const text = await c.req.text();
  if (text.length > BODY_MAX) return null;
  try {
    const v = JSON.parse(text || "null") as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * pause_until of an endless pause (the export switch, until = 'infinity'): the contract field is date-time, it has no
 * infinity, so it is the last instant of year 9999; the panel shows a pause rather than none.
 */
export const PAUSE_FOREVER_ISO = "9999-12-31T23:59:59.999Z";

export async function status(core: Core): Promise<Record<string, unknown>> {
  const closed = core.statusClosed(), reason = contractReason(closed);
  let pauseUntil: number | null = null;
  try { pauseUntil = await livePauseUntil(core.db, core.instanceId, core.now()); } catch { pauseUntil = null; }
  return {
    ok: closed === null,
    ...(reason ? { closed_reason: reason } : {}),
    kids: core.kids().slice(-2),
    anchors_serial: core.anchorsSerial,
    ...(pauseUntil !== null ? { pause_until: Number.isFinite(pauseUntil) ? new Date(pauseUntil).toISOString() : PAUSE_FOREVER_ISO } : {}),
    ...(core.lastSweepAt !== null ? { last_sweep_at: new Date(core.lastSweepAt).toISOString() } : {}),
    sweep_ok: core.sweepOk,
    version: core.version.slice(0, 100),
  };
}

export function apiApp(d: ApiDeps): Hono {
  const app = new Hono();
  app.get("/v1/status", async (c) => c.json(await status(d.core)));
  app.post("/v1/sweep/run", async (c) => {
    if (!d.core.settings.other().test_sessions) return err(c, 404, "not_found");
    const body = await jsonBody(c);
    if (!body || Object.keys(body).length) return err(c, 400, "bad_request");
    return c.json({ started: d.startSweep() });
  });
  registerFactorApi(app, d.core);
  app.notFound((c) => err(c, 404, "not_found"));
  app.onError((e, c) => {
    d.core.log.error("api_error", { path: c.req.path.slice(0, 64), error: e.name });
    return c.json({ code: "internal" }, 500);
  });
  return app;
}

/** Listen on a unix socket: old socket file removed, rights 0660. */
export async function listenSocket(app: Hono, path: string): Promise<Server> {
  mkdirSync(dirname(path), { recursive: true });
  if (existsSync(path)) rmSync(path, { force: true });
  const server = createAdaptorServer({ fetch: app.fetch }) as Server;
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(path, () => { server.off("error", reject); resolve(); });
  });
  chmodSync(path, 0o660);
  return server;
}
