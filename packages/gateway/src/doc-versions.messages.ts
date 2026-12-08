// User-visible texts of document versions, in the reader's language (table messages/doc-versions.ts). No text is
// built by concatenating words in other modules.
import { t, type Locale, type Message } from "@memory/i18n";
import { currentLocale } from "@memory/i18n/context";
import { DOC_VERSION } from "./messages/doc-versions.ts";

export type DocVersionTextId = keyof typeof DOC_VERSION;

/** A text with its `{name}` slots filled in. Unknown slots stay as they are. */
export function docVersionText(id: DocVersionTextId, params: Record<string, string | number> = {}): string {
  return t(currentLocale(), DOC_VERSION[id] as unknown as Message<Record<string, string | number>>, params);
}

/** The same text in a given language (a text that joins an answer built for a known caller). */
export function docVersionTextIn(lang: Locale, id: DocVersionTextId, params: Record<string, string | number> = {}): string {
  return t(lang, DOC_VERSION[id] as unknown as Message<Record<string, string | number>>, params);
}
