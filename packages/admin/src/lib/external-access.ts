import { derivedList } from "../i18n/runtime";
import type { TabSpec } from "./admin-tabs";
import { EXTERNAL_ACCESS_MESSAGES, DISABLED_CODE_TEXT, NOT_ALLOWED_TEXT, CLOSED_REASON_TEXT } from "../messages/external-access";
import { TEAM_LINK_TEXT } from "../messages/links";
import { PANEL_EXTERNAL_CALLS } from "../messages/panel-external-calls";
import { PANEL_EXTERNAL_MESSAGES } from "../messages/panel-external";
import { FACTOR_LOCAL_TEXT } from "../messages/panel-factor-local";
import { PAGE_TEXT as OPERATOR_TEXT } from "../messages/panel-operator";
import type { ExternalAgent } from "./links";

/** A program the installation allows; `discovery` ("path" | "root") tells whether it can hold a personal link. */
export interface ExternalProgram { client_id: string; kind: string; title: string; command: string | null; discovery?: "path" | "root" | null }

export interface ExternalState {
  enabled: boolean;
  enabled_at: string | null;
  disabled_at: string | null;
  disabled_code: string | null;
  /** The person switched access off themselves (or the card's directory link changed) and may switch it on again; false
   *  without a row and after an administrator's off. */
  can_enable: boolean;
  /** The person may switch access off: while it is on, and while it is off only for a sweep reason (their own off is
   *  then recorded, so the sweep does not switch it on again). Older gateways omit it. */
  can_disable?: boolean;
  fresh_ok: boolean;
  first_confirm: { needed: boolean; status: "not_needed" | "office" | "requested" | "confirmed" | "none" };
  login_enabled: boolean;
  programs: ExternalProgram[];
  unseen_notices: number;
  /** The installation lets people issue personal links (off by default). Absent: off. */
  personal_links?: boolean;
  /** One entry per kind of agent with an active company link, in the order of `programs`; empty while access is off.
   *  Names of organisation connectors and whether a company address exists; never the address itself. */
  agents?: ExternalAgent[];
  /** How agents connect in this installation, equal for every caller: "on" — sign-in from outside is open; "off" — it is
   *  not open, and the installation is linked to an external part; "none" — neither. Read it through `connectPath`. */
  external?: "none" | "off" | "on";
  /** Agents connected from outside may also save records: true only with `external` "on" and writing switched on. Read it
   *  through `writingOpen`; absent means false. */
  writing?: boolean;
  /** Where the password typed on the sign-in page from outside is checked, by the installation's signed anchors:
   *  "directory" or "agents" (the memory itself, against the person's password for agents). Read it through
   *  `passwordSource`; absent means "directory". */
  password_source?: string;
  /** Only with `password_source` "agents": whether the person's password for agents was made yet, when, and the login
   *  typed into the e-mail field of the sign-in page from outside. Never the password itself. Read it through
   *  `agentPasswordOf`. */
  agent_password?: AgentPasswordState | null;
}

/** Where the password typed outside is checked: "directory" (the company directory, unchanged) or "agents" (a password for
 *  agents made by the memory). */
export type PasswordSource = "directory" | "agents";
/** The person's password for agents as the summary describes it (never the value). */
export interface AgentPasswordState { exists: boolean; created_at: string | null; login: string }

/** The variant in force as the core answered it: "agents" only when it says exactly that; absent, or any other value, is
 *  "directory" — the pages then show nothing of the password for agents and call none of its routes. */
export const passwordSource = (s: { password_source?: unknown } | null | undefined): PasswordSource =>
  s?.password_source === "agents" ? "agents" : "directory";

const LOGIN_TEXT_RE = /^[^\u0000-\u001f\u007f\u2028\u2029]{1,320}$/;
/** The description of the person's password for agents, only in the variant "agents" and only when it is well formed: a
 *  yes/no for "made", a date or null, and a login of one printable line. Otherwise null (the page then says the state
 *  could not be read and offers no button). */
