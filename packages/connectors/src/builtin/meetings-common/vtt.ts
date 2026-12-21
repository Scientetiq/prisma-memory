// WebVTT of a transcript file as the meeting kinds read it: blocks separated by blank lines; a block with a timing line
// `[hh:]mm:ss.mmm --> [hh:]mm:ss.mmm` (the first line, or the second after a cue identifier) is a cue whose following
// lines, joined by a space, are its text; NOTE, STYLE and REGION blocks and the header are ignored. A cue's tags are
// taken out in one pass that never goes back (stripTags): a tag runs from a `<` to the next `>`, and a `<` with no `>`
// after it is text, with everything after it. The first tag that is a voice tag (`v`, or `v.` and classes, then a
// space or a tab, then the name) gives the speaker; the four named character references `&amp;`, `&lt;`, `&gt;` and
// `&nbsp;` are decoded. Without a voice tag, a text of the form `Name: words` (the first colon, followed by a space or
// a tab) gives the speaker `Name` when the name, cleaned on one line (fields.ts oneLine: the form a speaker keeps), has
// 1 to 40 characters and none of `.`, `?`, `!`, and the text does not start with a time mark. A speaker is given in
// that cleaned form, made once here; the text as written, which the kind cleans once. Times are seconds from the start
// of the file; the kind shifts them to the meeting's start (zoom/index.ts), and every rule of a segment is
// segments.ts's.
import { oneLine } from "./fields.ts";
import { TIME_MARK } from "./segments.ts";

/**
 * One cue of a file: seconds from the file's start, the text as written (decoded, without tags; the kind cleans it
 * once), the speaker cleaned once on one line (fields.ts oneLine), not yet cut.
 */
export interface Cue {
  start: number;
  end: number;
  text: string;
  speaker: string | null;
}

const HEADER = /^WEBVTT(?:[ \t].*)?$/;
const TIME = "(?:(\\d{1,6}):)?([0-5]\\d):([0-5]\\d)\\.(\\d{3})";
const TIMING = new RegExp(`^${TIME}[ \\t]+-->[ \\t]+${TIME}(?:[ \\t].*)?$`);
const IGNORED = /^(?:NOTE|STYLE|REGION)(?:[ \t]|$)/;
const REFS: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", nbsp: "\u00a0" };
const SPEAKER_NAME_MAX = 40;
const SPACE = /\s/;

const decode = (s: string): string => s.replace(/&(amp|lt|gt|nbsp);/g, (_, n: string) => REFS[n]!);
const seconds = (h: string | undefined, m: string, s: string, ms: string): number =>
  Number(h ?? 0) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;

/** A cue's text without its tags, the name of its first voice tag, and the characters the pass looked at. */
export interface Stripped {
  text: string;
  voice: string | null;
  scanned: number;
}

/**
 * The name of a voice tag whose content (between `<` and `>`) is raw[from, to), or null when it is not one. The
 * content is read once from its start: `v`, an optional `.` and classes up to the first white space, at least one
 * space or tab, then the name.
 */
function voiceOf(raw: string, from: number, to: number): { name: string | null; scanned: number } {
  let j = from;
  if (raw[j] !== "v") return { name: null, scanned: 1 };
  j++;
  if (raw[j] === ".") while (j < to && !SPACE.test(raw[j]!)) j++;
  if (j >= to || (raw[j] !== " " && raw[j] !== "\t")) return { name: null, scanned: j - from + 1 };
  return { name: raw.slice(j, to), scanned: j - from + 1 };
}

/** The tags of a cue taken out in one pass that never goes back; the speaker's name from its first voice tag. */
export function stripTags(raw: string): Stripped {
  const parts: string[] = [];
  let voice: string | null = null;
  let scanned = 0;
  let i = 0;
  while (i < raw.length) {
    const lt = raw.indexOf("<", i);
    scanned += (lt < 0 ? raw.length : lt + 1) - i;
    if (lt < 0) {
      parts.push(raw.slice(i));
      break;
    }
    const gt = raw.indexOf(">", lt + 1);
    scanned += (gt < 0 ? raw.length : gt + 1) - (lt + 1);
    // a `<` with no `>` after it: no later `<` has one either, so the rest is text
    if (gt < 0) {
      parts.push(raw.slice(i));
      break;
    }
    parts.push(raw.slice(i, lt));
    if (voice === null) {
      const v = voiceOf(raw, lt + 1, gt);
      scanned += v.scanned;
      voice = v.name;
    }
    i = gt + 1;
  }
  return { text: parts.join(""), voice, scanned };
}

function cueOf(t: RegExpExecArray, raw: string): Cue {
  const tags = stripTags(raw);
  // the speaker cleaned once, on one line: the value the segment keeps (cut there to its length), not cleaned again
  let speaker = tags.voice !== null ? oneLine(decode(tags.voice)) : null;
  let text = decode(tags.text).trim();
  if (tags.voice === null && !TIME_MARK.test(text)) {
    const colon = text.indexOf(":");
    const after = colon > 0 ? text[colon + 1] : undefined;
    if (after === " " || after === "\t") {
      const name = text.slice(0, colon).trim();
      const words = text.slice(colon + 1).trim();
      // the name is measured in the form a speaker keeps, cleaned on one line, and given in it
      const kept = oneLine(name);
      if (kept.length >= 1 && kept.length <= SPEAKER_NAME_MAX && !/[.?!]/.test(kept) && words !== "") {
        speaker = kept;
        text = words;
      }
    }
  }
  return { start: seconds(t[1], t[2]!, t[3]!, t[4]!), end: seconds(t[5], t[6]!, t[7]!, t[8]!), text, speaker: speaker === "" ? null : speaker };
}

/** The cues of a WebVTT text; null when it has no `WEBVTT` header or no cue (the file is unreadable). */
export function parseVtt(source: string): Cue[] | null {
  const lines = source.replace(/^\ufeff/, "").split(/\r\n|\r|\n/);
  if (!HEADER.test(lines[0] ?? "")) return null;
  const blank = (i: number): boolean => lines[i]!.trim() === "";
  const cues: Cue[] = [];
  let i = 1;
  while (i < lines.length && !blank(i)) i++;          // the rest of the header block
  for (;;) {
    while (i < lines.length && blank(i)) i++;
    if (i >= lines.length) break;
    const block: string[] = [];
    while (i < lines.length && !blank(i)) block.push(lines[i++]!);
    if (IGNORED.test(block[0]!)) continue;
    const at = block.findIndex((l) => l.includes("-->"));
    if (at < 0 || at > 1) continue;
    const timing = TIMING.exec(block[at]!.trim());
    if (timing) cues.push(cueOf(timing, block.slice(at + 1).join(" ")));
  }
  return cues.length > 0 ? cues : null;
}
