// Synthetic sign-in: a service account signs in from outside along the whole path, as a person with a program on a
// computer, through the front, under its own personal sign-in link (contracts/edge/links.md; the link is the file
// synthetic-link in the probe's key folder, next to the password, read before each sign-in and never logged):
//   1. <link>/oauth/authorize with PKCE S256 and the link's resource, client memory-probe from anchors, redirect to
//      127.0.0.1:<random port>/callback which the probe listens to itself;
//   2–4. sign-in screens in the order the edge shows: code from an app (if factor mode is not off; the code is computed
//      from synthetic-totp-secret), password (synthetic-ad-password); a personal link asks for the password only;
//   5. consent with the allow button;
//   6. code exchange (PKCE) at <link>/oauth/token with the link's resource;
//   7. memory_me through <link>/mcp (and instructions point only to edge hosts);
//   8. revoke RFC 7009 at <link>/oauth/revoke;
//   9. the same token on <link>/mcp → 401 within 5 s.
// Everything goes to the MCP host of the anchors (the link lives there), through the front (connect.ts), and only
// after the edge itself answered (step not_edge, checks.ts edgeIdentity, called by the service, index.ts); a form
// posting to another origin, and a redirect to a foreign host, is a refusal without sending. At most MAX_REDIRECTS
// redirects, all sign-in within LOGIN_DEADLINE_MS: an edge looping in circles does not hold the probe. No password,
// code, token, cookie or link reaches the log or the events.
import { createHash, randomBytes } from "node:crypto";
import { createServer, get as httpGet, type Server } from "node:http";
import { base32Decode, hotp, totpStep } from "@memory/shared/factor";
import { PROBE_CALLBACK_PATH, PROBE_CLIENT_ID, probeClientAllowed, type EdgeTarget, type ProbeAnchors } from "./anchors.ts";
import { allowButton, codeField, formBody, formKind, parseForms, passwordField, usernameField, type Form, type FormKind } from "./forms.ts";
import type { ProbeLink } from "./checks.ts";
import { failCode, header, headerAll, type HttpResponse, type Transport } from "./http.ts";

export const LOGIN_STEPS = ["config", "anchors", "connect", "not_edge", "listen", "authorize", "login", "code", "password", "consent", "callback", "token", "mcp", "revoke", "after_revoke"] as const;
export type LoginStep = (typeof LOGIN_STEPS)[number];
export type SyntheticResult = { ok: true; ms: number } | { ok: false; step: LoginStep; reason: string; ms: number };

/** Loopback redirect: the address for authorize and delivery of the redirect (the probe follows it to its listener). */
export interface Loopback {
  redirectUri: string;
  deliver(location: string): Promise<URLSearchParams>;
  close(): Promise<void>;
}

export interface SyntheticDeps {
  /** to the sign-in host (target): authorize, screens, token, revoke */
  transport: Transport;
  /** to the MCP host (target.mcp); absent: the same transport (one host) */
  mcpTransport?: Transport;
  target: EdgeTarget;
  anchors: Pick<ProbeAnchors, "clients">;
  /** edge.synthetic_login_account: mail or login (asked only where the screen has a login field) */
  account: string;
  /** the probe's personal link (checks.ts linkOf) */
  link: ProbeLink;
  /** synthetic-ad-password from the key directory; null: no file */
  password: string | null;
  /** synthetic-totp-secret (base32); null: no file */
  totpSecret: string | null;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  loopback?: () => Promise<Loopback>;
  /** how long to wait for 401 after revoke, ms (5 s) */
  revokeDeadlineMs?: number;
  /** term of the whole sign-in, ms (LOGIN_DEADLINE_MS) */
  deadlineMs?: number;
}

export const REVOKE_DEADLINE_MS = 5_000;
/** Term of the whole synthetic sign-in: after it the current step fails with reason deadline. */
export const LOGIN_DEADLINE_MS = 90_000;
/** At most this many form screens per sign-in (mail, code, password, consent, repeats) and redirects per sign-in. */
export const MAX_PAGES = 8;
export const MAX_REDIRECTS = 10;
const MCP_PROTOCOL = "2025-06-18";

