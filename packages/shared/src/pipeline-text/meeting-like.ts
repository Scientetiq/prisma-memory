// Does a document read like the record of a conversation? A conservative line detector over the whole stored text of a
// document (decoded text or the converter's Markdown): the describe stage of the workers and the one-time pass of old
// documents mark a document that qualifies (attrs.meeting_like), and the workplace offers its owner to save it as a
// meeting. The parser of meeting text (transcript.ts) knows only lines with a time mark; this detector also knows untimed
// speaker lines ("Name: text") and the "Name 00:01:02" header line of meeting-service exports.
//
// Conservative: a clear majority of the content lines are speaker lines, there are enough of them, at least two
// different speakers, speaker names are short and repeat, and the utterances are sentences rather than values. A contract
// with "Customer: …" headings, a letter, a table export, a "key: value" export or a log of one author does not qualify.
// The thresholds below are pinned by the tests of the detector. A change of any of them changes which documents get
// the mark: raise MEETING_LIKE_DETECTOR with it, so that the stored marks are computed again.
import { matchFrontMatter } from "./front-matter.ts";

/** Version of the rule: a stored mark of an older version is recomputed by the one-time pass. */
export const MEETING_LIKE_DETECTOR = 1;
/** At least this many speaker lines. */
export const MEETING_MIN_SPEAKER_LINES = 8;
/** Speaker lines are at least this share of the content lines. */
export const MEETING_MIN_SPEAKER_SHARE = 0.6;
/** At least this many different speakers. */
export const MEETING_MIN_SPEAKERS = 2;
/** More different speakers than this is a list of labels, not a conversation. */
export const MEETING_MAX_SPEAKERS = 40;
/** Speakers with two or more lines say at least this share of the speaker lines. */
export const MEETING_MIN_REPEATED_SHARE = 0.8;
/** An utterance has at least this many words on average ("Name: John Smith" exports have one to three). */
export const MEETING_MIN_AVG_WORDS = 4;
/** A speaker name has at most this many characters and words. */
export const MEETING_MAX_NAME_CHARS = 40;
export const MEETING_MAX_NAME_WORDS = 4;
/** How many speaker names the mark keeps (most frequent first). */
export const MEETING_SPEAKERS_KEPT = 30;

export interface MeetingTextStats {
  /** The text qualifies as the record of a conversation. */
  transcript: boolean;
  /** Most speaker lines carry a time mark. */
  timed: boolean;
  /** Content lines (non-empty, outside the front matter, not an HTML comment). */
  lines: number;
  speakerLines: number;
  /** Different speakers, most frequent first (at most MEETING_SPEAKERS_KEPT). */
  speakers: string[];
}

const TIME = String.raw`(?:\d{1,3}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?`;
/** "[00:01:02] rest", "00:01:02 - rest", "00:01 | rest". */
const TIMED = new RegExp(String.raw`^\s*(?:\[(${TIME})\]|(${TIME}))\s*(?:[-–—|]\s*)?(.*)$`, "u");
/** "Name Surname   00:01:02" (or "(00:01:02)") alone on a line above the utterance. */
const HEADER = new RegExp(String.raw`^\s*(\p{L}[^:\n]{0,39}?)\s+\(?(${TIME})\)?\s*$`, "u");
/** "Name: text", "**Name:** text", "**Name**: text". */
const NAMED = /^\s*(?:\*\*|__)?([^:\n*_]{1,60}?)(?:\*\*|__)?\s*:(?!\/\/)(?:\*\*|__)?\s+(\S.*)$/u;
const COMMENT = /^\s*<!--.*-->\s*$/u;
const NAME_CHARS = /^\p{L}[\p{L}\p{M}\p{N} .'’-]*$/u;

/** A plausible speaker name: short, starts with a letter, has a lower-case letter (not INFO, Q, NOTE), no punctuation of a sentence. */
export function speakerName(raw: string): string | null {
  const name = raw.replace(/\s+/gu, " ").trim();
  if (!name || name.length > MEETING_MAX_NAME_CHARS || name.split(" ").length > MEETING_MAX_NAME_WORDS) return null;
  if (!NAME_CHARS.test(name) || !/\p{Ll}/u.test(name)) return null;
  return name;
}

const words = (s: string): number => s.split(/\s+/u).filter(Boolean).length;

/** Counts the speaker lines of a text and says whether it reads like the record of a conversation. */
export function meetingTextStats(text: string): MeetingTextStats {
  const fm = matchFrontMatter(text.replace(/\r\n?/gu, "\n"));
  const body = fm ? text.replace(/\r\n?/gu, "\n").slice(fm.end) : text.replace(/\r\n?/gu, "\n");
  const counts = new Map<string, number>();
  let lines = 0, speakerLines = 0, timedLines = 0, bodyWords = 0, pendingHeader = false;
  for (const line of body.split("\n")) {
    if (!line.trim() || COMMENT.test(line)) continue;
    if (pendingHeader) { bodyWords += words(line); pendingHeader = false; continue; }   // the utterance under a header line
    lines++;
    let name: string | null = null, said = "", timed = false;
    const head = HEADER.exec(line);
    const t = head ? null : TIMED.exec(line);
    if (head) { name = speakerName(head[1]!); timed = true; pendingHeader = name !== null; }
    else {
      const rest = t ? t[3]! : line;
      const m = NAMED.exec(rest);
      if (m) { name = speakerName(m[1]!); said = m[2]!; }
      timed = !!t;
    }
    if (!name) continue;
    speakerLines++;
    if (timed) timedLines++;
    bodyWords += words(said);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const repeated = ranked.filter(([, n]) => n >= 2).reduce((s, [, n]) => s + n, 0);
  const transcript = speakerLines >= MEETING_MIN_SPEAKER_LINES
    && speakerLines >= MEETING_MIN_SPEAKER_SHARE * lines
    && counts.size >= MEETING_MIN_SPEAKERS && counts.size <= MEETING_MAX_SPEAKERS
    && repeated >= MEETING_MIN_REPEATED_SHARE * speakerLines
    && bodyWords >= MEETING_MIN_AVG_WORDS * speakerLines;
  return { transcript, timed: speakerLines > 0 && timedLines * 2 > speakerLines, lines, speakerLines, speakers: ranked.slice(0, MEETING_SPEAKERS_KEPT).map(([n]) => n) };
}

export type MeetingLikeKind = "transcript" | "minutes";

/** The mark a document carries (attrs.meeting_like): kind null — checked, not like a meeting. */
export interface MeetingLikeMark { kind: MeetingLikeKind | null; detector: number; timed?: boolean; speakers?: string[] }

/**
 * The mark of a document from its whole text and the kind the describe stage gave it: `transcript` wins over `minutes`
 * (the model's opinion, good enough to offer, never to act). Deterministic for the same stored data.
 */
export function meetingLikeMark(text: string, docType: unknown): MeetingLikeMark {
  const s = meetingTextStats(text);
  if (s.transcript) return { kind: "transcript", detector: MEETING_LIKE_DETECTOR, timed: s.timed, speakers: s.speakers };
  return { kind: docType === "minutes" ? "minutes" : null, detector: MEETING_LIKE_DETECTOR };
}
