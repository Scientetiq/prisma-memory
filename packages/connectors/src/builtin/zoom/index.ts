// The kind `zoom`: each person connects their own Zoom account (an OAuth provider, `oauth` below; the grant is the
// platform's), and the transcripts of the account's cloud recordings arrive as meetings in their personal space. A pull
// lists one UTC day at a time (meetings-common/window.ts) through GET /v2/users/me/recordings, keeps the meetings whose
// start_time lies in the day, and builds a meeting from its finished TRANSCRIPT files, downloaded by the rules of
// meetings-common/download.ts and read as WebVTT. The kind keeps nothing between runs but its cursor.
import { ConnectorError } from "../../sdk/errors.ts";
import type { Connector, ConnectorCtx, ConnectorManifest, EgressResponse, OAuthKind } from "../../sdk/types.ts";
import { carriesToken, listPage, objectOf, URL_MAX, type Examination } from "../meetings-common/call.ts";
import { download } from "../meetings-common/download.ts";
import { addDays, capped, clean, dayOf, durationOf, ID_MAX, instantOf, languageOf, TIME_MAX, titleOf, usableId, utc, versionOf } from "../meetings-common/fields.ts";
import { buildSegments, itemOf, type RawSegment } from "../meetings-common/segments.ts";
import { parseVtt } from "../meetings-common/vtt.ts";
import { FILES_MAX, PAGES_MAX, PART_MAX, runWindow, type DayListing, type Examined, type Listed } from "../meetings-common/window.ts";

/** Days after the listed day in Zoom's `to`: 1 covers a listing that selects a meeting by its start; one that selected by its end would need 2. */
export const ZOOM_TO_DAYS = 1;
export const ZOOM_RECORDINGS = "https://api.zoom.us/v2/users/me/recordings";
const PAGE_SIZE = 30;
/** Zoom's code of a 404 that says there is no recording: an empty listing. */
const NO_RECORDING = 3301;

export interface ZoomConfig {
  /**
   * The language of every meeting. The stored configuration requires one; creation supplies the installation's when
   * none is chosen.
   */
  language: string;
}

/** A TRANSCRIPT file as a listing keeps it. */
export interface ZoomFile {
  /**
   * A usable id (fields.ts usableId); null without one (within its cap: an id over it skips the meeting at the
   * listing). A completed file without one skips the meeting when its files are ready for examination.
   */
  id: string | null;
  /** `status` of at most 40 characters, else absent. */
  status: string | null;
  /** `recording_start` as an instant; absent or not an instant: null (the meeting's start). */
  startMs: number | null;
  /** `download_url` of at most URL_MAX characters ("" when it is not a string). */
  url: string;
}

/** A meeting as a listing keeps it, and nothing else of the page. */
export interface ZoomMeeting extends Listed {
  /** `duration` in minutes when it is a number. */
  duration: number | null;
  /** The title made of `topic` (fields.ts titleOf: cleaned, cut to 300, a string of its own); null when none is left. */
  topic: string | null;
  /** Its TRANSCRIPT files, none when `skip` is set. */
  files: ZoomFile[];
  /**
   * The reason the meeting is skipped when its turn comes: `recording_files` not a list of objects, too many files, a
   * file id over its cap (in any state), an address over its cap.
   */
  skip: string | null;
}

export const zoomManifest: ConnectorManifest = {
  kind: "zoom",
  sdk: 1,
  version: "1.0.0",
  title: "Zoom",
  description: "Each person connects their own Zoom account on My sources. Transcripts of the cloud recordings in that account arrive in their personal space.",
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
  // the API; token and revocation; downloads and their redirects (account- and cluster-specific names under zoom.us)
  egress: { hosts: ["api.zoom.us", "zoom.us"], suffixes: ["zoom.us"] },
  limits: { minIntervalSec: 900, maxItemsPerRun: 200, maxBytesPerItem: 4_194_304 },
};