export function agentPasswordOf(s: Pick<ExternalState, "password_source" | "agent_password"> | null | undefined): AgentPasswordState | null {
  if (passwordSource(s) !== "agents") return null;
  const a = s?.agent_password as Partial<AgentPasswordState> | null | undefined;
  if (!a || typeof a !== "object" || typeof a.exists !== "boolean" || typeof a.login !== "string" || !LOGIN_TEXT_RE.test(a.login)) return null;
  const created = typeof a.created_at === "string" && Number.isFinite(Date.parse(a.created_at)) ? a.created_at : null;
  return { exists: a.exists, created_at: created, login: a.login };
}

export interface ExternalNotice { id: string; kind: string; title: string; text: string; created_at: string; seen_at: string | null }

export { DISABLED_CODE_TEXT } from "../messages/external-access";
export const disabledText = (code: string | null | undefined): string => (code ? DISABLED_CODE_TEXT[code] : null) ?? EXTERNAL_ACCESS_MESSAGES.itWasDisabled;

export { NOT_ALLOWED_TEXT } from "../messages/external-access";
export const notAllowedLines = (reasons: unknown): string[] =>
  [...new Set((Array.isArray(reasons) ? reasons : []).filter((r): r is string => typeof r === "string").map((r) => NOT_ALLOWED_TEXT[r] ?? EXTERNAL_ACCESS_MESSAGES.supportHasMoreInformationAbout))]
    .map((t) => EXTERNAL_ACCESS_MESSAGES.reason(t));

/** The way the page "Connect an agent" shows: "on" — the company connectors and addresses only; "off" — a notice that
 *  connecting is not open yet; "none" — the wizard inside the company network. A gateway that does not send `external`
 *  (or sends a value this page does not know): "on" while sign-in from outside is on, otherwise "none". */
export type ConnectPath = "none" | "off" | "on";
const CONNECT_PATHS: readonly string[] = ["none", "off", "on"];
export const connectPath = (s: Pick<ExternalState, "external" | "login_enabled"> | null | undefined): ConnectPath =>
  typeof s?.external === "string" && CONNECT_PATHS.includes(s.external) ? s.external : s?.login_enabled === true ? "on" : "none";
/** A summary answer the page can read: an object that says at least whether sign-in from outside is on, or which way
 *  agents connect. An empty or shapeless answer of 200 is no answer: the page treats it as a failed read. */
export const summaryShaped = (d: unknown): d is ExternalState => {
  if (!d || typeof d !== "object" || Array.isArray(d)) return false;
  const x = d as Partial<ExternalState>;
  return typeof x.login_enabled === "boolean" || (typeof x.external === "string" && CONNECT_PATHS.includes(x.external));
};
/** The answer of a summary read with an empty or shapeless 200 turned into a failed read (no text of its own: the page
 *  says the read failed, as for any technical code). */
export function shapedSummary<R extends { ok: true; status: number; data: unknown } | { ok: false; status: number; code: string; message: string }>(r: R):
  R | { ok: false; status: number; code: string; message: string } {
  return r.ok && !summaryShaped(r.data) ? { ok: false, status: r.status, code: "bad_response", message: "" } : r;
}
/** Agents connected from outside may save to the memory; absent or anything but true: no. */
export const writingOpen = (s: Pick<ExternalState, "writing"> | null | undefined): boolean => s?.writing === true;
/** Sign-in from outside is open in the installation (the menu item then names the agents that connect from outside). */
export const outsideSignInOn = (s: Pick<ExternalState, "external" | "login_enabled"> | null | undefined): boolean => connectPath(s) === "on";
/** Where the one menu item "Connect an agent" leads: always the one page, whatever the summary says. */
export const connectTarget = (_s?: unknown): "/connect" => "/connect";

export interface EnableRefusal { message: string; lines: string[]; link?: { href: string; label: string } }

/** Switching access on again is refused only with external_not_allowed (no row, or an off the person cannot undo). */
export function enableRefusal(r: { status: number; code: string; message: string; details?: unknown }): EnableRefusal {
  const d = (r.details ?? {}) as { reasons?: unknown };
  if (r.status === 503) return { message: EXTERNAL_ACCESS_MESSAGES.externalSignInIsCurrently, lines: [] };
  if (r.code === "external_not_allowed") return { message: r.message, lines: notAllowedLines(d.reasons) };
  return { message: r.message, lines: [] };
}

