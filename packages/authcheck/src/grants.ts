// Connection grants (edge_grants, step authorize): grant_id — 16 random bytes (22 base64url chars),
// in the DB — loginSecretHash (as edge_accept_connection computes it). Only the edge knows grant_id itself.
import { randomBytes, randomUUID } from "node:crypto";
import { loginSecretHash } from "@memory/wire/common";
import type { LiveSession } from "./sessions.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }> };

export interface NewGrant { id: string; grantId: string; expiresAt: number }

/** Connection grant: one per consent, lives edge.grant_ttl_min until the code exchange (edge_accept_connection). */
export async function createGrant(db: Queryable, o: { instanceId: string; session: LiveSession; clientId: string; resource: string; challengeHash: string;
                                                      now: number; ttlMin: number; random?: (n: number) => Buffer;
                                                      /** the consent version the person was shown (calls.md 12.3); the connection takes it from here */
                                                      consentVersion?: 1 | 2 }): Promise<NewGrant> {
  const grantId = (o.random ?? randomBytes)(16).toString("base64url");
  const g: NewGrant = { id: randomUUID(), grantId, expiresAt: o.now + o.ttlMin * 60_000 };
  // made only while the session's link is still live (as a sign-in session, sessions.ts)
  const r = await db.query(
    `INSERT INTO edge_grants (id, grant_hash, person_id, session_id, instance_id, client_id, resource, challenge_hash, mfa_level, created_at, expires_at, link_id, consent_version)
     SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::uuid, $13
      WHERE $12::uuid IS NULL OR EXISTS (SELECT 1 FROM login_links WHERE id = $12::uuid AND state = 'active')`,
    [g.id, loginSecretHash(grantId), o.session.personId, o.session.id, o.instanceId, o.clientId, o.resource, o.challengeHash, o.session.mfaLevel,
     new Date(o.now), new Date(g.expiresAt), o.session.linkId, o.consentVersion ?? 1]);
  if (r.rowCount !== 1) throw Object.assign(new Error("the sign-in link is no longer active"), { code: "link_gone" });
  return g;
}
