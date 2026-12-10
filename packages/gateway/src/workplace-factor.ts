// Second factor of the workplace sign-in by e-mail and password (local accounts, sessions with source = 'local'): a TOTP
// factor per person in local_totp, ten one-time recovery codes, a lock after five wrong codes, the fact of the factor on the
// session (user_sessions.second_factor), the setup ticket and the confirmation handle of the first setup at sign-in
// (local_factor_grants). The model in everything is the administrators' factor (admin-plane/local-totp.ts); what both
// share lives in totp-factor.ts, bound here to the purpose "workplace" and the person id. Logic only — the routes live in
// local-login.ts (sign-in and the setup at sign-in), local-factor-routes.ts (a person's own operations) and
// local-accounts-manage.ts (the administrator's reset).
//
// Every write runs in a transaction that first takes the advisory lock of the person's factor (factorLockKey), then
// the rows it needs. Nothing here logs or returns a secret, a code, a ticket or a hash except the answers that show them once.
import { createHash, randomBytes } from "node:crypto";
import type pg from "pg";
import { newTotpSecret, totpCodeDigits, totpVerify } from "@memory/shared/factor";
import { instanceProductNameOf, type Settings } from "@memory/shared";
import type { App } from "./context.ts";
import { accountLabel, FACTOR_MAX_BAD, FACTOR_PENDING_MS, FACTOR_RECOVERY_CODES, factorLockKey, newRecoveryCodes, openFactorSecret, sealFactorSecret,
         shownSecret, type FactorBinding } from "./totp-factor.ts";

/** The setting that makes the factor obligatory for every local account. */
export const WORKPLACE_FACTOR_SETTING = "access.local_totp_required";
/** A setup ticket lives this long; a confirmation handle lives as long as its pending secret (FACTOR_PENDING_MS). */
export const SETUP_TICKET_MS = 10 * 60_000;

export type GrantKind = "setup_ticket" | "confirm_handle";
const GRANT_PREFIX: Record<GrantKind, string> = { setup_ticket: "mem_lft_", confirm_handle: "mem_lfc_" };
const GRANT_MAX = 100;

export const workplaceBinding = (personId: string): FactorBinding => ({ purpose: "workplace", personId });

/** Is a factor required of every local account (access.local_totp_required), by the settings given (in a transaction or the cache). */
export const workplaceFactorRequired = (s: Pick<Settings, "get">): boolean => s.get<boolean>("access.local_totp_required", false) === true;

/**
 * Name shown in the authenticator app: the name of the system and a workplace mark, so a person tells this entry from the
 * one of the sign-in from outside and from the panel's.
 */
export const workplaceTotpIssuer = (app: Pick<App, "settings">): string => `${instanceProductNameOf(app.settings)} (workplace)`;

/** Take the advisory lock of one person's factor for the rest of the transaction. */
export async function lockWorkplaceFactor(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string): Promise<void> {
  await q.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [factorLockKey(app.instanceId, workplaceBinding(personId))]);
}

/** The state of a person's factor row, locked (FOR UPDATE) or read. */
export interface FactorState {
  status: "pending" | "active" | "setup_required" | null;
  /** An administrator's reset asks for a setup until a factor is active again. */
  requiredByReset: boolean;
  pendingLive: boolean;
  replacementLive: boolean;
  recoveryLeft: number;
  activatedAt: string | null;
  requiredAt: string | null;
}

export async function factorState(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string, o: { lock?: boolean } = {}): Promise<FactorState> {
  const r = (await q.query(
    `SELECT status, required_at, (status = 'pending' AND pending_expires_at > now()) AS pending_live,
            (next_secret_enc IS NOT NULL AND next_expires_at > now()) AS next_live, cardinality(recovery_hashes)::int AS left, activated_at
       FROM local_totp WHERE person_id = $1 AND instance_id = $2${o.lock ? " FOR UPDATE" : ""}`, [personId, app.instanceId])).rows[0] as
    { status: FactorState["status"]; required_at: Date | null; pending_live: boolean | null; next_live: boolean | null; left: number; activated_at: Date | null } | undefined;
  if (!r) return { status: null, requiredByReset: false, pendingLive: false, replacementLive: false, recoveryLeft: 0, activatedAt: null, requiredAt: null };
  const active = r.status === "active";
  // fail closed: a row that asks for a setup asks for it whatever `required_at` holds
  return { status: r.status, requiredByReset: !active && (r.status === "setup_required" || r.required_at !== null), pendingLive: r.pending_live === true, replacementLive: active && r.next_live === true,
           recoveryLeft: active ? Math.max(0, Math.min(FACTOR_RECOVERY_CODES, Number(r.left))) : 0,
           activatedAt: active && r.activated_at ? new Date(r.activated_at).toISOString() : null,
           requiredAt: !active && r.required_at ? new Date(r.required_at).toISOString() : null };
}

