// A memory administrator logs in from outside only with WebAuthn. While there are no keys (or
// admin.webauthn_required is off) — no password, no grant, and the sweep turns their access off (admin_no_webauthn).
// Before the keys table and the right on it exist — 0 keys: «closed», not «allowed».
// «Not allowed» only in advanced (SQL security_mode() — the same mode as the gateway's, with an anchor floor). In
// basic a memory administrator logs in from outside by the employee rules. The mode was not read (no function yet,
// no right) — advanced: doubt goes to «closed».
import type { OtherSettings } from "./settings.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }> };

/**
 * Active security mode by the DB; not read — advanced (closed). No instance given — the instance of the person's
 * card (security_mode(NULL) with several instances fails, and an administrator in basic would be closed for nothing).
 */
export async function securityModeOf(db: Queryable, instanceId?: string, personId?: string): Promise<"basic" | "advanced"> {
  try {
    const r = instanceId || !personId
      ? await db.query("SELECT security_mode($1) AS m", [instanceId ?? null])
      : await db.query("SELECT security_mode((SELECT instance_id FROM people WHERE id = $1)) AS m", [personId]);
    return r.rows[0]?.m === "basic" ? "basic" : "advanced";
  } catch {
    return "advanced";
  }
}

/**
 * true — the person is a memory admin barred from outside (advanced and not enough active WebAuthn keys
 * bound to a device: synced keys with the BE flag do not count — as in «Readiness» of advanced).
 */
export async function adminWithoutWebauthn(db: Queryable, personId: string, o: Pick<OtherSettings, "webauthn_required" | "webauthn_min_keys">,
                                           instanceId?: string): Promise<boolean> {
  const { rows } = await db.query("SELECT 1 FROM v_memory_admins WHERE person_id = $1 LIMIT 1", [personId]);
  if (!rows.length) return false;
  if ((await securityModeOf(db, instanceId, personId)) === "basic") return false;
  if (!o.webauthn_required) return true;
  let keys = 0;
  try {
    const r = await db.query("SELECT count(*)::int AS n FROM admin_webauthn_credentials WHERE person_id = $1 AND disabled_at IS NULL AND backup_eligible IS FALSE", [personId]);
    keys = Number(r.rows[0]?.n ?? 0);
  } catch {
    keys = 0;          // no table or right yet: no keys seen — closed
  }
  return keys < o.webauthn_min_keys;
}
