// The kind `google_meet`: each person connects their own Google account (an OAuth provider, `oauth` below; the grant is
// the platform's), and the transcripts of the meetings they organised arrive as meetings in their personal space. A
// pull lists one UTC day at a time (meetings-common/window.ts) through GET /v2/conferenceRecords with a filter on the
// start, keeps the records that start in the day, and builds a meeting from the record's finished transcripts: their
// entries, with the participants' names as speakers. A Meet resource name enters an address only as
// `conferenceRecords/<id>` or `conferenceRecords/<id>/transcripts/<id>`; a page token only as one encoded query value.
// The kind takes three forms of a page as an empty page: its list empty, an object with no key at all, and one with
// the page token alone (a page whose empty list is left out); any other answer without its list, and a list that is
// null or of another type, is not the answer expected (a listing fails the run, transcripts and entries are the
// meeting's transcript_unreadable, participants drop every name). A listing whose pages are all empty is an empty
// listing; a listing with records may still leave the day empty, when none of them starts in it (the kind's own filter
// on the start). The kind keeps nothing between runs but its cursor.
import { ConnectorError } from "../../sdk/errors.ts";
import type { Connector, ConnectorCtx, ConnectorManifest, MeetingParticipant, OAuthKind } from "../../sdk/types.ts";
import { carriesToken, endsRun, listPage, Skip, URL_MAX, type Examination } from "../meetings-common/call.ts";
import { capped, clean, cutLine, dayEnd, dayOf, dayStart, durationOf, instantOf, LANGUAGE, languageOf, line, NAME_MAX, TIME_MAX, utc, versionOf } from "../meetings-common/fields.ts";
import { buildSegments, itemOf, SPEAKER_MAX, type RawSegment } from "../meetings-common/segments.ts";
import { FILES_MAX, PAGES_MAX, PART_MAX, runWindow, type DayListing, type Examined, type Listed } from "../meetings-common/window.ts";

export const MEET_API = "https://meet.googleapis.com/v2/";
export const MEET_RECORDS = `${MEET_API}conferenceRecords`;
const PAGE_SIZE = 100;
/** Characters of a record's `name` that are kept; a longer one is not usable. */
export const RECORD_NAME_MAX = 150;
/** The participants of a record that are read: at most these pages and these names. */
export const PARTICIPANT_PAGES_MAX = 3;
export const PARTICIPANT_NAMES_MAX = 300;
/** One participants page: the client's own cap in place of the transcript's bytes. */
export const PARTICIPANTS_PAGE_MAX_BYTES = 1_048_576;
/** Participants of a meeting item. */
const ITEM_PARTICIPANTS_MAX = 200;
/** The state of a transcript whose entries are all there. */
const FINISHED = "FILE_GENERATED";

const ID = "[A-Za-z0-9_-]{1,64}";
/** A record's name as it may enter an address. */
const RECORD_NAME = new RegExp(`^conferenceRecords/(${ID})$`);
/** A transcript's name as it may enter an address. */
const TRANSCRIPT_NAME = new RegExp(`^conferenceRecords/(${ID})/transcripts/${ID}$`);

export interface GoogleMeetConfig {
  /**
   * Used when the provider does not state a meeting's language. The stored configuration requires one; creation
   * supplies the installation's when none is chosen.
   */
  language: string;
}

/** A conference record as a listing keeps it, and nothing else of the page. */
export interface MeetRecord extends Listed {
  /** `conferenceRecords/<id>`; `id` is its last part. */
  name: string;
  /** `endTime` as an instant; absent, over its cap or not an instant: null (the meeting still runs). */
  endMs: number | null;
}

/** A transcript of a record as its list gives it. */
export interface MeetTranscript {
  name: string;
  /** `state` of at most 40 characters, else null. */
  state: string | null;
  /** `startTime` as an instant; absent or not an instant: null (the record's start). */
  startMs: number | null;
  /** `endTime` as given, at most 40 characters, else null. */
  end: string | null;
}

export const googleMeetManifest: ConnectorManifest = {
  kind: "google_meet",
  sdk: 1,
  version: "1.0.0",
  title: "Google Meet",
  description: "Each person connects their own Google account on My sources. Transcripts of the meetings they organised arrive in their personal space.",
  verified: "mock_only",
  scopes: ["person"],
  produces: ["meeting"],
  capabilities: { pull: true },
  config: {
    type: "object",
    additionalProperties: false,
    properties: {
      language: {
        type: "string",
        pattern: "^[a-z]{2}(-[A-Z]{2})?$",
        title: "Meeting language",
        description: "Used when the provider does not state a meeting's language.",
      },
    },
    // a stored configuration without a language does not pull: the runner refuses it before any request
    required: ["language"],
  },
  secrets: [],
  // the API; token and revocation
  egress: { hosts: ["meet.googleapis.com", "oauth2.googleapis.com"] },
  limits: { minIntervalSec: 900, maxItemsPerRun: 200, maxBytesPerItem: 4_194_304 },
};

