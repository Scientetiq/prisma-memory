// Second factor «app with codes»: the person's TOTP secret in mfa_factors (ciphertext
// with key mfa-key-<v>), recovery codes — recovery.ts, the wrong-code budget — budget.ts. Only memory-authcheck:
// the gateway and edge have no rights on mfa_*; the gateway runs inside setup via the socket.
//
// Code check (check, verify): an active totp factor exists → budget (locked — the code is not counted) → by input
// form: 6 digits — TOTP (steps ±1, only a step newer than last_step, the taken step is written in one conditional
// statement — of two parallel logins with one code one passes), 10 base32 chars — a recovery code. Locking — a mail to
// the person (security / factor_locked) and event factor_locked; a recovery code — mail and event recovery_used.
// From inside (scope inside: proof by code in the workplace, setup confirmation) the mails differ: locking —
// factor_locked_inside (phone replacement and new codes locked, outside login not), a recovery code — no mail
// recovery_used: factor_replaced or recovery_reissued goes out next anyway.
// Events are the same in both cases.
//
// Budgets are separate (CheckContext.scope): outside login — by AD account (ctx.accountGuid or the person's link; without a
// directory — the derived outside key of people.ts outsideKey, FactorDeps.accountKey),
// the workplace (scope inside: proof by code, setup confirmation) — by the person. Whoever knows the login from outside
// locks only outside login, not phone replacement inside. A person with no AD link has no outside login; their only
// budget: by person_id.
//
// Setup (enrollStart, enrollConfirm): a pending row (activated_at empty, term edge.mfa_pending_ttl_min) — the secret
// is shown once in otpauth:// and as text; the first right code in one transaction enables it, disables the earlier
// factor (phone replacement) and issues a new set of recovery codes. The rules «fresh login», «first setup from the
// office», «replacement with proof» and the setup mails are in enroll-api.ts, not here.
//
// person_id and the pending setup id are taken only as uuid and made canonical (lowercase): the AAD of the
// secret and the HMAC of recovery codes depend on it; not a uuid — «no factor» or «no person».
import { commitOrThrow } from "@memory/shared/db-pool";   // a COMMIT answered with ROLLBACK is an error
import { randomBytes, randomUUID } from "node:crypto";
import type pg from "pg";
import {
  newTotpSecret, otpauthUriWithin, queueSecurityMail, secretText, TOTP_SECRET_BYTES, totpVerify, type CheckContext, type EnrollableProvider,
  type EnrollConfirmResult, type EnrollStart, type SecurityMailTemplate,
} from "@memory/shared/factor";
import { noticeTime } from "@memory/shared/external-notices";
import { KeyedMutex } from "../budget/lock.ts";
import { adGuidOf } from "../people.ts";
import { CodeBudgetBusy, withCodeBudget, withCodeBudgetOn, type BudgetOutcome, type BudgetResult, type CodeLimits } from "./budget.ts";
import { factorEvent } from "./events.ts";
import { canonicalUuid, FactorKeyMissing, openSecret, sealSecret, type SealedRow } from "./keys.ts";
import { issueRecoveryCodes, recoveryForm, recoveryLeft, verifyRecovery } from "./recovery.ts";
import { FactorError, type CheckingProvider, type CodeCheck, type FactorDeps } from "./types.ts";

type Q = Pick<pg.PoolClient, "query">;

/** Input form: 6 digits (spaces do not count) — an app code; 10 base32 chars — a recovery code; else null. */
export function codeForm(input: unknown): "totp" | "recovery" | null {
  if (typeof input !== "string" || input.length > 64) return null;
  if (/^[0-9]{6}$/.test(input.replace(/\s+/g, ""))) return "totp";
  return recoveryForm(input) ? "recovery" : null;
}

/** Active factor (of any kind): a person has one (mfa_factors_active_idx). */
const ACTIVE = "activated_at IS NOT NULL AND disabled_at IS NULL";
/** Active factor of this method: a row of another kind (radius_otp) is not checked by the app with codes. */
const ACTIVE_TOTP = `kind = 'totp' AND ${ACTIVE}`;

