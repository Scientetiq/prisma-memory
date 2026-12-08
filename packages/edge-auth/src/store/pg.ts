// Store on edge-pg with role edge_auth: login.* — all of it; edge_connections and edge_tokens —
// SELECT, INSERT, UPDATE (the role cannot delete tokens: cleanup goes through edge_token_gc); back channel — through
// edge_backchannel_put; disabled clients — SELECT edge_client_blocks; person cards — SELECT edge_people.
// A transaction runs on one pool connection: BEGIN … COMMIT, ROLLBACK on error.
// Sign-in check requests (check/store.ts) — the same role: login.checks entirely, queue and copy age — SELECT edge_meta.
import { commitOrThrow } from "./commit.ts";   // a COMMIT answered with ROLLBACK is an error
import type { EdgeQueryable } from "@memory/edge-core";
import type { CheckHealthSample, CheckStore } from "../check/store.ts";
import type { AccountConnection, AsStore, AsTx, Backchannel, LoginSession, LoginTx, MfaStage, NewCode, NewConnection, NewToken, RefreshRow, RevokeReason, TakenCode, TxMfa, TxStep } from "./types.ts";
import { registryMfaLevel } from "./mfa.ts";

type PgQueryable = EdgeQueryable;
/** pg pool: a query and an own connection per transaction. */
export interface PgPoolLike extends EdgeQueryable {
  connect(): Promise<EdgeQueryable & { release(err?: boolean | Error): void }>;
}

const toDate = (v: unknown): Date => (v instanceof Date ? v : new Date(String(v)));
const toDateOrNull = (v: unknown): Date | null => (v === null || v === undefined ? null : toDate(v));

class PgTx implements AsTx {
  constructor(private readonly c: PgQueryable) {}

  async takeCode(hash: Buffer, now: Date): Promise<TakenCode | null> {
    const { rows } = await this.c.query<Record<string, unknown>>(
      `UPDATE login.codes SET used_at = $2 WHERE hash = $1 AND used_at IS NULL AND expires_at > $2
       RETURNING client_id, redirect_uri, code_challenge, resource, grant_id, person_id, mfa_level, link_id, consent_version`, [hash, now]);
    const r = rows[0];
    if (!r) return null;
    return {
      clientId: String(r.client_id), redirectUri: String(r.redirect_uri), codeChallenge: String(r.code_challenge), resource: String(r.resource),
      grantId: String(r.grant_id), personId: String(r.person_id), mfaLevel: registryMfaLevel(r.mfa_level), linkId: (r.link_id as string | null) ?? null,
      // only the literal 2 is writing: anything else is reading (the closed side)
      consentVersion: Number(r.consent_version) === 2 ? 2 : 1,
    };
  }

  async codeLink(hash: Buffer): Promise<string | null> {
    const { rows } = await this.c.query<{ link_id: string | null }>("SELECT link_id FROM login.codes WHERE hash = $1", [hash]);
    return rows[0]?.link_id ?? null;
  }

  async codePerson(hash: Buffer): Promise<string | null> {
    const { rows } = await this.c.query<{ person_id: string }>("SELECT person_id FROM login.codes WHERE hash = $1", [hash]);
    return rows[0]?.person_id ?? null;
  }

  async codeWasUsed(hash: Buffer): Promise<boolean> {
    const { rows } = await this.c.query<{ used: boolean }>("SELECT used_at IS NOT NULL AS used FROM login.codes WHERE hash = $1", [hash]);
    return rows[0]?.used === true;
  }

  async setCodeConnection(hash: Buffer, connectionId: string): Promise<void> {
    await this.c.query("UPDATE login.codes SET connection_id = $2 WHERE hash = $1", [hash, connectionId]);
  }

  async revokeByCode(codeHash: Buffer, now: Date): Promise<string | null> {
    const { rows } = await this.c.query<{ connection_id: string }>(
      `UPDATE edge_connections SET state = 'revoked', revoked_at = $2, revoked_reason = 'code_reuse'
        WHERE code_hash = $1 AND state = 'active' RETURNING connection_id`, [codeHash, now]);
    return rows[0]?.connection_id ?? null;
  }

