// Sign-in links (contracts/edge/links.md; login-check.md, "Sign-in links"). The link a request came through is checked
// right after the host and program check, before anything else of the kind: no link, an unknown, frozen or revoked
// link, a link of another kind than the edge says, a team link used by a client of another kind — fail, with no
// directory read, no budget, no slot of the shared directory limit, nothing for spray detection. A kind or client
// mismatch is something an honest edge never sends: the high alert link_binding.
// Counting and freezing are the database's (login_link_failure): the service hands it the link and reads the verdict;
// it can neither read a code hash nor unfreeze. Over its thresholds a team link is paused, never frozen: new sign-ins
// through it are refused, connections made through it keep working, and the pause ends by itself (login_link_pause_expire,
// every minute and before a paused link is refused) or by an administrator.
import { LINKED_KINDS, type LinkKind, type LoginKindName } from "@memory/wire/common";
import type { LoginRequestPayload } from "@memory/wire/login-inner";
import type { Core } from "./core.ts";
import { notify } from "./notify.ts";

export interface RequestLink { id: string; kind: LinkKind; personId: string | null; clientKind: string | null }

/** How often ended pauses of team links are lifted (the edge learns it with the next export). */
export const LINK_PAUSE_EVERY_MS = 60_000;

/** Lift the pauses whose time is over: the number lifted. */
export async function linkPauseExpire(core: Core): Promise<number> {
  const n = Number((await core.db.query("SELECT login_link_pause_expire() AS n")).rows[0]?.n ?? 0);
  if (n > 0) core.log.info("link_pause_ended", { count: n });
  return n;
}

/** Whether a request kind comes through a link (password, code, authorize). */
export const linkedKind = (kind: LoginKindName): boolean => LINKED_KINDS.includes(kind);

/** Client kind of a request's program by the anchors (clients[].kind; without the field — local_other). */
export function clientKindOf(core: Core, clientId: string): string | null {
  const c = core.anchors?.clients.find((x) => x.client_id === clientId);
  return c ? ((c as { kind?: string }).kind ?? "local_other") : null;
}

/** The live link of a request, or null: the caller answers its kind's common refusal. */
export async function requestLink(core: Core, req: LoginRequestPayload): Promise<RequestLink | null> {
  if (!req.link_id || !req.link_kind) {
    core.log.info("link_refused", { reason: "no_link", kind: req.kind });
    return null;
  }
  const read = async () => (await core.db.query(
    "SELECT id, kind, state, person_id, client_kind, paused_until <= now() AS pause_over FROM login_links WHERE id = $1 AND instance_id = $2",
    [req.link_id, core.instanceId])).rows[0];
  let r = await read();
  // a pause whose time is over ends now, not at the next pass of the timer
  if (r?.state === "paused" && r.pause_over === true) {
    await linkPauseExpire(core);
    r = await read();
  }
  if (!r || r.state !== "active") {
    core.log.info("link_refused", { reason: r ? `state_${String(r.state)}` : "unknown", kind: req.kind });
    return null;
  }
  const link: RequestLink = { id: String(r.id), kind: r.kind as LinkKind, personId: r.person_id ? String(r.person_id) : null,
                              clientKind: r.client_kind ? String(r.client_kind) : null };
  if (link.kind !== req.link_kind) {
    await core.alerts.alert("link_binding", { link_id: link.id, reason: "kind" }, { every: 600_000, key: `${link.id}:kind` });
    return null;
  }
  if (link.kind === "team" && clientKindOf(core, req.client_id) !== link.clientKind) {
    await core.alerts.alert("link_binding", { link_id: link.id, reason: "client_kind" }, { every: 600_000, key: `${link.id}:client` });
    return null;
  }
  return link;
}

/** Refusal reasons of the password and code steps that the caller's input caused: counted on a team link. */
const TEAM_COUNTED = new Set([
  "login_form", "no_person", "no_ad_link", "source_conflict", "access_off", "password_hygiene", "password_bad", "budget_exhausted", "ad_deleted",
  "ad_disabled", "ad_expired", "ad_locked", "not_in_login_groups", "in_deny_groups", "admin_count", "ad_must_change", "ad_counter",
  "not_enrolled", "verdict", "code_bad", "code_locked",
  // counted too, so that a holder of the link cannot tell a decoy account or an administrator without a key from an
  // ordinary refusal by whether the counter of the link moves
  "decoy", "admin_no_webauthn",
]);

/** Whether a refusal is counted on the link: personal — a wrong password that reached the directory; team — see above. */
export const linkCounts = (link: RequestLink, reason: string): boolean =>
  link.kind === "personal" ? reason === "password_bad" : TEAM_COUNTED.has(reason);

/** A refused sign-in through a link: counted (and maybe frozen or paused) by the database; a freeze or a pause notifies. */
export async function linkFailure(core: Core, link: RequestLink, reason: string): Promise<void> {
  if (!linkCounts(link, reason)) return;
  try {
    const { rows } = await core.db.query("SELECT login_link_failure($1) AS r", [link.id]);
    const r = String(rows[0]?.r ?? "");
    if (r.startsWith("frozen_") && link.kind === "personal" && link.personId) {
      const scope = r.slice("frozen_".length);
      core.log.warn("link_frozen", { link_id: link.id, link_kind: link.kind, scope });
      await core.alerts.alert("link_frozen", { link_id: link.id, link_kind: link.kind, scope });
      await notify(core.db, core.log, link.personId, "link_frozen", core.now(), { mail: true, dedupeKey: `link_frozen:${link.id}` });
    } else if (r.startsWith("paused_") && link.kind === "team") {
      const scope = r.slice("paused_".length);
      const { rows: f } = await core.db.query("SELECT fail_hour_count, fail_day_count, paused_until FROM login_links WHERE id = $1", [link.id]);
      const failures = Number((scope === "hour" ? f[0]?.fail_hour_count : f[0]?.fail_day_count) ?? 0);
      const until = f[0]?.paused_until ? new Date(f[0].paused_until as string).toISOString() : null;
      core.log.warn("team_link_paused", { link_id: link.id, scope, until });
      await core.alerts.alert("team_link_paused", { link_id: link.id, scope, failures, until });
    }
  } catch (e) {
    core.log.error("link_failure_failed", { link_id: link.id, sqlstate: (e as { code?: string }).code ?? null });
  }
}

/** A sign-in through a link succeeded: when and by which program (the workplace shows it); the cumulative count clears. */
export async function linkUsed(core: Core, link: RequestLink, clientId: string): Promise<void> {
  try {
    await core.db.query("SELECT login_link_used($1, $2)", [link.id, clientKindOf(core, clientId)]);
  } catch (e) {
    core.log.warn("link_used_failed", { link_id: link.id, sqlstate: (e as { code?: string }).code ?? null });
  }
}
