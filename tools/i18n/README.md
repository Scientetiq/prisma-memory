# tools/i18n — interface catalogues

The texts of the web application live in `packages/admin/src/messages/<area>/`: `en.ts` is the source, every other
language has its own `<lang>.ts` with the same constants and keys, and `index.ts` wires the languages together with
`localized({ en: en.X, ru: ru.X, … })`. The languages and their order come from `contracts/i18n/languages.json`; when
that file is absent the tools take en, ru and then every other language that has a file, alphabetically.

| Tool | What it does |
|---|---|
| `wire-catalogs.mjs` | Wires every `<lang>.ts` into its `index.ts` (idempotent); `--check` for CI |
| `check-catalogs.mjs` | Compares every translation with English, key by key; TSV and a summary per language |
| `coverage.mjs` | Coverage per language as Markdown, for the release notes |
| `check-sources.mjs` | Finds English that the server and the web app write outside the language mechanisms, and lists every text still waiting for a translator; `--release` for the release |

Requirements: Node.js 22 or newer and the repository's `esbuild` and `typescript` packages
(`pnpm install --frozen-lockfile --offline`). Every tool takes `--dir <messages dir>` (default: this repository's
`packages/admin/src/messages`) and `--registry <file>|none`. Nothing is written except the `index.ts` files that
`wire-catalogs.mjs` rewrites and the files named with `--out`.

## Adding a language

1. Add the language to `contracts/i18n/languages.json`.
2. Write `<lang>.ts` in each area: copy the constants of `en.ts`, type each as `Messages<typeof en.X>` (as `ru.ts`
   does) and translate the texts. Plural words use `pluralOf(lang, n, forms)` from `../../i18n/core`.
3. `node tools/i18n/wire-catalogs.mjs` — wires the new files.
4. `node tools/i18n/check-catalogs.mjs --lang <lang> --out /tmp/<lang>.tsv` — fix every error, read the warnings.
5. `node tools/i18n/coverage.mjs --lang <lang>` — how much is done.

For CI: `pnpm i18n:check` (wire-catalogs `--check`, check-catalogs `--errors-only --quiet`, check-sources); for a
release, `pnpm i18n:check:release`.

## wire-catalogs.mjs

For every area and every language whose file exists, in registry order:

- `import * as de from "./de";` after the import of the language before it;
- `de: de.X` in every `localized({ en: en.X, … })` call, single-line or multi-line, with or without a cast after it;
- `de: de.P` in every other object literal keyed by language, such as `{ en: en.language.name, ru: ru.language.name }`;
- a line for the language in every language-keyed list: a run of lines right after an English line that equal it with
  `"en"` and `en.` replaced by a language (such as `LANGUAGE_NAMES` in the `language` area);
- `|| v === de.P` in every chain `v === en.P || v === ru.P`.

A file that needs a change but holds anything else that names a language namespace (`localized` with mixed constants,
`ru.X` outside the shapes above) is left as it is and printed as `not wired` with the line and the reason; such a file
is wired by hand. `--check` writes nothing and exits 1 when a file would change or cannot be wired. Language files are
never removed from `index.ts`.

## check-catalogs.mjs

```
node tools/i18n/check-catalogs.mjs [--lang de,fr] [--area common,search] [--errors-only] [--out file.tsv] [--quiet]
```

Each area is bundled with esbuild and imported from memory. If the core does not export `pluralOf` yet, the bundle
gets one built on `Intl.PluralRules`. Functions are called with probe arguments: numbers 0, 1, 2, 5, 21 and 1.5 and
marker strings (`zqxa`, `zqxb`, …). The parameter types are read from `en.ts`; a parameter of an object type is not
probed, and its function is checked for kind and arity only (the summary counts these as "not probed").

TSV columns: `area`, `lang`, `key`, `level`, `rule`, `en`, `text`. A key is the path of the text (`TEXT.title`,
`GROUPS[2].hint`); for a probe it carries the arguments (`TEXT.count(5)`). The summary per language goes to stderr.
Exit code 1 when there is an error, 2 when the tool cannot run.