  async lockPerson(personId: string): Promise<void> {
    await this.c.query("SELECT pg_advisory_xact_lock(hashtextextended('edge_auth_person:' || $1::text, 0))", [personId]);
  }

  async activeConnections(personId: string, now: Date): Promise<Array<{ connectionId: string; createdAt: Date }>> {
    const { rows } = await this.c.query<{ connection_id: string; created_at: unknown }>(
      `SELECT connection_id, created_at FROM edge_connections
        WHERE person_id = $1 AND state = 'active' AND expires_at > $2 AND idle_expires_at > $2
        ORDER BY created_at, connection_id`, [personId, now]);
    return rows.map((r) => ({ connectionId: r.connection_id, createdAt: toDate(r.created_at) }));
  }

  async insertConnection(c: NewConnection): Promise<void> {
    await this.c.query(
      `INSERT INTO edge_connections (connection_id, person_id, client_id, client_kind, resource, grant_id, challenge_hash, code_hash, mfa_level,
                                     consent_version, ip_prefix, created_at, expires_at, idle_expires_at, state, link_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::cidr, $12, $13, $14, 'active', $15)`,
      [c.connectionId, c.personId, c.clientId, c.clientKind, c.resource, c.grantId, c.challengeHash, c.codeHash, registryMfaLevel(c.mfaLevel),
        c.consentVersion, c.ipPrefix, c.createdAt, c.expiresAt, c.idleExpiresAt, c.linkId ?? null]);
  }

  async insertToken(t: NewToken): Promise<void> {
    await this.c.query("INSERT INTO edge_tokens (hash, kind, connection_id, generation, k_rt_kid, expires_at) VALUES ($1, $2, $3, $4, $5, $6)",
      [t.hash, t.kind, t.connectionId, t.generation, t.kRtKid, t.expiresAt]);
  }

  async revokeConnection(connectionId: string, reason: RevokeReason, now: Date): Promise<boolean> {
    const { rows } = await this.c.query(
      `UPDATE edge_connections SET state = 'revoked', revoked_at = $3, revoked_reason = $2
        WHERE connection_id = $1 AND state = 'active' RETURNING connection_id`, [connectionId, reason, now]);
    return rows.length > 0;
  }

  async lockRefresh(hash: Buffer): Promise<RefreshRow | null> {
    const { rows } = await this.c.query<Record<string, unknown>>(
      `SELECT t.hash, t.generation, t.k_rt_kid, t.expires_at AS token_expires_at, t.rotated_at, t.successor_hash, t.replays,
              c.connection_id, c.person_id, c.client_id, c.resource, c.state, c.expires_at, c.idle_expires_at, c.mfa_level, c.link_id,
              p.active, p.external_access, p.ad_ok_until
         FROM edge_tokens t
         JOIN edge_connections c ON c.connection_id = t.connection_id
         LEFT JOIN edge_people p ON p.person_id = c.person_id
        WHERE t.hash = $1 AND t.kind = 'rt'
          FOR UPDATE OF t, c`, [hash]);
    const r = rows[0];
    if (!r) return null;
    return {
      hash: r.hash as Buffer, generation: Number(r.generation), kRtKid: r.k_rt_kid === null ? null : Number(r.k_rt_kid),
      tokenExpiresAt: toDate(r.token_expires_at), rotatedAt: toDateOrNull(r.rotated_at), successorHash: (r.successor_hash as Buffer | null) ?? null,
      replays: Number(r.replays), connectionId: String(r.connection_id), personId: String(r.person_id), clientId: String(r.client_id),
      resource: String(r.resource), state: String(r.state), expiresAt: toDate(r.expires_at), idleExpiresAt: toDate(r.idle_expires_at),
      mfaLevel: typeof r.mfa_level === "string" ? r.mfa_level : null, linkId: (r.link_id as string | null) ?? null,
      personActive: r.active === null || r.active === undefined ? null : r.active === true,
      externalAccess: r.external_access === null || r.external_access === undefined ? null : r.external_access === true,
      // -infinity arrives as a string or an invalid date — that means "expired"
      adOkUntil: r.ad_ok_until === null || r.ad_ok_until === undefined ? null : adDate(r.ad_ok_until),
    };
  }

