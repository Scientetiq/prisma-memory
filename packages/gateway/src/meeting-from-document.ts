// A document that is in fact the record of a meeting. The workers mark a document whose whole text reads like a
// conversation or whose kind is minutes (attrs.meeting_like, workers jobs/meeting-like.ts); the workplace offers its
// owner to save it as a meeting; the owner confirms in a form and the product creates the meeting from the stored text
// through the meeting intake (acceptMeeting, channel `workplace`). Nothing is converted by itself: a meeting needs the
// owner's consent, is always closed, lives in the owner's personal space and is seen by the owner and its participants —
// other people than those who see the document.
//
// GET  /api/v1/records/:id/as-meeting   — the offer and the conversion state of a document (only its owner gets them), or
//                                          the source document of a meeting made from one (only if the reader reads it)
// POST /api/v1/records/:id/as-meeting   — save the document as a meeting
// POST /api/v1/records/:id/not-a-meeting — dismiss the offer for this version of the document
//
// Rules of this module:
// - Every route is a person's workplace session only (requireHuman): no key of an agent, a script or a service. The two
//   POST routes are for the exact owner of the document (records.owner_id) who reads it now; another reader gets 403, a
//   person who does not read it 404.
// - One conversion, known result. The document carries the mapping in attrs.meeting_conversion: under the document's row
//   lock, before the intake, the state `started` with the frozen input (consent version, title, time, participants,
//   project); after the intake the state `done` with the meeting id. A repeat reads that state first: `done` answers the
//   recorded meeting and changes nothing; `started` looks the meeting up (owner + external id `document:<id>`) and
//   finishes with the frozen input, never with the new body; while no meeting exists and that state is younger than
//   AS_MEETING_RUNNING_MS, the repeat answers in_progress and does nothing (another process may be running the intake). A
//   refusal of the intake clears `started` only while no meeting exists; with a meeting the state becomes `done`. Restoring
//   the document or deleting the meeting later does not start a conversion again and does not bring the offer back.
// - The document stays where it is, with the mark; the meeting's text and provenance are its own.
// - Suggested participants are only suggestions: the route takes exactly the list in the body.
// - A dismissal (attrs.meeting_dismissed: who, when, the version) is kept apart from the mark: a new describe run does
//   not bring the offer back, a new version of the document (a record of its own) can qualify again.
import { inProgress, invalid, MemoryError, notFound, pipelineText, recordPath, tx, versionPendingOf, type DataClass } from "@memory/shared";
import type { Context, Hono } from "hono";
import type pg from "pg";
import { tr } from "@memory/i18n/context";
import { loadReadable, type RecordRow, type SpaceAccess } from "./access.ts";
import { audit } from "./audit.ts";
import type { App, Caller } from "./context.ts";
import { withKeyLock } from "./control-lock.ts";
import { acceptMeeting, checkConsent, consentText, currentMeeting, DOCUMENT_MEETING_PREFIX, MEETING_MAX_PARTICIPANTS, meetingHome, parseMeetingBody } from "./meetings.ts";
import { callerProject, writeProjectMark } from "./meetings/project-mark.ts";
import { MEETING_FROM_DOCUMENT } from "./messages/meeting-from-document.ts";
import { WORKPLACE_REQUEST } from "./messages/workplace-requests.ts";
import { isUuidParam } from "./paging.ts";
import { requireHuman, workplaceUrl } from "./workplace.ts";

export type MeetingLikeKind = "transcript" | "minutes";

/** The frozen input of a conversion: what the owner confirmed, replayed as is after a crash. */
export interface FrozenInput { consent_version: string; title: string | null; started_at: string; participants: string[]; project: string | null; force: boolean }
export interface ConversionMark { state: "started" | "done"; ref: string; by: string; at: string; input: FrozenInput; meeting_id?: string; done_at?: string }
export interface DismissalMark { by: string; at: string; version: number }

const WHERE = (id: string) => ({ path: `/records/${id}`, section: "Record" });
const COMMENT_LINE = /^\s*<!--.*-->\s*$/u;