/** Phone name length — as in the socket contract (EnrollStartRequest.label, FactorStatus.label). */
export const LABEL_MAX = 40;

/** Phone name: one line without control chars, at most LABEL_MAX chars (longer — cut); empty — no name. */
export function cleanLabel(label: string | null | undefined): string | null {
  if (typeof label !== "string") return null;
  const s = Array.from(label.replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim()).slice(0, LABEL_MAX).join("").trim();
  return s.length >= 1 ? s : null;
}

export class TotpProvider implements EnrollableProvider, CheckingProvider {
  readonly kind = "totp";
  readonly style = "code" as const;

  private readonly mutex: KeyedMutex;

  constructor(private readonly d: FactorDeps) {
    this.mutex = d.mutex ?? new KeyedMutex();
  }

  private get random(): (n: number) => Buffer { return this.d.random ?? randomBytes; }

  private limits(): CodeLimits {
    const c = this.d.config();
    return { perWindow: c.codeFailuresPerWindow, windowMin: c.codeFailuresWindowMin, perDay: c.codeFailuresPerDay, lockMin: c.codeLockMin };
  }

  /**
   * Code budget key — workplace: the person; outside login: the account key (as the password budget: the AD account, or
   * without a directory the derived outside key — FactorDeps.accountKey), no key: the person (with a directory only: the
   * derived key always exists without one, so wrong codes typed outside never block the factor actions inside).
   */
  private async budgetKey(q: Q, personId: string, ctx?: Pick<CheckContext, "accountGuid" | "scope">): Promise<string> {
    if (ctx?.scope === "inside") return personId;
    const given = canonicalUuid(ctx?.accountGuid);
    if (given) return given;
    return (this.d.accountKey ? await this.d.accountKey(q, personId) : await adGuidOf(q, personId)) ?? personId;
  }

  /**
   * Budget on the caller's connection (conn) or its own pool one — via the in-process queue. lockWaitMs — wait limit
   * for the row, from the check context (outside login's code step); none — the method's own.
   */
  private budget<T>(conn: pg.PoolClient | undefined, key: string, now: number,
                    fn: (c: pg.PoolClient) => Promise<BudgetOutcome<T>>, waitMs?: number): Promise<BudgetResult<T>> {
    const lockWaitMs = waitMs === undefined ? this.d.codeLockWaitMs : Math.min(60_000, Math.max(1, Math.ceil(waitMs)));
    return conn
      ? withCodeBudgetOn(conn, key, now, this.limits(), fn, { lockWaitMs })
      : withCodeBudget(this.d.db, key, now, this.limits(), fn, { mutex: this.mutex, lockWaitMs });
  }

  private async activeRow(q: Q, personId: string, lock = false): Promise<SealedRow & { last_step: number | null } | null> {
    const { rows } = await q.query(
      `SELECT id, person_id, key_version, secret_enc, last_step FROM mfa_factors WHERE person_id = $1 AND ${ACTIVE_TOTP}${lock ? " FOR UPDATE" : ""}`,
      [personId]);
    const r = rows[0];
    return r ? { id: String(r.id), person_id: String(r.person_id), key_version: Number(r.key_version), secret_enc: r.secret_enc as Buffer,
      last_step: r.last_step === null ? null : Number(r.last_step) } : null;
  }

  /**
   * No key of the row's version. Newer than the current key — factor_key_ahead: the row was rekeyed (rekey --apply),
   * but the service not restarted on the new key; else factor_key_missing (old file removed
   * too early).
   */
  private keyMissing(row: { id: string; key_version: number }): void {
    const cur = this.d.keys.secret.current;
    if (cur !== null && row.key_version > cur) {
      this.d.log.error("factor_key_ahead", { factor_id: row.id, key_version: row.key_version, service_current: cur });
    } else {
      this.d.log.error("factor_key_missing", { factor_id: row.id, key_version: row.key_version });
    }
  }

  /** Open the secret; no key or it did not open — null and a log line (no values). */
  private open(row: SealedRow): Buffer | null {
    try {
      return openSecret(this.d.keys, row);
    } catch (e) {
      if (e instanceof FactorKeyMissing) this.keyMissing(row);
      else this.d.log.error("factor_secret_undecryptable", { factor_id: row.id, key_version: row.key_version });
      return null;
    }
  }

