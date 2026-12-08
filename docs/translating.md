# Translating the interface

This page explains how to add a language to the Prisma Memory interface or improve an existing translation. The
interface has English, Russian, German, Spanish and French. English is the source: every other language falls back
to it, text by text.

## What a language is made of

| Part | Where | What it holds |
| --- | --- | --- |
| Registry row | [`contracts/i18n/languages.json`](../contracts/i18n/languages.json) | The code, the name in the language itself, the Intl tag for numbers and dates, and the plural categories |
| Panel catalogues | `packages/admin/src/messages/<area>/<code>.ts` | The texts of the administrator panel and the workspace, one file per area and language |
| Server texts | `packages/<package>/src/messages/<code>/<table>.ts` | E-mails, alerts, panel checks and refusals that the server writes for people; English and Russian sit in the table `messages/<table>.ts` itself, every other language in an overlay file of the same name |
| Code texts | `contracts/locales/<code>/audit-codes.json`, `error-codes.json` | The titles and hints of log events and the texts of refusal codes, keyed by code; the English source catalogues are `contracts/edge/audit-codes.json` and `error-codes.json`, and every other language, Russian included, has its own overlay file |
| Setting labels | `packages/admin/src/messages/setting-labels/<code>.ts` | The names of settings on the settings pages |
| Sign-in pages of the external server | `packages/edge-auth/src/messages/pages/<page>.ts` | The texts of the external server's sign-in, consent and account pages, one file per page (`common.ts` for what they share) with every language side by side; a key a language leaves out is shown in English. The pages offer the languages of `PAGE_LANGS` in `packages/edge-auth/src/pages/catalog.ts` |

## Add a language

1. **Add the registry row.** Append an entry to `contracts/i18n/languages.json`:

   ```json
   { "code": "nl", "name": "Nederlands", "intl": "nl-NL", "plural": ["one", "other"] }
   ```

   `code` is the two- or three-letter language code. `name` is the name of the language in that language, as the
   switch shows it. `intl` is the tag that formats numbers and dates. `plural` lists the categories that
   `Intl.PluralRules` gives for the language.

2. **Add the plural rule.** The function `categoryOf` in `packages/i18n/src/core.ts` gives the plural category of a
   number for each language, without `Intl`. Add a case when the language does not follow the English rule (one for
   exactly 1). The categories of the registry row must be those of `Intl.PluralRules` for the tag:
   `node -e 'console.log(new Intl.PluralRules("nl-NL").resolvedOptions().pluralCategories)'` prints them.

3. **Regenerate.** Run `node tools/i18n/gen-languages.mjs`. It rewrites the language list in both copies of the core,
   the cookie list of the panel and the language tables. `node tools/i18n/gen-languages.mjs --check` reports files
   that are out of date. The REST contract lists the language codes in the schema `UiLocale`
   (`contracts/openapi-ingest.yaml`); add the new code there too.

4. **Translate the catalogues.** Copy an area's `en.ts` to `<code>.ts` next to it and translate the texts. Keep the
   keys, the placeholders such as `{count}` and `{name}`, and the shape of each entry. Plural texts use
   `pluralOf(lang, n, { one, other, few?, many? })` with the forms of the registry row. An area without a file of the
   language is shown in English, so a translation can grow area by area. Start with
   `packages/admin/src/messages/language/<code>.ts`: its `name` must equal the registry name.

5. **Translate the server texts.** For each table in `packages/shared/src/messages/` and
   `packages/gateway/src/messages/`, write `<code>/<table>.ts` next to it with the keys you translate, as the German
   files do; a key left out is shown in English. Then run `node packages/shared/scripts/gen-message-overlays.mjs`,
   which lists the overlay files for the server. The code texts go to `contracts/locales/<code>/`, keyed by code.

6. **Wire and check.** Run `node tools/i18n/wire-catalogs.mjs` to connect the new files to each area's index, then
   `node tools/i18n/check-catalogs.mjs` to compare every text with English: missing and extra keys, placeholders and
   plural forms. A function parameter named `product` carries the name of the system: your text may leave it out
   when the sentence reads better without it, as a name cannot always follow a preposition. Every other parameter
   must appear. `node tools/i18n/coverage.mjs` shows how much of the interface the language covers.
   `node tools/i18n/check-sources.mjs` lists, per file and key, the server texts and overlays still missing for each
   language and every Russian text that is still a copy of the English one.

7. **Offer it.** A registered language is offered by default. Administrators can limit the switch with the setting
   `locale.languages` and make it the installation language with `locale.language`; see
   [Configuration](configuration.md#language-and-time-zone).

## What stays English

- Texts for agents: MCP tool descriptions and instructions are English, with a Russian copy chosen by
  `locale.mcp_language`.
- Error codes themselves, API field names, setting keys, log lines and the server's own diagnostics.
- Texts that the server still writes in English only. `tools/i18n/sources.json` lists them per file (`pending`), with
  the few that stay English on purpose and why (`stays_english`); the number per file may only go down.
- Any text that has no translation in the chosen language.

## Check your work

- Run `pnpm i18n:check`. It fails when a file is not wired, when a translation has an error (a missing key, a lost
  placeholder, a wrong plural form) and when new English text appears outside the language mechanisms; the texts that
  still wait for a translator are printed as warnings. `pnpm i18n:check:release` turns those warnings into errors, as
  a release does.
- Run `node tools/i18n/gen-languages.mjs --check` and `node packages/shared/scripts/gen-message-overlays.mjs --check`
  after adding a language or an overlay file.
- Open the panel, pick the language in the switch at the foot of the menu, and look through the pages you translated.
  German and French texts are often longer than English: look for cut-off labels and wrapped buttons.
