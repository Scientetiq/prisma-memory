// One-time meeting upload links: the agent's main path is a 15-minute link and
// `curl -T`: the transcript goes from the person's disk straight into memory, not via the model context. Issued by a person's
// key (REST — script channel; the memory_meeting_upload tool — agent channel): the description is checked at once, by the
// same code as intake (owner, consent, T1, participants). The link: a keyless PUT, once, before the term, within the limit;
// rights — the issuer key's at intake (revoked or dismissed — the link dies). Stored: only the ticket SHA-256 (upload_tickets).
import { createHash, randomBytes } from "node:crypto";
import { classDenied, invalid, log, MemoryError, newId, notFound, recordPath, tooLarge, logText } from "@memory/shared";
import type { App, Caller } from "./context.ts";
import { audit } from "./audit.ts";
import { callerForKey } from "./auth.ts";
import { isExternal, requestChannel } from "./channel.ts";
import { acceptMeeting, checkConsent, consentText, currentMeeting, meetingHome, meetingOwner, meetingParticipants, parseMeetingBody, parseMeetingHead, withMeetingText, type MeetingAccepted, type MeetingChannel } from "./meetings.ts";
import { MEETING_STATUS_LOOKUPS_PER_DAY, takeStatusLookups } from "./edge-calls/limits.ts";
import { MEETING_HEAD_FIELDS } from "./meetings/envelope.ts";
import { serializeMeeting } from "./meetings/serialize.ts";
import { ambiguousError, publicParticipant, resolveParticipants } from "./participants.ts";
import { callerProject } from "./meetings/project-mark.ts";
import { WORKPLACE_REQUEST } from "./messages/workplace-requests.ts";
import { tr } from "@memory/i18n/context";

export const UPLOAD_TICKET_PREFIX = "mem_upl_";
const TICKET = /^mem_upl_[A-Za-z0-9_-]{43}$/;

const hashTicket = (t: string): Buffer => createHash("sha256").update(t, "utf8").digest();
const num = (v: unknown, def: number): number => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() && Number.isFinite(Number(v)) ? Number(v) : def);

/** The link term and the largest file size — from the panel settings (meetings.*), within sane bounds. */
export function uploadLimits(app: App): { ttlSec: number; maxBytes: number } {
  const ttlSec = Math.round(Math.min(86_400, Math.max(1, num(app.settings.get("meetings.upload_ticket_ttl_sec", 900), 900))));
  // the fallback — as in the seed (20 MB): a setting cleared in the panel (null) is read from here
  const mb = Math.min(50, Math.max(1, num(app.settings.get("meetings.upload_max_mb", 20), 20)));
  return { ttlSec, maxBytes: Math.floor(mb * 1_048_576) };
}

/**
 * Issue a link: the same checks as meeting intake, before issuing — owner (a person's key), initiator, consent, T1,
 * participants (an ambiguous one — 400). Expired tickets are deleted right here. The answer carries the link once.
 */