class StepFail extends Error {
  constructor(readonly step: LoginStep, readonly reason: string) {
    super(`${step}:${reason}`);
  }
}

const b64u = (b: Buffer): string => b.toString("base64url");
const safeReason = (s: string): string => (/^[a-z0-9_]{1,40}$/.test(s) ? s : "other");

/** Listener 127.0.0.1:<free port>/callback: answers "you may close", parameters go to the waiter. */
export async function loopbackListener(): Promise<Loopback> {
  let got: ((q: URLSearchParams) => void) | null = null;
  const server: Server = createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.method === "GET" && u.pathname === PROBE_CALLBACK_PATH) got?.(u.searchParams);
    res.writeHead(u.pathname === PROBE_CALLBACK_PATH ? 200 : 404, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
    res.end("ok\n");
  });
  await new Promise<void>((r, j) => { server.once("error", j); server.listen(0, "127.0.0.1", () => r()); });
  const port = (server.address() as { port: number }).port;
  const redirectUri = `http://127.0.0.1:${port}${PROBE_CALLBACK_PATH}`;
  return {
    redirectUri,
    deliver: (location) => new Promise<URLSearchParams>((resolve, reject) => {
      if (!location.startsWith(`${redirectUri}?`)) return reject(new Error("not_loopback"));
      const t = setTimeout(() => reject(new Error("timeout")), 5_000);
      got = (q) => { clearTimeout(t); resolve(q); };
      httpGet(location, (res) => res.resume()).on("error", () => { clearTimeout(t); reject(new Error("connect")); });
    }),
    close: () => new Promise<void>((r) => { server.closeAllConnections(); server.close(() => r()); }),
  };
}

/** Cookies of one origin (the edge): name → value from Set-Cookie; Max-Age=0 deletes. */
class Jar {
  private c = new Map<string, string>();
  take(res: HttpResponse): void {
    for (const line of headerAll(res, "set-cookie")) {
      const [pair, ...attrs] = line.split(";");
      const i = pair!.indexOf("=");
      if (i <= 0) continue;
      const name = pair!.slice(0, i).trim(), value = pair!.slice(i + 1).trim();
      if (attrs.some((a) => /^\s*max-age\s*=\s*0\s*$/i.test(a)) || value === "") this.c.delete(name);
      else this.c.set(name, value);
    }
  }
  header(): Record<string, string> {
    return this.c.size ? { cookie: [...this.c].map(([k, v]) => `${k}=${v}`).join("; ") } : {};
  }
}

/** /mcp answer: JSON or an event stream (SSE): the JSON-RPC object with the wanted id. */
export function rpcOf(res: HttpResponse, id: number): Record<string, unknown> | null {
  const text = res.body.toString("utf8");
  const docs: string[] = (header(res, "content-type") ?? "").includes("text/event-stream")
    ? text.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim())
    : [text];
  for (const d of docs) {
    try {
      const o = JSON.parse(d) as Record<string, unknown>;
      if (o && o.id === id) return o;
    } catch { /* not JSON: go on */ }
  }
  return null;
}