export { ENABLE_CONFIRM } from "../messages/external-access";
export { DISABLE_CONFIRM } from "../messages/external-access";
export { REVOKE_ALL_CONFIRM } from "../messages/external-access";

export interface ExternalPerson {
  person_id: string; display_name: string; enabled: boolean; enabled_at: string | null; disabled_at: string | null; disabled_code: string | null;
  disabled_by: string | null; last_external_login_at: string | null; ad_checked_at: string | null; ad_ok: boolean; connections_active: number;
  /** How the person was first admitted from outside: "default", "admin", "group", or "office" / "support" / "none" (the
   *  person switched it on themselves in an earlier version); null — not recorded; older gateways omit it. */
  admitted_by?: string | null;
  /** Whether the person's password for agents was made (never the value); older gateways omit it. */
  agent_password?: boolean;
  /** The person's last sign-in to the workplace; older gateways omit it. */
  inside_seen_at?: string | null;
  /** Whether the person's second factor for the sign-in from outside is set ("set" | "none"); older gateways omit it. */
  factor?: string;
  /** The person's live personal sign-in link: its state ("active" | "frozen") and the live connections made through it;
   *  null — none; older gateways omit it. */
  personal_link?: { state: string; connections_active: number } | null;
}
/** The panel's calls on one colleague's external access. A colleague's own switch-off is undone only by the colleague in the
 *  workplace; an administrator's switch-off only by an administrator in the panel, through the "allow again" call beside
 *  "disable". PERSON_ALLOW_AGAIN_STEP is the one place that names that call. */
export const ADMIN_PEOPLE_PATH = "/api/v1/admin/external/people";
export const PERSON_ALLOW_AGAIN_STEP = "enable";
export const personPath = (id: string, step: "disable" | typeof PERSON_ALLOW_AGAIN_STEP): string => `${ADMIN_PEOPLE_PATH}/${encodeURIComponent(id)}/${step}`;
/** The call that revokes a colleague's live personal link with every connection made through it (a personal administrator
 *  session). It is a step on the link, not on the colleague's access: "disable" leaves the link alive. */
export const personLinkRevokePath = (id: string): string => `${ADMIN_PEOPLE_PATH}/${encodeURIComponent(id)}/link/revoke`;
/** Who may undo a switch-off: the colleague (in the workplace), an administrator (in the panel: an administrator's or
 *  support's off), or nobody from a page (the sweep undoes its own; a compromise nobody). */
export const undoneBy = (code: string | null | undefined): "self" | "admin" | null =>
  (code === "self" ? "self" : code === "admin" || code === "support" ? "admin" : null);

export interface ExternalConfirmation {
  id: string; person_id: string; display_name: string; requested_at: string; requested_network: string | null;
  confirmed_by: string | null; confirmed_at: string | null; expires_at: string | null; used_at: string | null;
}
export interface AuthcheckStatusView { reachable: boolean; status: { ok: boolean; closed_reason?: string; pause_until?: string; last_sweep_at?: string; sweep_ok: boolean; anchors_serial: number | null; version: string } | null }

/** A panel login confirmed as a personal administrator in an installation without a directory. */
export interface PersonalAdmin { login: string; name: string | null; confirmed_at: string; via: "cli" | "panel" | string }
/** The panel's status of sign-in from outside: the check service, and the fields of the variant (older gateways omit
 *  them; absent reads as today's behaviour). */
export interface ExternalStatusView extends AuthcheckStatusView {
  password_source?: string;
  admit_default?: boolean;
  idle_days?: number;
  personal_rule?: string;
  personal_admins?: PersonalAdmin[];
  personal_you?: boolean;
}

/** The variant "agents" as the panel's status answered it, with its two settings; null in any other case (a directory
 *  installation, an older gateway, a failed read) — the panel then shows nothing of it. */
export interface AgentsView { admitDefault: boolean | null; idleDays: number | null }
export function agentsView(v: Pick<ExternalStatusView, "password_source" | "admit_default" | "idle_days"> | null | undefined): AgentsView | null {
  if (passwordSource(v) !== "agents") return null;
  const days = typeof v?.idle_days === "number" && Number.isInteger(v.idle_days) && v.idle_days >= 0 && v.idle_days <= 365 ? v.idle_days : null;
  return { admitDefault: typeof v?.admit_default === "boolean" ? v.admit_default : null, idleDays: days };
}

