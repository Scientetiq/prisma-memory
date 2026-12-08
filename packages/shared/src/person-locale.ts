// A person's own interface language: chosen in the language switch of the workspace or the panel and kept with the person
// (people.attrs, key ui_language). E-mail and notifications addressed to ONE person are rendered in it while the
// installation still offers it (locale.languages); otherwise, and for mail to groups and mailboxes, in the language of
// the installation (locale.language). REST answers do not use it: they follow Accept-Language (locale.ts).
import { isLocale, type Locale } from "@memory/i18n";
import { instanceLocale } from "@memory/i18n/context";
import { offeredLocalesOf } from "./locale.ts";

interface SettingsLike { get<T>(path: string, fallback: T): T }
type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: any[]; rowCount?: number | null }> };

/** The key of people.attrs that holds the person's language. */
export const PERSON_LANGUAGE_ATTR = "ui_language";

/**
 * The languages the installation offers (locale.languages): the listed registered codes plus English and the installation
 * language; no row, not a list, or no known code besides English — every registered language.
 */
export function personLanguagesOffered(settings: SettingsLike): readonly Locale[] {
  return offeredLocalesOf(settings);
}

/**
 * The language for mail to one person: the saved choice when it is a registered and offered language, else the
 * installation's (instanceLocale: the language each process registered at start from locale.language).
 */
export function personLocaleOf(settings: SettingsLike, saved: unknown): Locale {
  return isLocale(saved) && personLanguagesOffered(settings).includes(saved) ? saved : instanceLocale();
}

/** Whether a value may be saved as a person's language now: a registered language the installation offers. */
export function personLanguageAllowed(settings: SettingsLike, value: unknown): value is Locale {
  return isLocale(value) && personLanguagesOffered(settings).includes(value);
}

/** The saved language of a person (raw, as stored), or null when none is saved or the person is unknown. */
export async function savedPersonLanguage(q: Queryable, instanceId: string, personId: string): Promise<string | null> {
  const r = await q.query(`SELECT attrs->>'${PERSON_LANGUAGE_ATTR}' AS lang FROM people WHERE id = $1 AND instance_id = $2`, [personId, instanceId]);
  const v = r.rows[0]?.lang;
  return typeof v === "string" && v !== "" ? v : null;
}

/** Save (a language) or clear (null) a person's language; true when the person exists. */
export async function setPersonLanguage(q: Queryable, instanceId: string, personId: string, language: Locale | null): Promise<boolean> {
  const r = language === null
    ? await q.query(`UPDATE people SET attrs = attrs - '${PERSON_LANGUAGE_ATTR}' WHERE id = $1 AND instance_id = $2`, [personId, instanceId])
    : await q.query(`UPDATE people SET attrs = jsonb_set(attrs, '{${PERSON_LANGUAGE_ATTR}}', to_jsonb($3::text)) WHERE id = $1 AND instance_id = $2`,
      [personId, instanceId, language]);
  return (r.rowCount ?? 0) > 0;
}

/**
 * The mail language of each of the given people, by login (as written in people.login) and by person id: their own
 * language when saved and offered, else the installation's. Logins and ids that match nobody get the installation's.
 * One query; an empty list makes none. A failed query is not fatal to the mail: everyone gets the installation's.
 */
export async function recipientLocales(q: Queryable, instanceId: string, settings: SettingsLike,
                                       who: { logins?: readonly string[]; ids?: readonly string[] }): Promise<(key: string) => Locale> {
  const logins = [...new Set(who.logins ?? [])], ids = [...new Set(who.ids ?? [])];
  const saved = new Map<string, unknown>();
  if (logins.length || ids.length) {
    try {
      const r = await q.query(
        `SELECT id::text AS id, login, attrs->>'${PERSON_LANGUAGE_ATTR}' AS lang FROM people
          WHERE instance_id = $1 AND (login = ANY($2::text[]) OR id::text = ANY($3::text[]))`, [instanceId, logins, ids]);
      for (const row of r.rows ?? []) {
        if (typeof row?.lang !== "string") continue;
        if (typeof row.id === "string") saved.set(row.id, row.lang);
        if (typeof row.login === "string") saved.set(row.login, row.lang);
      }
    } catch {
      saved.clear();
    }
  }
  return (key: string) => personLocaleOf(settings, saved.get(key));
}

/** The mail language of one person, by login or id (see recipientLocales). */
export async function recipientLocale(q: Queryable, instanceId: string, settings: SettingsLike, who: { login?: string; id?: string }): Promise<Locale> {
  const of = await recipientLocales(q, instanceId, settings, { logins: who.login ? [who.login] : [], ids: who.id ? [who.id] : [] });
  return of(who.id ?? who.login ?? "");
}