// ------------------------------------------------------------------------------------------------ ticket and handle

const grantHash = (plain: string): Buffer => createHash("sha256").update(plain, "utf8").digest();

/**
 * A new setup ticket or confirmation handle of a person, bound to the password record given (the one verified, or the
 * current one): it replaces whatever the person had (one per person). expires — a time, or null for SETUP_TICKET_MS.
 */
export async function issueGrant(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string, kind: GrantKind, passwordRecord: string,
                                 expires: Date | null = null): Promise<{ value: string; expires_at: string }> {
  const value = GRANT_PREFIX[kind] + randomBytes(32).toString("base64url");
  const r = await q.query(
    `INSERT INTO local_factor_grants (person_id, instance_id, kind, token_hash, password_print, expires_at)
     VALUES ($1, $2, $3, $4, sha256(convert_to($5, 'UTF8')), COALESCE($6::timestamptz, now() + $7 * interval '1 millisecond'))
     ON CONFLICT (person_id) DO UPDATE SET instance_id = EXCLUDED.instance_id, kind = EXCLUDED.kind, token_hash = EXCLUDED.token_hash,
            password_print = EXCLUDED.password_print, expires_at = EXCLUDED.expires_at, created_at = now()
     RETURNING expires_at`, [personId, app.instanceId, kind, grantHash(value), passwordRecord, expires ? expires.toISOString() : null, SETUP_TICKET_MS]);
  return { value, expires_at: new Date(r.rows[0].expires_at).toISOString() };
}

/** Is this a value of the form of a grant of this kind (checked before any database work). */
export const grantShapeOk = (kind: GrantKind, value: unknown): value is string =>
  typeof value === "string" && value.length <= GRANT_MAX && value.startsWith(GRANT_PREFIX[kind]);

/**
 * The live grant of this kind with this value: its credential is live (not disabled, a password set), its password record
 * is the one the grant was made for, the person is active, the grant has not expired. null — none of that. The credential
 * and the person are held (FOR SHARE); the grant row is not locked here — spendGrant removes it last, so the order of locks
 * stays credential → factor lock → factor row → grant, as everywhere else.
 */
export async function findGrant(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, kind: GrantKind, value: unknown):
    Promise<{ personId: string; login: string; record: string } | null> {
  if (!grantShapeOk(kind, value)) return null;
  const r = (await q.query(
    `SELECT g.person_id, p.login, c.password_hash
       FROM local_factor_grants g
       JOIN local_credentials c ON c.person_id = g.person_id AND c.instance_id = g.instance_id
       JOIN people p ON p.id = g.person_id AND p.instance_id = g.instance_id
      WHERE g.token_hash = $1 AND g.kind = $2 AND g.instance_id = $3 AND g.expires_at > now()
        AND c.disabled_at IS NULL AND c.password_hash IS NOT NULL AND sha256(convert_to(c.password_hash, 'UTF8')) = g.password_print AND p.active
      FOR SHARE OF c, p`, [grantHash(value), kind, app.instanceId])).rows[0] as { person_id: string; login: string; password_hash: string } | undefined;
  return r ? { personId: r.person_id, login: r.login, record: r.password_hash } : null;
}

/**
 * The grant read by findGrant, read again and locked (FOR UPDATE) once the caller holds the factor lock: false — it was
 * spent or replaced meanwhile (a parallel start, a new sign-in), and the caller changes nothing.
 */
