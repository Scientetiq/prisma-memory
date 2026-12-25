import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { CopyBlock } from "@/components/copy-block";
import { AdminTabs } from "@/components/admin-tabs";
import { LocalTime } from "@/components/local-time";
import { PageFrame } from "@/components/page-frame";
import { CursorPager } from "@/components/pager";
import { Badge, Empty, LoadError, Notice, Section, TableWrap } from "@/components/ui";
import { guardAuditorPage } from "@/lib/admin-guard";
import { tryGw, type Result } from "@/lib/api";
import { agentsView, authcheckStateText, CONFIRM_CONFIRM, EXTERNAL_ACCESS_MESSAGES, firstAdminCommand, idleOff, PERSONAL_ADMIN_END_CONFIRM, personalAdminsView, personalPanel, personOff, sweepOff, confirmationState, disabledByText, disabledText, EXTERNAL_TABS, externalPause, LIFT_CONFIRM, PAUSE_CONFIRM, PERSON_ADMIT_CONFIRM, PERSON_ALLOW_CONFIRM, PERSON_LINK_REVOKE_CONFIRM, PERSON_OFF_CONFIRM, undoneBy, type AgentsView, type PersonalAdminsView, type ExternalConfirmation, type ExternalPerson, type ExternalStatusView } from "@/lib/external-access";
import { personalAdminSession } from "@/lib/links";
import { listTeamLinks } from "@/lib/links-api";
import { readSession } from "@/lib/session";
import { pickTab } from "@/lib/admin-tabs";
import { param, type SearchParams } from "@/lib/paging";
import { settingHref } from "@/lib/setting-labels";
import { admitPersonAction, allowPersonAgainAction, confirmPersonalAdminAction, confirmRequestAction, disablePersonAction, endPersonalAdminAction, liftPauseAction, pauseAction, revokePersonLinkAction } from "./actions";
import { CallsTab } from "./calls-tab";
import { TeamLinksTab } from "./team-links";
import { PANEL_EXTERNAL_MESSAGES, STATES } from "@/messages/panel-external";
import { rich } from "@/i18n/rich";

export function generateMetadata(): Metadata { return { title: PANEL_EXTERNAL_MESSAGES.externalAccess }; }

const PAGE = 50;
export { STATES } from "@/messages/panel-external";

export default async function ExternalAdminPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await guardAuditorPage();
  const sp = await searchParams;
  const tab = pickTab(param(sp, "tab"), EXTERNAL_TABS, "people");
  // The variant and the rule of personal administrators are the core's answer, read once for the page (the tab
  // "External sign-in" shows the same answer). Absent fields, or a failed read, read as a directory installation.
  const statusRead = tryGw<ExternalStatusView>("/api/v1/admin/external/status");
  // awaited below on every tab; marked handled so a failure is not reported before then
  statusRead.catch(() => null);
  let body;
  if (tab === "people") {
    const raw = param(sp, "state");
    const state = (raw === "off" || raw === "all" ? raw : "on") as keyof typeof STATES;
    const cursor = param(sp, "cursor");
    const [res, session, st] = await Promise.all([
      tryGw<{ items: ExternalPerson[]; next_cursor: string | null }>("/api/v1/admin/external/people",
        { query: { state, limit: String(PAGE), ...(cursor ? { cursor } : {}) } }),
      readSession().catch(() => null),
      statusRead,
    ]);
    const known = st.ok ? st.data : null;
    body = <PeopleTab res={res} state={state} cursor={cursor} personal={personalPanel(known, personalAdminSession(session))}
      agents={agentsView(known)} self={session?.personId ?? null} />;
    const admins = personalAdminsView(known);
    if (admins) body = <>{body}<PersonalAdmins v={admins} login={session?.login ?? null} /></>;
  } else if (tab === "team-links") {
    const [res, session, st] = await Promise.all([listTeamLinks(), readSession().catch(() => null), statusRead]);
    const known = st.ok ? st.data : null;
    body = <TeamLinksTab res={res} personal={personalPanel(known, personalAdminSession(session))} localRule={known?.personal_rule === "local"} />;
  } else if (tab === "confirmations") {
    body = <ConfirmationsTab res={await tryGw<{ items: ExternalConfirmation[] }>("/api/v1/admin/external/confirmations")} />;
  } else if (tab === "calls") {
    body = <CallsTab />;
  } else {
    body = <LoginTab res={await statusRead} />;
  }
  const status = await statusRead;
  const agents = agentsView(status.ok ? status.data : null);
  return (
    <PageFrame title={PANEL_EXTERNAL_MESSAGES.externalAccess2} lead={!agents ? PANEL_EXTERNAL_MESSAGES.colleaguesEnableAccessFromOutside
      : agents.admitDefault === true ? PANEL_EXTERNAL_MESSAGES.agentsLead : PANEL_EXTERNAL_MESSAGES.agentsLeadDefaultOff}>
      <AdminTabs path="/admin/external" tabs={EXTERNAL_TABS} active={tab} fallback="people" label={PANEL_EXTERNAL_MESSAGES.externalAccessPageSections} />
      {body}
    </PageFrame>
  );
}

