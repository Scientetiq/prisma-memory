// Overlays of the typed message tables: the texts of one table in one more interface language, kept in a file of their
// own next to the table (messages/<lang>/<table>.ts) so that a translation never edits the English/Russian source.
// A table file defines its messages with the defineMessages of its package's messages/define.ts; that function merges
// the overlays listed in the generated messages/overlays.gen.ts (packages/shared/scripts/gen-message-overlays.mjs) into
// the table before the core freezes it, so t / tr / trInstance find the language like any inline text. A key an overlay
// lacks, an empty text, or a language without an overlay renders the English text.
import {
  defineMessages as defineCore,
  LOCALES,
  plural,
  TABLE_LOCALES,
  type ExtraLocale,
  type Message,
  type ParamsOf,
  type PluralMessage,
  type Table,
} from "@memory/i18n";

/** A language an overlay may give: every registered language except the two every table carries inline. */
export type OverlayLocale = ExtraLocale;

/** The overlay languages, in the order of the registry. */
export const OVERLAY_LOCALES: readonly OverlayLocale[] = Object.freeze(
  LOCALES.filter((l): l is OverlayLocale => !(TABLE_LOCALES as readonly string[]).includes(l)),
);

declare const SOURCE: unique symbol;

/**
 * The messages of one table as defineMessages of this module returns them: each message also carries, for the type
 * checker only, the table it was defined from (overlays are typed by it). Messages of one table stay assignable to each
 * other whenever their parameters are.
 */
export type SourcedMessageSet<T extends Table> = { readonly [K in keyof T]: Message<ParamsOf<T[K]>> & { readonly [SOURCE]?: T } };

/** The texts of one table in one language, as an overlay file gives them (plural forms already wrapped). */
export type Overlay = Readonly<Record<string, string | PluralMessage>>;

/** Every overlay of a package: table namespace → language → texts. Written by the generator. */
export type Overlays = Readonly<Record<string, Readonly<Partial<Record<OverlayLocale, Overlay>>>>>;

// ------------------------------------------------------------------------------------------------------------- typing

type Upper = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M" | "N" | "O" | "P" | "Q" | "R" | "S" | "T"
  | "U" | "V" | "W" | "X" | "Y" | "Z";
type NameHead = Upper | Lowercase<Upper> | "_";
type NameChar = NameHead | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type NameTail<S extends string> = S extends "" ? true : S extends `${infer C}${infer R}` ? (C extends NameChar ? NameTail<R> : false) : false;
type IsName<S extends string> = S extends `${infer C}${infer R}` ? (C extends NameHead ? NameTail<R> : false) : false;

/** Placeholder names of a text, by the rule of the substitution: {name} with name = [A-Za-z_][A-Za-z0-9_]*. */
type NamesIn<S extends string, Acc extends string = never> =
  S extends `${string}{${infer Body}}${infer Rest}`
    ? Body extends `${string}{${infer Inner}`
      ? NamesIn<`{${Inner}}${Rest}`, Acc>
      : NamesIn<Rest, Acc | (IsName<Body> extends true ? Body : never)>
    : Acc;

type FormNames<F> = { [K in keyof F]-?: NonNullable<F[K]> extends string ? NamesIn<NonNullable<F[K]>> : never }[keyof F];
type TextNames<T> = T extends string ? NamesIn<T> : T extends PluralMessage<infer F> ? FormNames<F> : T extends object ? FormNames<T> : never;

/** The table behind a message set (never for anything else). */
type TableOf<S> = S[keyof S] extends { readonly [SOURCE]?: infer T } ? NonNullable<T> : never;
/** The English text of the key K of the set S. */
type EnOf<S, K> = K extends keyof TableOf<S> ? (TableOf<S>[K] extends { readonly en: infer T } ? T : never) : never;

/** Forms of a plural text in an overlay language: one and other. */
export interface OverlayPlural { readonly one: string; readonly other: string }

/** What an overlay gives for one key: a text, or { one, other } when the English text is plural. */
type OverlayText<E> = E extends PluralMessage ? OverlayPlural : string;