/** The rule "personal administrator without a directory" as the core answered it: the confirmed logins (well-formed rows
 *  only) and whether the caller is one of them; null unless `personal_rule` is exactly "local". */
export interface PersonalAdminsView { admins: PersonalAdmin[]; you: boolean }
export function personalAdminsView(v: Pick<ExternalStatusView, "personal_rule" | "personal_admins" | "personal_you"> | null | undefined): PersonalAdminsView | null {
  if (v?.personal_rule !== "local") return null;
  const admins = (Array.isArray(v.personal_admins) ? v.personal_admins : []).filter((a): a is PersonalAdmin =>
    !!a && typeof a === "object" && typeof a.login === "string" && LOGIN_TEXT_RE.test(a.login) && (typeof a.name === "string" || a.name === null)
    && typeof a.confirmed_at === "string");
  return { admins, you: v.personal_you === true };
}

/** Whether the panel session may use the write actions that need a personal administrator: under the rule "local", what
 *  the core answered for this caller (`personal_you`); otherwise the session's own sign-in method. */
export const personalPanel = (status: Pick<ExternalStatusView, "personal_rule" | "personal_you"> | null | undefined, sso: boolean): boolean =>
  status?.personal_rule === "local" ? status.personal_you === true : sso;

/** A panel login as the server command takes it: a letter or a digit first (never read as an option), then letters,
 *  digits and `. _ @ + -` — nothing a shell would read. */
export const PANEL_LOGIN_RE = /^[A-Za-z0-9][A-Za-z0-9._@+-]{0,199}$/;
/** The fixed part of the server command that confirms a personal administrator. */
export const PERSONAL_ADMIN_COMMAND = "deploy/bin/memory-admin personal-admin confirm --login";
/** The command for the first personal administrator: the fixed text and the caller's own login when it passes
 *  `PANEL_LOGIN_RE`, otherwise the placeholder `<login>` that the administrator replaces. */
export const firstAdminCommand = (login: string | null | undefined): string =>
  `${PERSONAL_ADMIN_COMMAND} ${typeof login === "string" && PANEL_LOGIN_RE.test(login) ? login : "<login>"}`;

/** `personal_admin_not_ready`: one sentence per missing item (`details.missing`), each naming where it is done. */
export function personalAdminMissing(details: unknown): string[] {
  const raw = details && typeof details === "object" ? (details as { missing?: unknown }).missing : undefined;
  const missing = Array.isArray(raw) ? raw.filter((m): m is string => typeof m === "string") : [];
  const lines: string[] = [];
  if (missing.includes("linked_person")) lines.push(PANEL_EXTERNAL_MESSAGES.paMissingLinkedPerson(OPERATOR_TEXT.administratorIdentity));
  if (missing.includes("own_code")) lines.push(PANEL_EXTERNAL_MESSAGES.paMissingOwnCode(FACTOR_LOCAL_TEXT.title));
  if (missing.includes("enabled")) lines.push(PANEL_EXTERNAL_MESSAGES.paMissingEnabled);
  return lines.length ? lines : [PANEL_EXTERNAL_MESSAGES.paMissingOther];
}

/** The confirmation before ending a personal administrator's status. */
export const PERSONAL_ADMIN_END_CONFIRM = (login: string) => ({
  question: PANEL_EXTERNAL_MESSAGES.paEndQuestion(login), change: PANEL_EXTERNAL_MESSAGES.paEndChange,
  verb: PANEL_EXTERNAL_MESSAGES.paEnd, danger: true,
});

/** A request for an identity check before the first set-up of the second factor from outside the office network. */
export function confirmationState(c: Pick<ExternalConfirmation, "confirmed_at" | "expires_at" | "used_at" | "requested_at">, now = Date.now()):
  { title: string; tone: "warn" | "ok" | "muted"; canConfirm: boolean } {
  if (c.used_at) return { title: EXTERNAL_ACCESS_MESSAGES.used, tone: "muted", canConfirm: false };
  if (c.confirmed_at) return c.expires_at && Date.parse(c.expires_at) > now
    ? { title: EXTERNAL_ACCESS_MESSAGES.confirmed, tone: "ok", canConfirm: false } : { title: EXTERNAL_ACCESS_MESSAGES.confirmationExpired, tone: "muted", canConfirm: false };
  return now - Date.parse(c.requested_at) < 7 * 86_400_000 ? { title: EXTERNAL_ACCESS_MESSAGES.awaitingSupport, tone: "warn", canConfirm: true } : { title: EXTERNAL_ACCESS_MESSAGES.expired, tone: "muted", canConfirm: false };
}

