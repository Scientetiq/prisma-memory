// Texts of the morning note card on the Overview, in the reader's language: the area catalogue
// messages/ws-morning-note (en.ts is the source; another language is one more file there). The counting phrases are the
// e-mail's own words (@memory/shared morning-note-text.ts — the panel image is built without packages/shared, so they are
// copied in en.ts; a parity test compares the two). Slots in braces are filled by mnText(); a slot value is inserted as
// is, never as a pattern.
import { cardText } from "../messages/ws-morning-note";
import type * as en from "../messages/ws-morning-note/en";

/** The English source of the card's texts (tests and the parity check with the e-mail read it). */
export { cardText as MORNING_NOTE_CARD_MESSAGES } from "../messages/ws-morning-note/en";
export type MorningNoteCardMessage = keyof typeof en.cardText;

// numbers are written as the e-mail writes them (plain digits): the card and the e-mail must read the same
const fill = (s: string, p: Record<string, string | number>): string =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => (Object.hasOwn(p, k) ? String(p[k]) : ""));

/** One message in the reader's language: a plural one (a function of the count in each language file) takes `n`. */
export function mnText(id: MorningNoteCardMessage, p: Record<string, string | number> = {}): string {
  const m = cardText[id] as string | ((n: number) => string);
  return fill(typeof m === "string" ? m : m(typeof p.n === "number" ? p.n : 0), p);
}
