// Section "Company links" of the panel page "External access" (contract edge/links.md, sections 1, 4, 5.2, 11, 13). A
// company link serves either an organisation connector (the address is shown once, to the administrator) or every
// employee (the workplace gives it in the steps to connect); the row says which, and so does its notice.
// A changing action is offered only in a personal administrator session; elsewhere the panel's notice stands in its place.
// The address returned by create and reissue is shown by the link holder of the section, above the list and under the
// create form: not by a row, since a reissued link is a new row with a new id.
import { ActionForm } from "@/components/action-form";
import { LocalTime } from "@/components/local-time";
import { OnceSecretForm, OnceSecretHolder, OnceSecretView } from "@/components/once-secret";
import { Badge, Chips, Empty, Field, LoadError, Notice, Section, TableWrap } from "@/components/ui";
import type { Result } from "@/lib/api";
import { disabledByText, EXTERNAL_ACCESS_MESSAGES } from "@/lib/external-access";
import { addressUnavailable, audienceOf, createdAutomatically, frozenAutomatically, kindClientId, kindInfo, limitsLine, rootCostApplies, TEAM_LINK_NAME_MAX, teamLinkNameDefault, waitingTitles, type ClientKindInfo, type TeamLink, type TeamLinksPage } from "@/lib/links";
import { TEAM_LINK_STATE, TEAM_LINK_TEXT as M } from "@/messages/links";
import { PANEL_EXTERNAL_MESSAGES } from "@/messages/panel-external";
import { productName } from "@/i18n/brand";
import { rich } from "@/i18n/rich";
import {
  createTeamLinkCall, freezeTeamLinkAction, reissueTeamLinkCall, removeTeamLinkAction, unfreezeTeamLinkAction, updateTeamLinkAction,
} from "./actions";
import { KindAndAudience, ReissueAudience } from "./team-link-fields";

const STATE_TONE = { active: "ok", paused: "warn", frozen: "warn", revoked: "muted" } as const;
const REISSUE_SLOT = "team-link-reissue";
const CREATE_SLOT = "team-link-create";

/** `auto`: the product created the link by itself; blocking or removing it does not make it come back. */
export const teamLinkConfirm = (what: "reissue" | "freeze" | "unfreeze" | "remove", name: string, auto = false) => ({
  question: what === "reissue" ? M.reissueQuestion(name) : what === "freeze" ? M.freezeQuestion(name) : what === "unfreeze" ? M.unfreezeQuestion(name) : M.removeQuestion(name),
  change: (what === "reissue" ? M.reissueChange : what === "freeze" ? M.freezeChange : what === "unfreeze" ? M.unfreezeChange : M.removeChange)
    + (auto && (what === "freeze" || what === "remove") ? ` ${M.notRecreated}` : ""),
  verb: what === "reissue" ? M.reissue : what === "freeze" ? M.freeze : what === "unfreeze" ? M.unfreeze : M.remove,
  danger: what !== "unfreeze",
});

export function TeamLinksTab({ res, personal, localRule = false }: { res: Result<TeamLinksPage>; personal: boolean; localRule?: boolean }) {
  // under the rule "local" (no directory) the personal administrator is a confirmed panel login, not an identity-provider sign-in
  const humanOnly = localRule ? M.humanOnlyLocal(PANEL_EXTERNAL_MESSAGES.paTitle, EXTERNAL_ACCESS_MESSAGES.colleagues) : M.humanOnly;
  const kinds = res.ok ? (Array.isArray(res.data.client_kinds) ? res.data.client_kinds : []) : [];
  const items = res.ok && Array.isArray(res.data.items) ? res.data.items.filter((l) => l.state !== "revoked") : [];
  // the kinds whose address the product makes only under a required second factor: one line above the list, as text
  const waiting = res.ok ? waitingTitles(res.data) : null;
  // the thresholds of the pause in force and where they come from: one line above the list, also when it is empty
  const limits = res.ok ? limitsLine(res.data) : null;
  return (
    <OnceSecretHolder>
      <Section title={M.title} id="team-links" icon="link" hint={M.hint}>
        {!personal ? <Notice tone="info" role="status">{humanOnly}</Notice> : null}
        {waiting ? <Notice tone="info">{M.waitingRoot(waiting)}</Notice> : null}
        {limits ? <Notice tone="info">{limits}</Notice> : null}
        <OnceSecretView slot={REISSUE_SLOT} />
        {!res.ok ? <LoadError result={res} what={M.loadWhat} /> : !items.length ? <Empty icon="link">{M.empty}</Empty> : (
          <TableWrap cards>
            <table className="board">
              <thead><tr>
                <th>{M.name}</th><th>{M.program}</th><th>{M.networks}</th><th>{M.state}</th><th>{M.issued}</th>
                <th>{M.lastUsed}</th><th>{M.failures}</th><th>{M.connections}</th><th>{M.actions}</th>
              </tr></thead>
              <tbody>{items.map((l) => <TeamLinkRows key={l.id} l={l} kinds={kinds} personal={personal} />)}</tbody>
            </table>
          </TableWrap>
        )}
      </Section>
      <Section title={M.newTitle} id="new-team-link" icon="plus" hint={M.newHint}>
        {!personal ? <Notice tone="info" role="status">{humanOnly}</Notice>
          : res.ok && !kinds.length ? <Notice tone="info">{M.noKinds}</Notice>
          : res.ok ? <CreateForm kinds={kinds} /> : <OnceSecretView slot={CREATE_SLOT} />}
      </Section>
    </OnceSecretHolder>
  );
}