export const zoomOAuth: OAuthKind = {
  authorization_endpoint: "https://zoom.us/oauth/authorize",
  token_endpoint: "https://zoom.us/oauth/token",
  revocation_endpoint: "https://zoom.us/oauth/revoke",
  client_auth: "basic",
  client_settings: ["integrations.zoom_client_id", "integrations.zoom_client_secret"],
  scopes: ["cloud_recording:read:list_user_recordings"],
};

/** The closed list of the reasons a meeting is decided without an item. */
export const MEETING_SKIP_REASONS = [
  "no_transcript", "transcript_unreadable", "transcript_too_large", "download_host_unlisted",
  "download_refused", "provider_gone", "provider_unavailable", "field_invalid",
] as const;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const byId = (x: string, y: string): number => (x < y ? -1 : x > y ? 1 : 0);

/** Zoom's 404 with code 3301. */
function noRecording(res: EgressResponse): boolean {
  return objectOf(res)?.code === NO_RECORDING;
}

/**
 * One entry of a listing: the kept meeting; null for a meeting whose start is known and lies in another day (whatever
 * its id: an entry the overlapping dates of the listing return on another day counts nowhere here); "dropped" without
 * a usable id or start.
 */
export function keepZoomEntry(e: unknown, day: string): ZoomMeeting | null | "dropped" {
  if (!isObject(e)) return "dropped";
  const startMs = instantOf(e.start_time);
  if (startMs !== null && dayOf(startMs) !== day) return null;
  if (startMs === null || !usableId(e.uuid)) return "dropped";
  // a recording's files are a list of objects; anything else is not the answer expected, and its transcripts unknown
  const shaped = Array.isArray(e.recording_files) && e.recording_files.every(isObject);
  const all: Array<Record<string, unknown>> = shaped ? e.recording_files as Array<Record<string, unknown>> : [];
  const transcripts = all.filter((f) => f.file_type === "TRANSCRIPT");
  let skip: string | null = null;
  if (!shaped) skip = "transcript_unreadable";
  else if (transcripts.length > FILES_MAX) skip = "transcript_too_large";
  // an id over its cap, in any state, decides here: no file of the meeting is used
  else if (transcripts.some((f) => typeof f.id === "string" && f.id.length > ID_MAX)) skip = "field_invalid";
  else if (transcripts.some((f) => typeof f.download_url === "string" && f.download_url.length > URL_MAX)) skip = "download_host_unlisted";
  const files: ZoomFile[] = skip !== null ? [] : transcripts.map((f) => ({
    // without a usable id within its cap: decided when the meeting's files are ready (examineZoom)
    id: usableId(f.id) ? f.id : null,
    status: capped(f.status, TIME_MAX),
    startMs: instantOf(capped(f.recording_start, TIME_MAX)),
    url: typeof f.download_url === "string" ? f.download_url : "",
  }));
  return {
    id: e.uuid, startMs,
    duration: typeof e.duration === "number" && Number.isFinite(e.duration) ? e.duration : null,
    topic: titleOf(e.topic) ?? null,
    files, skip,
  };
}

/** The listing of one day: from the day before to ZOOM_TO_DAYS after, every page, the meetings that start in the day. */
export async function listZoomDay(ctx: ConnectorCtx<unknown>, day: string, toDays: number = ZOOM_TO_DAYS): Promise<DayListing<ZoomMeeting>> {
  const kept = new Map<string, ZoomMeeting>();
  let dropped = 0;
  let next: string | null = null;
  for (let page = 1; ; page++) {
    if (page > PAGES_MAX) throw new ConnectorError("listing_too_large");
    const url = new URL(ZOOM_RECORDINGS);
    url.searchParams.set("from", addDays(day, -1));
    url.searchParams.set("to", addDays(day, toDays));
    url.searchParams.set("page_size", String(PAGE_SIZE));
    if (next !== null) url.searchParams.set("next_page_token", next);
    const json = await listPage(ctx, url.href, { empty: noRecording });
    if (json === null) break;
    // the empty listings taken: a 404 with code 3301 (listPage gives null), or pages whose `meetings` are an empty
    // list; a page without `meetings`, or with another value, is not an answer the connector accepts. The listing spans
    // the day before to ZOOM_TO_DAYS after, so a page with meetings can still leave the day empty: none of them starts
    // in it (the connector's own filter, keepZoomEntry)
    const meetings = json.meetings;
    if (!Array.isArray(meetings)) throw new ConnectorError("vendor_refused");
    for (const e of meetings) {
      const m = keepZoomEntry(e, day);
      if (m === "dropped") dropped += 1;
      else if (m !== null) {
        // the same id again, on any page, is one meeting: the later entry replaces the earlier
        kept.delete(m.id);
        kept.set(m.id, m);
        if (kept.size > PART_MAX) throw new ConnectorError("listing_too_large");
      }
    }
    const token = json.next_page_token;
    if (token === undefined || token === null || token === "") break;
    // a token over its cap, or one that holds the run's access token, is not a page token this run sends
    if (typeof token !== "string" || token.length > URL_MAX || carriesToken(ctx, token)) throw new ConnectorError("vendor_refused");
    next = token;
  }
  return { meetings: [...kept.values()], dropped };
}

