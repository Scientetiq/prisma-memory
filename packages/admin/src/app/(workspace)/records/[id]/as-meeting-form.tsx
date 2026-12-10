"use client";
// The form of "Make it a meeting" on the page of a document. It sends the server action asMeetingAction (the session stays on
// the server): the date on the person's clock, the title, exactly the people ticked or added, the project mark only when
// ticked and the consent version of the offer. A refusal is shown next to the field it is about; a changed consent text
// replaces the shown one and asks again; "not current" leaves no form. Success opens the page of the meeting.
import { AS_MEETING_TEXT as T } from "@/messages/ws-as-meeting";
import { pageText as SOURCES } from "@/messages/my-sources";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { PeoplePicker } from "@/components/people-picker";
import { TzField } from "@/components/tz-field";
import { Notice } from "@/components/ui";
import { systemZone } from "@/i18n/format";
import { suggestedWhy, TITLE_MAX, wallValue, type AsMeetingState, type MeetingOffer } from "@/lib/as-meeting";

type Act = (prev: AsMeetingState, formData: FormData) => Promise<AsMeetingState>;

function FieldError({ state, name }: { state: AsMeetingState; name: string }) {
  const message = state && !state.ok ? state.fieldErrors?.[name] : undefined;
  return message ? <p className="field-error danger-text" role="alert" data-field={name}>{message}</p> : null;
}

export function AsMeetingForm({ id, offer, me, wall, action, cancelHref }:
  { id: string; offer: MeetingOffer; me: string; wall: string; action: Act; cancelHref: string }) {
  const [state, formAction, pending] = useActionState(action, null);
  const [when, setWhen] = useState(wall);
  const touched = useRef(false);
  // the prefilled time on the browser's clock once it is known (the server rendered it on the installation's clock)
  useEffect(() => {
    const tz = systemZone();
    if (tz && !touched.current) setWhen(wallValue(offer.started_at, offer.started_at_kind, tz));
  }, [offer.started_at, offer.started_at_kind]);

  if (state?.stale) return <Notice tone="warn">{T.notCurrent}</Notice>;
  const consent = state?.consent ?? offer.consent;
  const general = state && !state.ok && state.fieldErrors?.form ? state.message : null;
  return (
    <form action={formAction} className="form full as-meeting-form">
      <input type="hidden" name="id" value={id} />
      <label className="field">
        <span>{T.when}</span>
        <input type="datetime-local" name="started_at" required value={when} onChange={(e) => { touched.current = true; setWhen(e.target.value); }} />
        {offer.started_at_kind === "upload" ? <small className="hint">{T.whenUpload}</small> : offer.started_at_kind === "day" ? <small className="hint">{T.whenDay}</small> : null}
        <TzField />
        <FieldError state={state} name="started_at" />
      </label>
      <label className="field">
        <span>{T.title}</span>
        <input type="text" name="title" maxLength={TITLE_MAX} defaultValue={offer.title ?? ""} />
        <FieldError state={state} name="title" />
      </label>

      <fieldset className="field as-meeting-people">
        <legend>{T.participants}</legend>
        <p className="hint">{T.participantsHint}</p>
        {offer.suggested_participants.length ? (
          <ul className="as-meeting-suggested">
            {offer.suggested_participants.map((p) => (
              <li key={p.login}>
                <label className="check">
                  <input type="checkbox" name="participant" value={p.login} />{" "}
                  <b>{p.display_name || p.login}</b> <small className="muted">{suggestedWhy(p)}</small>
                </label>
              </li>
            ))}
          </ul>
        ) : <p className="hint">{T.noSuggestions}</p>}
        <PeoplePicker name="more" self={me} label={T.addLabel} hint={T.addHint} />
        <FieldError state={state} name="participants" />
      </fieldset>

      {offer.project ? (
        <div className="field">
          <input type="hidden" name="project" value={offer.project.slug} />
          <label className="check"><input type="checkbox" name="project_mark" defaultChecked /> {T.project(offer.project.name)}</label>
          <small className="hint">{T.projectHint}</small>
          <FieldError state={state} name="project" />
        </div>
      ) : null}

      <div className="field as-meeting-consent">
        <p className="hint"><strong>{SOURCES.consentTitle}</strong></p>
        {consent.text.trim() ? <div className="prose"><blockquote>{consent.text}</blockquote></div> : <Notice tone="info">{SOURCES.noConsentText}</Notice>}
        <input type="hidden" name="consent_version" value={consent.version} />
        <label className="check"><input key={consent.version} type="checkbox" name="consent" required /> {consent.text.trim() ? SOURCES.confirmConsent : T.consentNoText}</label>
        <FieldError state={state} name="consent" />
      </div>

      <div className="as-meeting-what">
        <p className="hint"><strong>{T.whatHappens}</strong></p>
        <ul className="lines">
          <li>{T.happensSeen}</li>
          <li>{T.happensKept}</li>
          <li>{T.happensDocument}</li>
          {offer.timed ? null : <li>{T.happensUntimed}</li>}
        </ul>
      </div>

      {general ? <Notice tone="danger">{general}</Notice> : state?.ok ? <Notice tone="ok">{state.message}</Notice> : null}
      <div className="form-actions">
        <button type="submit" className="btn primary" disabled={pending}>{pending ? T.saving : T.submit}</button>
        <Link href={cancelHref} prefetch={false} className="btn">{T.cancel}</Link>
      </div>
    </form>
  );
}