const conversionOf = (attrs: unknown): ConversionMark | null => {
  const c = (attrs as { meeting_conversion?: unknown } | null)?.meeting_conversion as ConversionMark | undefined;
  return c && typeof c === "object" && (c.state === "started" || c.state === "done") && typeof c.ref === "string" ? c : null;
};
const dismissalOf = (attrs: unknown): DismissalMark | null => {
  const d = (attrs as { meeting_dismissed?: unknown } | null)?.meeting_dismissed as DismissalMark | undefined;
  return d && typeof d === "object" && typeof d.at === "string" ? d : null;
};
const markOf = (attrs: unknown): { kind: MeetingLikeKind | null; timed: boolean; speakers: string[] } => {
  const m = (attrs as { meeting_like?: unknown } | null)?.meeting_like as { kind?: unknown; timed?: unknown; speakers?: unknown } | undefined;
  const kind = m?.kind === "transcript" || m?.kind === "minutes" ? m.kind : null;
  return { kind, timed: m?.timed === true, speakers: Array.isArray(m?.speakers) ? m!.speakers.filter((x): x is string => typeof x === "string").slice(0, 30) : [] };
};
const isRootDocument = (rec: Pick<RecordRow, "type" | "parent_id">): boolean => rec.type === "document" && rec.parent_id === null;
const meetingRef = (docId: string): string => `${DOCUMENT_MEETING_PREFIX}${docId}`;

/** The meeting text of a stored document: the converter's front matter and page marks are not part of what was said. */
export function meetingTextOf(stored: string): string {
  const text = stored.replace(/\r\n?/gu, "\n");
  const fm = pipelineText.matchFrontMatter(text);
  return (fm ? text.slice(fm.end) : text).split("\n").filter((l) => !COMMENT_LINE.test(l)).join("\n").trim();
}

/** A converted new version still waiting for the worker, or the record itself is one: not the current version. */
async function replacementPending(db: Pick<pg.Pool, "query">, rec: Pick<RecordRow, "id" | "space_id" | "attrs">): Promise<boolean> {
  const own = versionPendingOf(rec.attrs);
  if (own && !own.final) return true;
  return ((await db.query(
    `SELECT 1 FROM records_live WHERE space_id = $1 AND type = 'document' AND parent_id IS NULL AND attrs ? 'version_pending'
        AND attrs -> 'version_pending' ->> 'of' = $2::text AND attrs -> 'version_pending' -> 'final' IS DISTINCT FROM 'true'::jsonb LIMIT 1`,
    [rec.space_id, rec.id])).rowCount ?? 0) > 0;
}

/** The meeting of a conversion if the caller reads it now; null otherwise (deleted, moved away from them). */
async function readableMeeting(app: App, caller: Caller, id: string | undefined): Promise<RecordRow | null> {
  if (!id) return null;
  try { return (await loadReadable(app, caller, id)).rec; } catch (e) { if (e instanceof MemoryError) return null; throw e; }
}

/** When the meeting started, for the form: the document's own day (noon placeholder), the date its uploader gave, or the upload time. */
function startedAtOf(rec: Pick<RecordRow, "occurred_at" | "ingested_at" | "attrs">): { started_at: string; started_at_kind: "day" | "given" | "upload" } {
  const occurred = new Date(rec.occurred_at), ingested = new Date(rec.ingested_at), source = rec.attrs?.date_source;
  if (source === "content") return { started_at: occurred.toISOString(), started_at_kind: "day" };
  if (source === "upload" || (source === undefined && Math.abs(+occurred - +ingested) < 60_000)) return { started_at: ingested.toISOString(), started_at_kind: "upload" };
  return { started_at: occurred.toISOString(), started_at_kind: "given" };
}

/** Whether the owner's offer stands: the mark, not dismissed, not converted, the current version, nothing pending. */
async function offerKind(caller: Caller, rec: RecordRow, db: Pick<pg.Pool, "query">): Promise<MeetingLikeKind | null> {
  if (!isRootDocument(rec) || rec.owner_id !== caller.person?.id || !rec.is_current) return null;
  const kind = markOf(rec.attrs).kind;
  if (!kind || dismissalOf(rec.attrs) || conversionOf(rec.attrs)) return null;
  return (await replacementPending(db, rec)) ? null : kind;
}

