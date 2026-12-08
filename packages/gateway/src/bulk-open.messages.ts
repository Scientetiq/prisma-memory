// Texts of bulk "show to agents", in the reader's language (table messages/bulk-open.ts). Slots: {n} — a number,
// {fields} — the names of refused body fields. No tool names: these answers go to the workspace, not to an agent.
import type { Message } from "@memory/i18n";
import { tr } from "@memory/i18n/context";
import { BULK_OPEN } from "./messages/bulk-open.ts";

export type BulkOpenMessage = keyof typeof BULK_OPEN;
type Slots = Partial<Record<"n" | "fields", string>>;

/** The text of a message with its slots filled in (a slot value is inserted as is, never as a pattern). */
export const bulkOpenText = (id: BulkOpenMessage, slots: Slots = {}): string =>
  tr(BULK_OPEN[id] as unknown as Message<Slots>, slots);