export const googleMeetOAuth: OAuthKind = {
  authorization_endpoint: "https://accounts.google.com/o/oauth2/v2/auth",
  token_endpoint: "https://oauth2.googleapis.com/token",
  revocation_endpoint: "https://oauth2.googleapis.com/revoke",
  client_auth: "body",
  client_settings: ["integrations.google_client_id", "integrations.google_client_secret"],
  scopes: ["https://www.googleapis.com/auth/meetings.space.readonly"],
  // without them Google may return no refresh token
  authorization_params: { access_type: "offline", prompt: "consent" },
};

/** The closed list of the reasons a meeting is decided without an item (Meet downloads no file). */
export const MEET_SKIP_REASONS = [
  "no_transcript", "transcript_unreadable", "transcript_too_large",
  "download_refused", "provider_gone", "provider_unavailable", "field_invalid",
] as const;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const byName = (x: string, y: string): number => (x < y ? -1 : x > y ? 1 : 0);

/**
 * The list `key` of a page, or null when the page is not the answer expected. The empty pages taken: the list empty,
 * and an answer without the list that has no key at all or no key but the page token (the forms of a page whose empty
 * list is left out). Any other answer without it (an error, another operation's list) is not the answer expected, and
 * neither is a list that is null or of another type. An answer that has the list may carry other keys.
 */
function listOf(json: Record<string, unknown>, key: string): unknown[] | null {
  if (!Object.hasOwn(json, key)) return Object.keys(json).every((k) => k === "nextPageToken") ? [] : null;
  const v = json[key];
  return Array.isArray(v) ? v : null;
}

/**
 * One entry of a listing: the kept record; null for a record whose start is known and lies in another day (whatever its
 * name: a provider that ignores the filter counts it nowhere here); "dropped" without a usable name or start.
 */
export function keepMeetEntry(e: unknown, day: string): MeetRecord | null | "dropped" {
  if (!isObject(e)) return "dropped";
  const startMs = instantOf(e.startTime);
  if (startMs !== null && dayOf(startMs) !== day) return null;
  const name = capped(e.name, RECORD_NAME_MAX);
  const m = name === null ? null : RECORD_NAME.exec(name);
  if (!m || startMs === null) return "dropped";
  return { id: m[1]!, name: name!, startMs, endMs: instantOf(e.endTime) };
}

/**
 * A page's next token: null at the end; anything but text of at most URL_MAX characters, and a text that holds the
 * run's access token (`holds`), is `bad`.
 */
function nextToken(json: Record<string, unknown>, bad: () => never, holds: (text: string) => boolean): string | null {
  const t = json.nextPageToken;
  if (t === undefined || t === null || t === "") return null;
  if (typeof t !== "string" || t.length > URL_MAX || holds(t)) return bad();
  return t;
}

/** An address of the API: a resource name that passed its rule, a path after it, the page size and a page token. */
function apiUrl(path: string, token: string | null): string {
  const url = new URL(`${MEET_API}${path}`);
  url.searchParams.set("pageSize", String(PAGE_SIZE));
  if (token !== null) url.searchParams.set("pageToken", token);
  return url.href;
}

/** The listing of one day: the records whose start lies in it, by the filter and by a check of each record. */
export async function listMeetDay(ctx: ConnectorCtx<unknown>, day: string): Promise<DayListing<MeetRecord>> {
  const filter = `start_time>="${utc(dayStart(day)!)}" AND start_time<"${utc(dayEnd(day))}"`;
  const kept = new Map<string, MeetRecord>();
  let dropped = 0;
  let next: string | null = null;
  for (let page = 1; ; page++) {
    if (page > PAGES_MAX) throw new ConnectorError("listing_too_large");
    const url = new URL(MEET_RECORDS);
    url.searchParams.set("pageSize", String(PAGE_SIZE));
    url.searchParams.set("filter", filter);
    if (next !== null) url.searchParams.set("pageToken", next);
    const json = await listPage(ctx, url.href);
    if (json === null) break;
    const records = listOf(json, "conferenceRecords");
    if (records === null) throw new ConnectorError("vendor_refused");
    for (const e of records) {
      const r = keepMeetEntry(e, day);
      if (r === "dropped") dropped += 1;
      else if (r !== null) {
        // the same record again, on any page, is one meeting: the later entry replaces the earlier
        kept.delete(r.id);
        kept.set(r.id, r);
        if (kept.size > PART_MAX) throw new ConnectorError("listing_too_large");
      }
    }
    next = nextToken(json, () => { throw new ConnectorError("vendor_refused"); }, (t) => carriesToken(ctx, t));
    if (next === null) break;
  }
  return { meetings: [...kept.values()], dropped };
}