export async function holdGrant(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string, kind: GrantKind, value: string): Promise<boolean> {
  const r = await q.query(
    `SELECT 1 FROM local_factor_grants WHERE person_id = $1 AND instance_id = $2 AND kind = $3 AND token_hash = $4 AND expires_at > now() FOR UPDATE`,
    [personId, app.instanceId, kind, grantHash(value)]);
  return r.rowCount === 1;
}

/** Spend this grant: true when it was still there (a parallel use of the same value finds nothing). */
export async function spendGrant(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string, kind: GrantKind, value: string): Promise<boolean> {
  const r = await q.query("DELETE FROM local_factor_grants WHERE person_id = $1 AND instance_id = $2 AND kind = $3 AND token_hash = $4",
                          [personId, app.instanceId, kind, grantHash(value)]);
  return r.rowCount === 1;
}

/** Spend (remove) whatever ticket or handle a person has. */
export async function dropGrants(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string): Promise<void> {
  await q.query("DELETE FROM local_factor_grants WHERE person_id = $1 AND instance_id = $2", [personId, app.instanceId]);
}

// ------------------------------------------------------------------------------------------------ setup

type Shown = { otpauth_uri: string; secret_text: string; qr_svg: string; expires_at: string };

/**
 * Which flow a pending setup (or replacement) belongs to, and what binds it: the setup at sign-in (ticket and handle) or the
 * person's own page in a workplace session (that session). Both carry the password record that was verified when the setup
 * began; the row keeps its SHA-256 (setup_print), so a confirmation after a password change finds nothing to confirm.
 */
export type SetupOrigin = { flow: "sign_in"; record: string } | { flow: "own"; record: string; session: string };
const originParams = (o: SetupOrigin): [string, string | null, string] => [o.flow, o.flow === "own" ? o.session : null, o.record];

/**
 * A new pending secret for a person without an active factor (10 minutes; a pending one is replaced, whichever flow began
 * it; the mark of an administrator's reset stays), bound to its flow. The caller holds the factor lock and has seen no active
 * factor; an active row is never touched (null then).
 */
export async function startPending(q: Pick<pg.PoolClient, "query">, app: App, personId: string, login: string, origin: SetupOrigin): Promise<Shown | null> {
  const secret = newTotpSecret();
  try {
    const enc = sealFactorSecret(app, workplaceBinding(personId), secret);
    const r = await q.query(
      `INSERT INTO local_totp (person_id, instance_id, secret_enc, status, pending_expires_at, setup_flow, setup_session, setup_print)
       VALUES ($1, $2, $3::jsonb, 'pending', now() + $4 * interval '1 millisecond', $5, $6::uuid, sha256(convert_to($7, 'UTF8')))
       ON CONFLICT (person_id) DO UPDATE SET secret_enc = EXCLUDED.secret_enc, instance_id = EXCLUDED.instance_id, status = 'pending',
              pending_expires_at = EXCLUDED.pending_expires_at, last_step = NULL, activated_at = NULL, recovery_hashes = '{}',
              bad_codes = 0, locked_until = NULL, next_secret_enc = NULL, next_expires_at = NULL, next_bad_codes = 0,
              setup_flow = EXCLUDED.setup_flow, setup_session = EXCLUDED.setup_session, setup_print = EXCLUDED.setup_print
        WHERE local_totp.status <> 'active'
       RETURNING pending_expires_at`, [personId, app.instanceId, JSON.stringify(enc), FACTOR_PENDING_MS, ...originParams(origin)]);
    if (!r.rowCount) return null;
    return { ...shownSecret(workplaceTotpIssuer(app), accountLabel(login, "workplace"), secret), expires_at: new Date(r.rows[0].pending_expires_at).toISOString() };
  } finally {
    secret.fill(0);
  }
}

/**
 * A new pending secret beside the active factor (a replacement, only from the person's own page): the active one keeps
 * working until this one is confirmed.
 */