/**
 * The fields of the status batch (`with=meeting`, a workplace session): the offer's kind for the owner of a document
 * that has one, and the meeting made from it when the owner reads that meeting. Nothing for anyone else.
 */
export async function meetingStatusFields(app: App, caller: Caller, rec: RecordRow, db: Pick<pg.Pool, "query">): Promise<{ meeting_offer?: MeetingLikeKind; meeting_id?: string }> {
  if (!isRootDocument(rec) || rec.owner_id !== caller.person?.id) return {};
  const conv = conversionOf(rec.attrs);
  if (conv) {
    const meeting = await readableMeeting(app, caller, conv.meeting_id);
    return meeting ? { meeting_id: meeting.id } : {};
  }
  const kind = await offerKind(caller, rec, db);
  return kind ? { meeting_offer: kind } : {};
}

async function suggestions(app: App, rec: RecordRow, db: Pick<pg.Pool, "query">, speakers: string[], ownerId: string) {
  const names = [...new Set(speakers.map((s) => s.toLowerCase()))];
  // the people the description linked to the document (record_people; a person entity carries the person's id)
  const entityIds = (await db.query(`SELECT person_id AS id FROM record_people WHERE record_id = $1
                                     UNION SELECT entity_id FROM record_entities WHERE record_id = $1 AND role <> 'space'`, [rec.id])).rows.map((r) => String(r.id));
  if (!names.length && !entityIds.length) return [];
  const people = (await app.db.control.query(
    `SELECT id, login, display_name, lower(display_name) = ANY($2::text[]) OR lower(login) = ANY($2::text[]) AS spoke, id = ANY($3::uuid[]) AS named
       FROM people WHERE instance_id = $1 AND active AND COALESCE(attrs->>'demo', '') <> 'true' AND id <> $4
        AND (lower(display_name) = ANY($2::text[]) OR lower(login) = ANY($2::text[]) OR id = ANY($3::uuid[]))
      ORDER BY display_name, login LIMIT 50`, [app.instanceId, names, entityIds, ownerId])).rows;
  return people.map((p) => ({ login: String(p.login), display_name: p.display_name ?? null,
                              from: [...(p.spoke ? ["speaker" as const] : []), ...(p.named ? ["document" as const] : [])], selected: false as const }));
}

/** GET as-meeting: the offer and the conversion of a document for its owner, the source document of a meeting for a reader who reads it. */
export async function meetingOfferView(app: App, caller: Caller, id: string) {
  await requireHuman(app, caller, "Save a document as a meeting", WHERE(id));
  const { rec, db, spaces } = await loadReadable(app, caller, id);
  if (rec.type === "transcript") {
    const from = typeof rec.attrs?.from_document === "string" ? await readableMeeting(app, caller, rec.attrs.from_document) : null;
    // `untimed`: the transcript has no time marks (a plain text — a meeting made from such a document carries attrs.untimed),
    // so the meeting page shows no time links and no times next to its tasks, decisions and quotes
    const untimed = rec.attrs?.untimed === true || rec.attrs?.transcript_format === "plain";
    return { id: rec.id, record: "meeting" as const, from_document: from ? { id: from.id } : null, untimed };
  }
  if (!isRootDocument(rec)) return { id: rec.id, record: "other" as const };
  if (rec.owner_id !== caller.person?.id) return { id: rec.id, record: "document" as const, offer: null, conversion: null, dismissed: null };
  const conv = conversionOf(rec.attrs);
  const meeting = conv ? await readableMeeting(app, caller, conv.meeting_id) : null;
  const kind = await offerKind(caller, rec, db);
  const mark = markOf(rec.attrs);
  const space: SpaceAccess | undefined = spaces.get(rec.space_id);
  // the project of the form: the document's own space when it is a project the owner reads now (not archived)
  const project = kind && space?.kind === "project" ? await callerProject(app, caller, space.slug) : null;
  const offer = kind ? {
    kind, timed: mark.timed, ...startedAtOf(rec), title: rec.title ?? rec.attrs?.filename ?? null,
    project: project ? { slug: project.slug, name: project.name } : null,
    speakers: mark.speakers, suggested_participants: await suggestions(app, rec, db, mark.speakers, rec.owner_id),
    consent: consentText(app),
  } : null;
  const dismissed = dismissalOf(rec.attrs);
  return {
    id: rec.id, record: "document" as const, offer,
    conversion: conv ? { state: conv.state, at: conv.at, meeting: meeting ? { id: meeting.id, ...meetingPage(app, meeting.id) } : null } : null,
    dismissed: dismissed ? { at: dismissed.at, version: dismissed.version } : null,
  };
}

