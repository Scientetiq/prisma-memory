// A person, their AD account and «Outside access» — the service's reads. An outside login does not create
// or link cards: only what is already linked and confirmed inside (as the gateway's oauthPerson, not linkPerson).
import { createHash } from "node:crypto";
import type { PasswordSource } from "@memory/wire/common";

type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>>; rowCount: number | null }> };

export interface PersonRow { id: string; active: boolean; demo: boolean }

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Card by the normalized login of its own instance; none — null. */
export async function personByLogin(db: Queryable, instanceId: string, login: string): Promise<PersonRow | null> {
  const { rows } = await db.query(
    "SELECT id, active, COALESCE(attrs->>'demo', '') = 'true' AS demo FROM people WHERE instance_id = $1 AND lower(login) = $2 LIMIT 2",
    [instanceId, login]);
  if (rows.length !== 1) return null;
  const r = rows[0]!;
  return { id: String(r.id), active: r.active === true, demo: r.demo === true };
}

export async function personById(db: Queryable, instanceId: string, id: string): Promise<PersonRow | null> {
  const { rows } = await db.query(
    "SELECT id, active, COALESCE(attrs->>'demo', '') = 'true' AS demo FROM people WHERE instance_id = $1 AND id = $2", [instanceId, id]);
  const r = rows[0];
  return r ? { id: String(r.id), active: r.active === true, demo: r.demo === true } : null;
}

/** objectGUID of the confirmed active AD link; no links or more than one — null (do not guess). */
export async function adGuidOf(db: Queryable, personId: string): Promise<string | null> {
  const { rows } = await db.query(
    "SELECT lower(external_id) AS guid FROM v_authcheck_ad_links WHERE person_id = $1 AND verified AND active LIMIT 2", [personId]);
  if (rows.length !== 1) return null;
  const g = String(rows[0]!.guid).trim();
  return GUID.test(g) ? g : null;
}

/** A verified active directory identity of the person (any number of them). */
export async function hasDirectoryIdentity(db: Queryable, personId: string): Promise<boolean> {
  const { rows } = await db.query("SELECT 1 FROM v_authcheck_ad_links WHERE person_id = $1 AND verified AND active LIMIT 1", [personId]);
  return rows.length > 0;
}

/**
 * The derived outside key of a person in an installation without a directory (password-agents.ts, step 2): a UUID of the
 * version-8 layout made from sha256 of the instance and the person id. Never the person id itself and never a key the
 * workplace counts under, so budgets and locks outside and inside stay apart; the same person in the same instance always
 * gets the same key.
 */
export function outsideKey(instanceId: string, personId: string): string {
  const h = createHash("sha256").update(`memory-outside-account-v1|${instanceId}|${personId.trim().toLowerCase()}`).digest();
  h[6] = (h[6]! & 0x0f) | 0x80;
  h[8] = (h[8]! & 0x3f) | 0x80;
  const x = h.subarray(0, 16).toString("hex");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`;
}

/** What accountKey needs of the service core. */
export interface KeySource { instanceId: string; db: Queryable; passwordSource(): PasswordSource }

/** The service runs without a directory: the anchors it verified say agents (a core without the reader — directory). */
export const isAgents = (core: { passwordSource?: () => PasswordSource }): boolean =>
  typeof core.passwordSource === "function" && core.passwordSource() === "agents";

/**
 * The account key for locks and budgets of sign-in from outside — the ONE place that answers by the variant (status
 * file «Directory assumptions»): directory — the objectGUID of the confirmed AD link (adGuidOf); agents — the derived
 * outside key, or null when the person has a verified active directory identity (the uniform refusal source_conflict).
 */
export async function accountKey(core: KeySource, personId: string, db: Queryable = core.db): Promise<string | null> {
  if (!isAgents(core)) return adGuidOf(db, personId);
  if (await hasDirectoryIdentity(db, personId)) return null;
  return outsideKey(core.instanceId, personId);
}

export interface AccessRow {
  personId: string;
  enabledAt: number | null;
  disabledAt: number | null;
  lastExternalLoginAt: number | null;
  adCheckedAt: number | null;
  adOk: boolean;
  /** The pause of calls from outside (contracts/edge/calls.md 13.2): while it is set, sign-in is refused like access off. */
  pausedAt?: number | null;
}

const ms = (v: unknown): number | null => (v ? new Date(v as string | Date).getTime() : null);

export function accessOf(r: Record<string, unknown>): AccessRow {
  return {
    personId: String(r.person_id), enabledAt: ms(r.enabled_at), disabledAt: ms(r.disabled_at), lastExternalLoginAt: ms(r.last_external_login_at),
    adCheckedAt: ms(r.ad_checked_at), adOk: r.ad_ok === true, pausedAt: ms(r.paused_at),
  };
}

export const ACCESS_COLUMNS = "person_id, enabled_at, disabled_at, last_external_login_at, ad_checked_at, ad_ok, paused_at";

export async function externalAccess(db: Queryable, personId: string): Promise<AccessRow | null> {
  const { rows } = await db.query(`SELECT ${ACCESS_COLUMNS} FROM external_access WHERE person_id = $1`, [personId]);
  return rows[0] ? accessOf(rows[0]) : null;
}

/**
 * On: a row that is switched on and not off, and not paused (calls.md 13.2 step 2: a paused account's sign-in answers like
 * any refused sign-in). Rows come from the directory sweep (the access group); nothing fades.
 */
export function accessOn(a: AccessRow | null): boolean {
  return !!a && a.enabledAt !== null && a.disabledAt === null && (a.pausedAt ?? null) === null;
}