function TeamLinkRows({ l, kinds, personal }: { l: TeamLink; kinds: readonly ClientKindInfo[]; personal: boolean }) {
  const title = kindInfo(kinds, l.client_kind)?.title ?? l.client_kind;
  return (
    <>
      <tr>
        <td data-label={M.name}>
          <b>{l.name}</b>
          <div className="cell-sub">{audienceOf(l) === "staff" ? M.usedByStaff : M.usedByOrganisation}</div>
        </td>
        <td data-label={M.program}>{title}</td>
        <td data-label={M.networks}><Chips items={l.source_networks} empty={M.anySource} /></td>
        <td data-label={M.state}>
          <Badge tone={STATE_TONE[l.state] ?? "muted"}>{TEAM_LINK_STATE[l.state] ?? l.state}</Badge>
          {l.state === "frozen" ? (
            <div className="cell-sub">
              {l.frozen_at ? rich(M.blockedAt, null, { value1: <LocalTime iso={l.frozen_at} /> }) : null}
              {frozenAutomatically(l) ? <> · {M.blockedAutomatically}</> : <> · {rich(M.byWhom, null, { value1: disabledByText(l.frozen_by) })}</>}
            </div>
          ) : l.state === "paused" && l.paused_until ? (
            <div className="cell-sub">{rich(M.pausedUntil, null, { value1: <LocalTime iso={l.paused_until} relative={false} /> })}</div>
          ) : null}
        </td>
        <td data-label={M.issued}>
          <LocalTime iso={l.issued_at} />
          {createdAutomatically(l) ? <div className="cell-sub">{M.createdAutomatically}</div>
            : l.issued_by ? <div className="cell-sub">{rich(M.byWhom, null, { value1: disabledByText(l.issued_by) })}</div> : null}
        </td>
        <td data-label={M.lastUsed}>{l.last_used_at ? <LocalTime iso={l.last_used_at} /> : <span className="muted">{M.notUsedYet}</span>}</td>
        <td data-label={M.failures}>{M.failureCounts(l.failures_hour, l.failures_day)}</td>
        <td data-label={M.connections}>{l.connections_active}</td>
        <td data-label={M.actions} className="acts">{personal ? <RowActions l={l} /> : <span className="muted">—</span>}</td>
      </tr>
      <tr className="row-note">
        <td colSpan={9}>
          {l.state === "paused" ? <Notice tone="warn">{M.pausedNote}</Notice> : null}
          {addressUnavailable(l) ? <Notice tone="warn">{M.addressUnavailable}</Notice> : null}
          {audienceOf(l) === "staff" ? <p className="hint">{M.staffLeakNote}</p> : <><p className="hint">{M.leakNote}</p><p className="hint">{M.orgNameShown}</p></>}
          {audienceOf(l) === "organisation" && l.client_kind === "claude_desktop" && l.state !== "revoked" ? <ClaudeOrgGuide name={l.name} clientId={kindClientId(kinds, l.client_kind)} /> : null}
          {rootCostApplies(l, kinds) ? <Notice tone="warn">{M.rootCost}</Notice> : null}
          {personal ? <><ReissueForm l={l} /><EditForm l={l} /></> : null}
        </td>
      </tr>
    </>
  );
}

