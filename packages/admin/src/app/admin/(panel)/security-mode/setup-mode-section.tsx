import { SETUP_MODE_TEXT } from "../../../../messages/panel-setup-mode";
import { ActionForm } from "@/components/action-form";
import { LocalTime } from "@/components/local-time";
import { Badge, Field, Notice, Section } from "@/components/ui";
import { closeSetupModeAction, openSetupModeAction } from "./setup-mode-actions";
import { closedByText, openedByText, SETUP_MODE_HOURS_DEFAULT, SETUP_MODE_HOURS_MAX, type SetupModeState } from "./setup-mode-view";

/** The setup-mode block of the "Security mode" page: the state, "Finish setup", and opening it again for N hours. */
export function SetupModeSection({ state, admin }: { state: SetupModeState | null | undefined; admin: boolean }) {
  if (!state || typeof state.open !== "boolean") return null;
  const s = state;
  const opened = openedByText(s), closed = closedByText(s);
  return (
    <Section title={SETUP_MODE_TEXT.title} id="setup-mode" hint={SETUP_MODE_TEXT.hint}>
      <p>
        <Badge tone={s.open ? "warn" : "ok"}>{s.open ? SETUP_MODE_TEXT.stateOpen : SETUP_MODE_TEXT.stateClosed}</Badge>
        {s.open && s.until ? <> {SETUP_MODE_TEXT.openUntil} <LocalTime iso={s.until} /></> : null}
      </p>
      {s.open && opened ? <p className="hint">{SETUP_MODE_TEXT.openedBy}: {opened}{s.opened_at ? <> · <LocalTime iso={s.opened_at} /></> : null}</p> : null}
      {!s.open && closed ? <p className="hint">{SETUP_MODE_TEXT.closedBy}: {closed}{s.closed_at ? <> · <LocalTime iso={s.closed_at} /></> : null}</p> : null}
      {!s.open && !closed ? <p className="hint">{SETUP_MODE_TEXT.never}</p> : null}
      {admin && s.open ? (
        <ActionForm action={closeSetupModeAction} submitLabel={SETUP_MODE_TEXT.finishSetup} pendingLabel="…"
          confirm={{ question: SETUP_MODE_TEXT.finishQuestion, change: SETUP_MODE_TEXT.finishChange, verb: SETUP_MODE_TEXT.finishVerb }}>
          <input type="hidden" name="from" value="page" />
        </ActionForm>
      ) : null}
      {admin && !s.available ? <Notice tone="info">{SETUP_MODE_TEXT.notAvailable}</Notice> : null}
      {admin && s.available ? (
        <ActionForm action={openSetupModeAction} submitLabel={SETUP_MODE_TEXT.allow} pendingLabel="…"
          confirm={{ question: SETUP_MODE_TEXT.allowQuestion, change: SETUP_MODE_TEXT.allowChange, verb: SETUP_MODE_TEXT.allowVerb }}>
          <p className="hint">{SETUP_MODE_TEXT.allowHint}</p>
          <Field label={SETUP_MODE_TEXT.hours} hint={SETUP_MODE_TEXT.hoursHint}>
            <input name="hours" type="number" min={1} max={SETUP_MODE_HOURS_MAX} step={1} defaultValue={SETUP_MODE_HOURS_DEFAULT} required />
          </Field>
        </ActionForm>
      ) : null}
    </Section>
  );
}