export async function issueUpload(app: App, caller: Caller, channel: Exclude<MeetingChannel, "service">, body: any): Promise<Record<string, unknown>> {
  // a call from outside carries its transcript as the payload of the call: no inner upload ticket is ever issued for it
  if (caller.edgeCall || caller.connectionOrigin === "edge") throw notFound();
  const owner = meetingOwner(caller, channel);
  if (body && typeof body === "object" && ("text" in body || "segments" in body))
    throw invalid(tr(WORKPLACE_REQUEST.the_transcript_is_not_sent));
  const head = parseMeetingHead(body, { initiatorRequired: false });
  if (head.initiator && head.initiator !== owner.login) throw invalid(tr(WORKPLACE_REQUEST.initiator_does_not_match_the_2));
  const consent = checkConsent(app, head.consent);
  if (caller.tier === "T1") throw classDenied("A meeting is of the closed class: a T1 channel does not accept it");
  const rp = await resolveParticipants(app, head.participants);
  if (rp.ambiguous.length) throw ambiguousError(rp.ambiguous);
  // the project is checked again when the file arrives; asking now lets the agent tell the person before the upload
  const unmarked = channel === "agent" && head.project && !(await callerProject(app, caller, head.project)) ? ["project_not_marked"] : [];
  const warnings = [...rp.warnings, ...unmarked];
  if (rp.directory.lookups)
    await audit(app, caller, { event_type: "directory", result_count: rp.directory.found,
                               details: { source: "ldap", via: "meeting_upload", lookups: rp.directory.lookups, cached: rp.directory.cached, ...(rp.directory.error ? { ldap_error: rp.directory.error } : {}) } });
  // a meeting with this meeting_id exists (the repeat key — with the source, pickCurrentMeeting; in both databases): the same
  // file returns it, another — a new version; agent and script do not see services' test copies. The path — by the space
  // where it lies now (a move into a team or project): it will be read by it
  // to the external agents' address — existing is always null: a closed-class meeting, closed is not spoken of there
  const prev = isExternal(caller) ? null : await currentMeeting(app, caller, channel, owner.id, head.meetingRef);
  const slug = prev ? await meetingHome(app, prev.space_id) : null;
  const existing = prev && slug ? { id: prev.id, path: recordPath(slug, "transcript", prev.occurred_at, prev.id), version: prev.version } : null;

  const { ttlSec, maxBytes } = uploadLimits(app);
  const meeting = Object.fromEntries(MEETING_HEAD_FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
  const token = UPLOAD_TICKET_PREFIX + randomBytes(32).toString("base64url"), id = newId();
  await app.db.control.query("DELETE FROM upload_tickets WHERE instance_id = $1 AND expires_at < now()", [app.instanceId]);
  const { rows } = await app.db.control.query(
    `INSERT INTO upload_tickets (id, token_hash, instance_id, person_id, key_id, channel, meeting, max_bytes, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now() + make_interval(secs => $9::int)) RETURNING expires_at`,
    [id, hashTicket(token), app.instanceId, owner.id, caller.keyId, channel, JSON.stringify(meeting), maxBytes, ttlSec]);
  const expiresAt = new Date(rows[0].expires_at).toISOString();
  await audit(app, caller, { event_type: "write", details: { op: "upload_ticket_issued", ticket_id: id, meeting_id: head.meetingRef, channel, expires_at: expiresAt, max_bytes: maxBytes } });
  const url = `${caller.baseUrl}/api/v1/uploads/${token}`;
  return serializeMeeting("UploadTicket", {
    meeting_id: head.meetingRef,
    upload: { url, method: "PUT", expires_at: expiresAt, max_bytes: maxBytes },
    command: `curl -sS --fail-with-body -T <file> '${url}'`,
    existing,
    participants: rp.items.map(publicParticipant),
    consent: { version: consent.version },
    ...(warnings.length ? { warnings } : {}),
  }, "base");
}

/** A request body of at most max bytes: declared length checked before reading, actual length while reading. null — more. */
async function readCapped(req: Request, max: number): Promise<Buffer | null> {
  const declared = Number(req.headers.get("content-length") ?? NaN);
  if (Number.isFinite(declared) && declared > max) return null;
  if (!req.body) return Buffer.alloc(0);
  const reader = req.body.getReader(), chunks: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) { await reader.cancel().catch(() => undefined); return null; }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

/** The answer to a PUT by link on the external agents' address: only "accepted" — no id, path or meeting version. */
export interface UploadAccepted { status: 202; body: { status: "accepted" } }

/**
 * Accept a file by link. An unknown, used, expired ticket and a ticket whose key or person is no longer valid —
 * 404 (alike from outside); over the limit — 413, the ticket kept. It is taken atomically; an intake refusal (not UTF-8,
 * format, the consent changed its version) frees it — the same file, fixed, can be sent again before the term.
 *
 * The external agents' address (channel — channelGate, else by Host): the key that issued the ticket must be
 * allowed from outside (callerForKey with the channel; an extended key — not) — otherwise the same 404; an accepted meeting — 202
 * `{status: "accepted"}`: a closed-class meeting, its id and path are not named outside.
 */
export async function acceptUpload(app: App, token: string, req: Request, ip: string | null, baseUrl: string): Promise<MeetingAccepted | UploadAccepted> {
  if (!TICKET.test(token)) throw notFound();
  const rc = await requestChannel(app, req, null);
  const { rows } = await app.db.control.query(
    `SELECT id, person_id, key_id, channel, meeting, max_bytes FROM upload_tickets
     WHERE token_hash = $1 AND instance_id = $2 AND used_at IS NULL AND expires_at > now()`, [hashTicket(token), app.instanceId]);
  const t = rows[0];
  if (!t) throw notFound();
  const caller = await callerForKey(app, t.key_id, ip, baseUrl, rc.channel);
  if (!caller || caller.person?.id !== t.person_id) {
    await audit(app, null, { event_type: "auth_failure", details: { reason: "upload_ticket_key", ticket_id: t.id, key_id: t.key_id }, ip });
    throw notFound();
  }
  caller.transport = "rest";                                       // a PUT by link is REST (details.via of the write event)
  const buf = await readCapped(req, t.max_bytes);
  if (!buf) throw tooLarge(tr(WORKPLACE_REQUEST.meeting_file_too_large, { mb: Math.round(t.max_bytes / 1_048_576 * 10) / 10 }));
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(buf); } catch { throw invalid(tr(WORKPLACE_REQUEST.the_file_is_not_utf)); }
  if (!text.trim()) throw invalid(tr(WORKPLACE_REQUEST.the_file_is_empty));

  const claimed = await app.db.control.query("UPDATE upload_tickets SET used_at = now() WHERE id = $1 AND used_at IS NULL AND expires_at > now() RETURNING id", [t.id]);
  if (!claimed.rowCount) throw notFound();
  // sweep: the ticket is given back only while no meeting was accepted with it. Once acceptMeeting returned, the
  // record exists and the ticket stays spent, so one ticket never accepts two uploads.
  let accepted = false;
  try {
    const m = withMeetingText(parseMeetingHead(t.meeting, { initiatorRequired: false }), text);
    const res = await acceptMeeting(app, caller, t.channel as MeetingChannel, m, { auditDetails: { upload_ticket: t.id } });
    accepted = true;
    // the meeting IS accepted — the answer says so even when the ticket's note fails (a 5xx would make the
    // client ask for a new ticket and upload the same meeting again); the missing record_id is only bookkeeping, logged
    await app.db.control.query("UPDATE upload_tickets SET record_id = $2 WHERE id = $1", [t.id, res.body.id])
      .catch((e: unknown) => log.warn("upload_ticket_note_failed", { ticket: t.id, error: (logText(e, "message") ?? String(e)).slice(0, 160) }));
    return isExternal(rc) ? { status: 202, body: { status: "accepted" } } : res;
  } catch (e) {
    if (!accepted) await app.db.control.query("UPDATE upload_tickets SET used_at = NULL WHERE id = $1", [t.id]).catch(() => undefined);
    throw e;
  }
}

