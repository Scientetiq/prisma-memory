import { pipelineText } from "./verify.ts";
const { PY_DIGIT_CLASS, pyDivmod, pyInt, pyRstrip, pyStrip, pyTruthy } = pipelineText.pytext;

const D = PY_DIGIT_CLASS;
const TIME = new RegExp(`^([${D}]{1,3}):([${D}]{2})(?::([${D}]{2}))?$`, "u");

export function timeToSec(label: string | null | undefined): number | null {
  if (!label) return null;
  const m = TIME.exec(pyStrip(label));
  if (!m) return null;
  const [, a, b, c] = m as unknown as [string, string, string, string | undefined];
  return c !== undefined ? pyInt(a) * 3600 + pyInt(b) * 60 + pyInt(c) : pyInt(a) * 60 + pyInt(b);
}

export function anchor(label: string | null | undefined): string {
  const sec = timeToSec(label);
  return sec !== null ? `#t-${sec}` : "";
}

function timeLink(label: string | null | undefined): string {
  if (!label) return "";
  const a = anchor(label);
  return a ? `[${label}](${a})` : `[${label}]`;
}

export interface SummaryTopic {
  title: string;
  summary: string;
  time_from: string;
  time_to?: string | null;
}

export interface SummaryPoint {
  text: string;
  time_from: string;
}

export interface SummaryAction extends SummaryPoint {
  owner?: string | null;
  due?: string | null;
}

export interface SummaryMention {
  text: string;
  kind: string;
}

export interface SummaryData {
  headline: string;
  topics?: SummaryTopic[] | null;
  decisions?: SummaryPoint[];
  actions?: SummaryAction[];
  questions_risks?: SummaryPoint[];
  mentions?: SummaryMention[] | null;
  language?: string;
  notes?: string | null;
}

export interface RenderSummaryOptions {
  title: string;
  dateLabel: string;
  transcriptPath?: string | null;
}

/** A required key: a missing one is an error. */
function req<T extends object, K extends keyof T & string>(obj: T, key: K): NonNullable<T[K]> {
  if (!(key in obj)) throw new TypeError(`the model answer has no required field ${key}`);
  return obj[key] as NonNullable<T[K]>;
}

const LINE_BREAK = /[\r\n\v\f\x1c-\x1e\u0085\u2028\u2029]/;
/**
 * A field that stands on one line of the summary. Every run of line breaks recognised by the summary chunker, with
 * adjacent spaces and tabs, becomes one space. A line break left in a field would begin a line of the summary, and that
 * line could be a heading.
 */
const oneLine = (text: string): string => !LINE_BREAK.test(text) ? text
  : text.replace(/[ \t\r\n\v\f\x1c-\x1e\u0085\u2028\u2029]+/g, (run) => (LINE_BREAK.test(run) ? " " : run));
/** The same for a field whose white space at both ends is dropped. */
const lineOf = (text: string): string => oneLine(pyStrip(text));

// A time mark as the page of a meeting without times takes it out of a line of the summary before it reads the line.
const TIME_MARK = String.raw`[ \t]*\[(?:\d{1,2}:)?\d{1,3}:\d{2}\](?:\(#t-\d{1,6}\))?(?:–(?:\d{1,2}:)?\d{1,3}:\d{2})?`;
const TIME_MARKS = new RegExp(TIME_MARK, "g");
// The white space of either reader of a record, the chunker's and the page's, that a folded line can hold.
const SPACE = String.raw`[\s\x1f]`;
// The marks that make a line a heading, at its very start, or open a block of code, also behind white space.
const OPENING = new RegExp(`^(?:#{1,6}(?=${SPACE})|${SPACE}*(?:\`{3,}|~{3,}))`);
// The white space and time marks at the start of a line, then its first mark.
const LEAD = new RegExp(`^((?:${SPACE}|${TIME_MARK})*)([#\`~])`);
// The search for "<!--" passes over all from the first back-tick to the last and over a "<" behind a backslash.
const COMMENT = new RegExp(
  `\`.*\`|\\\\(?:${TIME_MARK})*<|<(?=(?:${TIME_MARK})*!(?:${TIME_MARK})*-(?:${TIME_MARK})*-)`, "g");