/** Unblock for a blocked link and for a paused one (the gateway's unfreeze also lifts a pause early); Block for an active
 *  link and for a paused one (a block is total: it also suspends the connections). */
function RowActions({ l }: { l: TeamLink }) {
  const id = <input type="hidden" name="id" value={l.id} />;
  return (
    <div className="row-actions">
      {l.state === "frozen" || l.state === "paused"
        ? <ActionForm action={unfreezeTeamLinkAction} submitLabel={M.unfreeze} pendingLabel="…" compact confirm={teamLinkConfirm("unfreeze", l.name)}>{id}</ActionForm>
        : null}
      {l.state !== "frozen"
        ? <ActionForm action={freezeTeamLinkAction} submitLabel={M.freeze} pendingLabel="…" compact danger quiet confirm={teamLinkConfirm("freeze", l.name, createdAutomatically(l))}>{id}</ActionForm>
        : null}
      <ActionForm action={removeTeamLinkAction} submitLabel={M.remove} pendingLabel="…" compact danger quiet confirm={teamLinkConfirm("remove", l.name, createdAutomatically(l))}>{id}</ActionForm>
    </div>
  );
}

/** The owner's steps in a Claude organisation, beside an organisation-connector link of Claude: the goal first, the menu
 *  of current versions in brackets; the sign-in settings cannot be edited after adding, so a change means adding anew. */
function ClaudeOrgGuide({ name, clientId }: { name: string; clientId: string | null }) {
  return (
    <details className="row-edit">
      <summary>{M.claudeOrgTitle}</summary>
      <div className="prose">
        <ol>
          <li>{M.claudeOrgOpen}</li>
          <li>{M.claudeOrgAddress}</li>
          <li>{M.claudeOrgName(name)}</li>
          <li>{clientId ? M.claudeOrgSignIn(clientId) : M.claudeOrgSignInNoId}</li>
          <li>{M.claudeOrgAdd}</li>
        </ol>
      </div>
      <p className="hint">{M.claudeOrgFixed}</p>
      <p className="hint">{M.claudeOrgMembers}</p>
    </details>
  );
}

function NetworksField({ value }: { value?: readonly string[] }) {
  return (
    <Field label={M.networksLabel} hint={M.networksHint} wide>
      <textarea name="source_networks" rows={3} defaultValue={(value ?? []).join("\n")} spellCheck={false} />
    </Field>
  );
}

function CreateForm({ kinds }: { kinds: readonly ClientKindInfo[] }) {
  return (
    <OnceSecretForm slot={CREATE_SLOT} call={createTeamLinkCall} submitLabel={M.create} pendingLabel={M.creating}>
      <div className="form-grid">
        <Field label={M.name} hint={M.nameHint}>
          <input type="text" name="name" required maxLength={TEAM_LINK_NAME_MAX} autoComplete="off" defaultValue={teamLinkNameDefault(productName())} />
        </Field>
        <KindAndAudience kinds={kinds} />
        <NetworksField />
      </div>
    </OnceSecretForm>
  );
}

/** Reissue asks "who uses this address" again (the link's present choice first); the new address is shown by the
 *  section's holder above the list, since the reissued link is a new row. */
function ReissueForm({ l }: { l: TeamLink }) {
  return (
    <details className="row-edit">
      <summary>{M.reissue}</summary>
      <OnceSecretForm slot={REISSUE_SLOT} token={`${REISSUE_SLOT}:${l.id}`} call={reissueTeamLinkCall} submitLabel={M.reissue} pendingLabel="…"
        danger confirm={teamLinkConfirm("reissue", l.name)} result={false}>
        <input type="hidden" name="id" value={l.id} />
        <ReissueAudience current={audienceOf(l)} />
      </OnceSecretForm>
    </details>
  );
}

function EditForm({ l }: { l: TeamLink }) {
  return (
    <details className="row-edit">
      <summary>{M.edit}</summary>
      <ActionForm action={updateTeamLinkAction} submitLabel={M.save} pendingLabel="…">
        <input type="hidden" name="id" value={l.id} />
        <div className="form-grid">
          <Field label={M.name}><input type="text" name="name" required maxLength={TEAM_LINK_NAME_MAX} defaultValue={l.name} /></Field>
          <NetworksField value={l.source_networks} />
        </div>
        <p className="hint">{M.editNote}</p>
      </ActionForm>
    </details>
  );
}
