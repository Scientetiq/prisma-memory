// Directory sweep: every edge.ad_sweep_min (start to start), as the service account. Two parts in one pass:
//   1. Rows: everyone with «Outside access» on, in batches of 50 — the account is checked and access is switched off
//      for a directory reason (below).
//   2. The access group: the members of edge.login_groups (nested membership included) are listed once per pass; a
//      member with an active card (not demo) and exactly one confirmed AD link who has no row — or whose row this sweep
//      switched off for a directory reason (READMIT_CODES) — gets one, after the same account check as part 1 passed,
//      through external_access_group_admit (first_confirm 'group'). A row switched off by the person, an
//      administrator, support or for a compromise is never switched on by the sweep. Only with edge.login_enabled on.
//      The list incomplete (a group not found, ambiguous, members not visible, too many) — nobody is added this pass.
// Controller — the PDC if set; no PDC answer — the first live of ldap.servers
// (the sweep needs no counters, the rest replicates), and /v1/status: pdc_unreachable. edge.ad_pdc not in ldap.servers
// — we do not go to it, the sweep runs over ldap.servers, /v1/status says pdc_not_emulator (in the contract —
// pdc_unreachable). The PDC role unseen or unread — the sweep runs, the «closed» cause stays: the password
// step refuses with such a role, and /v1/status must not turn green. The role unread or the PDC refused the service bind
// for a while (51, 52, 53, 80) — the sweep goes over another live controller of ldap.servers.
// One settings snapshot per pass: address and password — from the settings the controller was picked by; before
// each person the snapshot is compared to the current one (directoryFingerprint) — changed (re-read mid-pass) — the pass
// ends and restarts on the new settings (up to three times) rather than send a new password to the old address.
//   no entry → external_access_disable(…, 'auto', 'ad_deleted'); disabled → 'ad_disabled'; expired → 'ad_expired';
//   not in edge.login_groups → 'ad_group'; edge.deny_groups or adminCount (if edge.deny_admin_count) → 'ad_deny';
//   a memory admin without WebAuthn → 'admin_no_webauthn'. A switch-off by directory — banner and mail ad_revoked.
//   Password change (pwd-change.ts): pwdLastSet after the last check (replication margin) → revoke issued before
//   the change; pwdLastSet = 0 («change at login») → revoke all and ad_ok = false. Access stays on. A lockout is
//   no reason to revoke.
//   No confirmed AD link (removed, or two) → the person cannot be checked: revoke issued (edge_revoke_person
//   'ad_link_missing') and ad_ok = false, access stays on — the link comes back, the next sweep brings back ad_ok.
//   Group membership unknown (group not found, ambiguous, members not seen; the group list in the settings
//   broken) → nobody is switched off by groups and ad_ok untouched; the pass counts as failed (groups_unreadable).
//   Check passed → ad_checked_at = now, ad_ok = true.
// Directory unavailable → nothing is revoked (the sweep stops); over an hour — alert sweep_unavailable. A failure
// for one person (entry search, database) — a log line, the sweep goes on, the pass failed. If someone's check
// is over 12 h old — alert ad_state_stale (past edge.ad_state_max_age_hours, step authorize refuses).
// Dark launch: no row on and no card that the group part could add — no directory calls at all (and no alerts).
// Without a directory (anchors password_source "agents") none of the above runs: runSweep hands the pass to the local
// sweep (sweep-agents.ts) and records its outcome here (sweep_ok, the failing-since alert, the stale check).
import { EXTERNAL_SWEEP_CODES } from "@memory/shared/external-notices";
import { LdapFailure, type LdapTarget } from "@memory/shared/ldap";
import type { AccountLdapConfig, AccountState } from "@memory/shared/ldap-account";
import { directoryFingerprint, pdcTrusted } from "./ad/directory.ts";
import type { DirectoryProblem } from "./closed.ts";
import type { Core } from "./core.ts";
import { notify } from "./notify.ts";
import { ACCESS_COLUMNS, accessOf, adGuidOf, isAgents, personById, type AccessRow } from "./people.ts";
import { revokeOnPasswordChange } from "./pwd-change.ts";
import type { EdgeSettings, OtherSettings } from "./settings.ts";
import { agentsPass } from "./sweep-agents.ts";
import { adminWithoutWebauthn } from "./v9.ts";

