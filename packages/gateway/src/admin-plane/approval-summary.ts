// The summary of a second-signature request: written once, stored in English (admin_approvals.summary, unchanged form),
// and shown to everyone exactly as stored — the list, the sign and execute confirmations, the 202 answer, a key, the
// alert. The producers take their English from the table messages/approval-summary.ts (summaryEn), byte for byte the
// English of before. The table's translations are not rendered in 0.2: part of a summary is chosen by the requester (a
// service name, a setting value), and no reading of free text can tell those words from the frame, so a second
// administrator reads what was recorded. Rendering in the reader's language needs the summary stored as structure.
import { t, type Message } from "@memory/i18n";
import { APPROVAL_SUMMARY as S } from "../messages/approval-summary.ts";

type Key = keyof typeof S;
type Slots = Record<string, string>;
const msg = (k: Key): Message<Slots> => S[k] as unknown as Message<Slots>;

/** The English of an entry with its slots filled (the stored form). */
export const summaryEn = (k: Key, slots: Slots = {}): string => t("en", msg(k), slots);

/** The key of the title of a condition or a route id. */
export const titleKey = (id: string): Key | null => {
  const k = `title_${id.replace(/\./g, "_")}`;
  return Object.hasOwn(S, k) ? (k as Key) : null;
};