  async refreshIsCurrent(hash: Buffer): Promise<boolean> {
    const { rows } = await this.c.query<{ cur: boolean }>("SELECT rotated_at IS NULL AS cur FROM edge_tokens WHERE hash = $1 AND kind = 'rt'", [hash]);
    return rows[0]?.cur === true;
  }

  async markRotated(hash: Buffer, successorHash: Buffer, kRtKid: number, now: Date): Promise<void> {
    await this.c.query("UPDATE edge_tokens SET rotated_at = $2, successor_hash = $3, k_rt_kid = $4 WHERE hash = $1", [hash, now, successorHash, kRtKid]);
  }

  async bumpReplays(hash: Buffer): Promise<void> {
    await this.c.query("UPDATE edge_tokens SET replays = replays + 1 WHERE hash = $1", [hash]);
  }

  async touchConnection(connectionId: string, now: Date, idleDays: number): Promise<boolean> {
    const { rows } = await this.c.query(
      `UPDATE edge_connections SET last_used_at = $2::timestamptz, idle_expires_at = least($2::timestamptz + make_interval(days => $3::int), expires_at)
        WHERE connection_id = $1 AND state = 'active' AND (last_used_at IS NULL OR last_used_at <= $2::timestamptz - interval '1 minute')
        RETURNING connection_id`, [connectionId, now, idleDays]);
    return rows.length > 0;
  }

  async tokenConnection(hash: Buffer): Promise<{ connectionId: string; clientId: string; state: string; linkId: string | null } | null> {
    const { rows } = await this.c.query<{ connection_id: string; client_id: string; state: string; link_id: string | null }>(
      `SELECT c.connection_id, c.client_id, c.state, c.link_id FROM edge_tokens t JOIN edge_connections c ON c.connection_id = t.connection_id
        WHERE t.hash = $1`, [hash]);
    const r = rows[0];
    return r ? { connectionId: r.connection_id, clientId: r.client_id, state: r.state, linkId: r.link_id ?? null } : null;
  }

  async backchannel(e: Backchannel): Promise<void> {
    await this.c.query("SELECT edge_backchannel_put($1, $2::jsonb)", [e.kind, JSON.stringify(e.body)]);
  }

  async connectionOwner(connectionId: string): Promise<string | null> {
    const { rows } = await this.c.query<{ person_id: string }>("SELECT person_id FROM edge_connections WHERE connection_id = $1", [connectionId]);
    return rows[0]?.person_id ?? null;
  }

  async revokePersonConnections(personId: string, reason: RevokeReason, now: Date): Promise<string[]> {
    await this.lockPerson(personId);
    const { rows } = await this.c.query<{ connection_id: string }>(
      `UPDATE edge_connections SET state = 'revoked', revoked_at = $3, revoked_reason = $2
        WHERE person_id = $1 AND state = 'active' RETURNING connection_id`, [personId, reason, now]);
    return rows.map((r) => r.connection_id);
  }

  async dropPersonSessions(personId: string): Promise<number> {
    let n = (await this.c.query("DELETE FROM login.sessions WHERE person_id = $1", [personId])).rowCount ?? 0;
    n += (await this.c.query("DELETE FROM login.codes WHERE person_id = $1 AND used_at IS NULL", [personId])).rowCount ?? 0;
    // the person's transactions: the <sign-in>/account page in another browser (account_ok) and the consent screen after sign-in
    n += (await this.c.query("DELETE FROM login.tx WHERE person_id = $1", [personId])).rowCount ?? 0;
    return n;
  }

