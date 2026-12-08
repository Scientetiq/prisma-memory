import { existsSync } from "node:fs";
import { request } from "node:http";
import { join } from "node:path";
import { tr } from "@memory/i18n/context";
import { AUTHCHECK_CLOSED } from "./messages/authcheck-closed.ts";

export const AUTHCHECK_SOCKET = "/run/memory-authcheck/api.sock";
export const AUTHCHECK_TIMEOUT_MS = 5_000;
const REPLY_MAX = 64 * 1024;

export type AuthcheckClosedReason = "threshold_unknown" | "window_unknown" | "pdc_unset" | "pdc_unreachable" | "counter_unreadable" | "pso_unreadable"
  | "tls_none" | "no_keys" | "anchors_invalid" | "login_disabled" | "settings_invalid" | "groups_unreadable" | "pdc_not_emulator";

export interface AuthcheckStatus {
  ok: boolean;
  closed_reason?: string;
  kids: number[];
  anchors_serial: number | null;
  pause_until?: string;
  last_sweep_at?: string;
  sweep_ok: boolean;
  version: string;
  [k: string]: unknown;
}

export class AuthcheckUnavailable extends Error {
  constructor(readonly why: string) { super(`memory-authcheck is unavailable: ${why}`); }
}

let socketOverride: string | null = null;
export function setAuthcheckSocketForTests(path: string | null): void { socketOverride = path; }

export function authcheckSocketPath(env: NodeJS.ProcessEnv = process.env, exists: (p: string) => boolean = existsSync): string {
  if (socketOverride) return socketOverride;
  if (exists(AUTHCHECK_SOCKET)) return AUTHCHECK_SOCKET;
  const xdg = env.XDG_RUNTIME_DIR?.trim();
  const user = xdg ? join(xdg, "memory-authcheck", "api.sock") : null;
  return user && exists(user) ? user : AUTHCHECK_SOCKET;
}

export function authcheckCall(method: "GET" | "POST", path: string, body?: unknown, timeoutMs = AUTHCHECK_TIMEOUT_MS): Promise<{ status: number; body: unknown }> {
  const payload = body === undefined ? null : Buffer.from(JSON.stringify(body));
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (e: AuthcheckUnavailable | null, v?: { status: number; body: unknown }) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (e) reject(e); else resolve(v!);
    };
    const req = request({ socketPath: authcheckSocketPath(), method, path, host: "authcheck.invalid",
                          headers: { accept: "application/json", ...(payload ? { "content-type": "application/json", "content-length": String(payload.length) } : {}) } }, (res) => {
      const chunks: Buffer[] = [];
      let size = 0;
      res.on("data", (b: Buffer) => {
        size += b.length;
        if (size > REPLY_MAX) { req.destroy(); finish(new AuthcheckUnavailable("response exceeds the size limit")); return; }
        chunks.push(b);
      });
      res.on("end", () => {
        try { finish(null, { status: res.statusCode ?? 0, body: JSON.parse(Buffer.concat(chunks).toString("utf8") || "null") }); }
        catch { finish(new AuthcheckUnavailable("response is not JSON")); }
      });
      res.on("error", (e) => finish(new AuthcheckUnavailable((e as NodeJS.ErrnoException).code ?? "could not read the response")));
    });
    const timer = setTimeout(() => { req.destroy(); finish(new AuthcheckUnavailable("timeout")); }, timeoutMs);
    req.on("error", (e) => finish(new AuthcheckUnavailable((e as NodeJS.ErrnoException).code ?? "connection failure")));
    if (payload) req.write(payload);
    req.end();
  });
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export async function authcheckStatus(): Promise<AuthcheckStatus> {
  const r = await authcheckCall("GET", "/v1/status");
  const b = r.body;
  if (r.status !== 200 || !isObj(b) || typeof b.ok !== "boolean" || typeof b.sweep_ok !== "boolean" || !Array.isArray(b.kids))
    throw new AuthcheckUnavailable(`status violates the contract (${r.status})`);
  return b as AuthcheckStatus;
}

export function statusClosed(s: Pick<AuthcheckStatus, "ok" | "closed_reason">): string | null {
  if (s.ok) return null;
  return typeof s.closed_reason === "string" && s.closed_reason ? s.closed_reason : "closed";
}

/** Why the sign-in check service is closed, in the reader's language; an unknown reason reads as `closed`. */
export const closedReasonText = (code: string): string =>
  tr(Object.hasOwn(AUTHCHECK_CLOSED, code) ? AUTHCHECK_CLOSED[code as keyof typeof AUTHCHECK_CLOSED] : AUTHCHECK_CLOSED.closed);

export type AuthcheckFactorPath = "/v1/factor/status" | "/v1/factor/enroll/start" | "/v1/factor/replace/start" | "/v1/factor/enroll/confirm"
  | "/v1/recovery/issue" | "/v1/factor/reset";

export interface AuthcheckFactorAnswer { status: number; body: Record<string, unknown> }

export async function authcheckFactor(path: AuthcheckFactorPath, body: Record<string, unknown>): Promise<AuthcheckFactorAnswer> {
  const r = await authcheckCall("POST", path, body);
  if (!isObj(r.body)) throw new AuthcheckUnavailable(`second-factor response violates the contract (${r.status})`);
  return { status: r.status, body: r.body };
}