export async function startReplacement(q: Pick<pg.PoolClient, "query">, app: App, personId: string, login: string,
                                       origin: Extract<SetupOrigin, { flow: "own" }>): Promise<Shown | null> {
  const secret = newTotpSecret();
  try {
    const enc = sealFactorSecret(app, workplaceBinding(personId), secret);
    const r = await q.query(
      `UPDATE local_totp SET next_secret_enc = $3::jsonb, next_expires_at = now() + $4 * interval '1 millisecond', next_bad_codes = 0,
              setup_flow = $5, setup_session = $6::uuid, setup_print = sha256(convert_to($7, 'UTF8'))
        WHERE person_id = $1 AND instance_id = $2 AND status = 'active' RETURNING next_expires_at`,
      [personId, app.instanceId, JSON.stringify(enc), FACTOR_PENDING_MS, ...originParams(origin)]);
    if (!r.rowCount) return null;
    return { ...shownSecret(workplaceTotpIssuer(app), accountLabel(login, "workplace"), secret), expires_at: new Date(r.rows[0].next_expires_at).toISOString() };
  } finally {
    secret.fill(0);
  }
}

export type ConfirmResult = { recovery_codes: string[]; replaced: boolean } | { error: "bad_code" | "code_expired"; ended?: boolean };

/**
 * Confirm a pending setup (or, while a factor is active, its pending replacement) with the first code: the factor becomes
 * active (that step is its last_step), ten recovery codes are issued and returned once, the mark of a reset goes. Only the
 * pending state of the flow given counts: begun by that flow, with that password record (and, on the own page, by that
 * session). Nothing of the kind, or it ran out — code_expired, and nothing is counted or changed. A wrong code counts, and
 * the fifth one ends the pending setup (ended: true) — a pending row returns to "setup required" when a reset asked for it,
 * else it is removed; a replacement is dropped and the active factor stays. beforeWrite runs after the code is found right
 * and before anything is written (the strict audit record).
 */
export async function confirmPending(q: Pick<pg.PoolClient, "query">, app: App, personId: string, code: unknown, origin: SetupOrigin,
                                     o: { nowMs?: number; replacement?: boolean; beforeWrite?: () => Promise<void> } = {}): Promise<ConfirmResult> {
  const digits = totpCodeDigits(code);
  const nowMs = o.nowMs ?? Date.now();
  const b = workplaceBinding(personId);
  const owned = "setup_flow = $3 AND setup_session IS NOT DISTINCT FROM $4::uuid AND setup_print = sha256(convert_to($5, 'UTF8'))";
  const row = (await q.query(o.replacement
    ? `SELECT next_secret_enc AS secret_enc, next_bad_codes AS bad_codes FROM local_totp
        WHERE person_id = $1 AND instance_id = $2 AND status = 'active' AND next_expires_at > now() AND ${owned} FOR UPDATE`
    : `SELECT secret_enc, bad_codes FROM local_totp
        WHERE person_id = $1 AND instance_id = $2 AND status = 'pending' AND pending_expires_at > now() AND ${owned} FOR UPDATE`,
    [personId, app.instanceId, ...originParams(origin)])).rows[0] as { secret_enc: unknown; bad_codes: number } | undefined;
  if (!row) return { error: "code_expired" };
  const secret = openFactorSecret(app, b, row.secret_enc);
  const v = digits ? totpVerify(secret, digits, nowMs, null) : { ok: false as const };
  secret.fill(0);
  if (!v.ok) {
    const n = Number(row.bad_codes) + 1;
    if (n < FACTOR_MAX_BAD) {
      await q.query(o.replacement ? "UPDATE local_totp SET next_bad_codes = $2 WHERE person_id = $1" : "UPDATE local_totp SET bad_codes = $2 WHERE person_id = $1", [personId, n]);
      return { error: "bad_code" };
    }
    if (o.replacement) {
      await q.query(`UPDATE local_totp SET next_secret_enc = NULL, next_expires_at = NULL, next_bad_codes = 0, setup_flow = NULL, setup_session = NULL, setup_print = NULL
                      WHERE person_id = $1`, [personId]);
    }
    else await killPending(q, personId);
    await dropGrants(q, app, personId);
    return { error: "bad_code", ended: true };
  }
  const { codes, hashes } = newRecoveryCodes(b);
  await o.beforeWrite?.();
  const u = await q.query(o.replacement
    ? `UPDATE local_totp SET secret_enc = next_secret_enc, last_step = $2, activated_at = now(), recovery_hashes = $3::text[],
              next_secret_enc = NULL, next_expires_at = NULL, next_bad_codes = 0, bad_codes = 0, locked_until = NULL,
              setup_flow = NULL, setup_session = NULL, setup_print = NULL
        WHERE person_id = $1 AND status = 'active' AND next_expires_at > now()`
    : `UPDATE local_totp SET status = 'active', last_step = $2, activated_at = now(), recovery_hashes = $3::text[], pending_expires_at = NULL,
              bad_codes = 0, locked_until = NULL, required_at = NULL, setup_flow = NULL, setup_session = NULL, setup_print = NULL
        WHERE person_id = $1 AND status = 'pending' AND pending_expires_at > now()`, [personId, v.step, hashes]);
  if (u.rowCount !== 1) return { error: "code_expired" };
  return { recovery_codes: codes, replaced: o.replacement === true };
}

