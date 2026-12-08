// Texts of "What my agent sees" and of the plan op `open` (bulk "show to agents"), in the reader's language: the area
// catalogue messages/ws-agent-view (en.ts is the source). Slots in braces are filled by avText(); a slot value
// is inserted as is, never as a pattern. Number words ("1 record", "3 records") come from countOf(). It lives in lib/, not next
// to the page, because the plans library and the plan page use the op `open` texts too.
// numbers through the panel formatter: grouping of the current locale, as every count of the panel
import { formatCount } from "../i18n/format";
import { AGENT_VIEW_MESSAGES as TEXT, COUNT_WORDS } from "../messages/ws-agent-view";
import type * as en from "../messages/ws-agent-view/en";

export { AGENT_VIEW_MESSAGES } from "../messages/ws-agent-view/en";
export type AgentViewMessage = keyof typeof en.AGENT_VIEW_MESSAGES;

/** The text of a message with its slots filled in. */
export const avText = (id: AgentViewMessage, slots: Record<string, string | number> = {}): string =>
  TEXT[id].replace(/\{([a-z]+)\}/g, (m, k: string) => (k in slots ? String(slots[k]) : m));

/** Number words in the reader's language: "1 record", "3 records", "1,200 documents". */
export type CountWord = keyof typeof en.COUNT_WORDS;
export const countOf = (n: number, word: CountWord): string => `${formatCount(n)} ${COUNT_WORDS[word](n)}`;
/** A record type in a count; an unknown type is counted as records (a new type of the gateway must not break the page). */
export const typeCount = (type: string, n: number): string => countOf(n, Object.hasOwn(COUNT_WORDS, type) && type !== "record" && type !== "person" ? type as CountWord : "record");
export const formatNumber = (n: number): string => formatCount(n);