function meetingPage(app: App, id: string): { workplace_url?: string } {
  const url = workplaceUrl(app, `/records/${id}`);
  return url ? { workplace_url: url } : {};
}

/** The document of the two POST routes: a person in the workplace, the exact owner who reads it now, an uploaded root document. */
async function ownDocument(app: App, caller: Caller, id: string, what: string): Promise<{ rec: RecordRow; db: pg.Pool }> {
  await requireHuman(app, caller, what, WHERE(id));
  const { rec, db } = await loadReadable(app, caller, id);
  if (rec.owner_id !== caller.person!.id) throw new MemoryError("forbidden", tr(MEETING_FROM_DOCUMENT.owner_only), { reason: "not_owner" });
  if (!isRootDocument(rec)) throw new MemoryError("invalid_argument", tr(MEETING_FROM_DOCUMENT.not_a_document), { reason: "not_a_document" });
  return { rec, db };
}

/** The document row under its row lock in its class database (the gateway's write role). */
function underRow<T>(app: App, caller: Caller, cls: DataClass, id: string, fn: (q: pg.PoolClient, row: { attrs: Record<string, unknown>; is_current: boolean; version: number }) => Promise<T>): Promise<T> {
  return tx(app.db.recordsForWrite(cls, caller.scope), async (q) => {
    const row = (await q.query("SELECT attrs, is_current, version FROM records WHERE id = $1 AND deleted_at IS NULL AND hidden_at IS NULL FOR UPDATE", [id])).rows[0];
    if (!row) throw notFound();
    return fn(q, { attrs: row.attrs ?? {}, is_current: row.is_current === true, version: Number(row.version) });
  });
}

const reject = (key: keyof typeof MEETING_FROM_DOCUMENT, reason: string) => new MemoryError("invalid_argument", tr(MEETING_FROM_DOCUMENT[key]), { reason });

interface AsMeetingBody { started_at: string; title: string | null; participants: string[]; project: string | null; consent: unknown; force: boolean }
const BODY_FIELDS = new Set(["started_at", "title", "participants", "project", "consent", "force"]);

function parseBody(raw: unknown): AsMeetingBody {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid(tr(MEETING_FROM_DOCUMENT.body_not_object));
  const b = raw as Record<string, unknown>;
  const extra = Object.keys(b).filter((k) => !BODY_FIELDS.has(k));
  if (extra.length) throw invalid(tr(MEETING_FROM_DOCUMENT.unknown_fields, { fields: extra.slice(0, 5).join(", ") }));
  if (typeof b.started_at !== "string" || Number.isNaN(new Date(b.started_at).getTime())) throw reject("started_at_invalid", "started_at");
  if (b.title !== undefined && b.title !== null && (typeof b.title !== "string" || b.title.length > 300)) throw reject("title_invalid", "title");
  const list = b.participants ?? [];
  if (!Array.isArray(list) || list.length > MEETING_MAX_PARTICIPANTS || list.some((x) => typeof x !== "string" || !x.trim() || x.length > 200))
    throw new MemoryError("invalid_argument", tr(MEETING_FROM_DOCUMENT.participants_invalid, { max: MEETING_MAX_PARTICIPANTS }), { reason: "participants" });
  if (b.project !== undefined && b.project !== null && typeof b.project !== "string") throw invalid(tr(WORKPLACE_REQUEST.this_project_is_not_among));
  if (b.force !== undefined && typeof b.force !== "boolean") throw invalid(tr(MEETING_FROM_DOCUMENT.force_invalid));
  return { started_at: new Date(b.started_at).toISOString(), title: typeof b.title === "string" && b.title.trim() ? b.title : null,
           participants: [...new Set((list as string[]).map((x) => x.trim()))], project: typeof b.project === "string" && b.project.trim() ? b.project.trim() : null,
           consent: b.consent, force: b.force === true };
}

