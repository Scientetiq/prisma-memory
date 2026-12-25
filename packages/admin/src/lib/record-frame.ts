// What the panel recognises of the fixed words of a meeting's summary: the due date of an action. The server writes
// these words in one of five languages and a record keeps the words it was written with, so all five are read here,
// whatever the language of the person looking. A line of the actions section is read with the due label of the heading
// above it.
import { frameWords, type PanelFrameWords } from "../messages/record-frame";

export interface FramePatterns {
  /**
   * By the actions heading of a summary, trimmed and in lower case, as the page compares headings: the due date of a
   * line under that heading, in the first group: "…, due date: X [05:00](#t-300)". A heading has the due label of
   * its own language alone: under it the label of another language is part of what the action says.
   */
  readonly actionDue: ReadonlyMap<string, RegExp>;
}

/** A text as a pattern: every character stands for itself, a space (the no-break one too) for any white space. */
const words = (text: string): string =>
  text.split(/\s/u).map((part) => part.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("\\s");
const anyOf = (parts: readonly string[]): string => `(?:${[...new Set(parts)].join("|")})`;
/** The start of a labelled line up to its value: "Summary: ", in French "Compte rendu : " with a no-break space. */
const lead = (table: PanelFrameWords, label: string): string =>
  words(table.labelled.slice(0, table.labelled.indexOf("{value}")).replace("{label}", () => label));

let built: FramePatterns | null = null;

/** The patterns of the five languages, built on the first use and kept: nothing of a catalogue is read at load. */
export function framePatterns(): FramePatterns {
  if (built) return built;
  const { en, ...others } = frameWords;
  const tables: readonly PanelFrameWords[] = [en, ...Object.values(others)];
  // Two languages with one actions heading would share its entry, with the labels of both.
  const dueLabels = new Map<string, string[]>();
  for (const t of tables) {
    const heading = t.actions.trim().toLowerCase();
    dueLabels.set(heading, [...(dueLabels.get(heading) ?? []), lead(t, t.dueInline)]);
  }
  built = {
    actionDue: new Map([...dueLabels].map(([heading, labels]) => [heading, new RegExp(
      `, ${anyOf(labels)}(.+?)(?:\\s+\\[[^\\]]*\\](?:\\([^)]*\\))?)?\\s*$`, "u")])),
  };
  return built;
}