export function disabledByText(by: string | null | undefined): string {
  if (!by) return "—";
  if (by === "self") return EXTERNAL_ACCESS_MESSAGES.theColleagueThemselves;
  if (by === "auto") return EXTERNAL_ACCESS_MESSAGES.automatically;
  const m = /^(admin|support):(.+)$/.exec(by);
  return m ? EXTERNAL_ACCESS_MESSAGES.disabledByText5(m[1] === "admin" ? EXTERNAL_ACCESS_MESSAGES.administrator : EXTERNAL_ACCESS_MESSAGES.support, m[2]) : by;
}

export { CLOSED_REASON_TEXT } from "../messages/external-access";
export const PAUSE_FOREVER_FROM_MS = Date.UTC(9999, 0, 1);
export const isForeverPause = (iso: string | null | undefined): boolean => !!iso && Date.parse(iso) >= PAUSE_FOREVER_FROM_MS;

export function externalPause(iso: string | null | undefined, now = Date.now()): { forever: true; text: string } | { forever: false; until: string } | null {
  if (!iso || !(Date.parse(iso) > now)) return null;
  return isForeverPause(iso) ? { forever: true, text: EXTERNAL_ACCESS_MESSAGES.foreverPauseText } : { forever: false, until: iso };
}

/** The state of the sign-in check service in words. `agents`: the installation checks the password for agents itself, so
 *  the sweep is a check of the accounts, not of a directory. */
export function authcheckStateText(v: AuthcheckStatusView, agents = false): { title: string; tone: "ok" | "warn" | "danger"; lines: string[] } {
  if (!v.reachable || !v.status) return { title: EXTERNAL_ACCESS_MESSAGES.notResponding, tone: "danger", lines: [EXTERNAL_ACCESS_MESSAGES.theInternalSignInCheck] };
  const s = v.status;
  const forever = isForeverPause(s.pause_until) ? [EXTERNAL_ACCESS_MESSAGES.foreverPauseText] : [];
  if (!s.ok) {
    const why = (s.closed_reason ? CLOSED_REASON_TEXT[s.closed_reason] : null) ?? EXTERNAL_ACCESS_MESSAGES.reasonUnknown;
    return { title: EXTERNAL_ACCESS_MESSAGES.closed, tone: "danger", lines: [EXTERNAL_ACCESS_MESSAGES.externalPasswordsAreNotChecked(why), ...forever] };
  }
  const lines: string[] = [...forever];
  if (!s.sweep_ok) lines.push(agents ? PANEL_EXTERNAL_MESSAGES.lastAccountCheckFailed : EXTERNAL_ACCESS_MESSAGES.theLastDirectoryCheckFailed);
  return { title: EXTERNAL_ACCESS_MESSAGES.running, tone: s.sweep_ok && !forever.length ? "ok" : "warn", lines };
}

export type ExternalTab = "people" | "team-links" | "confirmations" | "login" | "calls";
export const EXTERNAL_TABS: ReadonlyArray<TabSpec<ExternalTab>> = derivedList(() => [
  { id: "people", title: EXTERNAL_ACCESS_MESSAGES.colleagues, anchors: ["people"] },
  { id: "team-links", title: TEAM_LINK_TEXT.tab, anchors: ["team-links", "new-team-link"] },
  { id: "confirmations", title: EXTERNAL_ACCESS_MESSAGES.confirmations, anchors: ["confirmations"] },
  { id: "login", title: EXTERNAL_ACCESS_MESSAGES.externalSignIn, anchors: ["service", "pause"] },
  { id: "calls", title: PANEL_EXTERNAL_CALLS.tab, anchors: ["paused", "writing"] },
]);