  async expireConnections(now: Date, max: number): Promise<string[]> {
    const { rows } = await this.c.query<{ connection_id: string }>(
      `UPDATE edge_connections SET state = 'revoked', revoked_at = $1, revoked_reason = 'expired_idle'
        WHERE connection_id IN (SELECT connection_id FROM edge_connections
                                 WHERE state = 'active' AND (idle_expires_at <= $1 OR expires_at <= $1)
                                 ORDER BY idle_expires_at LIMIT $2 FOR UPDATE SKIP LOCKED)
          AND state = 'active'
       RETURNING connection_id`, [now, max]);
    return rows.map((r) => r.connection_id);
  }
}

/** Directory data deadline: '-infinity' and anything invalid — a time long past. */
function adDate(v: unknown): Date {
  const d = toDate(v);
  return Number.isFinite(d.getTime()) ? d : new Date(0);
}

function txRow(r: Record<string, unknown>): LoginTx {
  return {
    id: String(r.id), cookieHash: r.cookie_hash as Buffer, host: String(r.host), clientId: String(r.client_id), redirectUri: String(r.redirect_uri),
    state: (r.state as string | null) ?? null, codeChallenge: String(r.code_challenge), resource: String(r.resource), loginHint: (r.login_hint as string | null) ?? null,
    promptLogin: r.prompt_login === true, csrf: r.csrf as Buffer, step: r.step as TxStep, personId: (r.person_id as string | null) ?? null,
    createdAt: toDate(r.created_at), expiresAt: toDate(r.expires_at),
    mfaStage: (r.mfa_stage as MfaStage | null | undefined) ?? null, mfaLogin: (r.mfa_login as string | null | undefined) ?? null,
    mfaTicket: (r.mfa_ticket as string | null | undefined) ?? null,
    linkId: (r.link_id as string | null | undefined) ?? null, viaRoot: r.via_root === true,
  };
}

export class PgAsStore implements AsStore, CheckStore {
  constructor(private readonly pool: PgPoolLike) {}

  async tx<T>(fn: (t: AsTx) => Promise<T>): Promise<T> {
    const c = await this.pool.connect();
    let broken: Error | undefined;
    try {
      await c.query("BEGIN");
      const out = await fn(new PgTx(c));
      await commitOrThrow(c);
      return out;
    } catch (e) {
      try {
        await c.query("ROLLBACK");
      } catch (re) {
        broken = re instanceof Error ? re : new Error("rollback");
      }
      throw e;
    } finally {
      c.release(broken);
    }
  }

  async clientBlocked(clientId: string): Promise<boolean> {
    const { rows } = await this.pool.query("SELECT 1 FROM edge_client_blocks WHERE client_id = $1", [clientId]);
    return rows.length > 0;
  }