/** instructions hold no links to other origins than the edge hosts (MCP host and sign-in host). */
export function instructionsLocal(text: unknown, origins: string | readonly string[]): boolean {
  if (typeof text !== "string" || !text.trim()) return false;
  const own = new Set(typeof origins === "string" ? [origins] : origins);
  for (const m of text.matchAll(/https?:\/\/[^\s"'<>)]+/g)) {
    try {
      if (!own.has(new URL(m[0]).origin)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

export async function syntheticLogin(d: SyntheticDeps): Promise<SyntheticResult> {
  const now = d.now ?? Date.now;
  const t0 = now();
  const ms = () => Math.max(0, Math.round(now() - t0));
  let lb: Loopback | null = null;
  try {
    if (!d.password) throw new StepFail("config", "no_password");
    if (!probeClientAllowed(d.anchors)) throw new StepFail("anchors", "no_client");
    try {
      lb = await (d.loopback ?? loopbackListener)();
    } catch {
      throw new StepFail("listen", "failed");
    }
    await flow(d, lb, now);
    return { ok: true, ms: ms() };
  } catch (e) {
    if (e instanceof StepFail) return { ok: false, step: e.step, reason: safeReason(e.reason), ms: ms() };
    return { ok: false, step: "authorize", reason: safeReason(failCode(e)), ms: ms() };
  } finally {
    await lb?.close().catch(() => undefined);
  }
}

async function flow(d: SyntheticDeps, lb: Loopback, now: () => number): Promise<void> {
  const { target, link } = d;
  // the link lives on the MCP host: every step goes there, under the link's prefix
  const t = d.mcpTransport ?? d.transport;
  const mcpT = t;
  const P = link.prefix;
  const until = now() + (d.deadlineMs ?? LOGIN_DEADLINE_MS);
  const jar = new Jar();
  const verifier = b64u(randomBytes(32));
  const challenge = b64u(createHash("sha256").update(verifier).digest());
  const state = b64u(randomBytes(16));
  const html = { accept: "text/html" };
  /** Step request (sign-in or MCP host): sign-in term over: the step fails; network failure: fails with its code. */
  const call = async (step: LoginStep, req: Parameters<Transport>[0], via: Transport = t): Promise<HttpResponse> => {
    if (now() >= until) throw new StepFail(step, "deadline");
    try {
      const r = await via(req);
      jar.take(r);
      return r;
    } catch (e) {
      throw new StepFail(step, failCode(e));
    }
  };
  /** Path on the edge host from a link or a form action; another origin gives null. */
  const local = (ref: string, base: string): string | null => {
    try {
      const u = new URL(ref, `${link.origin}${base}`);
      return u.origin === link.origin ? u.pathname + u.search : null;
    } catch {
      return null;
    }
  };

  // 1. authorize
  const q = new URLSearchParams({ response_type: "code", client_id: PROBE_CLIENT_ID, redirect_uri: lb.redirectUri, code_challenge: challenge,
                                  code_challenge_method: "S256", resource: link.resource, state });
  let path = `${P}/oauth/authorize?${q}`;
  let res = await call("authorize", { method: "GET", path, headers: html });
  let location: string | null = null;
  let step: LoginStep = "authorize";
  const done = new Set<FormKind>();
  let redirects = 0;

  // 2–5. sign-in and consent screens
  for (let page = 0; ; ) {
    if (res.status === 302 || res.status === 303) {
      const loc = header(res, "location") ?? "";
      if (loc.startsWith(`${lb.redirectUri}?`)) { location = loc; break; }
      const next = local(loc, path);
      if (!next) throw new StepFail(step, "redirect_foreign");
      if (++redirects > MAX_REDIRECTS) throw new StepFail(step, "too_many_redirects");
      path = next;
      res = await call(step, { method: "GET", path, headers: { ...html, ...jar.header() } });
      continue;
    }
    if (res.status !== 200) throw new StepFail(step, `status_${res.status}`);
    if (++page > MAX_PAGES) throw new StepFail(step, "too_many_pages");
    const form: Form | undefined = parseForms(res.body.toString("utf8")).find((f) => f.method === "post");
    if (!form) throw new StepFail(step, "no_form");
    const kind = formKind(form);
    if (kind === "unknown") throw new StepFail(step, "unknown_form");
    if (done.has(kind)) throw new StepFail(kind, "rejected");          // same screen again: the last answer was refused
    step = kind;
    const action = local(form.action || path, path);
    if (!action) throw new StepFail(kind, "form_foreign");
    const filled: Record<string, string> = {};
    const user = usernameField(form);
    if (user) {
      if (!d.account) throw new StepFail("config", "no_account");
      filled[user.name] = d.account;
    }
    if (kind === "code") {
      if (!d.totpSecret) throw new StepFail("code", "no_secret");
      let secret: Buffer;
      try {
        secret = base32Decode(d.totpSecret);
      } catch {
        throw new StepFail("code", "bad_secret");
      }
      filled[codeField(form)!.name] = hotp(secret, totpStep(now()));
    }
    if (kind === "password") filled[passwordField(form)!.name] = d.password!;
    const body = formBody(form, filled, kind === "consent" ? allowButton(form) : undefined);
    done.add(kind);
    path = action;
    res = await call(kind, { method: "POST", path, body, headers: { ...html, ...jar.header(), "content-type": "application/x-www-form-urlencoded", origin: link.origin } });
  }

  // redirect to loopback
  let params: URLSearchParams;
  try {
    params = await lb.deliver(location);
  } catch {
    throw new StepFail("callback", "deliver");
  }
  if (params.get("error")) throw new StepFail("callback", `error_${params.get("error")}`);
  if (params.get("state") !== state) throw new StepFail("callback", "state");
  const iss = params.get("iss");
  if (iss !== null && iss !== link.issuer) throw new StepFail("callback", "iss");
  const code = params.get("code");
  if (!code) throw new StepFail("callback", "no_code");

  // 6. code exchange
  const tok = await call("token", { method: "POST", path: `${P}/oauth/token`, headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: lb.redirectUri, client_id: PROBE_CLIENT_ID, code_verifier: verifier,
                                resource: link.resource }).toString() });
  if (tok.status !== 200) throw new StepFail("token", `status_${tok.status}`);
  let at: string, rt: string | null;
  try {
    const j = JSON.parse(tok.body.toString("utf8")) as Record<string, unknown>;
    if (typeof j.access_token !== "string" || !j.access_token) throw new Error("no");
    at = j.access_token;
    rt = typeof j.refresh_token === "string" && j.refresh_token ? j.refresh_token : null;
  } catch {
    throw new StepFail("token", "no_access_token");
  }

  // 7. memory_me
  const mcp = (id: number, method: string, params: Record<string, unknown>) => ({
    method: "POST" as const, path: `${P}/mcp`, body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
    headers: { authorization: `Bearer ${at}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": MCP_PROTOCOL },
  });
  const init = await call("mcp", mcp(1, "initialize", { protocolVersion: MCP_PROTOCOL, capabilities: {}, clientInfo: { name: PROBE_CLIENT_ID, version: "1" } }), mcpT);
  if (init.status !== 200) throw new StepFail("mcp", `status_${init.status}`);
  const ir = rpcOf(init, 1)?.result as Record<string, unknown> | undefined;
  if (!ir) throw new StepFail("mcp", "initialize");
  if (!instructionsLocal(ir.instructions, [target.mcp.origin, target.origin, link.origin])) throw new StepFail("mcp", "instructions");
  const me = await call("mcp", mcp(2, "tools/call", { name: "memory_me", arguments: {} }), mcpT);
  if (me.status !== 200) throw new StepFail("mcp", `status_${me.status}`);
  const mr = rpcOf(me, 2)?.result as Record<string, unknown> | undefined;
  if (!mr || mr.isError === true) throw new StepFail("mcp", "memory_me");

  // 8. revoke (RFC 7009): first refresh, which ends the whole connection, then access
  for (const [token, hint] of [[rt, "refresh_token"], [at, "access_token"]] as const) {
    if (!token) continue;
    const r = await call("revoke", { method: "POST", path: `${P}/oauth/revoke`, headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token, token_type_hint: hint, client_id: PROBE_CLIENT_ID }).toString() });
    if (r.status !== 200) throw new StepFail("revoke", `status_${r.status}`);
  }

  // 9. 401 within 5 s
  const deadline = now() + (d.revokeDeadlineMs ?? REVOKE_DEADLINE_MS);
  const sleep = d.sleep ?? ((x: number) => new Promise<void>((r) => setTimeout(r, x)));
  for (let id = 3; ; id++) {
    const r = await call("after_revoke", mcp(id, "tools/call", { name: "memory_me", arguments: {} }), mcpT);
    if (r.status === 401) return;
    if (now() >= deadline) throw new StepFail("after_revoke", "still_valid");
    await sleep(500);
  }
}