/** The intake envelope of a conversion from the stored text and the frozen input (the intake's own parser and length check). */
function envelopeOf(docId: string, text: string, input: FrozenInput) {
  return parseMeetingBody({ meeting_id: meetingRef(docId), started_at: input.started_at, title: input.title, participants: input.participants,
                            consent: { accepted: true, version: input.consent_version }, ...(input.project ? { project: input.project } : {}), text },
                          { initiatorRequired: false, documentRef: true });
}

export interface AsMeetingHooks {
  /** Runs after the intake created the meeting and before the state `done` is written. */
  afterIntake?: () => Promise<void>;
  /** The meeting intake itself (default: acceptMeeting). */
  intake?: typeof acceptMeeting;
}

/**
 * How long a `started` state that another request wrote counts as a running conversion. `withKeyLock` queues the requests of
 * one process; a repeat that reaches another gateway process, or comes right after a crash, while no meeting exists yet is
 * answered "in progress" for this long, so two intakes never run side by side. An older state is finished by the repeat.
 */
export const AS_MEETING_RUNNING_MS = 120_000;

/** POST as-meeting: the owner saves the document as a meeting. 201 — created now; 200 — the recorded result of an earlier request. */
export async function documentAsMeeting(app: App, caller: Caller, id: string, raw: unknown, hooks: AsMeetingHooks = {}): Promise<{ status: 200 | 201; body: Record<string, unknown> }> {
  const { rec, db } = await ownDocument(app, caller, id, "Save a document as a meeting");
  return withKeyLock(`as-meeting:${id}`, async () => {
    // the state first: a repeat answers the recorded result whatever its body says
    const begun = await underRow(app, caller, rec.class, id, async (q, row) => {
      const conv = conversionOf(row.attrs);
      if (conv) return { conv, fresh: false };
      if (!row.is_current || await replacementPending(q, { id, space_id: rec.space_id, attrs: row.attrs })) throw reject("not_current", "not_current");
      const stages = (await q.query("SELECT stage, status FROM record_stages WHERE record_id = $1 AND stage IN ('converted', 'indexed')", [id])).rows as Array<{ stage: string; status: string }>;
      if (!stages.some((s) => s.stage === "indexed") || stages.some((s) => s.status !== "done")) throw reject("text_not_ready", "text_not_ready");
      const text = meetingTextOf(String((await q.query("SELECT text FROM record_content WHERE record_id = $1", [id])).rows[0]?.text ?? ""));
      if (!text) throw reject("text_empty", "text_empty");
      const body = parseBody(raw);
      if (!markOf(row.attrs).kind && !body.force) throw reject("not_meeting_like", "not_meeting_like");
      const consent = checkConsent(app, body.consent);
      if (body.project && !(await callerProject(app, caller, body.project))) throw new MemoryError("invalid_argument", tr(WORKPLACE_REQUEST.this_project_is_not_among), { reason: "project" });
      // Take the first non-null value among the parsed request title, document title and filename. The intake uses
      // its default if that value is empty after normalisation.
      const title = body.title ?? rec.title ?? (typeof rec.attrs?.filename === "string" ? rec.attrs.filename : null);
      const input: FrozenInput = { consent_version: consent.version, title, started_at: body.started_at, participants: body.participants, project: body.project, force: body.force };
      envelopeOf(id, text, input);            // the intake's parser and its length check refuse before anything is written
      const mark: ConversionMark = { state: "started", ref: meetingRef(id), by: caller.person!.login, at: new Date().toISOString(), input };
      await q.query("UPDATE records SET attrs = attrs || jsonb_build_object('meeting_conversion', $2::jsonb) WHERE id = $1", [id, JSON.stringify(mark)]);
      return { conv: mark, fresh: true };
    });
    const conv = begun.conv;
    if (conv.state === "done") return { status: 200 as const, body: await recorded(app, caller, id, conv) };
    return finish(app, caller, rec, db, conv, begun.fresh, hooks);
  });
}