  async createTx(tx: LoginTx): Promise<void> {
    await this.pool.query(
      `INSERT INTO login.tx (id, cookie_hash, host, client_id, redirect_uri, state, code_challenge, resource, login_hint, prompt_login, csrf, step,
                             person_id, created_at, expires_at, mfa_stage, mfa_login, mfa_ticket, link_id, via_root)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
      [tx.id, tx.cookieHash, tx.host, tx.clientId, tx.redirectUri, tx.state, tx.codeChallenge, tx.resource, tx.loginHint, tx.promptLogin, tx.csrf,
        tx.step, tx.personId, tx.createdAt, tx.expiresAt, tx.mfaStage ?? null, tx.mfaStage ? tx.mfaLogin ?? null : null,
        tx.mfaStage === "password_ticket" ? tx.mfaTicket ?? null : null, tx.linkId ?? null, tx.viaRoot === true]);
  }

  async txByCookie(cookieHash: Buffer, now: Date): Promise<LoginTx | null> {
    const { rows } = await this.pool.query<Record<string, unknown>>("SELECT * FROM login.tx WHERE cookie_hash = $1 AND expires_at > $2", [cookieHash, now]);
    return rows[0] ? txRow(rows[0]) : null;
  }

  async updateTx(id: string, step: TxStep, personId: string | null): Promise<void> {
    await this.pool.query("UPDATE login.tx SET step = $2, person_id = $3, mfa_stage = NULL, mfa_login = NULL, mfa_ticket = NULL WHERE id = $1",
      [id, step, personId]);
  }

  async setTxMfa(id: string, m: TxMfa): Promise<void> {
    await this.pool.query("UPDATE login.tx SET mfa_stage = $2, mfa_login = $3, mfa_ticket = $4 WHERE id = $1",
      [id, m.stage, m.stage ? m.login : null, m.stage === "password_ticket" ? m.ticket : null]);
  }

  async deleteTx(id: string): Promise<boolean> {
    const r = await this.pool.query("DELETE FROM login.tx WHERE id = $1 RETURNING id", [id]);
    return r.rows.length === 1;
  }

  async liveSession(cookieHash: Buffer, now: Date): Promise<LoginSession | null> {
    const { rows } = await this.pool.query<Record<string, unknown>>(
      "SELECT cookie_hash, person_id, mfa_level, auth_time, expires_at, link_id FROM login.sessions WHERE cookie_hash = $1 AND expires_at > $2", [cookieHash, now]);
    const r = rows[0];
    if (!r) return null;
    return { cookieHash: r.cookie_hash as Buffer, personId: String(r.person_id), mfaLevel: registryMfaLevel(r.mfa_level), authTime: toDate(r.auth_time), expiresAt: toDate(r.expires_at),
      linkId: (r.link_id as string | null) ?? null };
  }

  async putSession(s: LoginSession): Promise<void> {
    await this.pool.query(
      `INSERT INTO login.sessions (cookie_hash, person_id, mfa_level, auth_time, expires_at, link_id) VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (cookie_hash) DO UPDATE SET person_id = EXCLUDED.person_id, mfa_level = EXCLUDED.mfa_level, auth_time = EXCLUDED.auth_time,
                                               expires_at = EXCLUDED.expires_at, link_id = EXCLUDED.link_id`,
      [s.cookieHash, s.personId, registryMfaLevel(s.mfaLevel), s.authTime, s.expiresAt, s.linkId ?? null]);
  }

  /**
   * Cleanup: expired transactions, sessions and codes (codes one day after expiry: code reuse finds the connection
   * by edge_connections.code_hash even without the code row), tokens through edge_token_gc (the role cannot delete them).
   * Check requests (login.checks) — gcChecks (the request client's cleanup, every 10 s). Number of deleted rows.
   */
  async gc(now: Date, maxTokens = 5000): Promise<number> {
    let n = 0;
    n += (await this.pool.query("DELETE FROM login.tx WHERE expires_at <= $1", [now])).rowCount ?? 0;
    n += (await this.pool.query("DELETE FROM login.sessions WHERE expires_at <= $1", [now])).rowCount ?? 0;
    n += (await this.pool.query("DELETE FROM login.codes WHERE expires_at <= $1::timestamptz - interval '1 day'", [now])).rowCount ?? 0;
    const { rows } = await this.pool.query<{ n: number }>("SELECT edge_token_gc($1) AS n", [maxTokens]);
    return n + Number(rows[0]?.n ?? 0);
  }

  async insertCode(c: NewCode): Promise<void> {
    await this.pool.query(
      `INSERT INTO login.codes (hash, client_id, redirect_uri, code_challenge, resource, grant_id, person_id, mfa_level, expires_at, link_id, consent_version)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [c.hash, c.clientId, c.redirectUri, c.codeChallenge, c.resource, c.grantId, c.personId, registryMfaLevel(c.mfaLevel), c.expiresAt, c.linkId ?? null, c.consentVersion === 2 ? 2 : 1]);
  }

  async enabledPerson(loginLc: string): Promise<string | null> {
    const { rows } = await this.pool.query<{ person_id: string }>(
      "SELECT person_id FROM edge_people WHERE login_lc = $1 AND external_access AND active ORDER BY person_id LIMIT 2", [loginLc]);
    // one login on two cards — the copy disagrees with the truth inside: the check does not start (generic refusal)
    return rows.length === 1 ? rows[0]!.person_id : null;
  }

  async enabledPersonById(personId: string): Promise<string | null> {
    const { rows } = await this.pool.query<{ person_id: string }>(
      "SELECT person_id FROM edge_people WHERE person_id = $1::uuid AND external_access AND active", [personId]);
    return rows[0]?.person_id ?? null;
  }