export const SWEEP_BATCH = 50;
const HOUR = 3_600_000;
export const STALE_ALERT_HOURS = 12;

export interface SweepResult {
  ok: boolean;
  checked: number;
  /** rows the group part added or switched back on */
  admitted: number;
  disabled: number;
  revoked: number;
  /** people the pass stumbled on (a search or database failure) */
  errors: number;
  /** people whose group membership is unknown */
  groupsUnknown: number;
  reason?: string;
}

type DisableCode = "ad_deleted" | "ad_disabled" | "ad_expired" | "ad_group" | "ad_deny" | "admin_no_webauthn" | "person_inactive";

/** Directory failures after which the sweep goes no further: connection, service account, settings. */
const FATAL = new Set(["ldap_disabled", "ldap_not_configured", "ldap_dns_failed", "ldap_unreachable", "ldap_tls_failed",
  "ldap_service_bind_failed", "ldap_base_dn_invalid", "ldap_timeout"]);
/** Directory findings the sweep sees itself and can clear when all is well. */
const SWEEP_PROBLEMS: ReadonlySet<DirectoryProblem> = new Set<DirectoryProblem>(["pdc_unreachable", "pdc_not_emulator", "groups_unreadable"]);

class Fatal extends Error {
  constructor(readonly code: string) { super(code); }
}

/** Directory settings changed mid-pass: the pass again on the new ones (SETTINGS_PASSES times), then — failed. */
const SETTINGS_CHANGED = "settings_changed";
const SETTINGS_PASSES = 3;

/** The controller refused the service bind for a while (51, 52, 53, 80 — ldap_unreachable with a result code). */
const bindRefused = (e: unknown): boolean => e instanceof LdapFailure && e.code === "ldap_unreachable" && e.resultCode !== undefined;

async function disable(core: Core, personId: string, code: DisableCode, now: number): Promise<boolean> {
  const { rows } = await core.db.query("SELECT external_access_disable($1, 'auto', $2) AS off", [personId, code]);
  const off = rows[0]?.off === true;
  if (off) {
    core.log.info("sweep_disabled", { person_id: personId, reason: code });
    if (code !== "admin_no_webauthn" && code !== "person_inactive") await notify(core.db, core.log, personId, "ad_revoked", now);
  }
  return off;
}

const ENABLED = "instance_id = $1 AND enabled_at IS NOT NULL AND disabled_at IS NULL";

/** Switch-off codes the group part may undo: the sweep's own reasons (the one list, external_access_sweep_codes() in SQL). */
export const READMIT_CODES: readonly string[] = EXTERNAL_SWEEP_CODES;

/** Cards the group part may add: active, not demo, one confirmed AD link, no row or a row the sweep may switch back on. */
const CANDIDATES = `
  SELECT p.id AS person_id, min(lower(l.external_id)) AS guid
    FROM people p JOIN v_authcheck_ad_links l ON l.person_id = p.id AND l.verified AND l.active
   WHERE p.instance_id = $1 AND p.active AND COALESCE(p.attrs->>'demo', '') <> 'true'
     AND NOT EXISTS (SELECT 1 FROM external_access e WHERE e.person_id = p.id
                        AND NOT (e.disabled_at IS NOT NULL AND e.disabled_by = 'auto' AND e.disabled_code = ANY ($2::text[])))
   GROUP BY p.id HAVING count(*) = 1`;

