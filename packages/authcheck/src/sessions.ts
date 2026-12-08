// Outside login sessions (login_sessions, step 12); connection grants — grants.ts.
// The service issues secrets, given only sealed to the edge; the DB keeps SHA-256 of base64url (loginSecretHash,
// login-check.md on login secret hashes). Session secret — 32 random bytes (43 chars), grant_id — 16 bytes (22 chars).
import { randomBytes, randomUUID } from "node:crypto";
import { loginSecretHash } from "@memory/wire/common";
import type { MfaLevel } from "@memory/wire/common";

type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }> };

export interface NewSession { id: string; secret: string; authTime: number; expiresAt: number; mfaLevel: MfaLevel }

export async function createLoginSession(db: Queryable, o: { instanceId: string; personId: string; mfaLevel: MfaLevel; now: number; hours: number;
                                                             random?: (n: number) => Buffer; linkId?: string | null }): Promise<NewSession> {
  const secret = (o.random ?? randomBytes)(32).toString("base64url");
  const s: NewSession = { id: randomUUID(), secret, authTime: o.now, expiresAt: o.now + o.hours * 3_600_000, mfaLevel: o.mfaLevel };
  // made only if its link is active when the insert runs; one let through by a removal in flight cannot be used
  // (authorize and the accept check the link again; links.md, section 7)
  const r = await db.query(
    `INSERT INTO login_sessions (id, secret_hash, person_id, instance_id, mfa_level, auth_time, created_at, expires_at, link_id)
     SELECT $1, $2, $3, $4, $5, $6, $6, $7, $8::uuid
      WHERE $8::uuid IS NULL OR EXISTS (SELECT 1 FROM login_links WHERE id = $8::uuid AND state = 'active')`,
    [s.id, loginSecretHash(secret), o.personId, o.instanceId, o.mfaLevel, new Date(s.authTime), new Date(s.expiresAt), o.linkId ?? null]);
  if (r.rowCount !== 1) throw Object.assign(new Error("the sign-in link is no longer active"), { code: "link_gone" });
  return s;
}

export interface LiveSession { id: string; personId: string; mfaLevel: MfaLevel; authTime: number; linkId: string | null }

/**
 * Session by an authorize request's secret — not expired or revoked, person active, same instance. Else null.
 * A malformed secret — null (not an exception): it gets «did not work», like an unknown one.
 */
export async function liveSession(db: Queryable, instanceId: string, secret: string, now: number): Promise<LiveSession | null> {
  let hash: Buffer;
  try { hash = loginSecretHash(secret); } catch { return null; }
  const { rows } = await db.query(
    `SELECT s.id, s.person_id, s.mfa_level, s.auth_time, s.link_id FROM login_sessions s JOIN people p ON p.id = s.person_id
      WHERE s.secret_hash = $1 AND s.instance_id = $2 AND s.revoked_at IS NULL AND s.expires_at > $3 AND p.active
        AND COALESCE(p.attrs->>'demo', '') <> 'true'`,
    [hash, instanceId, new Date(now)]);
  const r = rows[0];
  if (!r) return null;
  return { id: String(r.id), personId: String(r.person_id), mfaLevel: r.mfa_level as MfaLevel, authTime: new Date(r.auth_time as string | Date).getTime(),
           linkId: r.link_id ? String(r.link_id) : null };
}