The area `setting-labels` has an empty `en.ts`: its English source is the table `SETTING_LABELS` of
`packages/admin/src/lib/setting-labels.ts` (read with the TypeScript parser). An overlay may hold any subset of it: a
path or option value that is not in the table is an error (`extra`), a label or option the overlay leaves out is a
warning (`missing`, shown in English), and the text rules apply to every label and option title.

A parameter named `product` carries the name of the system. A translation may leave it out, because some languages
cannot put an arbitrary name after a preposition and say the sentence without it. English must show it, or the
parameter would be dead.

Errors:

| Rule | Meaning |
|---|---|
| `load` | the file cannot be bundled or imported |
| `missing`, `extra` | a constant or key missing from the translation, or not in English |
| `kind` | a different kind: string, function, array, object, plural |
| `length` | an array with a different number of items |
| `plural-forms` | a plural object without `other` or with a form that is no plural category |
| `arity` | a function with a different number of parameters |
| `throws`, `returns` | a function that throws for a probe English answers, or does not return a string (or English's structure) |
| `marker-missing` | a marker string in the English result is not in the translation, except the one passed to a parameter named `product` |
| `product-unused` | an English function has a parameter named `product` and never shows it |
| `number-missing` | 2, 5, 21 or 1.5 in the English result is not in the translation (1.5 may be written `1,5`) |
| `placeholders`, `unbalanced-braces` | different `{name}` placeholders, or a different balance of braces |
| `cyrillic` | a Cyrillic letter in a catalogue of a language not written in Cyrillic |
| `empty` | an empty text where English has one |

Warnings:

| Rule | Meaning |
|---|---|
| `same-as-english` | the text equals English and has more than three letters besides the terms in `same-as-english.txt` |
| `english-words` | a text of 40 letters or more with at least two English function words |
| `length-ratio` | more than 2.5 times English for texts of 25 characters or fewer, more than 1.8 times for longer ones |
| `end-punctuation` | a different final `.`, `:`, `…` or `?` |
| `edge-space`, `double-space` | a different leading or trailing space; a double space English does not have |
| `number-word` | 0 or 1 in the English result is not in the translation (often right: "one record") |
| `typography-fr-space` | French: no no-break space (U+00A0 or U+202F) before `:` `;` `!` `?` |
| `typography-fr-guillemets` | French: no no-break space inside `« »` |
| `typography-quotes` | French or German: more straight `"` than English; German: `“` without `„` |
| `typography-es-inverted` | Spanish: `?` or `!` without the opening `¿` or `¡` |
| `ellipsis` | three dots where English has `…` |

`same-as-english.txt` lists the terms that stay English (the product name, protocol names, units); one per line,
matched without regard to case.

## coverage.mjs

```
node tools/i18n/coverage.mjs [--lang de,es,fr] [--out coverage.md]
```

A table per language (areas with a file, texts covered out of the English total, errors, warnings), then per
language the areas without a file, the files that do not load and the count of each rule. A text is a string, a
function or a plural object of `en.ts`.

## Tests

The tests of these tools and their fixtures stay with the maintainers and are not part of this repository.

## check-sources.mjs

```
node tools/i18n/check-sources.mjs [--release] [--list] [--tighten] [--quiet] [--config <file>] [--root <dir>]
```

Reads `packages/*/src` (without tests, catalogue folders and generated files) with the TypeScript parser and counts,
per file, the English texts handed to a producer of text for people: the `summary` of `raiseAlert`, the title and
detail of a readiness line, the `detail` of an object with a `status`, the `title` of a gate condition, and the
exported object literals holding five or more English texts (a catalogue with one language; an object keyed `en`
and `ru` counts as localized). The JSON catalogues named in the config count the same way. A count above the
allowance of `sources.json` (`pending`) is an error; a count below it is a note, and `--tighten` writes it down.
`stays_english` lists the files the rules skip, each with its reason.

Then it lists the texts waiting for a translator: entries of the server tables and texts of interface areas whose
file starts with `// Not translated yet:` where Russian equals English, overlay keys missing per table and language,
and codes of `contracts/edge/audit-codes.json` and `error-codes.json` without a text in a language. These are
warnings, and errors with `--release`; there is no allow-list for them.

Output: one tab-separated line per finding (`level`, `rule`, `file`, what); `--quiet` prints the errors only. The
summary goes to stderr. Exit code 1 when there is an error, 2 when the tool cannot run.