/** One sweep pass. A directory refusal mid-sweep stops it: the rest are not touched. */
export async function runSweep(core: Core): Promise<SweepResult> {
  const startedAt = core.now();
  const res: SweepResult = { ok: false, checked: 0, admitted: 0, disabled: 0, revoked: 0, errors: 0, groupsUnknown: 0 };
  let problem: string | null = null;
  // without a directory (anchors say agents) the local sweep runs instead and nothing below does: this sweep would switch
  // every such person off (no confirmed directory link)
  if (isAgents(core)) {
    try {
      problem = await agentsPass(core, res, startedAt);
    } catch (e) {
      problem = "sweep_error";
      core.log.warn("sweep_error", { sqlstate: (e as { code?: string }).code ?? null, error: (e as Error)?.name ?? "error" });
    }
    return finish(core, res, startedAt, problem);
  }
  for (let i = 0; i < SETTINGS_PASSES; i++) {
    try {
      problem = await pass(core, res, startedAt);
    } catch (e) {
      problem = e instanceof Fatal ? e.code : e instanceof LdapFailure ? e.code : "sweep_error";
      if (!(e instanceof Fatal) && !(e instanceof LdapFailure))
        core.log.warn("sweep_error", { sqlstate: (e as { code?: string }).code ?? null, error: (e as Error)?.name ?? "error" });
    }
    if (problem !== SETTINGS_CHANGED) break;
    core.log.info("sweep_settings_changed", { pass: i + 1 });
  }
  return finish(core, res, startedAt, problem);
}