/** The sentence of the answer about the `project` the agent asked to mark the meeting with; none when it asked for none. */
function projectLines(a: any, warnings: readonly unknown[] | undefined): string[] {
  if (typeof a.project !== "string" || !a.project) return [];
  return (warnings ?? []).includes("project_not_marked")
    ? [`Not marked with project “${a.project}”: it is not one of the person's projects. The meeting is saved without the mark.`]
    : [`Marked with project “${a.project}”.`];
}

/**
 * The last line of an answer whose meeting got the project mark. A mark is a proposal: it hands nothing to the project —
 * the decisions of the meeting stay closed until the organiser (the account that uploaded it) hands them over on the
 * meeting's page; no call of an agent does that.
 */
export const MEETING_MARK_DECISIONS_TEXT = "Decisions stay closed: the organiser hands them to the project on the meeting's page.";

const markedLast = (a: any, warnings: readonly unknown[] | undefined): string[] =>
  typeof a.project === "string" && a.project && !(warnings ?? []).includes("project_not_marked") ? [MEETING_MARK_DECISIONS_TEXT] : [];

/** Intake warnings that only an already stored meeting has: we do not give them to the external address. */
const PRIOR_WARNINGS = new Set(["participants_not_added", "participants_left"]);

/**
 * memory_meeting_upload with text on the external agents' address: the meeting is accepted — and that is all. No id,
 * path, version, previous version, stages, workplace link or "already exists": a closed-class meeting, and a repeat of the same
 * transcript must not differ from a new one. The contract's required fields and what is derived from the request remain.
 */
