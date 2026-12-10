// "Make it a meeting" on the record page (data: GET /api/v1/records/{id}/as-meeting, lib/as-meeting-api.ts). On the page of
// a document, for its owner only: the offer above the text, the form (opened by ?as_meeting=1), the state after the
// conversion. On the page of a meeting made from a document: the line that leads to the document when the reader reads it.
import { AS_MEETING_TEXT as T } from "@/messages/ws-as-meeting";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Icon } from "@/components/icons";
import { Notice, Section } from "@/components/ui";
import { instanceTz } from "@/i18n/runtime";
import { AS_MEETING_ANCHOR, asMeetingFormHref, wallValue, type AsMeetingView } from "@/lib/as-meeting";
import { asMeetingAction, dismissMeetingOfferAction, finishAsMeetingAction } from "../../actions";
import { AsMeetingForm } from "./as-meeting-form";

/** The document's part: the conversion state, else the form (when asked) or the offer. Nothing without an offer or a conversion. */
export function DocumentAsMeeting({ id, view, formOpen, me }: { id: string; view: AsMeetingView; formOpen: boolean; me: string }) {
  const conv = view.conversion ?? null;
  if (conv?.state === "done") {
    return (
      <Notice tone="ok">
        {conv.meeting ? <>{T.made} <Link href={`/records/${conv.meeting.id}`} prefetch={false}>{T.openMeeting}</Link></> : T.notSeen}
      </Notice>
    );
  }
  if (conv?.state === "started") {
    return (
      <div className="notice warn as-meeting-started" role="status">
        <strong>{T.notFinished}</strong>
        <ActionForm action={finishAsMeetingAction} submitLabel={T.finish} pendingLabel="…" quiet className="form-inline">
          <input type="hidden" name="id" value={id} />
        </ActionForm>
      </div>
    );
  }
  const offer = view.offer ?? null;
  if (!offer) return null;
  if (formOpen) {
    return (
      <Section title={T.formTitle} id={AS_MEETING_ANCHOR} icon="mic">
        <AsMeetingForm id={id} offer={offer} me={me} wall={wallValue(offer.started_at, offer.started_at_kind, instanceTz())}
          action={asMeetingAction} cancelHref={`/records/${id}`} />
      </Section>
    );
  }
  return (
    <div className="notice info as-meeting-offer" role="note" id={AS_MEETING_ANCHOR}>
      <p><Icon name="mic" /> {T.offer}</p>
      <div className="actions-row">
        <Link href={asMeetingFormHref(id)} prefetch={false} className="btn sm primary">{T.make}</Link>
        <ActionForm action={dismissMeetingOfferAction} submitLabel={T.dismiss} pendingLabel="…" quiet compact>
          <input type="hidden" name="id" value={id} />
        </ActionForm>
      </div>
    </div>
  );
}

/** The meeting's part: "Made from a document" with a link, only when the reader reads that document. */
export function MeetingFromDocument({ view }: { view: AsMeetingView | null }) {
  const doc = view?.record === "meeting" ? view.from_document ?? null : null;
  if (!doc) return null;
  return <p className="from-meeting"><Link href={`/records/${doc.id}`} prefetch={false}><Icon name="file" /> {T.fromDocumentLine}</Link></p>;
}