/**
 * One meeting: not ready, built from its finished files (all or nothing: each file must give a cue with usable text,
 * else the meeting is transcript_unreadable), or skipped. Its files are ready when all are completed, or at the
 * closing (the completed ones); a completed file without a usable id then skips the meeting field_invalid.
 */
export async function examineZoom(ctx: ConnectorCtx<ZoomConfig>, m: ZoomMeeting, o: { closed: boolean; exam: Examination }): Promise<Examined> {
  if (m.skip !== null) return { skip: m.skip };
  const completed = m.files.filter((f) => f.status === "completed");
  if (!o.closed && (completed.length === 0 || completed.length < m.files.length)) return { wait: true };
  const finished = completed.filter((f): f is ZoomFile & { id: string } => f.id !== null);
  if (finished.length < completed.length) return { skip: "field_invalid" };
  if (finished.length === 0) return { skip: "no_transcript" };
  const at = (f: ZoomFile): number => f.startMs ?? m.startMs;
  finished.sort((x, y) => at(x) - at(y) || byId(x.id, y.id));
  const raw: RawSegment[] = [];
  for (const f of finished) {
    const cues = parseVtt(new TextDecoder().decode(await download(o.exam, f.url)));
    if (cues === null) return { skip: "transcript_unreadable" };
    const shift = (at(f) - m.startMs) / 1000;
    // each cue's text cleaned once, here: the segments take it as it is (the speaker comes cleaned from the parser)
    let usable = false;
    for (const c of cues) {
      const text = clean(c.text);
      if (text !== "") usable = true;
      raw.push({ start: c.start + shift, end: c.end + shift, text, speaker: c.speaker });
    }
    if (!usable) return { skip: "transcript_unreadable" };
  }
  const built = buildSegments(raw);
  raw.length = 0;
  if (!built.ok) return { skip: built.reason };
  const title = m.topic ?? undefined;
  const duration = m.duration === null ? undefined : durationOf(m.duration * 60);
  const language = languageOf(ctx.config);
  return itemOf(ctx, {
    type: "meeting", external_id: m.id, started_at: utc(m.startMs),
    ...(title !== undefined ? { title } : {}),
    ...(duration !== undefined ? { duration_sec: duration } : {}),
    ...(language !== undefined ? { language } : {}),
    transcript: { segments: built.segments },
    external_version: versionOf(finished.map((f) => f.id)),
  });
}

export const zoomConnector: Connector<ZoomConfig> = {
  manifest: zoomManifest,
  oauth: zoomOAuth,
  skipReasons: MEETING_SKIP_REASONS,
  // the runner checks the grant record of a test run and makes no request (a kind with an OAuth provider)
  test: async () => ({ ok: true, code: "ok" }),
  async *pull(ctx, cursor) {
    // the runner refuses a stored configuration without a language before it calls a pull; a direct call does too
    if (languageOf(ctx.config) === undefined) throw new ConnectorError("config_invalid");
    yield* runWindow(ctx, cursor, {
      list: (day) => listZoomDay(ctx, day),
      examine: (m, o) => examineZoom(ctx, m, o),
    });
  },
};