  /** Whether the person has an active factor of THIS method (totp). «Any factor at all» — hasActiveFactor (registry.ts). */
  async enrolled(personId: string): Promise<boolean> {
    const pid = canonicalUuid(personId);
    if (!pid) return false;
    const { rows } = await this.d.db.query(`SELECT 1 FROM mfa_factors WHERE person_id = $1 AND ${ACTIVE_TOTP}`, [pid]);
    return rows.length > 0;
  }

  async verify(personId: string, input: { code: string }, ctx: CheckContext): Promise<"ok" | "bad" | "unavailable"> {
    const r = await this.check(personId, input, ctx);
    return r.ok ? "ok" : r.reason === "unavailable" ? "unavailable" : "bad";
  }

  /** Check of an app code or a recovery code (see the file header). */
  async check(personId: string, input: { code: string }, ctx: CheckContext, conn?: pg.PoolClient): Promise<CodeCheck> {
    const pid = canonicalUuid(personId);
    if (!pid) return { ok: false, reason: "not_enrolled" };
    const q: Q = conn ?? this.d.db;
    const now = ctx.nowMs;
    const form = codeForm(input?.code);
    const row = await this.activeRow(q, pid);
    if (!row) return { ok: false, reason: "not_enrolled" };
    if (form === "totp" && !this.d.keys.secret.byVersion.has(row.key_version)) {
      this.keyMissing(row);
      return { ok: false, reason: "unavailable" };
    }
    const key = await this.budgetKey(q, pid, ctx);
    type V = { level: "totp" | "recovery"; left: number } | "not_enrolled" | "unavailable" | null;
    let res: BudgetResult<V>;
    try {
      res = await this.budget<V>(conn, key, now, async (c): Promise<BudgetOutcome<V>> => {
        if (form === null) return { outcome: "bad", value: null };
        if (form === "recovery") {
          const r = await verifyRecovery(c, this.d.keys, pid, input.code, now);
          if (r.ok) return { outcome: "ok", value: { level: "recovery", left: r.left } };
          return r.reason === "unavailable" ? { outcome: "skip", value: "unavailable" } : { outcome: "bad", value: null };
        }
        const f = await this.activeRow(c, pid);
        if (!f) return { outcome: "skip", value: "not_enrolled" };
        const secret = this.open(f);
        if (!secret) return { outcome: "skip", value: "unavailable" };
        let v;
        try { v = totpVerify(secret, input.code, now, f.last_step); } finally { secret.fill(0); }
        if (!v.ok) return { outcome: "bad", value: null };
        const u = await c.query(
          `UPDATE mfa_factors SET last_step = $2
            WHERE id = $1 AND ${ACTIVE_TOTP} AND (last_step IS NULL OR last_step < $2)
            RETURNING id`, [f.id, v.step]);
        if (!u.rowCount) return { outcome: "bad", value: null };          // repeat or parallel login with the same code
        return { outcome: "ok", value: { level: "totp", left: await recoveryLeft(c, pid) } };
      }, ctx.lockWaitMs);
    } catch (e) {
      if (!(e instanceof CodeBudgetBusy)) throw e;
      this.d.log.warn("code_budget_busy", { person_id: pid, scope: ctx.scope ?? "edge" });
      return { ok: false, reason: "unavailable" };
    }
    const inside = ctx.scope === "inside";
    if (res.locked) {
      if (res.fresh) await this.notifyLocked(q, pid, res.lockedUntil, res.run || res.day, inside);
      return { ok: false, reason: "locked", lockedUntil: new Date(res.lockedUntil).toISOString() };
    }
    const val = res.value;
    if (res.outcome === "ok" && val && typeof val === "object") {
      if (val.level === "recovery") await this.notifyRecovery(q, pid, now, val.left, inside);
      return { ok: true, level: val.level, recoveryLeft: val.left };
    }
    if (val === "not_enrolled" || val === "unavailable") return { ok: false, reason: val };
    return { ok: false, reason: "bad" };
  }