/** A pending setup ends: back to "setup required" when a reset asked for it, else no row. */
async function killPending(q: Pick<pg.PoolClient, "query">, personId: string): Promise<void> {
  await q.query(
    `UPDATE local_totp SET status = 'setup_required', secret_enc = NULL, pending_expires_at = NULL, bad_codes = 0, locked_until = NULL,
            setup_flow = NULL, setup_session = NULL, setup_print = NULL
      WHERE person_id = $1 AND status = 'pending' AND required_at IS NOT NULL`, [personId]);
  await q.query("DELETE FROM local_totp WHERE person_id = $1 AND status = 'pending' AND required_at IS NULL", [personId]);
}

/** New recovery codes of an active factor: the old ones stop working. */
export async function renewRecoveryCodes(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string): Promise<string[] | null> {
  const { codes, hashes } = newRecoveryCodes(workplaceBinding(personId));
  const u = await q.query("UPDATE local_totp SET recovery_hashes = $3::text[] WHERE person_id = $1 AND instance_id = $2 AND status = 'active'", [personId, app.instanceId, hashes]);
  return u.rowCount === 1 ? codes : null;
}

/** Remove a person's factor (the switch-off): the row and any ticket or handle. */
export async function removeFactor(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string): Promise<void> {
  await q.query("DELETE FROM local_totp WHERE person_id = $1 AND instance_id = $2", [personId, app.instanceId]);
  await dropGrants(q, app, personId);
}

/**
 * The administrator's reset: no secret, no recovery codes, no ticket or handle; the row says "setup required", so the next
 * sign-in asks for a setup whatever the setting says.
 */
export async function resetToSetupRequired(q: Pick<pg.PoolClient, "query">, app: Pick<App, "instanceId">, personId: string): Promise<void> {
  await q.query(
    `INSERT INTO local_totp (person_id, instance_id, status, required_at) VALUES ($1, $2, 'setup_required', now())
     ON CONFLICT (person_id) DO UPDATE SET instance_id = EXCLUDED.instance_id, status = 'setup_required', secret_enc = NULL, last_step = NULL,
            pending_expires_at = NULL, activated_at = NULL, recovery_hashes = '{}', bad_codes = 0, locked_until = NULL, required_at = now(),
            next_secret_enc = NULL, next_expires_at = NULL, next_bad_codes = 0, setup_flow = NULL, setup_session = NULL, setup_print = NULL`,
    [personId, app.instanceId]);
  await dropGrants(q, app, personId);
}

/** Active local accounts (a password set, not disabled, the person active) without an active factor — the "Readiness" count. */
export async function localAccountsWithoutFactor(q: Pick<pg.Pool, "query">, instanceId: string): Promise<{ accounts: number; without: number }> {
  const r = (await q.query(
    `SELECT count(*)::int AS accounts,
            count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM local_totp t WHERE t.person_id = c.person_id AND t.instance_id = c.instance_id AND t.status = 'active'))::int AS without
       FROM local_credentials c JOIN people p ON p.id = c.person_id AND p.instance_id = c.instance_id
      WHERE c.instance_id = $1 AND c.disabled_at IS NULL AND c.password_hash IS NOT NULL AND p.active`, [instanceId])).rows[0] as { accounts: number; without: number } | undefined;
  return { accounts: Number(r?.accounts ?? 0), without: Number(r?.without ?? 0) };
}