async function pass(core: Core, res: SweepResult, now: number): Promise<string | null> {
  const edge = core.settings.edge(), other = core.settings.other(), ldap = core.settings.ldap();
  const fp = directoryFingerprint(ldap, edge);
  const { rows: any } = await core.db.query(`SELECT 1 FROM external_access WHERE ${ENABLED} LIMIT 1`, [core.instanceId]);
  const groupPart = edge.login_enabled && edge.login_groups.length > 0
    && (await core.db.query(`${CANDIDATES} LIMIT 1`, [core.instanceId, READMIT_CODES])).rows.length > 0;
  if (!any.length && !groupPart) return null;              // dark launch: nobody to check, nobody to add

  const listsBad = core.settings.invalidLists().some((k) => k === "login_groups" || k === "deny_groups");
  let target: LdapTarget | null = null;
  /** the controller that refused bind or role: fallback address — another of ldap.servers, if any */
  let skip: string | null = null;
  let found: DirectoryProblem | null = null;
  if (edge.ad_pdc && !pdcTrusted(ldap, edge.ad_pdc)) {
    found = "pdc_not_emulator";                                               // no requests to a stand-in address
    core.warnEvery("sweep_pdc_untrusted", HOUR, { reason: "pdc_untrusted" });
  } else if (edge.ad_pdc) {
    try {
      target = await core.directory.target(ldap, edge.ad_pdc);
      try {
        // «not seen» as «not an emulator»: password step closed, the sweep leaves status not green
        if ((await core.pdcRole(ldap, target, edge.ad_pdc)) !== "yes") found = "pdc_not_emulator";
      } catch (e) {
        // role not read: not needed by the sweep, the password step is closed; read via another controller (PDC may refuse bind)
        found = "pdc_unreachable";
        core.log.warn("sweep_pdc_role_unreadable", { reason: e instanceof LdapFailure ? e.code : "directory_error" });
        skip = target.host;
        target = null;
      }
    } catch (e) {
      found = "pdc_unreachable";
      core.log.warn("sweep_pdc_unreachable", { reason: e instanceof LdapFailure ? e.code : "directory_error" });
    }
  }
  // a refusal that stops the sweep: on the PDC it also means «PDC unavailable» for /v1/status
  const fatal = (code: string): Fatal => {
    if (found) core.directoryProblem = found;
    else if (edge.ad_pdc) core.directoryProblem = "pdc_unreachable";
    return new Fatal(code);
  };
  /** first live one of ldap.servers but the refusing controller (if others exist) */
  const fallback = async (): Promise<LdapTarget> => {
    const others = skip ? ldap.servers.filter((h) => !pdcTrusted({ servers: [skip!] }, h)) : ldap.servers;
    try {
      return await core.directory.anyTarget(others.length ? { ...ldap, servers: others } : ldap);
    } catch (e) {
      throw fatal(e instanceof LdapFailure ? e.code : "directory_error");
    }
  };
  if (!target) target = await fallback();
  let onPdc = !!edge.ad_pdc && pdcTrusted({ servers: [edge.ad_pdc] }, target.host);
  const groups = { allow: edge.login_groups, deny: edge.deny_groups };

  let after = "00000000-0000-0000-0000-000000000000";
  for (;;) {
    const { rows } = await core.db.query(
      `SELECT ${ACCESS_COLUMNS} FROM external_access WHERE ${ENABLED} AND person_id > $2 ORDER BY person_id LIMIT ${SWEEP_BATCH}`,
      [core.instanceId, after]);
    if (!rows.length) break;
    for (const r of rows) {
      const a: AccessRow = accessOf(r);
      after = a.personId;
      // settings re-read mid-pass: we go no further by the old snapshot (the new password does not go to the old address)
      if (directoryFingerprint(core.settings.ldap(), core.settings.edge()) !== fp) return SETTINGS_CHANGED;
      for (let attempt = 0; ; attempt++) {
        try {
          await one(core, res, a, target, ldap, edge, groups, listsBad, other, now);
        } catch (e) {
          if (attempt === 0 && onPdc && bindRefused(e)) {                      // PDC refused bind for now — go on via another
            found ??= "pdc_unreachable";
            skip = target.host;
            onPdc = false;
            target = await fallback();
            continue;
          }
          if (e instanceof LdapFailure && FATAL.has(e.code)) throw fatal(e.code);
          res.errors++;
          core.log.warn("sweep_person_failed", { person_id: a.personId, reason: e instanceof LdapFailure ? e.code : "error",
            sqlstate: (e as { code?: string }).code ?? null });
        }
        break;
      }
    }
    if (rows.length < SWEEP_BATCH) break;
  }

  // the access group: members with a card get a row (after the same account check)
  let listProblem = false;
  if (groupPart && !listsBad) {
    let members: { guids: string[]; problem: null } | { guids: null; problem: string };
    try {
      members = await core.directory.groupMembers(ldap, target, edge.login_groups);
    } catch (e) {
      // a failure or timeout of the listing (a slow transitive search on a large group, say) fails the admission step
      // of this pass only: the controller is not marked unreachable and sign-in is not closed — part 1 of this pass and
      // each password step judge the directory, and rows already on stay as they are
      members = { guids: null, problem: e instanceof LdapFailure ? e.code : "groups_unreadable" };
      core.log.warn("sweep_group_list_failed", { reason: members.problem });
    }
    if (members.guids === null) {
      listProblem = true;                                  // nobody added; sign-in is not closed by it (each check reads groups)
      core.log.warn("sweep_group_list_unknown", { reason: members.problem });
      await core.alerts.alert("group_list_failed", { reason: members.problem }, { every: HOUR });
    } else if (members.guids.length) {
      const { rows } = await core.db.query(`${CANDIDATES} AND min(lower(l.external_id)) = ANY ($3::text[]) ORDER BY p.id`,
        [core.instanceId, READMIT_CODES, members.guids]);
      for (const r of rows) {
        const personId = String(r.person_id), guid = String(r.guid);
        if (directoryFingerprint(core.settings.ldap(), core.settings.edge()) !== fp) return SETTINGS_CHANGED;
        try {
          if (await admit(core, res, personId, guid, target, ldap, edge, groups, other)) res.admitted++;
        } catch (e) {
          if (e instanceof LdapFailure && FATAL.has(e.code)) throw fatal(e.code);
          res.errors++;
          core.log.warn("sweep_admit_failed", { person_id: personId, reason: e instanceof LdapFailure ? e.code : "error",
            sqlstate: (e as { code?: string }).code ?? null });
        }
      }
    }
  }

  // the sweep learns PDC and membership; it reads no counters or PSO — only the password step takes them
  const groupsUnknown = res.groupsUnknown > 0 && !listsBad;
  if (found) core.directoryProblem = found;
  else if (groupsUnknown) core.directoryProblem = "groups_unreadable";
  else if (!listsBad && core.directoryProblem && SWEEP_PROBLEMS.has(core.directoryProblem)) core.directoryProblem = null;
  if (listsBad) return "settings_invalid";
  if (groupsUnknown) return "groups_unreadable";
  if (res.errors) return "person_errors";
  if (listProblem) return "group_list_unknown";
  return null;
}

