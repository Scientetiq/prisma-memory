// The "Calls from outside" tab of the external-access page (contracts/edge/calls.md 12–13): the accounts that calls from
// outside paused, with "Lift the pause", the master switch, the eleven actions and the four thresholds of writing from
// outside, the switch of search by meaning for agents connected from outside and the switch of participant statuses of
// meetings from outside (edge.meeting_statuses). The gateway decides every rule; this tab shows and sends.
import { ActionForm } from "@/components/action-form";
import { LocalTime } from "@/components/local-time";
import { Empty, LoadError, Section, TableWrap } from "@/components/ui";
import { tryGw, type Result } from "@/lib/api";
import { C2_ACTIONS, C2_PAUSE_FIELDS, c2Current, meetingStatusesOn, searchSemanticOn } from "@/lib/external-calls";
import type { SettingsResponse } from "@/lib/types";
import { PANEL_EXTERNAL_CALLS as T } from "@/messages/panel-external-calls";
import { resumeAction, saveMeetingStatusesAction, saveSearchAction, saveWritingAction } from "./calls-actions";

interface PausedPerson { person_id: string; display_name: string; paused_at: string; reason: string }

const ACTION_LABEL = {
  note: () => T.a_note, text_file: () => T.a_text_file, document: () => T.a_document, correct_own: () => T.a_correct_own,
  suggest_correction: () => T.a_suggest_correction, delete_own: () => T.a_delete_own, close_own: () => T.a_close_own,
  project_create: () => T.a_project_create, project_members: () => T.a_project_members, bulk: () => T.a_bulk, meeting: () => T.a_meeting,
} as const;
const THRESHOLD_LABEL = {
  deletes_per_hour: () => T.t_deletes_per_hour, deletes_per_day: () => T.t_deletes_per_day,
  changes_per_hour: () => T.t_changes_per_hour, changes_per_day: () => T.t_changes_per_day,
} as const;

export async function CallsTab() {
  const [paused, settings] = await Promise.all([
    tryGw<{ items: PausedPerson[] }>("/api/v1/admin/external/paused"),
    tryGw<SettingsResponse>("/api/v1/admin/settings"),
  ]);
  return (<><PausedSection res={paused} /><WritingSection res={settings} /><SearchSection res={settings} /><MeetingStatusesSection res={settings} /></>);
}

function PausedSection({ res }: { res: Result<{ items: PausedPerson[] }> }) {
  return (
    <Section title={T.pausedTitle} id="paused" icon="clock" hint={T.pausedHint}>
      {!res.ok ? <LoadError result={res} what={T.pausedWhat} /> : !res.data.items.length ? <Empty icon="clock">{T.noPaused}</Empty> : (
        <TableWrap cards>
          <table className="board">
            <thead><tr><th>{T.colleague}</th><th>{T.pausedAt}</th><th>{T.reason}</th><th>{T.actions}</th></tr></thead>
            <tbody>
              {res.data.items.map((p) => (
                <tr key={p.person_id}>
                  <td data-label={T.colleague}>{p.display_name}</td>
                  <td data-label={T.pausedAt}><LocalTime iso={p.paused_at} /></td>
                  <td data-label={T.reason}>{T.reasonVolume}</td>
                  <td data-label={T.actions}>
                    <ActionForm action={resumeAction} submitLabel={T.lift} pendingLabel="…" compact
                      confirm={{ question: T.liftQuestion(p.display_name), change: T.liftChange, verb: T.lift }}>
                      <input type="hidden" name="person_id" value={p.person_id} />
                    </ActionForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
    </Section>
  );
}

function WritingSection({ res }: { res: Result<SettingsResponse> }) {
  const cur = res.ok ? c2Current(res.data) : null;
  return (
    <Section title={T.writingTitle} id="writing" icon="pencil" hint={T.writingHint}>
      <p>{T.writingOpensWith}</p>
      {!res.ok ? <LoadError result={res} what={T.writingWhat} /> : !cur ? null : (
        <ActionForm action={saveWritingAction} submitLabel={T.save} pendingLabel="…">
          <label className="check"><input type="checkbox" name="c2_enabled" defaultChecked={cur.enabled} /> {T.master}</label>
          <p className="hint">{T.masterNote}</p>
          <fieldset className="field">
            <legend className="field-label">{T.actionsLegend}</legend>
            {C2_ACTIONS.map((a) => (
              <label key={a} className="check"><input type="checkbox" name={`action_${a}`} defaultChecked={cur.actions.includes(a)} /> {ACTION_LABEL[a]()}</label>
            ))}
          </fieldset>
          <fieldset className="field">
            <legend className="field-label">{T.thresholdsLegend}</legend>
            <p className="hint">{T.thresholdsNote}</p>
            {C2_PAUSE_FIELDS.map((k) => (
              <label key={k} className="field" htmlFor={`c2-${k}`}>
                <span className="field-label">{THRESHOLD_LABEL[k]()}</span>
                <input id={`c2-${k}`} name={k} type="number" min={1} max={100000} defaultValue={cur.pause[k] ?? ""} required />
              </label>
            ))}
          </fieldset>
        </ActionForm>
      )}
    </Section>
  );
}

function SearchSection({ res }: { res: Result<SettingsResponse> }) {
  return (
    <Section title={T.searchTitle} id="search" icon="search" hint={T.searchHint}>
      {!res.ok ? <LoadError result={res} what={T.searchWhat} /> : (
        <ActionForm action={saveSearchAction} submitLabel={T.save} pendingLabel="…">
          <label className="check"><input type="checkbox" name="search_semantic" defaultChecked={searchSemanticOn(res.data)} /> {T.searchMaster}</label>
          <p className="hint">{T.searchNote}</p>
        </ActionForm>
      )}
    </Section>
  );
}

/** Participant statuses of meetings from outside (edge.meeting_statuses): a switch of its own, apart from the actions of writing. */
function MeetingStatusesSection({ res }: { res: Result<SettingsResponse> }) {
  return (
    <Section title={T.statusesTitle} id="meeting-statuses" icon="users" hint={T.statusesHint}>
      {!res.ok ? <LoadError result={res} what={T.statusesWhat} /> : (
        <ActionForm action={saveMeetingStatusesAction} submitLabel={T.save} pendingLabel="…">
          <label className="check"><input type="checkbox" name="meeting_statuses" defaultChecked={meetingStatusesOn(res.data)} /> {T.statusesMaster}</label>
          <p className="hint">{T.statusesNote}</p>
        </ActionForm>
      )}
    </Section>
  );
}