const unreadable = (): never => { throw new Skip("transcript_unreadable"); };

/** The transcripts of a record, through their pages; more than FILES_MAX in any state is `transcript_too_large`. */
async function transcriptsOf(exam: Examination, r: MeetRecord): Promise<MeetTranscript[]> {
  const found = new Map<string, MeetTranscript>();
  let token: string | null = null;
  for (;;) {
    const json = await exam.json({ url: apiUrl(`${r.name}/transcripts`, token), token: true, transcript: true });
    const list = listOf(json, "transcripts");
    if (list === null) return unreadable();
    for (const t of list) {
      if (!isObject(t) || typeof t.name !== "string") return unreadable();
      const m = TRANSCRIPT_NAME.exec(t.name);
      // a name outside the rule, or of another record, is not the answer expected
      if (!m || m[1] !== r.id) return unreadable();
      found.delete(t.name);
      found.set(t.name, { name: t.name, state: capped(t.state, TIME_MAX), startMs: instantOf(t.startTime), end: capped(t.endTime, TIME_MAX) });
      if (found.size > FILES_MAX) throw new Skip("transcript_too_large");
    }
    token = nextToken(json, unreadable, (t) => exam.carriesToken(t));
    if (token === null) return [...found.values()];
  }
}

/** A usable entry: two usable times (seconds from the record's start), a cleaned text that is not empty. */
interface Entry { start: number; end: number; text: string; participant: string | null }

/** What the entries of the finished transcripts give: the usable entries, and the first entry's language if usable. */
interface Entries { list: Entry[]; first: { language: string | null } | null }

/** A language code in the form of an item's language, else null (a value of another form is not kept). */
const usableLanguage = (v: unknown): string | null => (typeof v === "string" && v.length <= 5 && LANGUAGE.test(v) ? v : null);

/**
 * The entries of one transcript, through their pages; only the usable ones are kept (an entry without two usable
 * times is discarded before its text is cleaned), and of the first entry's language only a usable value. A transcript
 * that gives no usable entry is transcript_unreadable (all or nothing).
 */
async function entriesOf(exam: Examination, r: MeetRecord, t: MeetTranscript, into: Entries): Promise<void> {
  const at = (v: unknown): number | null => { const ms = instantOf(v); return ms === null ? null : (ms - r.startMs) / 1000; };
  let token: string | null = null;
  let usable = 0;
  for (;;) {
    const json = await exam.json({ url: apiUrl(`${t.name}/entries`, token), token: true, transcript: true });
    const list = listOf(json, "transcriptEntries");
    if (list === null) return unreadable();
    for (const e of list) {
      if (!isObject(e)) return unreadable();
      if (into.first === null) into.first = { language: usableLanguage(e.languageCode) };
      const start = at(e.startTime), end = at(e.endTime);
      if (start === null || end === null) continue;
      // the entry's text cleaned once, here: the segments take it as it is
      const text = typeof e.text === "string" ? clean(e.text) : "";
      if (text === "") continue;
      into.list.push({ start, end, text, participant: typeof e.participant === "string" ? e.participant : null });
      usable += 1;
    }
    token = nextToken(json, unreadable, (t) => exam.carriesToken(t));
    if (token === null) break;
  }
  if (usable === 0) unreadable();
}

/** The display name of a participant of any of the three forms (signed-in, anonymous, phone); null without one. */
function displayName(p: Record<string, unknown>): string | null {
  for (const form of ["signedinUser", "anonymousUser", "phoneUser"]) {
    const u = p[form];
    if (isObject(u) && typeof u.displayName === "string") return u.displayName;
  }
  return null;
}

/**
 * A participant's name in its two kept forms, strings of their own: the display name is cleaned once, and both are
 * cuts of that cleaned value (never cleaned again).
 */
interface Name {
  /** For an item's participants: cut to NAME_MAX. */
  name: string;
  /** For a segment's speaker: the name above cut to SPEAKER_MAX. */
  speaker: string;
}

/**
 * The names of a record's participants by participant name, in the order listed: at most PARTICIPANT_PAGES_MAX pages
 * and PARTICIPANT_NAMES_MAX names. Each display name is cleaned and cut once, to its two forms; the provider's value is
 * not kept. Inside the boundary and the budgets of requests and seconds; a 429 and a 401 with the token end the run as
 * on every request; any other failure, a page whose list is not a list among them, gives null (the item is built
 * without names, also those of earlier pages). Its requests are optional (call.ts): the time of the one that failed
 * is not counted in the examination's seconds; one not made because they are spent takes nothing out.
 */