  private async mail(q: Q, personId: string, template: SecurityMailTemplate, vars: { time: string; count?: number }, dedupe: string): Promise<void> {
    try {
      await queueSecurityMail(q, personId, template, vars, dedupe);
    } catch (e) {
      this.d.log.warn("security_mail_failed", { template, person_id: personId, sqlstate: (e as { code?: string }).code ?? null });
    }
  }

  /** Locking: a mail (inside — own text: locked in the workplace, outside login is not) and event factor_locked. */
  private async notifyLocked(q: Q, personId: string, until: number, count: number, inside = false): Promise<void> {
    const template: SecurityMailTemplate = inside ? "factor_locked_inside" : "factor_locked";
    await this.mail(q, personId, template, { time: noticeTime(new Date(until)) }, `${template}:${personId}:${until}`);
    await factorEvent(q, this.d.instanceId, this.d.log, "factor_locked", { person_id: personId, count });
  }

  /** Recovery code: mail recovery_used — only on outside login (from inside its own mail follows); the event — always. */
  private async notifyRecovery(q: Q, personId: string, now: number, left: number, inside = false): Promise<void> {
    if (!inside) await this.mail(q, personId, "recovery_used", { time: noticeTime(new Date(now)), count: left }, `recovery_used:${personId}:${now}:${left}`);
    await factorEvent(q, this.d.instanceId, this.d.log, "recovery_used", { person_id: personId, count: left });
  }

  /**
   * Start setup: a pending factor (the person's older pending ones go), the secret — once in the answer. No keys —
   * FactorError factor_unavailable; no person, inactive or person_id not uuid — person_unknown. The otpauth:// address
   * within the contract limit (otpauthUriWithin): a long name is shortened, line otpauth_shortened.
   */
  async enrollStart(personId: string, label: string | null, nowMs: number): Promise<EnrollStart> {
    if (this.d.keys.secret.current === null || this.d.keys.recovery.current === null) throw new FactorError("factor_unavailable");
    const pid = canonicalUuid(personId);
    if (!pid) throw new FactorError("person_unknown");
    const { rows } = await this.d.db.query("SELECT id, login, active FROM people WHERE id = $1 AND instance_id = $2", [pid, this.d.instanceId]);
    const p = rows[0];
    if (!p || p.active !== true) throw new FactorError("person_unknown");
    const owner = String(p.id);                              // as in the DB: the AAD is tied to it
    const cfg = this.d.config();
    const id = randomUUID();
    const secret = this.d.random ? this.random(TOTP_SECRET_BYTES) : newTotpSecret();
    try {
      let uri: string;
      try {
        const built = otpauthUriWithin({ issuer: cfg.issuerLabel, account: String(p.login).trim().toLowerCase(), secret });
        if (built.shortened) this.d.log.info("otpauth_shortened", { person_id: owner, issuer_chars: built.issuerChars });
        uri = built.uri;
      } catch (e) {
        if (!(e instanceof RangeError)) throw e;
        this.d.log.error("otpauth_too_long", { person_id: owner });
        throw new FactorError("factor_unavailable");
      }
      const sealed = sealSecret(this.d.keys, id, owner, secret);
      const expires = new Date(nowMs + cfg.pendingTtlMin * 60_000);
      const text = secretText(secret);
      await this.tx(async (c) => {
        await c.query(`DELETE FROM mfa_factors WHERE person_id = $1 AND activated_at IS NULL AND disabled_at IS NULL`, [owner]);
        await c.query(
          `INSERT INTO mfa_factors (id, person_id, kind, secret_enc, key_version, label, created_at, pending_expires_at)
           VALUES ($1, $2, 'totp', $3, $4, $5, $6, $7)`,
          [id, owner, sealed.secretEnc, sealed.keyVersion, cleanLabel(label), new Date(nowMs), expires]);
      });
      return { pendingId: id, otpauthUri: uri, secretText: text, expiresAt: expires.toISOString() };
    } finally {
      secret.fill(0);
    }
  }