/** The shape of an overlay of the table set S: any subset of its keys. */
export type OverlayShape<S> = { readonly [K in keyof S]?: OverlayText<EnOf<S, K>> };

type Reserved = "product" | "org";
type ExtraNames<O, S, K> = Exclude<TextNames<O>, TextNames<EnOf<S, K>> | Reserved>;

/** Refusals the shape alone cannot express: a key the table does not have, a placeholder the English text lacks. */
type OverlayCheck<S, O> =
  & { readonly [K in Exclude<keyof O, keyof S>]: `${K & string} is not a key of this table` }
  & { readonly [K in keyof O & keyof S as [ExtraNames<O[K], S, K>] extends [never] ? never : K]:
      `uses a placeholder the English text lacks: ${ExtraNames<O[K], S, K> & string}` };

// ------------------------------------------------------------------------------------------------------------ runtime

const isText = (v: unknown): v is string => typeof v === "string" && v !== "";

const isPluralForms = (v: unknown): v is OverlayPlural =>
  typeof v === "object" && v !== null && !Array.isArray(v) && isText((v as OverlayPlural).other);

/**
 * The overlay of one table in one language, typed by the table's message set:
 *
 *   import type { M } from "../upload-limits.ts";
 *   export default overlay<typeof M>()({ mib: "{n} MiB" });
 *
 * The compiler refuses a key the table lacks, a plain text where the English text is plural (and the reverse), and a
 * placeholder the English text does not have. Plural texts are written { one, other }.
 */
export function overlay<S>(): <const O extends OverlayShape<S>>(texts: O & OverlayCheck<S, O>) => Overlay {
  return (texts) => {
    const out: Record<string, string | PluralMessage> = {};
    for (const [key, v] of Object.entries(texts as Readonly<Record<string, unknown>>)) {
      if (isText(v)) out[key] = v;
      else if (isPluralForms(v)) out[key] = plural(isText(v.one) ? { one: v.one, other: v.other } : { other: v.other });
    }
    return Object.freeze(out);
  };
}

const usable = (v: unknown): v is string | PluralMessage =>
  isText(v) || (typeof v === "object" && v !== null && Object.hasOwn(v, "plural") && isPluralForms((v as PluralMessage).plural));

/**
 * Merge the overlays of the table ns into table: a language an entry does not carry inline takes the overlay's text of
 * that key. Keys the table lacks, empty or malformed texts, and a text whose kind (plain or plural) differs from the
 * English one are ignored. Pure; the table is not changed.
 */
export function mergeOverlays(ns: string, table: Table, overlays: Overlays): Table {
  const byLang = Object.hasOwn(overlays, ns) ? overlays[ns] : undefined;
  if (byLang === undefined) return table;
  const out: Record<string, Table[string]> = {};
  for (const name of Object.keys(table)) {
    const entry: Record<string, unknown> = { ...table[name] };
    for (const loc of OVERLAY_LOCALES) {
      const texts = Object.hasOwn(byLang, loc) ? byLang[loc] : undefined;
      if (texts === undefined || Object.hasOwn(entry, loc) || !Object.hasOwn(texts, name)) continue;
      const v = texts[name];
      if (usable(v) && (typeof v === "string") === (typeof entry.en === "string")) entry[loc] = v;
    }
    out[name] = entry as Table[string];
  }
  return out;
}

/** The arguments the core's defineMessages checks a table with (placeholders of every language, registered keys). */
type CoreChecked<T extends Table> = Parameters<typeof defineCore<T>>[1];

/** The defineMessages of a package: the core's (same checks of the inline texts), with that package's overlays merged in. */
export type DefineMessages = <const T extends Table>(ns: string, table: CoreChecked<T>) => SourcedMessageSet<T>;

/** Make the defineMessages of a package from its generated overlay list. */
export function messageDefiner(overlays: Overlays): DefineMessages {
  return ((ns: string, table: Table) => defineCore(ns, mergeOverlays(ns, table, overlays) as never)) as DefineMessages;
}
