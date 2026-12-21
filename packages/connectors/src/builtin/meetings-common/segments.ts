// The segments of a meeting item, from the cues of Zoom's files or the entries of Meet's transcripts: times in seconds
// from the meeting's start to the millisecond, held to 0 and above, the end never before the start (a cue without two
// usable times is dropped); the text as the kind cleaned it (an empty one is dropped), whose leading time mark gets
// round brackets; the speaker as the kind cleaned it, cut to 40 (empty: null); ordered by start, then end, then
// arrival; neighbours of the same speaker joined with a space while the joined text stays within 2000 characters, from
// the first start to the end of the last turn joined. At most SEGMENTS_MAX segments and TEXT_MAX_CHARS of text (one
// more per segment) after merging, else transcript_too_large; nothing left is transcript_unreadable. The two caps keep
// the text delivery joins under its 2,000,000 characters. Texts and speakers come cleaned once by the kind (fields.ts
// clean and oneLine) and are not cleaned here again, so they are counted, compared and joined in the form the one
// cleaning gave, the form an item keeps (a second cleaning could cut a run of marks that NFC lengthened). The built
// item then passes the SDK's last check (itemOf) and is checked again against the kinds' limits in the form the SDK
// gives back, and an item any of whose texts holds the run's token is not given.
import { sanitiseItem, validateItem } from "../../sdk/items.ts";
import type { ConnectorCtx, MeetingItem } from "../../sdk/types.ts";
import { carriesToken } from "./call.ts";
import { cutLine, NAME_MAX, TITLE_MAX } from "./fields.ts";

/**
 * The time mark of a transcript line — the same expression as TIME_MARK in @memory/shared (transcript-format.ts),
 * written again here as `packages/mcp-core/src/read-range.ts` writes it: a built-in kind imports nothing of the shared
 * package. Delivery reads a stored text that starts with it as a line's time, so a segment's own text never does.
 */
export const TIME_MARK = /^\s*\[(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\]/;
export const SEGMENTS_MAX = 10_000;
export const TEXT_MAX_CHARS = 1_000_000;
/** Neighbours of one speaker are joined while the joined text stays within this. */
export const MERGE_MAX = 2000;
export const SPEAKER_MAX = 40;

/** A cue or an entry before the rules: times in seconds from the meeting's start (anything else is not usable). */
export interface RawSegment {
  start: unknown;
  end: unknown;
  /** The text cleaned once from the provider's value (fields.ts clean); not cleaned again here. */
  text: string;
  /** The speaker cleaned once on one line (fields.ts oneLine, or a cut of it); here only cut to SPEAKER_MAX. */
  speaker: string | null;
}

export interface Segment {
  start_sec: number;
  end_sec: number;
  text: string;
  speaker: string | null;
}

export type Built =
  | { ok: true; segments: Segment[] }
  | { ok: false; reason: "transcript_too_large" | "transcript_unreadable" };

const time = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.round(v * 1000) / 1000) : null);

/** A text that starts with a time mark: its `[` and the matching `]` become `(` and `)`. */
export function unmark(text: string): string {
  const m = TIME_MARK.exec(text);
  if (!m) return text;
  const open = text.indexOf("[");
  const close = m[0].length - 1;
  return `${text.slice(0, open)}(${text.slice(open + 1, close)})${text.slice(close + 1)}`;
}

export function buildSegments(raw: Iterable<RawSegment>): Built {
  const list: Segment[] = [];
  for (const r of raw) {
    const start = time(r.start), endRaw = time(r.end);
    if (start === null || endRaw === null) continue;
    // the kind's cleaned values, not cleaned again
    const text = unmark(r.text);
    if (text === "") continue;
    const who = r.speaker === null ? "" : cutLine(r.speaker, SPEAKER_MAX);
    list.push({ start_sec: start, end_sec: Math.max(start, endRaw), text, speaker: who === "" ? null : who });
  }
  // a stable sort: equal start and end keep their order of arrival
  list.sort((a, b) => a.start_sec - b.start_sec || a.end_sec - b.end_sec);
  const out: Segment[] = [];
  for (const s of list) {
    const last = out[out.length - 1];
    if (last && last.speaker === s.speaker && last.text.length + 1 + s.text.length <= MERGE_MAX) {
      last.text = `${last.text} ${s.text}`;
      // the end of the last turn in the sorted order, also when an earlier turn ended later
      last.end_sec = s.end_sec;
    } else out.push({ ...s });
  }
  if (out.length === 0) return { ok: false, reason: "transcript_unreadable" };
  if (tooLarge(out)) return { ok: false, reason: "transcript_too_large" };
  return { ok: true, segments: out };
}

/** Whether segments are over SEGMENTS_MAX or TEXT_MAX_CHARS (one more per segment). */
function tooLarge(segments: readonly { text?: unknown }[]): boolean {
  if (segments.length > SEGMENTS_MAX) return true;
  let chars = 0;
  for (const s of segments) chars += (typeof s.text === "string" ? s.text.length : 0) + 1;
  return chars > TEXT_MAX_CHARS;
}

/**
 * Where an item, in the form the SDK gives back, breaks a limit of the meeting kinds: "transcript_too_large" for the
 * segments' number and characters, "field_invalid" for a title, a speaker or a name over its cap, more than 200
 * participants or two of the same name; null when it keeps them all.
 */
export function overLimits(item: MeetingItem): "transcript_too_large" | "field_invalid" | null {
  const segments = "segments" in item.transcript ? item.transcript.segments : [];
  if (tooLarge(segments)) return "transcript_too_large";
  if (item.title !== undefined && item.title.length > TITLE_MAX) return "field_invalid";
  if (segments.some((s) => s.speaker != null && s.speaker.length > SPEAKER_MAX)) return "field_invalid";
  const names = (item.participants ?? []).map((p) => p.name ?? "");
  if (names.length > 200 || names.some((n) => n.length > NAME_MAX) || new Set(names).size !== names.length) return "field_invalid";
  return null;
}

/** Whether any text of a value (its strings, in its arrays and objects) passes the test. */
function anyText(v: unknown, test: (s: string) => boolean): boolean {
  if (typeof v === "string") return test(v);
  if (Array.isArray(v)) return v.some((x) => anyText(x, test));
  if (typeof v === "object" && v !== null) return Object.values(v).some((x) => anyText(x, test));
  return false;
}

/**
 * The item of a built meeting through the SDK's last check (refused: field_invalid), then against the kinds' limits
 * in the form the SDK gave back (overLimits); an item any of whose texts holds the run's access token, as it is or
 * percent-encoded, is not given either (field_invalid): what a provider reflects of the token is never stored.
 */
export function itemOf(ctx: ConnectorCtx<unknown>, item: MeetingItem): { item: MeetingItem } | { skip: string } {
  const s = sanitiseItem(item);
  if (!s.ok || validateItem(s.item).length > 0) return { skip: "field_invalid" };
  const kept = s.item as MeetingItem;
  const over = overLimits(kept);
  if (over !== null) return { skip: over };
  if (anyText(kept, (t) => carriesToken(ctx, t))) return { skip: "field_invalid" };
  return { item: kept };
}