  /**
   * Confirm setup with the first app code (the workplace code budget — by the person). Right — in one
   * transaction: factor on, the earlier one (any kind) off (disabled_reason replaced), a new set of recovery
   * codes. enrollConfirmAnswer (types.ts) maps the result to the socket answer.
   */
  async enrollConfirm(personId: string, pendingId: string, code: string, nowMs: number): Promise<EnrollConfirmResult> {
    if (this.d.keys.recovery.current === null) return { ok: false, reason: "unavailable" };
    const pid = canonicalUuid(personId), pending = canonicalUuid(pendingId);
    if (!pid || !pending) return { ok: false, reason: "expired" };
    type V = { codes: string[]; replaced: boolean } | "expired" | "unavailable" | null;
    let res: BudgetResult<V>;
    try {
      res = await this.budget<V>(undefined, pid, nowMs, async (c): Promise<BudgetOutcome<V>> => {
        const { rows } = await c.query(
          `SELECT id, person_id, key_version, secret_enc, pending_expires_at FROM mfa_factors
            WHERE id = $1 AND person_id = $2 AND activated_at IS NULL AND disabled_at IS NULL FOR UPDATE`, [pending, pid]);
        const r = rows[0];
        if (!r) return { outcome: "skip", value: "expired" };
        if (!r.pending_expires_at || new Date(r.pending_expires_at).getTime() <= nowMs) {
          await c.query("DELETE FROM mfa_factors WHERE id = $1", [pending]);
          return { outcome: "skip", value: "expired" };
        }
        const owner = String(r.person_id);
        const secret = this.open({ id: String(r.id), person_id: owner, key_version: Number(r.key_version), secret_enc: r.secret_enc as Buffer });
        if (!secret) return { outcome: "skip", value: "unavailable" };
        let v;
        try { v = totpVerify(secret, code, nowMs, null); } finally { secret.fill(0); }
        if (!v.ok) return { outcome: "bad", value: null };
        const off = await c.query(
          `UPDATE mfa_factors SET disabled_at = $2, disabled_reason = 'replaced' WHERE person_id = $1 AND ${ACTIVE}`, [owner, new Date(nowMs)]);
        await c.query(
          "UPDATE mfa_factors SET activated_at = $2, pending_expires_at = NULL, last_step = $3 WHERE id = $1", [pending, new Date(nowMs), v.step]);
        const codes = await issueRecoveryCodes(c, this.d.keys, owner, nowMs, this.random);
        return { outcome: "ok", value: { codes, replaced: (off.rowCount ?? 0) > 0 } };
      });
    } catch (e) {
      if (!(e instanceof CodeBudgetBusy)) throw e;
      this.d.log.warn("code_budget_busy", { person_id: pid, scope: "inside" });
      return { ok: false, reason: "unavailable" };
    }
    if (res.locked) {
      if (res.fresh) await this.notifyLocked(this.d.db, pid, res.lockedUntil, res.run || res.day, true);
      return { ok: false, reason: "locked" };
    }
    const val = res.value;
    if (res.outcome === "ok" && val && typeof val === "object") return { ok: true, recoveryCodes: val.codes, replaced: val.replaced };
    if (val === "expired" || val === "unavailable") return { ok: false, reason: val };
    return { ok: false, reason: "bad_code" };
  }

  /**
   * A new set of recovery codes with an active factor (the caller checks the proof by code through check with
   * scope inside). No factor or person_id not a uuid — null; no codes key — FactorError factor_unavailable.
   */
  async reissueRecovery(personId: string, nowMs: number): Promise<string[] | null> {
    if (this.d.keys.recovery.current === null) throw new FactorError("factor_unavailable");
    const pid = canonicalUuid(personId);
    if (!pid) return null;
    return this.tx(async (c) => {
      const row = await this.activeRow(c, pid, true);
      if (!row) return null;
      return issueRecoveryCodes(c, this.d.keys, row.person_id, nowMs, this.random);
    });
  }

  private async tx<T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
    const c = await this.d.db.connect();
    let broken: Error | undefined;
    try {
      await c.query("BEGIN");
      try {
        const out = await fn(c);
        await commitOrThrow(c);
        return out;
      } catch (e) {
        try { await c.query("ROLLBACK"); } catch (e2) { broken = e2 as Error; }
        throw e;
      }
    } finally {
      c.release(broken);
    }
  }
}
