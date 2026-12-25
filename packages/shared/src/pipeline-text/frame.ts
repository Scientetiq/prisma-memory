// The fixed words of the records the pipeline writes about a meeting: the headings and lines of its summary and the
// labels of its cards. The renderers take one table; English is the default. The tables of the other interface
// languages are built from the message table shared.record-frame (packages/shared/src/record-frame.ts); this folder
// holds only the shape, the English words and the two template fillers, and imports nothing outside it.

export interface FrameTexts {
  /** Template of a labelled line: `{label}` and `{value}`. */
  readonly labelled: string;
  readonly summary: string;
  /** Title of a meeting without a title. */
  readonly meeting: string;
  readonly outcome: string;
  readonly topics: string;
  readonly decisions: string;
  readonly actions: string;
  readonly questions: string;
  readonly mentions: string;
  readonly notes: string;
  /** The line of an empty section, without its "- ". */
  readonly nothing: string;
  /** Label of the due date inside an action line. */
  readonly dueInline: string;
  readonly mentionCompany: string;
  readonly mentionDeal: string;
  readonly mentionPerson: string;
  readonly mentionProject: string;
  readonly mentionDocument: string;
  readonly mentionOther: string;
  readonly kindDecision: string;
  readonly kindAction: string;
  readonly kindQuestionRisk: string;
  readonly kindFact: string;
  readonly rationale: string;
  readonly alternatives: string;
  /** Label of the due date of a card. */
  readonly due: string;
  readonly participants: string;
  readonly whoDecided: string;
  readonly whoDoesIt: string;
  readonly whoSaidIt: string;
  /** The line naming the transcript: `{path}` inside back-ticks. */
  readonly sourceLine: string;
}

/** The English words: the default of the renderers. */
export const ENGLISH_FRAME: FrameTexts = Object.freeze({
  labelled: "{label}: {value}",
  summary: "Summary",
  meeting: "Meeting",
  outcome: "Outcome",
  topics: "Topics discussed",
  decisions: "Decisions",
  actions: "Actions and agreements",
  questions: "Open questions and risks",
  mentions: "Companies, projects and documents mentioned",
  notes: "Notes on the source",
  nothing: "nothing recorded",
  dueInline: "due date",
  mentionCompany: "companies",
  mentionDeal: "deals",
  mentionPerson: "people",
  mentionProject: "projects",
  mentionDocument: "documents",
  mentionOther: "other",
  kindDecision: "Decision",
  kindAction: "Action",
  kindQuestionRisk: "Question / risk",
  kindFact: "Fact",
  rationale: "Rationale",
  alternatives: "Rejected alternatives",
  due: "Due date",
  participants: "Participants",
  whoDecided: "Who decided",
  whoDoesIt: "Who does it",
  whoSaidIt: "Who said it",
  sourceLine: "Source: transcript `{path}`; the time marks link to its fragments.",
});

/**
 * The template `labelled` of a table with `{label}` and `{value}` filled in one pass by name: a label or value that
 * itself holds `{label}`, `{value}`, `$&` or `$1` is written as it is.
 */
export function frameLabelled(texts: FrameTexts, label: string, value: string): string {
  return texts.labelled.replace(/\{(label|value)\}/g, (_, name: string) => (name === "label" ? label : value));
}

/** The source line of a table with `{path}` filled in one pass: a path holding `{path}` or `$&` is written as it is. */
export function frameSourceLine(texts: FrameTexts, path: string): string {
  return texts.sourceLine.replace(/\{path\}/g, () => path);
}