  async personConnections(personId: string, now: Date): Promise<AccountConnection[]> {
    const { rows } = await this.pool.query<{ connection_id: string; client_id: string; created_at: unknown; last_used_at: unknown }>(
      `SELECT connection_id, client_id, created_at, last_used_at FROM edge_connections
        WHERE person_id = $1 AND state = 'active' AND expires_at > $2 AND idle_expires_at > $2
        ORDER BY created_at DESC, connection_id LIMIT 50`, [personId, now]);
    return rows.map((r) => ({ connectionId: r.connection_id, clientId: r.client_id, createdAt: toDate(r.created_at), lastUsedAt: toDateOrNull(r.last_used_at) }));
  }

  async deleteSession(cookieHash: Buffer): Promise<void> {
    await this.pool.query("DELETE FROM login.sessions WHERE cookie_hash = $1", [cookieHash]);
  }

  // ---------------------------------------------------------------- sign-in check requests (check/store.ts)

  async insertCheck(id: string, kind: number, blob: Buffer): Promise<void> {
    await this.pool.query("INSERT INTO login.checks (id, kind, blob) VALUES ($1, $2, $3)", [id, kind, blob]);
  }

  async withdrawCheck(id: string): Promise<void> {
    await this.pool.query("DELETE FROM login.checks WHERE id = $1 AND taken_at IS NULL", [id]);
  }

  /**
   * Probe write: a request row is inserted and deleted in one transaction that is committed (the commit is a WAL
   * write: a probe without it would pass even on a full disk). The bridge may wake on NOTIFY and find nothing — that is intended.
   */
  async probeWrite(): Promise<void> {
    const c = await this.pool.connect();
    let broken: Error | undefined;
    try {
      await c.query("BEGIN");
      try {
        await c.query("INSERT INTO login.checks (id, kind, blob) VALUES ('00000000-0000-4000-8000-000000000000', 1, '\\x00'::bytea)");
        await c.query("DELETE FROM login.checks WHERE id = '00000000-0000-4000-8000-000000000000'");
        await commitOrThrow(c);
      } catch (e) {
        try {
          await c.query("ROLLBACK");
        } catch (re) {
          broken = re instanceof Error ? re : new Error("rollback");
        }
        throw e;
      }
    } finally {
      c.release(broken);
    }
  }

  async checkAnswer(id: string): Promise<Buffer | null> {
    const { rows } = await this.pool.query<{ answer: Buffer | null }>("SELECT answer FROM login.checks WHERE id = $1", [id]);
    return rows[0]?.answer ?? null;
  }

  async checkHealth(): Promise<CheckHealthSample> {
    const { rows } = await this.pool.query<{ queue: number; age_ms: string | number | null }>(
      `SELECT (SELECT count(*)::int FROM login.checks WHERE taken_at IS NULL AND created_at > clock_timestamp() - interval '30 seconds') AS queue,
              CASE WHEN m.watermark_received_at IS NULL THEN NULL
                   ELSE floor(extract(epoch FROM (clock_timestamp() - m.watermark_received_at)) * 1000)::bigint + COALESCE(m.watermark_age_ms, 0) END AS age_ms
         FROM edge_meta m WHERE m.id`);
    const r = rows[0];
    // no edge_meta row — as "no watermark": the copy counts as stale
    if (!r) return { queue: 0, ageMs: null };
    return { queue: Number(r.queue), ageMs: r.age_ms === null ? null : Number(r.age_ms) };
  }

  async gcChecks(now: Date): Promise<number> {
    const { rowCount } = await this.pool.query(
      `DELETE FROM login.checks
        WHERE (answered_at IS NOT NULL AND answered_at <= $1::timestamptz - interval '60 seconds')
           OR (taken_at IS NULL AND created_at <= $1::timestamptz - interval '30 seconds')
           OR (taken_at IS NOT NULL AND answered_at IS NULL AND taken_at <= $1::timestamptz - interval '60 seconds')`, [now]);
    return rowCount ?? 0;
  }
}
