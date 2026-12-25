"use server";
import { refresh } from "next/cache";
import { confirmationShown, failState, okState, type ActionState } from "@/lib/action-state";
import { approvalPendingOf, approvalPendingState } from "@/lib/admin-form";
import { denyAuditor } from "@/lib/admin-guard";
import { gw, tryGw } from "@/lib/api";
import { PANEL_LOGIN_RE, passwordSource, personalAdminMissing } from "@/lib/external-access";
import { allowPersonAgain, disablePerson, externalStatusNow, localRuleRefusal, revokePersonLink, type PersonLinkRevokeAnswer } from "@/lib/external-api";
import { GatewayError } from "@/lib/gateway";
import { isLinkUrl, kindClientId, MAX_SOURCE_NETWORKS, parseNetworks, TEAM_LINK_NAME_MAX, type IssuedTeamLink } from "@/lib/links";
import { createTeamLink, freezeTeamLink, listTeamLinks, reissueTeamLink, removeTeamLink, unfreezeTeamLink, updateTeamLink } from "@/lib/links-api";
import { UI_TEXT } from "@/messages/components";
import { TEAM_LINK_TEXT } from "@/messages/links";
import { PANEL_EXTERNAL_MESSAGES } from "@/messages/panel-external";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const failed = (what: string, e: unknown): ActionState => {
  if (e instanceof GatewayError) {
    if (e.code === "admin_plane_required") return failState(PANEL_EXTERNAL_MESSAGES.thisActionUsesTheAdmin(what));
    if (e.status === 404) return failState(PANEL_EXTERNAL_MESSAGES.notFoundRefreshThePage(what));
    return failState(`${what}: ${e.message}`);
  }
  throw e;
};