function PeopleTab({ res, state, cursor, personal, agents, self }: {
  res: Result<{ items: ExternalPerson[]; next_cursor: string | null }>; state: keyof typeof STATES; cursor: string; personal: boolean;
  agents: AgentsView | null; self: string | null;
}) {
  // the column of the second factor only when the core sends the field (an older core: no column)
  const factorCol = !!agents && res.ok && res.data.items.some((p) => typeof p.factor === "string");
  return (
    <>
    {agents ? <AgentsAdmission v={agents} /> : null}
    <Section title={PANEL_EXTERNAL_MESSAGES.colleagues} id="people" icon="users"
      actions={<span className="pager-links">{(Object.keys(STATES) as Array<keyof typeof STATES>).map((k) => k === state
        ? <b key={k}>{STATES[k]}</b> : <Link key={k} prefetch={false} href={`/admin/external?state=${k}`}>{STATES[k]}</Link>)}</span>}>
      {!res.ok ? <LoadError result={res} what={PANEL_EXTERNAL_MESSAGES.colleaguesWithExternalAccess} /> : !res.data.items.length ? <Empty icon="globe">{state === "on" ? PANEL_EXTERNAL_MESSAGES.noOneHasEnabledExternal : PANEL_EXTERNAL_MESSAGES.noOne}</Empty> : (
        <>
          <TableWrap cards>
            <table className="board">
              <thead><tr><th>{PANEL_EXTERNAL_MESSAGES.colleague}</th><th>{PANEL_EXTERNAL_MESSAGES.access}</th>
                {agents ? <><th>{PANEL_EXTERNAL_MESSAGES.admittedCol}</th>{factorCol ? <th>{PANEL_EXTERNAL_MESSAGES.factorCol}</th> : null}<th>{PANEL_EXTERNAL_MESSAGES.agentPasswordCol}</th><th>{PANEL_EXTERNAL_MESSAGES.insideSeenCol}</th></> : null}
                <th>{PANEL_EXTERNAL_MESSAGES.connections}</th>{agents ? null : <th>{PANEL_EXTERNAL_MESSAGES.directory}</th>}<th>{PANEL_EXTERNAL_MESSAGES.actions}</th></tr></thead>
              <tbody>
                {res.data.items.map((p) => (
                  <tr key={p.person_id}>
                    <td data-label={PANEL_EXTERNAL_MESSAGES.colleague2}>{p.display_name}</td>
                    <td data-label={PANEL_EXTERNAL_MESSAGES.access2}>
                      <Badge tone={p.enabled ? "ok" : "muted"}>{p.enabled ? PANEL_EXTERNAL_MESSAGES.enabled : PANEL_EXTERNAL_MESSAGES.disabled}</Badge>
                      {p.enabled && p.enabled_at ? <div className="cell-sub">{rich(PANEL_EXTERNAL_MESSAGES.since, null, { value1: <LocalTime iso={p.enabled_at} relative={false} /> })}</div> : null}
                      {!p.enabled && p.disabled_at ? <div className="cell-sub">{disabledText(p.disabled_code)} · {disabledByText(p.disabled_by)} · <LocalTime iso={p.disabled_at} /></div> : null}
                    </td>
                    {agents ? <AgentsCells p={p} factorCol={factorCol} /> : null}
                    <td data-label={PANEL_EXTERNAL_MESSAGES.connections2}>
                      {p.connections_active}
                      {p.last_external_login_at ? <div className="cell-sub">{rich(PANEL_EXTERNAL_MESSAGES.externalSignIn, null, { value1: <LocalTime iso={p.last_external_login_at} /> })}</div> : null}
                    </td>
                    {agents ? null : <td data-label={PANEL_EXTERNAL_MESSAGES.directory2}>
                      {p.ad_checked_at ? <>{p.ad_ok ? PANEL_EXTERNAL_MESSAGES.ok : <Badge tone="warn">{PANEL_EXTERNAL_MESSAGES.checkFailed}</Badge>}<div className="cell-sub">{rich(PANEL_EXTERNAL_MESSAGES.checked, null, { value1: <LocalTime iso={p.ad_checked_at} /> })}</div></> : <span className="muted">{PANEL_EXTERNAL_MESSAGES.notCheckedYet}</span>}
                    </td>}
                    <td data-label={PANEL_EXTERNAL_MESSAGES.actions2}>
                      {p.enabled || sweepOff(p) || personOff(p) ? (<>
                        <ActionForm action={disablePersonAction} submitLabel={p.enabled ? PANEL_EXTERNAL_MESSAGES.disable : EXTERNAL_ACCESS_MESSAGES.keepItOff} pendingLabel="…" compact danger confirm={PERSON_OFF_CONFIRM(p.display_name)}>
                          <input type="hidden" name="person_id" value={p.person_id} />
                        </ActionForm>
                        {undoneBy(p.disabled_code) === "self" ? <div className="cell-sub muted">{PANEL_EXTERNAL_MESSAGES.onlyTheColleagueCanSwitch}</div> : null}
                        {/* without a directory a row the idle rule switched off is admitted again by the same call as a new one */}
                        {agents && idleOff(p) ? <AdmitAction p={p} personal={personal} self={self} idleDays={agents.idleDays} /> : null}
                      </>) : agents && !p.disabled_at ? <AdmitAction p={p} personal={personal} self={self} idleDays={agents.idleDays} /> : <PersonOffActions p={p} personal={personal} />}
                      {p.personal_link ? <RevokeLinkAction p={p} connections={p.personal_link.connections_active} personal={personal} /> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
          <CursorPager path="/admin/external" params={{ state }} cursorName="cursor" cursor={cursor} nextCursor={res.data.next_cursor} prevCursor={null}
            shown={res.data.items.length} noun={PANEL_EXTERNAL_MESSAGES.colleagues2} />
        </>
      )}
    </Section>
    </>
  );
}

/** Only with the password for agents: how sign-in from outside is checked here, that nobody switches a leaver off by
 *  itself, the two settings of admission with the way to change them, and the second factor, always required here. */
function AgentsAdmission({ v }: { v: AgentsView }) {
  return (
    <>
      <p>{PANEL_EXTERNAL_MESSAGES.agentsStatus}</p>
      <Notice tone="warn">{PANEL_EXTERNAL_MESSAGES.agentsLeavers}</Notice>
      <Section title={PANEL_EXTERNAL_MESSAGES.admissionTitle} id="admission" icon="shield">
        <dl className="kv">
          <dt>{PANEL_EXTERNAL_MESSAGES.admitDefaultLabel}</dt>
          <dd>
            {v.admitDefault === null ? <span className="muted">{PANEL_EXTERNAL_MESSAGES.notReported}</span>
              : v.admitDefault ? PANEL_EXTERNAL_MESSAGES.admitDefaultOn : PANEL_EXTERNAL_MESSAGES.admitDefaultOff}
            {" "}<Link href={settingHref("edge", "agents_admit_default")} prefetch={false}>{PANEL_EXTERNAL_MESSAGES.changeOnSettings}</Link>
          </dd>
          <dt>{PANEL_EXTERNAL_MESSAGES.idleLabel}</dt>
          <dd>
            {v.idleDays === null ? <span className="muted">{PANEL_EXTERNAL_MESSAGES.notReported}</span>
              : v.idleDays === 0 ? PANEL_EXTERNAL_MESSAGES.idleOff
                : v.admitDefault === false ? PANEL_EXTERNAL_MESSAGES.idleDaysDefaultOff(v.idleDays) : PANEL_EXTERNAL_MESSAGES.idleDays(v.idleDays)}
            {" "}<Link href={settingHref("edge", "agents_idle_days")} prefetch={false}>{PANEL_EXTERNAL_MESSAGES.changeOnSettings}</Link>
          </dd>
          {/* without a directory the code is always asked: the mode is shown as required, and no weaker value is offered */}
          <dt>{PANEL_EXTERNAL_MESSAGES.factorCol}</dt>
          <dd>{PANEL_EXTERNAL_MESSAGES.mfaRequiredAgents}</dd>
        </dl>
      </Section>
    </>
  );
}

/** `admitted_by` in words; "office", "support" and "none" are the colleague's own switch-on of an earlier version. A Map:
 *  only these own keys select a text, never a name an object inherits. */
const ADMITTED_BY: ReadonlyMap<string, () => string> = new Map([
  ["default", () => PANEL_EXTERNAL_MESSAGES.admittedDefault],
  ["admin", () => PANEL_EXTERNAL_MESSAGES.admittedAdmin],
  ["group", () => PANEL_EXTERNAL_MESSAGES.admittedGroup],
  ["office", () => PANEL_EXTERNAL_MESSAGES.admittedSelf],
  ["support", () => PANEL_EXTERNAL_MESSAGES.admittedSelf],
  ["none", () => PANEL_EXTERNAL_MESSAGES.admittedSelf],
]);

/** The cells of the variant "agents": how the colleague was admitted, the second factor for the sign-in from outside
 *  (when the core sends it), whether the password for agents was made (never its value), and the last sign-in to the
 *  workplace. A field the core did not send, or an unknown value, shows a dash. */
function AgentsCells({ p, factorCol }: { p: ExternalPerson; factorCol: boolean }) {
  const by = typeof p.admitted_by === "string" ? ADMITTED_BY.get(p.admitted_by)?.() ?? null : null;
  return (
    <>
      <td data-label={PANEL_EXTERNAL_MESSAGES.admittedCol}>{by ?? <span className="muted">—</span>}</td>
      {factorCol ? (
        <td data-label={PANEL_EXTERNAL_MESSAGES.factorCol}>
          {p.factor === "set" ? PANEL_EXTERNAL_MESSAGES.factorSet : p.factor === "none" ? <span className="muted">{PANEL_EXTERNAL_MESSAGES.factorNone}</span> : <span className="muted">—</span>}
        </td>
      ) : null}
      <td data-label={PANEL_EXTERNAL_MESSAGES.agentPasswordCol}>
        {typeof p.agent_password === "boolean" ? (p.agent_password ? PANEL_EXTERNAL_MESSAGES.passwordMade : <span className="muted">{PANEL_EXTERNAL_MESSAGES.passwordNotMade}</span>) : <span className="muted">—</span>}
      </td>
      <td data-label={PANEL_EXTERNAL_MESSAGES.insideSeenCol}>
        {typeof p.inside_seen_at === "string" ? <LocalTime iso={p.inside_seen_at} /> : p.inside_seen_at === null ? <span className="muted">{PANEL_EXTERNAL_MESSAGES.neverSignedIn}</span> : <span className="muted">—</span>}
      </td>
    </>
  );
}

/** "Admit" for a colleague who is not admitted and was never switched off, or whom the idle rule switched off (only with
 *  the password for agents): a personal administrator, never for their own row. */
function AdmitAction({ p, personal, self, idleDays }: { p: ExternalPerson; personal: boolean; self: string | null; idleDays: number | null }) {
  if (self && self === p.person_id) return <span className="muted">{PANEL_EXTERNAL_MESSAGES.admitOwnRow}</span>;
  if (!personal) return <span className="muted">{PANEL_EXTERNAL_MESSAGES.admitPersonalOnly}</span>;
  return (
    <ActionForm action={admitPersonAction} submitLabel={PANEL_EXTERNAL_MESSAGES.admit} pendingLabel="…" compact confirm={PERSON_ADMIT_CONFIRM(p.display_name, idleDays)}>
      <input type="hidden" name="person_id" value={p.person_id} />
    </ActionForm>
  );
}

/** Only under the rule "local" (no directory): who the personal administrators are, the server command for the first
 *  one, and — for a personal administrator only — confirming another login and ending a status. */
function PersonalAdmins({ v, login }: { v: PersonalAdminsView; login: string | null }) {
  return (
    <Section title={PANEL_EXTERNAL_MESSAGES.paTitle} id="personal-admins" icon="shield">
      <p>{PANEL_EXTERNAL_MESSAGES.paWhat}</p>
      {!v.admins.length ? (
        <>
          <p>{PANEL_EXTERNAL_MESSAGES.paNone}</p>
          <CopyBlock text={firstAdminCommand(login)} label={PANEL_EXTERNAL_MESSAGES.paCommandLabel} wrap />
          {firstAdminCommand(login).endsWith("<login>") ? <p className="hint">{PANEL_EXTERNAL_MESSAGES.paNoneNote}</p> : null}
        </>
      ) : (
        <TableWrap cards>
          <table className="board">
            <thead><tr><th>{PANEL_EXTERNAL_MESSAGES.paLogin}</th><th>{PANEL_EXTERNAL_MESSAGES.paName}</th><th>{PANEL_EXTERNAL_MESSAGES.paConfirmedAt}</th><th>{PANEL_EXTERNAL_MESSAGES.paVia}</th>{v.you ? <th>{PANEL_EXTERNAL_MESSAGES.paActions}</th> : null}</tr></thead>
            <tbody>
              {v.admins.map((a) => (
                <tr key={a.login}>
                  <td data-label={PANEL_EXTERNAL_MESSAGES.paLogin}><code>{a.login}</code></td>
                  <td data-label={PANEL_EXTERNAL_MESSAGES.paName}>{a.name || <span className="muted">—</span>}</td>
                  <td data-label={PANEL_EXTERNAL_MESSAGES.paConfirmedAt}><LocalTime iso={a.confirmed_at} /></td>
                  <td data-label={PANEL_EXTERNAL_MESSAGES.paVia}>{a.via === "cli" ? PANEL_EXTERNAL_MESSAGES.paViaCli : a.via === "panel" ? PANEL_EXTERNAL_MESSAGES.paViaPanel : <span className="muted">—</span>}</td>
                  {v.you ? (
                    <td data-label={PANEL_EXTERNAL_MESSAGES.paActions}>
                      <ActionForm action={endPersonalAdminAction} submitLabel={PANEL_EXTERNAL_MESSAGES.paEnd} pendingLabel="…" compact danger confirm={PERSONAL_ADMIN_END_CONFIRM(a.login)}>
                        <input type="hidden" name="login" value={a.login} />
                      </ActionForm>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      {v.you ? (
        <>
          <h3 className="sec-sub">{PANEL_EXTERNAL_MESSAGES.paConfirmTitle}</h3>
          <ActionForm action={confirmPersonalAdminAction} submitLabel={PANEL_EXTERNAL_MESSAGES.paConfirm} pendingLabel="…" resetOnSuccess
            confirm={{ question: PANEL_EXTERNAL_MESSAGES.paConfirmQuestion, change: PANEL_EXTERNAL_MESSAGES.paConfirmChange, fill: "login" }}>
            <label className="field" htmlFor="personal-admin-login">
              <span className="field-label">{PANEL_EXTERNAL_MESSAGES.paConfirmField}</span>
              <input id="personal-admin-login" name="login" type="text" autoComplete="off" spellCheck={false} maxLength={200} required />
            </label>
          </ActionForm>
        </>
      ) : <p className="muted">{PANEL_EXTERNAL_MESSAGES.paNotYou}</p>}
    </Section>
  );
}

/** A switch-off is undone by whoever made it: the colleague in the workplace, an administrator here. */
function PersonOffActions({ p, personal }: { p: ExternalPerson; personal: boolean }) {
  const by = undoneBy(p.disabled_code);
  if (by === "self") return <span className="muted">{PANEL_EXTERNAL_MESSAGES.onlyTheColleagueCanSwitch}</span>;
  if (by !== "admin") return <span className="muted">—</span>;
  if (!personal) return <span className="muted">{PANEL_EXTERNAL_MESSAGES.allowAgainPersonalOnly}</span>;
  return (
    <ActionForm action={allowPersonAgainAction} submitLabel={EXTERNAL_ACCESS_MESSAGES.allowAgain} pendingLabel="…" compact confirm={PERSON_ALLOW_CONFIRM(p.display_name)}>
      <input type="hidden" name="person_id" value={p.person_id} />
    </ActionForm>
  );
}

/** Only on the row of a colleague with a live personal link, whether their access is on or off (switching access off leaves
 *  the link alive): a personal administrator revokes it with every connection made through it. */
function RevokeLinkAction({ p, connections, personal }: { p: ExternalPerson; connections: number; personal: boolean }) {
  if (!personal) return <div className="cell-sub muted">{PANEL_EXTERNAL_MESSAGES.personalLinkRevokePersonalOnly}</div>;
  return (
    <ActionForm action={revokePersonLinkAction} submitLabel={PANEL_EXTERNAL_MESSAGES.personalLinkRevoke} pendingLabel="…" compact danger confirm={PERSON_LINK_REVOKE_CONFIRM(p.display_name, connections)}>
      <input type="hidden" name="person_id" value={p.person_id} />
    </ActionForm>
  );
}

function ConfirmationsTab({ res }: { res: Result<{ items: ExternalConfirmation[] }> }) {
  return (
    <Section title={PANEL_EXTERNAL_MESSAGES.secondFactorSetUpConfirmations} id="confirmations" icon="id-card"
      hint={PANEL_EXTERNAL_MESSAGES.settingUpTheSecondFactorFor}>
      {!res.ok ? <LoadError result={res} what={PANEL_EXTERNAL_MESSAGES.requests} /> : !res.data.items.length ? <Empty icon="id-card">{PANEL_EXTERNAL_MESSAGES.noRequests}</Empty> : (
        <TableWrap cards>
          <table className="board">
            <thead><tr><th>{PANEL_EXTERNAL_MESSAGES.colleague3}</th><th>{PANEL_EXTERNAL_MESSAGES.request}</th><th>{PANEL_EXTERNAL_MESSAGES.status}</th><th>{PANEL_EXTERNAL_MESSAGES.actions3}</th></tr></thead>
            <tbody>
              {res.data.items.map((c) => {
                const st = confirmationState(c);
                return (
                  <tr key={c.id}>
                    <td data-label={PANEL_EXTERNAL_MESSAGES.colleague4}>{c.display_name}</td>
                    <td data-label={PANEL_EXTERNAL_MESSAGES.request2}><LocalTime iso={c.requested_at} />{c.requested_network ? <div className="cell-sub">{rich(PANEL_EXTERNAL_MESSAGES.fromNetwork, null, { value1: c.requested_network })}</div> : null}</td>
                    <td data-label={PANEL_EXTERNAL_MESSAGES.status2}><Badge tone={st.tone}>{st.title}</Badge>
                      {c.confirmed_by ? <div className="cell-sub">{disabledByText(c.confirmed_by)}{c.expires_at && !c.used_at ? <>{rich(PANEL_EXTERNAL_MESSAGES.until, null, { value1: <LocalTime iso={c.expires_at} relative={false} /> })}</> : null}</div> : null}
                    </td>
                    <td data-label={PANEL_EXTERNAL_MESSAGES.actions4}>
                      {st.canConfirm ? (
                        <ActionForm action={confirmRequestAction} submitLabel={PANEL_EXTERNAL_MESSAGES.confirm} pendingLabel="…" compact confirm={CONFIRM_CONFIRM(c.display_name)}>
                          <input type="hidden" name="id" value={c.id} />
                        </ActionForm>
                      ) : <span className="muted">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      )}
    </Section>
  );
}

function LoginTab({ res }: { res: Result<ExternalStatusView> }) {
  // with the password for agents the page adds no directory wording: the same state in the words of that variant
  const agents = agentsView(res.ok ? res.data : null) !== null;
  const v = res.ok ? authcheckStateText(res.data, agents) : null;
  const pause = externalPause(res.ok ? res.data.status?.pause_until ?? null : null);
  return (
    <>
      <Section title={PANEL_EXTERNAL_MESSAGES.signInCheckService} id="service" icon="shield" actions={v ? <Badge tone={v.tone}>{v.title}</Badge> : null}
        hint={agents ? PANEL_EXTERNAL_MESSAGES.agentsServiceHint : PANEL_EXTERNAL_MESSAGES.anInternalServiceThatChecks}>
        {!res.ok ? <LoadError result={res} what={PANEL_EXTERNAL_MESSAGES.signInCheckServiceStatus} /> : (
          <>
            {agents ? <p>{PANEL_EXTERNAL_MESSAGES.agentsStatus}</p> : null}
            {v!.lines.map((l) => <p key={l}>{l}</p>)}
            {res.data.status?.last_sweep_at ? <p className="hint">{rich(agents ? PANEL_EXTERNAL_MESSAGES.lastAccountCheck : PANEL_EXTERNAL_MESSAGES.lastDirectoryCheck, null, { value1: <LocalTime iso={res.data.status.last_sweep_at} /> })}</p> : null}
            <p className="hint">{rich(PANEL_EXTERNAL_MESSAGES.externalSignInItselfIs, null, { value1: <Link href={settingHref("edge", "login_enabled")} prefetch={false}>{PANEL_EXTERNAL_MESSAGES.externalAccessSettings}</Link> })}</p>
          </>
        )}
      </Section>
      <Section title={PANEL_EXTERNAL_MESSAGES.pauseExternalSignIn} id="pause" icon="clock"
        hint={PANEL_EXTERNAL_MESSAGES.newExternalSignInsAre2}>
        {!pause ? <p>{PANEL_EXTERNAL_MESSAGES.noPauseIsActive}</p> : pause.forever ? <Notice tone="warn">{pause.text}</Notice>
          : <Notice tone="warn">{rich(PANEL_EXTERNAL_MESSAGES.externalSignInPausedUntil, null, { value1: <LocalTime iso={pause.until} relative={false} /> })}</Notice>}
        <ActionForm action={pauseAction} submitLabel={PANEL_EXTERNAL_MESSAGES.pause} pendingLabel="…" confirm={PAUSE_CONFIRM}>
          <label className="field" htmlFor="pause-minutes">
            <span className="field-label">{PANEL_EXTERNAL_MESSAGES.numberOfMinutes}</span>
            <input id="pause-minutes" name="minutes" type="number" min={1} max={1440} defaultValue={60} required />
          </label>
        </ActionForm>
        <ActionForm action={liftPauseAction} submitLabel={PANEL_EXTERNAL_MESSAGES.liftManualPause} pendingLabel="…" quiet confirm={LIFT_CONFIRM}>{null}</ActionForm>
      </Section>
    </>
  );
}
