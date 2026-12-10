// A colleague's name from the company directory. While the directory (LDAP) is connected, its display-name attribute is
// the name a card carries: after a sign-in through the identity provider the entry is read by GUID with the service
// account, in the background; a sign-in with the directory password already holds the entry and applies it directly.
// A card whose name the people import wrote keeps that name: the import is the stronger source.
// Nothing here delays or fails a sign-in, and no failure is counted against the person or the address.
import {
  canonicalObjectGuid, directoryAccountByGuid, ldapConfig, ldapConnectProblems, LdapFailure, log, serviceBindStop, tx,
  type LdapConfig, type LdapTransport,
} from "@memory/shared";
import type { App, Caller } from "./context.ts";
import { audit } from "./audit.ts";

/** Key in `people.attrs` the people import writes on every card it creates or updates: the card's name belongs to the import. */
export const NAME_SOURCE_ATTR = "name_source";
export const NAME_SOURCE_IMPORT = "people_import";
/** `people.attrs.source` of a card created by a sign-in: the directory password (`ad`) or the identity provider (`keycloak`). */
export const SIGN_IN_CARD_SOURCES: readonly string[] = ["ad", "keycloak"];

export interface CardNameState {
  source: string | null; imported: boolean; role: string | null; manager_login: string | null;
}

/**
 * The directory may write a card's name and empty department only when a sign-in created the card and the people
 * import never wrote it: no import mark in attrs, and neither a role nor a manager (a sign-in never writes those —
 * they come from the org table, also on cards the import updated before it left its mark).
 */
export function directoryMayName(c: CardNameState): boolean {
  if (c.imported) return false;
  if (!c.source || !SIGN_IN_CARD_SOURCES.includes(c.source)) return false;
  return !(c.role ?? "").trim() && !(c.manager_login ?? "").trim();
}

const clean = (v: string | null | undefined): string | null => {
  const s = (v ?? "").replace(/\s+/g, " ").trim();
  return s ? s : null;
};

export type NameRefresh =
  | { kind: "written"; name: boolean; department: boolean }
  | { kind: "unchanged" } | { kind: "import_managed" } | { kind: "no_card" } | { kind: "off" } | { kind: "skipped"; reason: string };

/**
 * Applies the directory's name and department to a card: a non-empty name that differs from `display_name` is
 * written; the department only fills an empty one. One audit event `person_name_changed` when something was written.
 */
export async function applyDirectoryName(app: App, personId: string, entry: { name?: string | null; department?: string | null },
                                         o: { caller: Caller | null; via: "ldap" | "oidc" }): Promise<NameRefresh> {
  const name = clean(entry.name), department = clean(entry.department);
  if (!name && !department) return { kind: "unchanged" };
  const res = await tx(app.db.control, async (q): Promise<NameRefresh> => {
    const row = (await q.query(
      `SELECT display_name, department, role, manager_login, attrs->>'source' AS source, attrs ? '${NAME_SOURCE_ATTR}' AS imported
         FROM people WHERE id = $1 AND instance_id = $2 FOR UPDATE`, [personId, app.instanceId])).rows[0] as
      (CardNameState & { display_name: string; department: string | null }) | undefined;
    if (!row) return { kind: "no_card" };
    if (!directoryMayName(row)) return { kind: "import_managed" };
    const newName = name && name !== row.display_name ? name : null;
    const newDepartment = department && !(row.department ?? "").trim() ? department : null;
    if (!newName && !newDepartment) return { kind: "unchanged" };
    await q.query("UPDATE people SET display_name = COALESCE($2, display_name), department = COALESCE($3, department) WHERE id = $1 AND instance_id = $4",
                  [personId, newName, newDepartment, app.instanceId]);
    return { kind: "written", name: !!newName, department: !!newDepartment };
  });
  if (res.kind !== "written") return res;
  log.info("directory_name_refreshed", { person: personId, via: o.via, name: res.name, department: res.department });
  // The audit names the fields, not their values: the journal of sign-ins carries no full names.
  await audit(app, o.caller, { event_type: "admin", details: {
    op: "person_name_changed", person: personId, source: o.via,
    changed: [...(res.name ? ["display_name"] : []), ...(res.department ? ["department"] : [])] } });
  return { kind: "written", name: res.name, department: res.department };
}

/** Whether the directory is switched on and usable for a lookup with the service account right now. */
export function directoryUsable(cfg: LdapConfig): "usable" | "off" | "service_bind_stopped" {
  if (!cfg.enabled || ldapConnectProblems(cfg).length) return "off";
  return serviceBindStop(cfg) ? "service_bind_stopped" : "usable";
}

const skipped = (personId: string, via: string, reason: string): NameRefresh => {
  log.info("directory_name_refresh_skipped", { person: personId, via, reason });
  return { kind: "skipped", reason };
};

/** After a sign-in through the identity provider: reads the entry by GUID and applies its name and department. */
export async function refreshNameByGuid(app: App, personId: string, guid: string | null | undefined,
                                        o: { caller: Caller | null; transport?: LdapTransport }): Promise<NameRefresh> {
  const cfg = ldapConfig(app.settings);
  const state = directoryUsable(cfg);
  if (state === "off") return { kind: "off" };
  const g = canonicalObjectGuid(guid);
  if (!g) return { kind: "off" };
  if (state !== "usable") return skipped(personId, "oidc", state);
  let entry: Awaited<ReturnType<typeof directoryAccountByGuid>>;
  try {
    entry = await directoryAccountByGuid(cfg, g, { transport: o.transport });
  } catch (e) {
    return skipped(personId, "oidc", e instanceof LdapFailure ? e.code : "ldap_unreachable");
  }
  if (!entry) return skipped(personId, "oidc", "guid_not_found");
  return applyDirectoryName(app, personId, entry, { caller: o.caller, via: "oidc" });
}

const inFlight = new Set<string>();

/**
 * Starts a name refresh in the background: the caller never waits and never sees a failure. One refresh per card at
 * a time; a failure leaves one log line with a code and no personal data.
 */
export function startNameRefresh(personId: string, via: "ldap" | "oidc", run: () => Promise<NameRefresh>): Promise<void> {
  if (inFlight.has(personId)) return Promise.resolve();
  inFlight.add(personId);
  let p: Promise<unknown>;
  try { p = run(); } catch (e) { p = Promise.reject(e); }
  return p.then(() => undefined, (e: unknown) => {
    const code = (e as { code?: unknown } | null)?.code;
    log.warn("directory_name_refresh_skipped", { person: personId, via, reason: "internal", ...(typeof code === "string" ? { code: code.slice(0, 40) } : {}) });
  }).finally(() => { inFlight.delete(personId); });
}