export async function disablePersonAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const id = String(formData.get("person_id") ?? "");
  if (!UUID_RE.test(id)) return failState(PANEL_EXTERNAL_MESSAGES.noColleagueSelected);
  let data: unknown;
  try {
    data = await disablePerson(id);
  } catch (e) {
    return failed(PANEL_EXTERNAL_MESSAGES.notDisabled, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return (data as { disabled?: boolean } | null)?.disabled
    ? okState(PANEL_EXTERNAL_MESSAGES.externalAccessDisabled, { lines: [PANEL_EXTERNAL_MESSAGES.theColleagueSExternalConnections] })
    : okState(PANEL_EXTERNAL_MESSAGES.accessWasAlreadyDisabled);
}

/** Undoes an administrator's or support's switch-off of a colleague (personal administrator session only; the gateway
 *  decides). `enabled: false` — there was no such switch-off to undo (already on, or off for another reason). */
export async function allowPersonAgainAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const id = String(formData.get("person_id") ?? "");
  if (!UUID_RE.test(id)) return failState(PANEL_EXTERNAL_MESSAGES.noColleagueSelected);
  let data: unknown;
  try {
    data = await allowPersonAgain(id);
  } catch (e) {
    if (e instanceof GatewayError && e.code === "human_session_required") {
      // under the rule "local" the core's own words; otherwise the page's sentence
      return failState(PANEL_EXTERNAL_MESSAGES.notAllowedAgain, { lines: [(await localRuleRefusal(e.message)) ?? PANEL_EXTERNAL_MESSAGES.onlyAnAdministratorSignedIn] });
    }
    return failed(PANEL_EXTERNAL_MESSAGES.notAllowedAgain, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  if ((data as { enabled?: boolean } | null)?.enabled) return okState(PANEL_EXTERNAL_MESSAGES.externalAccessAllowedAgain);
  // without a directory the core answers enabled false also when it bars the person: the colleague stays off, and why.
  // The variant is the core's answer, read here; nothing the form carries chooses the words.
  return passwordSource(await externalStatusNow()) === "agents"
    ? failState(PANEL_EXTERNAL_MESSAGES.notAllowedAgain, { lines: [PANEL_EXTERNAL_MESSAGES.enableBarred] })
    : okState(PANEL_EXTERNAL_MESSAGES.nothingToAllowAgain);
}

/** Revokes a colleague's live personal link with every connection made through it (personal administrator session only; the
 *  gateway decides). Not found — the link is already gone. The row's short form shows the message alone, so everything the
 *  person must read is in it. Three outcomes, each with the list read again: revoked, refused, and unknown — the gateway
 *  revokes before it answers, so a lost, failed or unreadable answer says nothing about the link. */
export async function revokePersonLinkAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  if (!confirmationShown(formData)) return failState(UI_TEXT.confirmationNotShown);
  const id = String(formData.get("person_id") ?? "");
  if (!UUID_RE.test(id)) return failState(PANEL_EXTERNAL_MESSAGES.noColleagueSelected);
  let data: PersonLinkRevokeAnswer;
  try {
    data = await revokePersonLink(id);
  } catch (e) {
    if (!(e instanceof GatewayError)) throw e;
    refresh();
    // refused before anything was done: a 4xx, or no admin plane; any other 5xx (an interrupted answer too) may follow the revocation
    if (e.status >= 500 && e.code !== "admin_plane_required") return failState(PANEL_EXTERNAL_MESSAGES.personalLinkRevokeUnknown);
    if (e.code === "human_session_required") {
      // under the rule "local" the core's own words; otherwise the page's sentence
      return failState(PANEL_EXTERNAL_MESSAGES.personalLinkNotRevokedBecause((await localRuleRefusal(e.message)) ?? PANEL_EXTERNAL_MESSAGES.personalLinkRevokeHumanOnly));
    }
    return failed(PANEL_EXTERNAL_MESSAGES.personalLinkNotRevoked, e);
  }
  refresh();
  if (data?.revoked !== true) return failState(PANEL_EXTERNAL_MESSAGES.personalLinkRevokeUnknown);
  const n = data.revoked_connections;
  return okState(PANEL_EXTERNAL_MESSAGES.personalLinkRevoked(typeof n === "number" && Number.isFinite(n) ? n : 0));
}

/** Admits a colleague who has no admission yet (an installation with the password for agents; personal administrator
 *  session only, never the caller's own row — the gateway decides both). A refusal of the session shows the core's own
 *  words, which name the rule in force. */
export async function admitPersonAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const id = String(formData.get("person_id") ?? "");
  if (!UUID_RE.test(id)) return failState(PANEL_EXTERNAL_MESSAGES.noColleagueSelected);
  let data: unknown;
  try {
    data = await allowPersonAgain(id);
  } catch (e) {
    if (e instanceof GatewayError && e.code === "human_session_required") return failState(PANEL_EXTERNAL_MESSAGES.notAdmitted, { lines: e.message ? [e.message] : [] });
    if (e instanceof GatewayError && e.code === "own_request") return failState(PANEL_EXTERNAL_MESSAGES.notAdmitted, { lines: [PANEL_EXTERNAL_MESSAGES.admitOwnRow] });
    if (e instanceof GatewayError && e.code === "person_inactive") return failState(PANEL_EXTERNAL_MESSAGES.notAdmitted, { lines: e.message ? [e.message] : [] });
    return failed(PANEL_EXTERNAL_MESSAGES.notAdmitted, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  // enabled false: the core did not switch the colleague on (not eligible, or barred by the administrators' rule)
  return (data as { enabled?: boolean } | null)?.enabled
    ? okState(PANEL_EXTERNAL_MESSAGES.admitted)
    : failState(PANEL_EXTERNAL_MESSAGES.notAdmitted, { lines: [PANEL_EXTERNAL_MESSAGES.enableBarred] });
}

/** Confirms that a colleague made a request for the first set-up of the second factor (outside the office network). */
export async function confirmRequestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const id = String(formData.get("id") ?? "");
  if (!UUID_RE.test(id)) return failState(PANEL_EXTERNAL_MESSAGES.noRequestSelected);
  let data: unknown;
  try {
    data = await gw<unknown>("/api/v1/admin/external/confirmations", { method: "POST", body: { id } });
  } catch (e) {
    if (e instanceof GatewayError && e.status === 404) return failState(PANEL_EXTERNAL_MESSAGES.thisRequestHasAlreadyBeen);
    if (e instanceof GatewayError && e.code === "human_session_required") return failState(PANEL_EXTERNAL_MESSAGES.notConfirmedIdentityCanOnly);
    if (e instanceof GatewayError && e.code === "own_request") return failState(PANEL_EXTERNAL_MESSAGES.notConfirmedYouCannotConfirm);
    return failed(PANEL_EXTERNAL_MESSAGES.notConfirmed, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return okState(PANEL_EXTERNAL_MESSAGES.identityConfirmed, { lines: [PANEL_EXTERNAL_MESSAGES.theColleagueHasHoursTo] });
}

export async function pauseAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const minutes = Number(formData.get("minutes"));
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return failState(PANEL_EXTERNAL_MESSAGES.pauseMustBeBetweenAnd, { fieldErrors: { minutes: PANEL_EXTERNAL_MESSAGES.aWholeNumberOfMinutes } });
  let data: unknown;
  try {
    data = await gw<unknown>("/api/v1/admin/external/pause", { method: "POST", body: { minutes } });
  } catch (e) {
    return failed(PANEL_EXTERNAL_MESSAGES.pauseNotSet, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return okState(PANEL_EXTERNAL_MESSAGES.externalSignInPausedFor(minutes), { lines: [PANEL_EXTERNAL_MESSAGES.newExternalSignInsAre] });
}

export async function liftPauseAction(_prev: ActionState, _formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  let data: unknown;
  try {
    data = await gw<unknown>("/api/v1/admin/external/pause", { method: "DELETE" });
  } catch (e) {
    return failed(PANEL_EXTERNAL_MESSAGES.pauseNotLifted, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return (data as { lifted?: number } | null)?.lifted
    ? okState(PANEL_EXTERNAL_MESSAGES.manualPauseLifted)
    : okState(PANEL_EXTERNAL_MESSAGES.noManualPauseIsActive, { lines: [PANEL_EXTERNAL_MESSAGES.anAutomaticPauseAfterIncorrect] });
}

// Company links (team links in the contract). Every refusal is turned into words here. Create and reissue are called directly by the link holder of the
// section with their own argument (the form's fields, a link id), never with a previous answer; the clear link goes back
// once, as the answer's one-time secret, and into no other field of the answer.

const NAME_MAX = TEAM_LINK_NAME_MAX;

const teamLinkFailed = async (what: string, e: unknown): Promise<ActionState> => {
  if (!(e instanceof GatewayError)) throw e;
  if (e.code === "human_session_required") return failState(what, { lines: [(await localRuleRefusal(e.message)) ?? TEAM_LINK_TEXT.humanOnly] });
  if (e.code === "admin_plane_required") return failState(PANEL_EXTERNAL_MESSAGES.thisActionUsesTheAdmin(what));
  if (e.code === "link_not_found" || e.status === 404) return failState(what, { lines: [TEAM_LINK_TEXT.notFound] });
  if (e.code === "link_state") return failState(what, { lines: [TEAM_LINK_TEXT.wrongState] });
  if (e.code === "team_link_staff_exists") return failState(what, { lines: [TEAM_LINK_TEXT.staffExists], fieldErrors: { staff_visible: TEAM_LINK_TEXT.staffExists } });
  if (e.code === "link_client_kind") return failState(what, { lines: [TEAM_LINK_TEXT.badKind], fieldErrors: { client_kind: TEAM_LINK_TEXT.badKind } });
  if (e.code === "link_networks") return failState(what, { lines: [TEAM_LINK_TEXT.badNetworks], fieldErrors: { source_networks: TEAM_LINK_TEXT.badNetworks } });
  if (e.code === "link_name") return failState(what, { lines: [TEAM_LINK_TEXT.nameTooLong(NAME_MAX)], fieldErrors: { name: TEAM_LINK_TEXT.nameTooLong(NAME_MAX) } });
  if (e.code === "external_unavailable") return failState(what, { lines: [UI_TEXT.externalUnavailableAdmin] });
  return failState(TEAM_LINK_TEXT.failed(what, e.message));
};

/** The client id an organisation connector of this kind enters: the first of the kind in anchors order, as the list of
 *  team links gives them (the same one the workspace gives employees); null when the list cannot be read. Only a gateway
 *  failure is caught; the framework's own errors (a redirect to sign-in) pass through. */
async function clientIdOf(kind: string | undefined): Promise<string | null> {
  if (!kind) return null;
  let res: Awaited<ReturnType<typeof listTeamLinks>>;
  try {
    res = await listTeamLinks();
  } catch (e) {
    if (e instanceof GatewayError) return null;
    throw e;
  }
  return kindClientId(res.ok && Array.isArray(res.data.client_kinds) ? res.data.client_kinds : [], kind);
}

/** An answer that issued a link: the address once and what happens to it next (an organisation connector: paste it,
 *  with the client id; every employee: the workspace shows it). Who uses it is the answer's `staff_visible`, or, when the
 *  answer does not carry it, what the form asked for. When the answer carries no address that is well formed, the truth
 *  (the link was issued, so trying again would only issue another). */
async function issuedState(message: string, data: IssuedTeamLink | null | undefined, asked: boolean | undefined): Promise<ActionState> {
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  const url = data?.url;
  if (!isLinkUrl(url, "team")) return failState(TEAM_LINK_TEXT.issuedNotShown, { lines: [TEAM_LINK_TEXT.issueAnotherOne] });
  // the answer is the new row itself, flat: its own fields beside `url`, never under `link`
  const answered = data?.staff_visible;
  const staff = typeof answered === "boolean" ? answered : asked === true;
  const id = staff ? null : await clientIdOf(typeof data?.client_kind === "string" ? data.client_kind : undefined);
  const lines = id ? [TEAM_LINK_TEXT.clientIdLine(id)] : [];
  return okState(message, {
    lines,
    secret: { label: TEAM_LINK_TEXT.secretLabel, value: url, warning: staff ? TEAM_LINK_TEXT.secretWarningStaff : TEAM_LINK_TEXT.secretWarning },
  });
}

/** "Who uses this address" from the form: `staff` → true, `organisation` → false, anything else → absent. */
const audienceField = (formData: FormData): boolean | undefined => {
  const v = formData.get("staff_visible");
  return v === "staff" ? true : v === "organisation" ? false : undefined;
};

type Fields = { name: string; networks: string[] };
function readFields(formData: FormData): Fields | ActionState {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return failState(TEAM_LINK_TEXT.nameRequired, { fieldErrors: { name: TEAM_LINK_TEXT.nameRequired } });
  if (name.length > NAME_MAX) return failState(TEAM_LINK_TEXT.nameTooLong(NAME_MAX), { fieldErrors: { name: TEAM_LINK_TEXT.nameTooLong(NAME_MAX) } });
  const nets = parseNetworks(String(formData.get("source_networks") ?? ""));
  if (!nets.ok) {
    const msg = nets.bad === null ? TEAM_LINK_TEXT.tooManyNetworks(MAX_SOURCE_NETWORKS) : TEAM_LINK_TEXT.badNetwork(nets.bad);
    return failState(msg, { fieldErrors: { source_networks: msg } });
  }
  return { name, networks: nets.networks };
}
const isFields = (v: Fields | ActionState): v is Fields => !!v && "networks" in v;

const linkId = (formData: FormData): string | null => {
  const id = String(formData.get("id") ?? "");
  return UUID_RE.test(id) ? id : null;
};

export async function createTeamLinkCall(formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  if (!(formData instanceof FormData)) return failState(TEAM_LINK_TEXT.notCreated);
  const f = readFields(formData); if (!isFields(f)) return f;
  const kind = String(formData.get("client_kind") ?? "").trim();
  if (!/^[a-z][a-z0-9_]{0,39}$/.test(kind)) return failState(TEAM_LINK_TEXT.programRequired, { fieldErrors: { client_kind: TEAM_LINK_TEXT.programRequired } });
  let data: IssuedTeamLink;
  const staff = audienceField(formData);
  try {
    data = await createTeamLink({ name: f.name, client_kind: kind, source_networks: f.networks, ...(staff === undefined ? {} : { staff_visible: staff }) });
  } catch (e) {
    return teamLinkFailed(TEAM_LINK_TEXT.notCreated, e);
  }
  refresh();
  return issuedState(TEAM_LINK_TEXT.created, data, staff);
}

export async function updateTeamLinkAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const id = linkId(formData); if (!id) return failState(TEAM_LINK_TEXT.noLinkSelected);
  const f = readFields(formData); if (!isFields(f)) return f;
  let data: unknown;
  try {
    data = await updateTeamLink(id, { name: f.name, source_networks: f.networks });
  } catch (e) {
    return teamLinkFailed(TEAM_LINK_TEXT.notSaved, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return okState(TEAM_LINK_TEXT.saved, { lines: [TEAM_LINK_TEXT.editNote] });
}

/** Reissue from the row's form: the link id and "who uses this address" (absent keeps the link's present choice). */
export async function reissueTeamLinkCall(formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  if (!(formData instanceof FormData)) return failState(TEAM_LINK_TEXT.noLinkSelected);
  const id = linkId(formData); if (!id) return failState(TEAM_LINK_TEXT.noLinkSelected);
  let data: IssuedTeamLink;
  const staff = audienceField(formData);
  try {
    data = await reissueTeamLink(id, staff);
  } catch (e) {
    return teamLinkFailed(TEAM_LINK_TEXT.notReissued, e);
  }
  refresh();
  return issuedState(TEAM_LINK_TEXT.reissued, data, staff);
}

const simple = (call: (id: string) => Promise<unknown>, done: () => string, notDone: () => string) =>
  async (_prev: ActionState, formData: FormData): Promise<ActionState> => {
    const denied = await denyAuditor(); if (denied) return denied;
    const id = linkId(formData); if (!id) return failState(TEAM_LINK_TEXT.noLinkSelected);
    let data: unknown;
    try {
      data = await call(id);
    } catch (e) {
      return teamLinkFailed(notDone(), e);
    }
    const pending = approvalPendingOf(data);
    if (pending) return approvalPendingState(pending);
    refresh();
    return okState(done());
  };

export async function freezeTeamLinkAction(prev: ActionState, formData: FormData): Promise<ActionState> {
  return simple(freezeTeamLink, () => TEAM_LINK_TEXT.frozen, () => TEAM_LINK_TEXT.notFrozen)(prev, formData);
}
export async function unfreezeTeamLinkAction(prev: ActionState, formData: FormData): Promise<ActionState> {
  return simple(unfreezeTeamLink, () => TEAM_LINK_TEXT.unfrozen, () => TEAM_LINK_TEXT.notUnfrozen)(prev, formData);
}
export async function removeTeamLinkAction(prev: ActionState, formData: FormData): Promise<ActionState> {
  return simple(removeTeamLink, () => TEAM_LINK_TEXT.removed, () => TEAM_LINK_TEXT.notRemoved)(prev, formData);
}

const PERSONAL_ADMINS_PATH = "/api/v1/admin/personal-admins";

/** The refusals of the routes of personal administrators: each code its own sentence; `human_session_required` shows
 *  the text the core sends (it names the rule in force). `directory_present` is also the core's answer in the advanced
 *  mode: the mode, read in that branch only, chooses the sentence (a failed read: the directory's). */
const personalAdminFailed = async (what: string, e: unknown): Promise<ActionState> => {
  if (e instanceof GatewayError) {
    if (e.code === "human_session_required") return failState(what, { lines: e.message ? [e.message] : [] });
    if (e.code === "personal_admin_self") return failState(what, { lines: [PANEL_EXTERNAL_MESSAGES.paSelf] });
    if (e.code === "personal_admin_not_ready") return failState(what, { lines: personalAdminMissing(e.details) });
    if (e.code === "directory_present") {
      const mode = await tryGw<{ mode?: unknown }>("/api/v1/admin/security-mode");
      return failState(what, { lines: [mode?.ok && mode.data?.mode === "advanced" ? PANEL_EXTERNAL_MESSAGES.paAdvanced : PANEL_EXTERNAL_MESSAGES.paDirectory] });
    }
    if (e.status === 404) return failState(what, { lines: [PANEL_EXTERNAL_MESSAGES.paNotFound] });
  }
  return failed(what, e);
};

/** Confirms another panel login as a personal administrator (a personal session; never one's own login — the core
 *  refuses both). The login is the field's text, checked before it is sent. */
export async function confirmPersonalAdminAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const login = String(formData.get("login") ?? "").trim();
  if (!PANEL_LOGIN_RE.test(login)) return failState(PANEL_EXTERNAL_MESSAGES.paLoginRequired);
  let data: unknown;
  try {
    data = await gw<unknown>(PERSONAL_ADMINS_PATH, { method: "POST", body: { login } });
  } catch (e) {
    return personalAdminFailed(PANEL_EXTERNAL_MESSAGES.paNotConfirmed, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return okState((data as { confirmed?: unknown } | null)?.confirmed === false ? PANEL_EXTERNAL_MESSAGES.paAlready : PANEL_EXTERNAL_MESSAGES.paConfirmed);
}

/** Ends a personal administrator's status (a personal session). */
export async function endPersonalAdminAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  const login = String(formData.get("login") ?? "");
  if (!PANEL_LOGIN_RE.test(login)) return failState(PANEL_EXTERNAL_MESSAGES.paLoginRequired);
  let data: unknown;
  try {
    data = await gw<unknown>(`${PERSONAL_ADMINS_PATH}/${encodeURIComponent(login)}`, { method: "DELETE" });
  } catch (e) {
    return personalAdminFailed(PANEL_EXTERNAL_MESSAGES.paNotEnded, e);
  }
  const pending = approvalPendingOf(data);
  if (pending) return approvalPendingState(pending);
  refresh();
  return okState((data as { ended?: unknown } | null)?.ended === false ? PANEL_EXTERNAL_MESSAGES.paNothingToEnd : PANEL_EXTERNAL_MESSAGES.paEnded);
}
