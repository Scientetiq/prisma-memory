// "Make it a meeting": a document that reads like the record of a meeting is offered to its owner as a meeting (gateway
// GET/POST /api/v1/records/{id}/as-meeting, POST …/not-a-meeting). Pure helpers: the view types, the request body from the
// form (exactly the ticked people, the consent version of the offer, the project only when ticked), the answer of a refusal
// by its reason, and the prefilled wall time of the date field. Gateway calls — as-meeting-api.ts; texts —
// messages/ws-as-meeting.
import { AS_MEETING_TEXT as T } from "../messages/ws-as-meeting";
import { zonedParts } from "../i18n/format";
import type { ActionResult } from "./action-state";
import { formTz, wallToIso } from "./local-datetime";

export interface ConsentText { version: string; text: string }
export interface SuggestedParticipant { login: string; display_name: string | null; from: Array<"speaker" | "document">; selected: false }
export interface MeetingOffer {
  kind: "transcript" | "minutes"; timed: boolean; started_at: string; started_at_kind: "day" | "given" | "upload"; title: string | null;
  project: { slug: string; name: string } | null; speakers: string[]; suggested_participants: SuggestedParticipant[]; consent: ConsentText;
}
export interface MeetingConversion { state: "started" | "done"; at: string; meeting: { id: string; workplace_url?: string } | null }
/** GET /api/v1/records/{id}/as-meeting. */
export interface AsMeetingView {
  id: string; record: "document" | "meeting" | "other";
  offer?: MeetingOffer | null; conversion?: MeetingConversion | null; dismissed?: { at: string; version: number } | null;
  from_document?: { id: string } | null; untimed?: boolean;
}
/** POST /api/v1/records/{id}/as-meeting (201 — made now, 200 — the recorded result of an earlier request). */
export interface AsMeetingResult { id: string; meeting_id: string | null; already_converted: boolean; untimed?: boolean }
export interface AsMeetingBody { started_at: string; title: string | null; participants: string[]; project: string | null; consent: { accepted: true; version: string } }

/** The state of the form: field errors by field name; the current consent text after a consent refusal; `stale` — not current. */
export type AsMeetingState = (ActionResult & { consent?: ConsentText; stale?: boolean }) | null;

export const AS_MEETING_ANCHOR = "as-meeting";
/** The query parameter that opens the form on the page of the document. */
export const AS_MEETING_PARAM = "as_meeting";
export const asMeetingFormHref = (id: string): string => `/records/${id}?${AS_MEETING_PARAM}=1#${AS_MEETING_ANCHOR}`;

export const TITLE_MAX = 300;
const PARTICIPANTS_MAX = 200;

/** The body of POST as-meeting from the form, or the field the person has to fix. */
export function asMeetingBody(fd: FormData): { ok: true; body: AsMeetingBody } | { ok: false; field: string; message: string } {
  const get = (name: string): string => String(fd.get(name) ?? "").trim();
  const startedAt = wallToIso(get("started_at"), formTz(fd));
  if (!startedAt) return { ok: false, field: "started_at", message: T.whenMissing };
  const title = get("title");
  if (title.length > TITLE_MAX) return { ok: false, field: "title", message: T.titleTooLong };
  // exactly the people the person ticked, and those added with the picker (one login per line)
  const ticked = fd.getAll("participant").map((x) => String(x).trim());
  const added = String(fd.get("more") ?? "").split("\n").map((x) => x.trim());
  const participants = [...new Set([...ticked, ...added].filter(Boolean).map((x) => x.slice(0, 200)))];
  if (participants.length > PARTICIPANTS_MAX) return { ok: false, field: "participants", message: T.participantsWrong };
  if (fd.get("consent") !== "on") return { ok: false, field: "consent", message: T.consentMissing };
  const project = fd.get("project_mark") === "on" ? get("project") || null : null;
  return { ok: true, body: { started_at: startedAt, title: title || null, participants, project, consent: { accepted: true, version: get("consent_version") } } };
}

export interface AsMeetingRefusal { status: number; code: string; message: string; reason?: string; details?: unknown }

/** The words of a refusal and the field it is about (`form` — above the button). */
export function asMeetingRefusal(r: AsMeetingRefusal): { field: string; message: string; consent?: ConsentText; stale?: boolean } {
  const consent = (r.details as { consent?: unknown } | undefined)?.consent as ConsentText | undefined;
  if (r.code === "invalid_argument" && consent && typeof consent.version === "string" && typeof consent.text === "string")
    return { field: "consent", message: T.consentChanged, consent: { version: consent.version, text: consent.text } };
  switch (r.reason) {
    case "started_at": return { field: "started_at", message: T.whenMissing };
    case "title": return { field: "title", message: T.titleTooLong };
    case "participants": return { field: "participants", message: T.participantsWrong };
    case "project": return { field: "project", message: T.projectGone };
    case "not_current": return { field: "form", message: T.notCurrent, stale: true };
    case "text_not_ready": return { field: "form", message: T.textNotReady };
    case "text_empty": return { field: "form", message: T.textEmpty };
    case "not_owner": case "not_a_document": return { field: "form", message: T.notOwner };
  }
  if (r.code === "too_large" || r.status === 413) return { field: "form", message: T.tooLarge };
  if (r.code === "in_progress") return { field: "form", message: T.busy };
  if (r.code === "invalid_argument" && /participant/i.test(r.message)) return { field: "participants", message: T.participantsWrong };
  return { field: "form", message: T.failed(r.message) };
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

/**
 * The value of the date field: the moment on the person's clock (`tz` — the browser's zone). A day taken from the document
 * (`day`, the time is a noon placeholder) keeps that day: its date with 12:00, whatever the zone.
 */
export function wallValue(iso: string, kind: MeetingOffer["started_at_kind"], tz?: string): string {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return "";
  if (kind === "day") return `${iso.slice(0, 10)}T12:00`;
  const p = zonedParts(at, tz || undefined);
  return `${p.y}-${pad2(p.m)}-${pad2(p.d)}T${p.hh}:${p.mm}`;
}

/** The line under a suggested participant: why the product suggests them. */
export const suggestedWhy = (p: Pick<SuggestedParticipant, "from">): string =>
  p.from.map((f) => (f === "speaker" ? T.fromSpeaker : T.fromDocument)).join(" · ");