async function one(core: Core, res: SweepResult, a: AccessRow, target: LdapTarget, ldap: AccountLdapConfig, edge: EdgeSettings,
  groups: { allow: string[]; deny: string[] }, listsBad: boolean, other: OtherSettings, now: number): Promise<void> {
  const person = await personById(core.db, core.instanceId, a.personId);
  if (!person) return;
  // the trigger people_external_off switches a row off when the card is deactivated; a row switched on later for an
  // inactive card (by any path) is switched off here, so it never stays on for good
  if (!person.active) {
    if (await disable(core, a.personId, "person_inactive", now)) res.disabled++;
    return;
  }
  if (await adminWithoutWebauthn(core.db, a.personId, other)) {
    if (await disable(core, a.personId, "admin_no_webauthn", now)) res.disabled++;
    return;
  }
  const guid = await adGuidOf(core.db, a.personId);
  if (!guid) {
    core.log.warn("sweep_no_link", { person_id: a.personId });
    if (a.adOk) {
      await core.db.query("SELECT edge_revoke_person($1, 'ad_link_missing', NULL)", [a.personId]);
      await core.db.query("UPDATE external_access SET ad_ok = false, updated_at = $2 WHERE person_id = $1 AND disabled_at IS NULL", [a.personId, new Date(core.now())]);
      res.revoked++;
    }
    return;
  }
  const st: AccountState | null = await core.directory.readAccount(ldap, target, guid, { groups, lockout: false, now: () => core.now() });
  res.checked++;
  const code: DisableCode | null = !st ? "ad_deleted" : st.disabled ? "ad_disabled" : st.expired ? "ad_expired" : null;
  if (code) {
    if (await disable(core, a.personId, code, now)) res.disabled++;
    return;
  }
  const pc = await revokeOnPasswordChange(core, core.db, a.personId, st!, a.adCheckedAt ?? a.enabledAt ?? 0, a.adOk);
  if (pc.revoked) {
    core.log.info("sweep_password_changed", { person_id: a.personId, must_change: pc.mustChange });
    res.revoked++;
  }
  if (pc.mustChange) {                                     // no login until the password changes; no grants either
    const at = core.now();
    await core.db.query("UPDATE external_access SET ad_checked_at = $2, ad_ok = false, updated_at = $2 WHERE person_id = $1 AND disabled_at IS NULL",
      [a.personId, new Date(at)]);
    return;
  }
  // membership unknown — no decision by groups, ad_ok untouched
  if (listsBad || st!.groupsProblem) {
    res.groupsUnknown++;
    if (st!.groupsProblem) core.log.warn("sweep_groups_unknown", { person_id: a.personId, reason: st!.groupsProblem });
    return;
  }
  const groupCode: DisableCode | null = !edge.login_groups.some((g) => st!.groups.includes(g)) ? "ad_group"
    : edge.deny_groups.some((g) => st!.groups.includes(g)) || (st!.adminCount && edge.deny_admin_count) ? "ad_deny" : null;
  if (groupCode) {
    if (await disable(core, a.personId, groupCode, now)) res.disabled++;
    return;
  }
  const at = core.now();
  await core.db.query("UPDATE external_access SET ad_checked_at = $2, ad_ok = true, updated_at = $2 WHERE person_id = $1 AND disabled_at IS NULL",
    [a.personId, new Date(at)]);
}

