// A record of texts read by key whose every value is rendered when it is read, in the language of the current request
// (tr): a lookup table keeps its shape (`TEXTS[code]`) while its texts come from a message table. Only parameterless
// messages: a text with placeholders is rendered by tr at its use.
import type { Message } from "@memory/i18n";
import { tr } from "@memory/i18n/context";

export function lazyTexts<K extends string>(table: { readonly [P in K]: Message<any> }, keys: readonly K[]): Readonly<Record<K, string>> {
  const out = {} as Record<K, string>;
  for (const k of keys) Object.defineProperty(out, k, { enumerable: true, get: () => tr(table[k]) });
  return Object.freeze(out);
}
