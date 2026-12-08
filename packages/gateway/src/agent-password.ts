// The password for agents in the workplace: only in an installation whose signed edge anchors say password_source
// "agents" — elsewhere both routes are an unknown path (404).
//   POST /api/v1/me/external/agent-password/reveal → { password, created_at, created }
//   POST /api/v1/me/external/agent-password/renew  → { password, created_at, disconnected }
// Who: the person's own workplace session (requireHuman: no key, no OAuth connection, no "on behalf of", no preview),
// signed in afresh (user_sessions.auth_time no older than edge.mfa_fresh_login_min, as the second factor), whose access
// from outside is on while sign-in from outside is open. A limit per person on top of the session's bucket.
// What is stored: agent_passwords through agent_password_set only — the verifier (packages/shared/src/agent-password.ts)
// and a copy sealed with the settings keyring, the person id bound into the sealed value. No keyring — 503, nothing
// stored. Two first shows at once make one row; the loser opens the winner's copy, so both see the same password.
// A renewal writes the new copy only over the version it read and ends every outside session, grant and connection of
// the person in the same transaction (the database function), queues the notice agent_password_renewed and the audit
// event. The clear value is only in the answer (Cache-Control: no-store): never in a log line, an audit detail, an error
// text or a statement parameter.
import type { Context, Hono } from "hono";
import type pg from "pg";
import { agentPasswordVerifier, displayAgentPassword, generateAgentPassword, normalizeAgentPassword } from "@memory/shared/agent-password";
import { decryptWithKey, encryptWithKey, type EncryptedValue } from "@memory/shared/crypto";
import { noticeTime, queueExternalNotice } from "@memory/shared/external-notices";
import { edgePasswordSource, invalid, log, rateLimited, tx } from "@memory/shared";
import { audit, auditInTx } from "./audit.ts";
import { NOT_FOUND_BODY } from "./channel.ts";
import { codeMessage } from "./code-message.ts";
import { connectorKeyring } from "./connectors/keyring.ts";
import type { App, Caller } from "./context.ts";
import { jsonObjectBody, rejectUnknownFields } from "./key-kind.ts";
import { requireHuman } from "./workplace.ts";
import { tr } from "@memory/i18n/context";
import { REQUEST_ANSWER } from "./messages/request-answers.ts";

export const AGENT_PASSWORD_REVEAL_PATH = "/api/v1/me/external/agent-password/reveal";
export const AGENT_PASSWORD_RENEW_PATH = "/api/v1/me/external/agent-password/renew";
/** Where to sign in afresh: the workplace sign-in page, back to "Connect an agent". */
export const AGENT_PASSWORD_FRESH_LOGIN_PATH = "/login?fresh=1&next=/connect";

const NO_STORE = { "Cache-Control": "no-store" } as const;
const CLOCK_SKEW_MS = 60_000;
const where = { path: "/connect", section: "Connect an agent" };

/** The sealed value holds exactly these two keys: no other value sealed with the settings keyring opens as a password. */
const SEALED_KEY = "agent_password";
const SEALED_PERSON = "person_id";

/** The limit per person (in this process), on top of the session bucket me_keys: shows and renewals in one hour. */
export const AGENT_PASSWORD_LIMITS = { reveal: 30, renew: 5, windowMs: 3_600_000 } as const;
const windows = new Map<string, { start: number; count: number }>();
export function resetAgentPasswordLimitsForTests(): void { windows.clear(); }
function takePersonal(personId: string, kind: "reveal" | "renew", now = Date.now()): void {
  const key = `${kind}:${personId}`;
  let w = windows.get(key);
  if (!w || now - w.start >= AGENT_PASSWORD_LIMITS.windowMs) { w = { start: now, count: 0 }; windows.set(key, w); }
  if (w.count >= AGENT_PASSWORD_LIMITS[kind]) throw rateLimited((w.start + AGENT_PASSWORD_LIMITS.windowMs - now) / 1000);
  w.count++;
  if (windows.size > 10_000) for (const [k, v] of windows) if (now - v.start >= AGENT_PASSWORD_LIMITS.windowMs) windows.delete(k);
}

/** The person's password sealed with the current key of the settings keyring (throws when there is none). */
export function sealAgentPassword(app: App, personId: string, normalised: string): { sealed: EncryptedValue; kid: string } {
  if (normalizeAgentPassword(normalised) !== normalised) throw new Error("not a normalised password for agents");
  const { kid, key } = connectorKeyring(app).current;
  return { sealed: encryptWithKey(key, { [SEALED_KEY]: normalised, [SEALED_PERSON]: personId.toLowerCase() }), kid };
}

/** The normalised password of this person from a sealed copy, or null: no key for its kid, a value that does not open,
 *  another person's copy, or anything but a plain object with exactly the two keys. Never logged. */