/**
 * One candidate of the group part: the account is read and must pass every check a row passes (exists, enabled, not
 * expired, no «change at login», a member of the access groups and of no deny group, adminCount as the settings say,
 * an administrator only with WebAuthn); then the row comes on, already checked. No mail: being in the group is the grant.
 */
async function admit(core: Core, res: SweepResult, personId: string, guid: string, target: LdapTarget, ldap: AccountLdapConfig, edge: EdgeSettings,
  groups: { allow: string[]; deny: string[] }, other: OtherSettings): Promise<boolean> {
  // the primary group counts here as at the password step: a deny group set as primary is invisible in memberOf
  const st = await core.directory.readAccount(ldap, target, guid, { groups, lockout: false, primaryGroup: true, now: () => core.now() });
  res.checked++;
  if (!st || st.disabled || st.expired || st.mustChangePassword) return false;
  if (st.groupsProblem) { res.groupsUnknown++; return false; }
  if (!edge.login_groups.some((g) => st.groups.includes(g))) return false;
  if (edge.deny_groups.some((g) => st.groups.includes(g)) || (st.adminCount && edge.deny_admin_count)) return false;
  if (await adminWithoutWebauthn(core.db, personId, other)) return false;
  const { rows } = await core.db.query("SELECT external_access_group_admit($1, $2) AS admitted", [personId, core.instanceId]);
  if (rows[0]?.admitted !== true) return false;
  const at = new Date(core.now());
  await core.db.query("UPDATE external_access SET ad_checked_at = $2, ad_ok = true, updated_at = $2 WHERE person_id = $1 AND disabled_at IS NULL", [personId, at]);
  core.log.info("sweep_admitted", { person_id: personId });
  return true;
}

async function finish(core: Core, res: SweepResult, startedAt: number, problem: string | null): Promise<SweepResult> {
  const now = core.now();
  core.lastSweepAt = now;
  if (problem === null) {
    res.ok = true;
    core.sweepOk = true;
    core.sweepFailingSince = null;
    core.log.info("sweep_done", { checked: res.checked, admitted: res.admitted, disabled: res.disabled, revoked: res.revoked, ms: now - startedAt });
  } else {
    res.ok = false;
    res.reason = problem;
    core.sweepOk = false;
    core.sweepFailingSince ??= startedAt;
    core.log.warn("sweep_unavailable_now", { reason: problem, checked: res.checked, errors: res.errors, groups_unknown: res.groupsUnknown });
    const minutes = Math.floor((now - core.sweepFailingSince) / 60_000);
    if (now - core.sweepFailingSince >= HOUR) await core.alerts.alert("sweep_unavailable", { minutes }, { every: HOUR });
  }
  await staleCheck(core, now);
  return res;
}

/** Alert ad_state_stale: an opted-in person's check (or opt-in) over 12 h old. */
export async function staleCheck(core: Core, now: number): Promise<{ count: number; oldestHours: number }> {
  const { rows } = await core.db.query(
    `SELECT count(*)::int AS n, COALESCE(floor(extract(epoch FROM ($2::timestamptz - min(COALESCE(ad_checked_at, enabled_at)))) / 3600), 0)::int AS oldest
       FROM external_access
      WHERE instance_id = $1 AND enabled_at IS NOT NULL AND disabled_at IS NULL
        AND COALESCE(ad_checked_at, enabled_at) < $2::timestamptz - make_interval(hours => ${STALE_ALERT_HOURS})`,
    [core.instanceId, new Date(now)]);
  const count = Number(rows[0]?.n ?? 0), oldestHours = Number(rows[0]?.oldest ?? 0);
  if (count > 0) await core.alerts.alert("ad_state_stale", { count, oldest_hours: oldestHours }, { every: HOUR });
  return { count, oldestHours };
}