const references = (marks: string): string => marks.replace(/[#`~]/g, (mark) => `&#${mark.charCodeAt(0)};`);
/**
 * The outcome, which has a line to itself. The line must not become a heading, open a block of code or be a page
 * marker for a reader of the record as written or for the page, which may first take the time marks out. The marks
 * that would open it as written are stored as character references; when it would open only without its time
 * marks, its first mark alone. The "<" of a "<!--", also of one that time marks part, is stored so too, but not
 * between the first back-tick of the line and the last, nor behind a backslash, also with time marks after it: there
 * the page may show a reference as it is written.
 */
const outcomeLine = (text: string): string => {
  const line = lineOf(text).replace(COMMENT, (found) => (found === "<" ? "&#60;" : found));
  if (OPENING.test(line)) return line.replace(OPENING, references);
  if (!OPENING.test(line.replace(TIME_MARKS, ""))) return line;
  return line.replace(LEAD, (_lead, before: string, mark: string) => before + references(mark));
};

// The fixed words come from a frame table (FrameTexts); without one the renderers write English.
export const { ENGLISH_FRAME } = pipelineText;
export type FrameTexts = pipelineText.FrameTexts;
const { frameLabelled, frameSourceLine } = pipelineText;

/** The word of each kind of mention in the table; a kind outside this list is printed as it is. */
const MENTION_KINDS: Readonly<Record<string, keyof FrameTexts>> = Object.freeze({
  company: "mentionCompany", deal: "mentionDeal", person: "mentionPerson", project: "mentionProject",
  document: "mentionDocument", other: "mentionOther",
});
/** The English heading of the actions section. */
export const ACTIONS_HEADING = `## ${ENGLISH_FRAME.actions}`;

/**
 * Markdown of a `summary` record in the words of `texts`. An empty section holds the line `nothing` of the table
 * ("nothing recorded"), so an agent sees there is nothing to look for.
 */
export function renderSummary(
  data: SummaryData, options: RenderSummaryOptions, texts: FrameTexts = ENGLISH_FRAME,
): string {
  const { title, dateLabel, transcriptPath } = options, nothing = `- ${texts.nothing}`;
  const lines: string[] = [`# ${frameLabelled(texts, texts.summary, `${title} (${dateLabel})`)}`, ""];
  if (transcriptPath) lines.push(frameSourceLine(texts, transcriptPath), "");
  lines.push(`## ${texts.outcome}`, "", outcomeLine(req(data, "headline")), "");

  lines.push(`## ${texts.topics}`, "");
  if (pyTruthy(data.topics)) {
    for (const tp of data.topics as SummaryTopic[]) {
      const span = timeLink(req(tp, "time_from")) + (tp.time_to ? `–${tp.time_to}` : "");
      lines.push(`- **${lineOf(req(tp, "title"))}** ${span}: ${lineOf(req(tp, "summary"))}`);
    }
  } else {
    lines.push(nothing);
  }
  lines.push("");

  const points = (items: SummaryPoint[] | undefined): string[] => {
    const out = (items ?? []).map((d) => `- ${lineOf(req(d, "text"))} ${timeLink(req(d, "time_from"))}`);
    return out.length ? out : [nothing];
  };

  lines.push(`## ${texts.decisions}`, "", ...points(data.decisions), "");

  lines.push(`## ${texts.actions}`, "");
  const acts = (data.actions ?? []).map((a) => {
    const who = a.owner ? ` — ${oneLine(a.owner)}` : "";
    const due = a.due ? `, ${frameLabelled(texts, texts.dueInline, oneLine(a.due))}` : "";
    return `- ${lineOf(req(a, "text"))}${who}${due} ${timeLink(req(a, "time_from"))}`;
  });
  lines.push(...(acts.length ? acts : [nothing]), "");

  lines.push(`## ${texts.questions}`, "", ...points(data.questions_risks), "");

  lines.push(`## ${texts.mentions}`, "");
  if (pyTruthy(data.mentions)) {
    const byKind = new Map<string, string[]>();
    for (const m of data.mentions as SummaryMention[]) {
      const kind = oneLine(req(m, "kind"));
      const text = oneLine(req(m, "text"));
      let items = byKind.get(kind);
      if (!items) byKind.set(kind, (items = []));
      if (!items.includes(text)) items.push(text);
    }
    for (const [kind, items] of byKind) {
      const word = Object.hasOwn(MENTION_KINDS, kind) ? texts[MENTION_KINDS[kind]!] : kind;
      lines.push(`- ${frameLabelled(texts, word, items.join(", "))}`);
    }
  } else {
    lines.push(nothing);
  }
  lines.push("");
  if (data.notes) lines.push(`## ${texts.notes}`, "", pyStrip(data.notes), "");
  return pyRstrip(lines.join("\n")) + "\n";
}

export type RenderableEvent = pipelineText.RenderableEvent;
export const { renderEvent, eventTimeLabel, actorsLabel } = pipelineText;

// ---------------------------------------------------------------- the actions section built from the action cards

export interface ActionCard { title: string | null; actors?: readonly unknown[] | null; due?: unknown; time_from?: number | null }

/**
 * Lines of the summary's actions section from the action cards of a meeting, written as in renderSummary, in the words
 * of `texts`: "- text — who, due date: … [mm:ss](#t-sec)". Ordered by time, cards without a time last, equal times as
 * given; no lines — "nothing recorded".
 */
export function summaryActionLines(cards: readonly ActionCard[], texts: FrameTexts = ENGLISH_FRAME): string[] {
  const order = cards.map((c, i) => ({ c, i })).sort((a, b) => {
    const ta = a.c.time_from ?? null, tb = b.c.time_from ?? null;
    if ((ta === null) !== (tb === null)) return ta === null ? 1 : -1;
    return (ta ?? 0) - (tb ?? 0) || a.i - b.i;
  });
  const out: string[] = [];
  for (const { c } of order) {
    const title = lineOf(c.title ?? "");
    if (!title) continue;
    const actors = (c.actors ?? []).map((a) => lineOf(String(a))).filter(Boolean);
    const who = actors.length ? ` — ${actors.join(", ")}` : "";
    const dueText = typeof c.due === "string" ? lineOf(c.due) : "";
    const due = dueText ? `, ${frameLabelled(texts, texts.dueInline, dueText)}` : "";
    const mark = typeof c.time_from === "number" ? ` [${eventTimeLabel(c.time_from)}](#t-${Math.trunc(c.time_from)})` : "";
    out.push(`- ${title}${who}${due}${mark}`);
  }
  return out.length ? out : [`- ${texts.nothing}`];
}

/**
 * The summary with `lines` in place of what follows the first line that is the actions heading of `texts`, up to the
 * next line break followed by "## " (or to the end). Without such a line, or a line break after it, unchanged.
 */
export function replaceActionsSection(
  md: string, lines: readonly string[], texts: FrameTexts = ENGLISH_FRAME,
): string {
  const marker = `## ${texts.actions}\n`;
  let head = md.indexOf(marker);
  if (head > 0 && md[head - 1] !== "\n") {
    const lineBreak = md.indexOf(`\n${marker}`, head);
    head = lineBreak < 0 ? -1 : lineBreak + 1;
  }
  if (head < 0) return md;
  const body = head + marker.length;
  const next = md.indexOf("\n## ", body);
  const tail = next >= 0 ? md.slice(next + 1) : "";
  return md.slice(0, body) + "\n" + lines.join("\n") + "\n" + (tail ? "\n" + tail : "");
}