export function openAgentPassword(app: App, personId: string, sealed: unknown, kid: string | null | undefined): string | null {
  if (!sealed || typeof sealed !== "object" || !kid) return null;
  const s = sealed as Record<string, unknown>;
  if (typeof s.ct !== "string" || typeof s.iv !== "string") return null;
  let key: Buffer | null;
  try { key = connectorKeyring(app).byKid(kid); } catch { return null; }
  if (!key) return null;
  let v: unknown;
  try { v = decryptWithKey(key, { ct: s.ct, iv: s.iv }); } catch { return null; }
  if (v === null || typeof v !== "object" || Array.isArray(v) || Object.getPrototypeOf(v) !== Object.prototype) return null;
  const o = v as Record<string, unknown>;
  const keys = Object.keys(o).sort();
  if (keys.length !== 2 || keys[0] !== SEALED_KEY || keys[1] !== SEALED_PERSON) return null;
  if (o[SEALED_PERSON] !== personId.toLowerCase()) return null;
  const n = normalizeAgentPassword(o[SEALED_KEY]);
  return n !== null && n === o[SEALED_KEY] ? n : null;
}

interface StoredRow { sealed: unknown; sealed_kid: string; version: number; created_at: Date; rotated_at: Date }

async function stored(q: Pick<App["db"]["control"], "query">, app: App, personId: string): Promise<StoredRow | null> {
  const r = await q.query<StoredRow>("SELECT sealed, sealed_kid, version, created_at, rotated_at FROM agent_passwords WHERE person_id = $1 AND instance_id = $2",
                                     [personId, app.instanceId]);
  return r.rows[0] ?? null;
}

/** What GET /api/v1/me/external shows about the person's password for agents: never the password. */
export async function agentPasswordSummary(app: App, personId: string, login: string): Promise<{ exists: boolean; created_at: string | null; login: string }> {
  const r = await app.db.control.query<{ rotated_at: Date }>("SELECT rotated_at FROM agent_passwords WHERE person_id = $1 AND instance_id = $2", [personId, app.instanceId]);
  const at = r.rows[0]?.rotated_at;
  return { exists: !!at, created_at: at ? new Date(at).toISOString() : null, login: login.trim().toLowerCase() };
}

interface AccessRow { enabled_at: Date | null; disabled_at: Date | null; disabled_code: string | null; disabled_by: string | null }

const notAllowed = (c: Context, reasons: string[]): Response =>
  c.json({ code: "external_not_allowed", message: codeMessage("external_not_allowed"), details: { reasons } }, 403);
const notFresh = (c: Context): Response =>
  c.json({ code: "factor_fresh_login_required", message: codeMessage("factor_fresh_login_required"), details: { login_path: AGENT_PASSWORD_FRESH_LOGIN_PATH } }, 409);
/** No settings keyring (or a value that no longer opens): nothing is stored, nothing is shown. */
const unavailable = (c: Context, reason: "keyring_missing" | "agent_password_unreadable"): Response =>
  c.json({ code: "external_unavailable", message: codeMessage("external_unavailable"), details: { reason } }, 503);

function freshEnough(authTime: Date | null | undefined, minutes: number, now: number): boolean {
  if (!authTime) return false;
  const at = new Date(authTime).getTime();
  return Number.isFinite(at) && at <= now + CLOCK_SKEW_MS && now - at <= minutes * 60_000;
}

function keyringReady(app: App): boolean {
  try { return !!connectorKeyring(app).current?.kid; } catch { return false; }
}

/** The database refused the write for this person (not eligible as the database sees it). */
const refusedByDatabase = (e: unknown): boolean => (e as { code?: string }).code === "42501";

