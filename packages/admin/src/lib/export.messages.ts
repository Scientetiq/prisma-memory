// Texts of the space export in the workplace, in the reader's language: the area catalogue messages/ws-export (en.ts is
// the source). Flat ids with {placeholders}, no concatenation in JSX.
import { EXPORT_MESSAGES as TEXT } from "../messages/ws-export";
import type * as en from "../messages/ws-export/en";

export { EXPORT_MESSAGES } from "../messages/ws-export/en";
export type ExportMessageId = keyof typeof en.EXPORT_MESSAGES;

/** A text by id with its {placeholders} filled in; a placeholder without a value stays as it is. */
export function exportText(id: ExportMessageId, vars: Record<string, string | number> = {}): string {
  return TEXT[id].replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