export { PAUSE_CONFIRM } from "../messages/external-access";
export { LIFT_CONFIRM } from "../messages/external-access";
export const PERSON_OFF_CONFIRM = (name: string) => ({
  question: EXTERNAL_ACCESS_MESSAGES.disableExternalAccessFor(name),
  change: EXTERNAL_ACCESS_MESSAGES.allTheirExternalConnectionsWill,
  verb: EXTERNAL_ACCESS_MESSAGES.disable,
  danger: true,
});
/** "Admit" a colleague from outside (the password for agents; a personal administrator). With the idle rule on, the
 *  confirmation names its number of days; off (0) or not reported — no note. */
export const PERSON_ADMIT_CONFIRM = (name: string, idleDays: number | null = null) => ({
  question: PANEL_EXTERNAL_MESSAGES.admitQuestion(name),
  change: idleDays ? `${PANEL_EXTERNAL_MESSAGES.admitChange} ${PANEL_EXTERNAL_MESSAGES.admitIdleNote(idleDays)}` : PANEL_EXTERNAL_MESSAGES.admitChange,
  verb: PANEL_EXTERNAL_MESSAGES.admit,
});
export const PERSON_ALLOW_CONFIRM = (name: string) => ({
  question: EXTERNAL_ACCESS_MESSAGES.allowExternalAccessAgainFor(name),
  change: EXTERNAL_ACCESS_MESSAGES.theyCanSignInFromOutside,
  verb: EXTERNAL_ACCESS_MESSAGES.allowAgain,
});
/** Before a colleague's personal link is revoked: whose link, and how many connections through it that are neither
 *  revoked nor expired (suspended while the link is blocked) end with it. The action refuses a submission without the
 *  mark of this question. */
export const PERSON_LINK_REVOKE_CONFIRM = (name: string, connections: number) => ({
  question: PANEL_EXTERNAL_MESSAGES.personalLinkRevokeQuestion(name),
  change: PANEL_EXTERNAL_MESSAGES.personalLinkRevokeChange(connections),
  verb: PANEL_EXTERNAL_MESSAGES.personalLinkRevokeVerb,
  danger: true,
  mark: true,
});
/** A row an administrator or support switched off (by its code): only an administrator allows it again (the panel). */
export const adminOff = (p: { disabled_at: string | null; disabled_code: string | null; disabled_by: string | null }): boolean =>
  !!p.disabled_at && (p.disabled_code === "admin" || p.disabled_code === "support");
/** The sweep's own reasons — the same codes as external_access_sweep_codes() in 09-external-access.sql. */
export const SWEEP_OFF_CODES: readonly string[] = ["idle", "person_inactive", "ad_disabled", "ad_deleted", "ad_expired", "ad_group", "ad_deny", "admin_no_webauthn"];
/** A row off only for a sweep reason: the administrator may still record their own off over it, or the sweep would
 *  switch the person on again once the directory reason is gone. */
export const sweepOff = (p: { disabled_at: string | null; disabled_code: string | null; disabled_by: string | null }): boolean =>
  !!p.disabled_at && p.disabled_by === "auto" && SWEEP_OFF_CODES.includes(p.disabled_code ?? "");
/** A row the idle rule switched off (without a directory): "Admit" switches it on again, as it admits a new colleague. */
export const idleOff = (p: { disabled_at: string | null; disabled_code: string | null; disabled_by: string | null }): boolean =>
  !!p.disabled_at && p.disabled_by === "auto" && p.disabled_code === "idle";
/** A row off by the person or for a changed directory link: the administrator may record their own, stronger off over
 *  it (the rank of strong reasons in 09-external-access.sql), which then only an administrator undoes. */
export const personOff = (p: { disabled_at: string | null; disabled_code: string | null }): boolean =>
  !!p.disabled_at && (p.disabled_code === "self" || p.disabled_code === "ad_link_changed");
export const CONFIRM_CONFIRM = (name: string) => ({
  question: EXTERNAL_ACCESS_MESSAGES.confirmThatTheRequestWas(name),
  change: EXTERNAL_ACCESS_MESSAGES.confirmOnlyAfterVerifyingIdentity,
  verb: EXTERNAL_ACCESS_MESSAGES.confirm,
});

export { EXTERNAL_ACCESS_MESSAGES } from "../messages/external-access";