export function registerAgentPassword(r: Hono<any>, app: App, deps: {
  isOn: (row: AccessRow | undefined) => boolean;
  refusal: (row: AccessRow | undefined) => string;
}): void {
  /** The gates every call passes, in this order; null — go on. */
  const gate = async (c: Context, kind: "reveal" | "renew", what: string): Promise<{ caller: Caller; personId: string } | Response> => {
    if ((await edgePasswordSource()) !== "agents") return c.json(NOT_FOUND_BODY, 404);
    const caller = c.get("caller") as Caller;
    await requireHuman(app, caller, what, where);
    app.limiter.check(caller, "me_keys");
    const personId = caller.person!.id;
    takePersonal(personId, kind);
    const raw = await c.req.text();
    if (raw.trim()) {
      let v: unknown;
      try { v = JSON.parse(raw); } catch { throw invalid(tr(REQUEST_ANSWER.the_body_must_be_a, { shape: "{}" })); }
      rejectUnknownFields(jsonObjectBody(v, "{}"), []);
    }
    if (app.settings.get<unknown>("edge.login_enabled", false) !== true) return notAllowed(c, ["closed"]);
    const [row, session] = await Promise.all([
      app.db.control.query<AccessRow>("SELECT enabled_at, disabled_at, disabled_code, disabled_by FROM external_access WHERE person_id = $1 AND instance_id = $2",
                                      [personId, app.instanceId]).then((x) => x.rows[0]),
      app.db.control.query<{ auth_time: Date | null }>("SELECT auth_time FROM user_sessions WHERE id = $1 AND person_id = $2", [caller.keyId, personId]).then((x) => x.rows[0]),
    ]);
    if (!deps.isOn(row)) return notAllowed(c, [deps.refusal(row)]);
    const minutes = Math.min(60, Math.max(2, Math.trunc(Number(app.settings.get<number>("edge.mfa_fresh_login_min", 10)) || 10)));
    if (!freshEnough(session?.auth_time, minutes, Date.now())) return notFresh(c);
    if (!keyringReady(app)) return unavailable(c, "keyring_missing");
    return { caller, personId };
  };

  /** A new password written for the person: the first (expect null) or over `expect`. */
  const write = async (personId: string, expect: number | null, extra?: (q: pg.PoolClient, out: { version: number; disconnected: number }) => Promise<void>) => {
    const normalised = generateAgentPassword();
    const { sealed, kid } = sealAgentPassword(app, personId, normalised);
    const verifier = agentPasswordVerifier(personId, normalised);
    return tx(app.db.control, async (q) => {
      const r = (await q.query<{ written: boolean; version: number; disconnected: number }>(
        "SELECT written, version, disconnected FROM agent_password_set($1::uuid, $2, $3, $4::jsonb, $5, $6::int)",
        [personId, app.instanceId, verifier, JSON.stringify(sealed), kid, expect])).rows[0];
      if (!r?.written) return { written: false as const };
      const out = { version: Number(r.version), disconnected: Number(r.disconnected ?? 0) };
      if (extra) await extra(q, out);
      return { written: true as const, normalised, ...out };
    });
  };

  r.post(AGENT_PASSWORD_REVEAL_PATH, async (c) => {
    const g = await gate(c, "reveal", "Show the password for agents");
    if (g instanceof Response) return g;
    const { caller, personId } = g;
    let created = false;
    let row = await stored(app.db.control, app, personId);
    if (!row) {
      try {
        created = (await write(personId, null)).written;
      } catch (e) {
        if (refusedByDatabase(e)) return notAllowed(c, ["closed"]);
        throw e;
      }
      row = await stored(app.db.control, app, personId);
      if (!row) return unavailable(c, "agent_password_unreadable");
    }
    const normalised = openAgentPassword(app, personId, row.sealed, row.sealed_kid);
    if (!normalised) {
      log.warn("agent_password_unreadable", { version: row.version });
      return unavailable(c, "agent_password_unreadable");
    }
    // the show is recorded before the value leaves: a show the journal cannot keep is not given
    await audit(app, caller, { event_type: "external", details: { op: "agent_password_shown", first: created } }, { mustKeep: true });
    return c.json({ password: displayAgentPassword(normalised), created_at: new Date(row.rotated_at).toISOString(), created }, 200, NO_STORE);
  });

  r.post(AGENT_PASSWORD_RENEW_PATH, async (c) => {
    const g = await gate(c, "renew", "Make a new password for agents");
    if (g instanceof Response) return g;
    const { caller, personId } = g;
    for (let attempt = 0; attempt < 3; attempt++) {
      const cur = await stored(app.db.control, app, personId);
      const held: { ev: Awaited<ReturnType<typeof auditInTx>> } = { ev: null };
      let done: Awaited<ReturnType<typeof write>>;
      try {
        done = await write(personId, cur ? Number(cur.version) : null, async (q, out) => {
          await queueExternalNotice(q, personId, "agent_password_renewed", { time: noticeTime(new Date()) });
          held.ev = await auditInTx(app, q, caller, { event_type: "external", details: { op: "agent_password_renewed", revoked_connections: out.disconnected } });
        });
      } catch (e) {
        if (refusedByDatabase(e)) return notAllowed(c, ["closed"]);
        throw e;
      }
      if (!done.written) continue;   // another renewal or the first show came in between: read again
      await audit(app, caller, held.ev ?? { event_type: "external", details: { op: "agent_password_renewed", revoked_connections: done.disconnected } });
      const now = await stored(app.db.control, app, personId);
      return c.json({ password: displayAgentPassword(done.normalised), created_at: now ? new Date(now.rotated_at).toISOString() : new Date().toISOString(),
                      disconnected: done.disconnected }, 200, NO_STORE);
    }
    throw rateLimited(1);
  });
}
