import { ENGLISH_FRAME, frameLabelled, type FrameTexts } from "./frame.ts";
import { pyDivmod, pyRstrip } from "./pytext.ts";

export interface RenderableEvent {
  kind: string;
  title: string;
  statement: string;
  quote: string;
  timeFrom: number | null;
  rationale?: string | null;
  alternatives?: readonly string[] | null;
  due?: string | null;
  actors?: readonly string[] | null;
  actorsRole?: string | null;
}

// The word of each event kind in the frame table; a kind outside this list is printed as it is.
const EVENT_KINDS: Readonly<Record<string, keyof FrameTexts>> = Object.freeze({
  decision: "kindDecision", action: "kindAction", question_risk: "kindQuestionRisk", fact: "kindFact",
});

const pad2 = (n: number): string => String(n).padStart(2, "0");

export function eventTimeLabel(sec: number): string {
  const [m, s] = pyDivmod(sec, 60); // int(sec // 60), int(sec % 60)
  const seconds = Math.trunc(s);
  const [hours, minutes] = pyDivmod(Math.trunc(m), 60); // divmod(minutes, 60)
  return hours ? `${hours}:${pad2(minutes)}:${pad2(seconds)}` : `${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Label of the people of an event, in the words of `texts`: with the role `assignee` — who does it (action), who
 * decided (decision), who said it (other); with any other role or none — the participants (the speakers). The role
 * is the caller's: a stage takes it from its prompt header; a correction keeps the stored one, or gives `assignee`
 * when a person supplies people.
 */
export function actorsLabel(
  kind: string | null | undefined, actorsRole?: string | null, texts: FrameTexts = ENGLISH_FRAME,
): string {
  if (actorsRole !== "assignee") return texts.participants;
  return kind === "decision" ? texts.whoDecided : kind === "action" ? texts.whoDoesIt : texts.whoSaidIt;
}

/** Markdown of an `event` record; its labels come from `texts`, the frame table chosen for the record. */
export function renderEvent(ev: RenderableEvent, texts: FrameTexts = ENGLISH_FRAME): string {
  const kindLabel = Object.hasOwn(EVENT_KINDS, ev.kind) ? texts[EVENT_KINDS[ev.kind]!] : ev.kind;
  const lines: string[] = [`# ${ev.title}`, "", `**${kindLabel}.** ${ev.statement}`, ""];
  const label = ev.timeFrom !== null && ev.timeFrom !== undefined ? ` (${eventTimeLabel(ev.timeFrom)})` : "";
  lines.push(`> ${ev.quote}${label}`, "");
  const labelled = (word: string, value: string): void => { lines.push(frameLabelled(texts, word, value), ""); };
  if (ev.rationale) labelled(texts.rationale, ev.rationale);
  if (ev.alternatives && ev.alternatives.length) labelled(texts.alternatives, ev.alternatives.join("; "));
  if (ev.due) labelled(texts.due, ev.due);
  if (ev.actors && ev.actors.length) labelled(actorsLabel(ev.kind, ev.actorsRole, texts), ev.actors.join(", "));
  return pyRstrip(lines.join("\n")) + "\n";
}