/** The answer of a repeat: the recorded meeting, if the caller still reads it. */
async function recorded(app: App, caller: Caller, id: string, conv: ConversionMark): Promise<Record<string, unknown>> {
  const meeting = await readableMeeting(app, caller, conv.meeting_id);
  return { id, meeting_id: meeting?.id ?? null, already_converted: true,
           ...(meeting ? { meeting_path: recordPath((await meetingHome(app, meeting.space_id)) ?? "unknown", "transcript", meeting.occurred_at, meeting.id), ...meetingPage(app, meeting.id) } : {}) };
}

/**
 * After a refusal of the intake: the state of this request is cleared only while no meeting exists (owner + `document:<id>`);
 * a meeting that exists turns the state into `done` with it. The state is never dropped while its meeting exists.
 */
async function settleRefused(app: App, caller: Caller, rec: RecordRow, conv: ConversionMark): Promise<void> {
  const made = await currentMeeting(app, caller, "workplace", caller.person!.id, conv.ref);
  const done: ConversionMark | null = made ? { ...conv, state: "done", meeting_id: made.id, done_at: new Date().toISOString() } : null;
  const written = await underRow(app, caller, rec.class, rec.id, async (q, row) => {
    const now = conversionOf(row.attrs);
    if (now?.state !== "started" || now.at !== conv.at) return false;
    await q.query(done ? "UPDATE records SET attrs = attrs || jsonb_build_object('meeting_conversion', $2::jsonb) WHERE id = $1"
                       : "UPDATE records SET attrs = attrs - 'meeting_conversion' WHERE id = $1", done ? [rec.id, JSON.stringify(done)] : [rec.id]);
    return done !== null;
  });
  if (written && made) await audit(app, caller, { event_type: "write", record_ids: [rec.id, made.id], details: { op: "document_as_meeting", document: rec.id, meeting: made.id } });
}

/** From `started` to `done`: the intake with the frozen input (or, after a crash, the meeting it already made), then the mark. */
async function finish(app: App, caller: Caller, rec: RecordRow, db: pg.Pool, conv: ConversionMark, fresh: boolean, hooks: AsMeetingHooks): Promise<{ status: 200 | 201; body: Record<string, unknown> }> {
  const owner = caller.person!;
  let created: Record<string, unknown> | null = null, meetingId: string, untimed = false;
  const found = fresh ? null : await currentMeeting(app, caller, "workplace", owner.id, conv.ref);
  if (!fresh && !found) {
    // another request wrote `started` a moment ago and no meeting exists yet: its intake may still be running — the intake's own
    // "busy meeting" answer with the time left, nothing is done
    const age = Date.now() - new Date(conv.at).getTime();
    if (age < AS_MEETING_RUNNING_MS) throw inProgress(Math.min(60, Math.max(5, Math.ceil((AS_MEETING_RUNNING_MS - age) / 1000))));
  }
  if (found) {
    meetingId = found.id;
    // what the intake does after it writes the meeting: the project mark
    const project = conv.input.project ? await callerProject(app, caller, conv.input.project) : null;
    if (project) await writeProjectMark(app, caller, { id: found.id, owner_id: owner.id, class: found.class, source_kind: "transcriber", source_ref: conv.ref }, project);
  } else {
    const text = meetingTextOf(String((await db.query("SELECT text FROM record_content WHERE record_id = $1", [rec.id])).rows[0]?.text ?? ""));
    let accepted;
    try {
      const m = envelopeOf(rec.id, text, conv.input);
      untimed = m.format === "plain";
      accepted = await (hooks.intake ?? acceptMeeting)(app, caller, "workplace", m, {
        auditDetails: { from_document: rec.id },
        recordAttrs: { from_document: rec.id, ...(untimed ? { untimed: true } : {}) },
      });
    } catch (e) {
      // a refusal of the intake (a consent text changed since, the daily quota, the disk) clears the state, so the owner can
      // start again with a new body — unless the meeting exists by now (an error after the intake wrote it): then the state
      // becomes `done` with that meeting. A crash, or a failed look-up, leaves the state for the repeat
      if (e instanceof MemoryError && e.code !== "in_progress") await settleRefused(app, caller, rec, conv).catch(() => undefined);
      throw e;
    }
    created = accepted.body;
    meetingId = String(accepted.body.id);
  }
  await hooks.afterIntake?.();
  const done: ConversionMark = { ...conv, state: "done", meeting_id: meetingId, done_at: new Date().toISOString() };
  await underRow(app, caller, rec.class, rec.id, async (q, row) => {
    const now = conversionOf(row.attrs);
    if (now?.state === "done") return;
    await q.query("UPDATE records SET attrs = attrs || jsonb_build_object('meeting_conversion', $2::jsonb) WHERE id = $1", [rec.id, JSON.stringify(done)]);
  });
  await audit(app, caller, { event_type: "write", record_ids: [rec.id, meetingId],
                             details: { op: "document_as_meeting", document: rec.id, meeting: meetingId, ...(created ? {} : { finished: true }) } });
  if (!created) return { status: 200, body: await recorded(app, caller, rec.id, done) };
  const participants = Array.isArray(created.participants) ? created.participants : [];
  return { status: 201, body: {
    id: rec.id, meeting_id: meetingId, already_converted: false, meeting_path: created.path, ...meetingPage(app, meetingId),
    untimed, stages: created.stages, participants,
    ...(created.participants_unknown ? { participants_unknown: created.participants_unknown } : {}),
    ...(created.warnings ? { warnings: created.warnings } : {}),
  } };
}