async function externalAccepted(app: App, a: any, b: Record<string, any>, caller: Caller): Promise<{ result: Record<string, unknown>; text: string }> {
  if (caller.edgeCall) return edgeAccepted(app, caller, a, b);
  const participants = Array.isArray(b.participants) ? b.participants : [];
  const warnings = Array.isArray(b.warnings) ? (b.warnings as unknown[]).filter((w) => typeof w === "string" && !PRIOR_WARNINGS.has(w)) as string[] : [];
  const result: Record<string, unknown> = serializeMeeting("MeetingToolResult", {
    mode: "accepted", meeting_ref: a.meeting_ref, participants, consent: { version: consentText(app).version },
    ...(typeof b.format === "string" ? { format: b.format } : {}), ...(b.participants_unknown ? { participants_unknown: b.participants_unknown } : {}),
    ...(warnings.length ? { warnings } : {}),
  }, "base");
  return { result, text: ["Meeting accepted.", ...(participants.length ? ["Participants:", ...participantLines(participants)] : []),
                          ...(warnings.length ? [`Warnings: ${warnings.join(", ")}`] : []), ...projectLines(a, warnings), ...markedLast(a, warnings)].join("\n") };
}

/**
 * The same for a call from outside (contracts/edge/calls.md 9.8, 10.5): the id and path of the caller's own meeting —
 * not content: the path holds the caller's personal space and the month of the date they gave, and a closed record's id
 * opens nothing outside; nothing about how a participant matched — no status, login, department or name from the
 * directory, no list of the unknown ones, no warning that describes the directory; only the participants as the caller
 * wrote them; no version, earlier version or "already known". The answer is the same whoever exists. With
 * edge.meeting_statuses on, each participant also keeps its status (an ambiguous one is not_found) while the person's
 * budget of the day lasts (edgeStatuses).
 */
async function edgeAccepted(app: App, caller: Caller, a: any, b: Record<string, any>): Promise<{ result: Record<string, unknown>; text: string }> {
  const written = (Array.isArray(a.participants) ? a.participants : []).filter((p: unknown): p is string => typeof p === "string");
  const st = await edgeStatuses(app, caller, written.length, () => Array.isArray(b.participants) ? b.participants : []);
  // the warnings that say nothing of the directory or of an earlier meeting: the project mark the caller asked for, and
  // the statuses left out over the day's budget
  const warnings = [...(Array.isArray(b.warnings) && b.warnings.includes("project_not_marked") ? ["project_not_marked"] : []), ...st.warnings];
  const result: Record<string, unknown> = serializeMeeting("MeetingToolResult", {
    mode: "accepted", meeting_ref: a.meeting_ref, ...(typeof b.id === "string" ? { id: b.id } : {}), ...(typeof b.path === "string" ? { path: b.path } : {}),
    participants: st.participants ?? written.map((input: string) => ({ input })), consent: { version: consentText(app).version },
    ...(typeof a.format === "string" ? { format: a.format } : {}), ...(warnings.length ? { warnings } : {}),
  }, "base");
  return { result, text: [typeof b.path === "string" ? `Meeting accepted: ${b.path}.` : "Meeting accepted.",
                          ...(st.participants?.length ? ["Participants:", ...participantLines(st.participants)] : written.length ? [`Participants as written: ${written.join(", ")}`] : []),
                          ...st.lines, ...projectLines(a, warnings), ...markedLast(a, warnings)].join("\n") };
}

/** Participant statuses for agents connected from outside (edge.meeting_statuses): only the literal true. */
const statusesOutside = (app: App): boolean => app.settings.get<unknown>("edge.meeting_statuses", false) === true;

/**
 * The statuses of an answer from outside (calls.md 9.8, 10.5): with edge.meeting_statuses off — none; on — `n` participants
 * are taken from the person's budget of the day and each keeps its input and status only; over the budget — none, and a
 * warning and a sentence say when the budget comes back. `items` is called only within the budget (a check resolves the
 * names only then).
 */
async function edgeStatuses(app: App, caller: Caller, n: number, items: () => Array<Record<string, any>> | Promise<Array<Record<string, any>>>)
    : Promise<{ participants: Array<{ input: string; status: string }> | null; warnings: string[]; lines: string[] }> {
  if (!n || !statusesOutside(app) || !caller.person) return { participants: null, warnings: [], lines: [] };
  const took = await takeStatusLookups(app.db.control, app.instanceId, caller.person.id, app.settings, n);
  if (!took.ok)
    return { participants: null, warnings: ["participant_statuses_limit"],
             lines: [`Participant statuses are left out: this person's limit of ${MEETING_STATUS_LOOKUPS_PER_DAY} checked participants a day is used up; it comes back at ${took.resetsAt}.`] };
  const list = await items();
  return { participants: list.map((p) => ({ input: String(p.input), status: String(p.status) })), warnings: [], lines: [] };
}