async function namesOf(ctx: ConnectorCtx<unknown>, exam: Examination, r: MeetRecord): Promise<Map<string, Name> | null> {
  const names = new Map<string, Name>();
  try {
    let token: string | null = null;
    for (let page = 1; page <= PARTICIPANT_PAGES_MAX; page++) {
      const json = await exam.json({ url: apiUrl(`${r.name}/participants`, token), token: true, transcript: false, maxBytes: PARTICIPANTS_PAGE_MAX_BYTES, optional: true });
      const list = listOf(json, "participants");
      if (list === null) {
        exam.optionalFailed();
        return null;
      }
      for (const p of list) {
        if (!isObject(p) || typeof p.name !== "string") continue;
        const n = displayName(p);
        if (n !== null && !names.has(p.name)) {
          // the display name cleaned once; the speaker is a cut of that, not cleaned again
          const name = line(n, NAME_MAX);
          names.set(p.name, { name, speaker: cutLine(name, SPEAKER_MAX) });
          // the 300th name ends the reading: no further entry, token or page
          if (names.size >= PARTICIPANT_NAMES_MAX) return names;
        }
      }
      token = nextToken(json, unreadable, (t) => exam.carriesToken(t));
      if (token === null) break;
    }
    return names;
  } catch (e) {
    if (ctx.signal.aborted || endsRun(e)) throw e;
    // a page token outside its rule fails the page that gave it (a failure of a request was taken out already)
    exam.optionalFailed();
    return null;
  }
}

/** The participants of an item: the names cleaned and cut, empty and repeated ones dropped, the first 200. */
function participantsOf(names: Map<string, Name>): MeetingParticipant[] {
  const seen = new Set<string>();
  const out: MeetingParticipant[] = [];
  for (const { name } of names.values()) {
    if (name === "" || seen.has(name)) continue;
    seen.add(name);
    out.push({ name, attended: true });
    if (out.length >= ITEM_PARTICIPANTS_MAX) break;
  }
  return out;
}

/** One record: not ready, built from its finished transcripts (all or nothing), or skipped. */
export async function examineMeet(ctx: ConnectorCtx<GoogleMeetConfig>, r: MeetRecord, o: { closed: boolean; exam: Examination }): Promise<Examined> {
  // a record without its end still runs: nothing is asked while its day is open
  if (!o.closed && r.endMs === null) return { wait: true };
  // the record's id is the item's external_id: one that holds the run's token is never asked for nor stored
  if (o.exam.carriesToken(r.name)) return { skip: "field_invalid" };
  const all = await transcriptsOf(o.exam, r);
  const finished = all.filter((t) => t.state === FINISHED);
  if (!o.closed && (finished.length === 0 || finished.length < all.length)) return { wait: true };
  if (finished.length === 0) return { skip: "no_transcript" };
  const at = (t: MeetTranscript): number => t.startMs ?? r.startMs;
  finished.sort((x, y) => at(x) - at(y) || byName(x.name, y.name));
  const entries: Entries = { list: [], first: null };
  for (const t of finished) await entriesOf(o.exam, r, t, entries);
  const names = await namesOf(ctx, o.exam, r);
  const raw: RawSegment[] = entries.list.map((e) => ({
    start: e.start, end: e.end, text: e.text,
    speaker: e.participant === null || names === null ? null : names.get(e.participant)?.speaker ?? null,
  }));
  const first = entries.first?.language ?? null;
  entries.list.length = 0;
  const built = buildSegments(raw);
  raw.length = 0;
  if (!built.ok) return { skip: built.reason };
  const start = utc(r.startMs);
  const duration = r.endMs === null ? undefined : durationOf((r.endMs - r.startMs) / 1000);
  const language = first ?? languageOf(ctx.config);
  const participants = names === null ? [] : participantsOf(names);
  return itemOf(ctx, {
    type: "meeting", external_id: r.id, started_at: start,
    title: `Google Meet ${start.slice(0, 10)} ${start.slice(11, 16)}`,
    ...(duration !== undefined ? { duration_sec: duration } : {}),
    ...(language !== undefined ? { language } : {}),
    ...(participants.length > 0 ? { participants } : {}),
    transcript: { segments: built.segments },
    external_version: versionOf(finished.flatMap((t) => [t.name, t.end ?? ""])),
  });
}

export const googleMeetConnector: Connector<GoogleMeetConfig> = {
  manifest: googleMeetManifest,
  oauth: googleMeetOAuth,
  skipReasons: MEET_SKIP_REASONS,
  // the runner checks the grant record of a test run and makes no request (a kind with an OAuth provider)
  test: async () => ({ ok: true, code: "ok" }),
  async *pull(ctx, cursor) {
    // the runner refuses a stored configuration without a language before it calls a pull; a direct call does too
    if (languageOf(ctx.config) === undefined) throw new ConnectorError("config_invalid");
    yield* runWindow(ctx, cursor, {
      list: (day) => listMeetDay(ctx, day),
      examine: (r, o) => examineMeet(ctx, r, o),
    });
  },
};