/** POST not-a-meeting: the owner dismisses the offer for this version of the document. A repeat keeps the first dismissal. */
export async function dismissMeetingOffer(app: App, caller: Caller, id: string): Promise<{ id: string; dismissed: { at: string; version: number } }> {
  const { rec } = await ownDocument(app, caller, id, "Dismiss the offer to save a document as a meeting");
  const out = await underRow(app, caller, rec.class, id, async (q, row) => {
    const was = dismissalOf(row.attrs);
    if (was) return { mark: was, fresh: false };
    const mark: DismissalMark = { by: caller.person!.login, at: new Date().toISOString(), version: row.version };
    await q.query("UPDATE records SET attrs = attrs || jsonb_build_object('meeting_dismissed', $2::jsonb) WHERE id = $1", [id, JSON.stringify(mark)]);
    return { mark, fresh: true };
  });
  if (out.fresh) await audit(app, caller, { event_type: "write", class: rec.class, record_ids: [id], details: { op: "document_not_a_meeting", document: id, version: out.mark.version } });
  return { id, dismissed: { at: out.mark.at, version: out.mark.version } };
}

/** The three routes; the rate buckets are the existing ones (reading — memory_read, the actions — meetings). */
export function registerMeetingFromDocument(r: Hono<any>, app: App): void {
  const caller = (c: Context) => c.get("caller") as Caller;
  const recordId = (c: Context): string => { const id = c.req.param("id") ?? ""; if (!isUuidParam(id)) throw notFound(); return id; };
  r.get("/api/v1/records/:id/as-meeting", async (c) => {
    app.limiter.check(caller(c), "memory_read");
    return c.json(await meetingOfferView(app, caller(c), recordId(c)));
  });
  r.post("/api/v1/records/:id/as-meeting", async (c) => {
    app.limiter.check(caller(c), "meetings");
    const id = recordId(c);
    const body = await c.req.json().catch(() => { throw invalid("The request body is not JSON"); });
    const out = await documentAsMeeting(app, caller(c), id, body);
    return c.json(out.body, out.status);
  });
  r.post("/api/v1/records/:id/not-a-meeting", async (c) => {
    app.limiter.check(caller(c), "meetings");
    return c.json(await dismissMeetingOffer(app, caller(c), recordId(c)));
  });
}