/** The refusal of check_only from outside while edge.meeting_statuses is off: a sentence the agent passes on. */
export const MEETING_CHECK_OFF_TEXT = "The administrator has not allowed participant checks from outside. Nothing was checked or saved; the meeting can still be uploaded without check_only.";

/**
 * memory_meeting_upload with check_only: the participants as an upload would see them — nothing is written, no link is
 * issued, no transcript or consent is needed. Inside — what an upload without text answers (statuses, logins, names; an
 * existing meeting with this meeting_ref; an ambiguous name is an error). From outside — only with edge.meeting_statuses on
 * (else refused with MEETING_CHECK_OFF_TEXT), within the person's budget of the day: input and status, an ambiguous name
 * not_found. The call itself is one item of the daily count of calls from outside, as every call is.
 */
async function checkMeeting(app: App, caller: Caller, a: any, body: Record<string, unknown>): Promise<{ result: Record<string, unknown>; text: string }> {
  if (a.text !== undefined) throw invalid("check_only takes no text: send the meeting without check_only to upload it.");
  const owner = meetingOwner(caller, "agent");
  const head = parseMeetingHead(body, { initiatorRequired: false });
  if (head.initiator && head.initiator !== owner.login) throw invalid(tr(WORKPLACE_REQUEST.initiator_does_not_match_the_2));
  if (caller.tier === "T1") throw classDenied("A meeting is of the closed class: a T1 channel does not accept it");
  const consent = { version: consentText(app).version };
  if (caller.edgeCall) {
    if (!statusesOutside(app)) throw new MemoryError("forbidden", MEETING_CHECK_OFF_TEXT, { details: { reason: "meeting_statuses_off" } });
    const st = await edgeStatuses(app, caller, head.participants.length, async () => (await meetingParticipants(app, caller, head.participants)).items.map(publicParticipant));
    const participants = st.participants ?? head.participants.map((input) => ({ input }));
    const result = serializeMeeting("MeetingToolResult", { mode: "checked", meeting_ref: a.meeting_ref, participants, consent, ...(st.warnings.length ? { warnings: st.warnings } : {}) }, "base");
    return { result, text: ["Checked; nothing is saved.", ...(st.participants?.length ? ["Participants:", ...participantLines(st.participants)] : []), ...st.lines].join("\n") };
  }
  const rp = await meetingParticipants(app, caller, head.participants);
  const prev = isExternal(caller) ? null : await currentMeeting(app, caller, "agent", owner.id, head.meetingRef);
  const slug = prev ? await meetingHome(app, prev.space_id) : null;
  const existing = prev && slug ? { id: prev.id, path: recordPath(slug, "transcript", prev.occurred_at, prev.id), version: prev.version } : null;
  const participants = rp.items.map(publicParticipant);
  const result = serializeMeeting("MeetingToolResult", {
    mode: "checked", meeting_ref: a.meeting_ref, ...(isExternal(caller) ? {} : { existing }), participants, consent, ...(rp.warnings.length ? { warnings: rp.warnings } : {}),
  }, "base");
  return { result, text: [
    "Checked; nothing is saved.",
    ...(existing ? [`A meeting with this meeting_ref already exists: ${existing.path}, version ${existing.version}.`] : []),
    ...(participants.length ? ["Participants:", ...participantLines(participants)] : []),
    ...(rp.warnings.length ? [`Warnings: ${rp.warnings.join(", ")}`] : []),
  ].join("\n") };
}

const STATUS_TEXT: Record<string, string> = { resolved: "recognised", in_directory: "in the directory — gets access once they appear in memory", not_found: "not found" };
const participantLines = (items: Array<Record<string, any>>): string[] =>
  items.map((p) => `  • ${p.input} — ${STATUS_TEXT[p.status] ?? p.status}${p.login && p.login !== p.input ? ` (${[p.display_name, p.login].filter(Boolean).join(", ")})` : ""}`);

/**
 * The memory_meeting_upload tool: a person's agent passes the meeting description and gets a link with a ready
 * `curl -T` command (agent channel) — the transcript goes from disk, past the model context; a short `text` is taken at once.
 * Only to a person's key: the tool is not visible to a service (mcp.ts), the meeting owner is the key owner.
 */
export async function meetingUploadTool(app: App, caller: Caller, a: any): Promise<{ result: Record<string, unknown>; text: string }> {
  const body: Record<string, unknown> = { meeting_id: a.meeting_ref, started_at: a.started_at, title: a.title, participants: a.participants, consent: a.consent,
                                          format: a.format, entities: a.entities, duration_sec: a.duration_sec, language: a.language, project: a.project };
  for (const k of Object.keys(body)) if (body[k] === undefined) delete body[k];
  if (a.check_only === true) return checkMeeting(app, caller, a, body);
  if (typeof a.text === "string") {
    const r = await acceptMeeting(app, caller, "agent", parseMeetingBody({ ...body, text: a.text }, { initiatorRequired: false }));
    const b = r.body as Record<string, any>;
    if (isExternal(caller)) return await externalAccepted(app, a, b, caller);
    const result: Record<string, unknown> = serializeMeeting("MeetingToolResult", {
      mode: "accepted", meeting_ref: a.meeting_ref, id: b.id, path: b.path, version: b.version, already_known: b.already_known, supersedes_id: b.supersedes_id ?? null,
      stages: b.stages, format: b.format, participants: b.participants ?? [], consent: b.consent ?? { version: consentText(app).version },
      ...(b.participants_unknown ? { participants_unknown: b.participants_unknown } : {}), ...(b.warnings ? { warnings: b.warnings } : {}),
      ...(b.participants_changed ? { participants_changed: true } : {}), ...(b.workplace_url ? { workplace_url: b.workplace_url } : {}),
    }, "base");
    const head = b.already_known ? `This meeting is already in memory (same text): ${b.path}, version ${b.version}.${b.participants_changed ? " The participant list is updated." : ""}`
      : b.supersedes_id ? `A new version of the meeting is accepted: ${b.path}, version ${b.version}.` : `Meeting accepted: ${b.path}.`;
    return { result, text: [head, ...(b.participants?.length ? ["Participants:", ...participantLines(b.participants)] : []),
                            ...(b.warnings?.length ? [`Warnings: ${b.warnings.join(", ")}`] : []), ...projectLines(a, b.warnings),
                            b.workplace_url ? `Give the person the link to the meeting page — the summary and decisions appear there in a few minutes: ${b.workplace_url}` : "Give the person this record path.",
                            "Do not read the meeting itself: it is of the closed class, and an agent key does not receive its content.",
                            ...markedLast(a, b.warnings)].join("\n") };
  }
  const t = await issueUpload(app, caller, "agent", body) as Record<string, any>;
  const external = isExternal(caller);
  const result: Record<string, unknown> = serializeMeeting("MeetingToolResult", {
    mode: "upload", meeting_ref: a.meeting_ref, upload: t.upload, command: t.command, ...(external ? {} : { existing: t.existing }), participants: t.participants, consent: t.consent,
    ...(t.warnings ? { warnings: t.warnings } : {}),
  }, "base");
  const until = new Date(t.upload.expires_at).toISOString().slice(11, 16);
  const text = [
    ...(t.existing ? [`A meeting with this meeting_ref already exists: ${t.existing.path}, version ${t.existing.version}. The same file returns it again; a different file becomes a new version.`] : []),
    `One-time upload link — valid until ${until} UTC, for one use, file up to ${Math.round(t.upload.max_bytes / 1_048_576 * 10) / 10} MB (txt, srt, vtt, json).`,
    "Run this on the person's computer with the path to the transcript file filled in (do not read the file itself into the context):",
    `  ${t.command}`,
    ...(t.participants.length ? ["Participants:", ...participantLines(t.participants)] : []),
    ...(t.warnings?.includes("project_not_marked") ? projectLines(a, t.warnings) : []),
    external ? "The command answers {\"status\":\"accepted\"}: the meeting is accepted; the person finds it in the memory workspace. Do not read the meeting itself."
      : "The command answers with the meeting as JSON: give the person the link to the meeting page from the field workplace_url (the summary and decisions appear there in a few minutes; without that field, the path). Do not read the meeting itself.",
  ].join("\n");
  return { result, text };
}
