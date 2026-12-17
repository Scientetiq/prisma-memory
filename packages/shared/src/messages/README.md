# Server message tables and their translations

Each `*.ts` file in this folder (and in `packages/gateway/src/messages/`) is one table of texts the server sends to
people: e-mails, refusals, descriptions of settings. A table carries English and Russian inline. Every other registered
interface language (`contracts/i18n/languages.json`) is given by an **overlay**: one file per table and language.

## Translating a table

1. Create `<lang>/<table>.ts` next to the table, for example `de/settings-smtp.ts` for `settings-smtp.ts`. The worked
   pattern is `de/upload-limits.ts`.
2. Give it this shape (an illustration for a table `example.ts`; the name after `typeof` is the table's export, usually
   `M`):

   ```ts
   import { overlay } from "../../i18n-overlay.ts";          // in packages/gateway: "@memory/shared/i18n-overlay"
   import type { M } from "../example.ts";

   export default overlay<typeof M>()({
     title: "Mailserver",
     sent: { one: "{count} Nachricht gesendet", other: "{count} Nachrichten gesendet" },
   });
   ```

   - Keys are the keys of the table; any subset. A key you leave out (or leave as `""`) is shown in English.
   - A text is a string. Where the English text is `plural({ one, other })`, write `{ one, other }` — the form is chosen
     by the plural rule of the language (`{count}` is the number).
   - The compiler refuses a key the table does not have, a plain text where the English one is plural (and the
     reverse), and a placeholder the English text does not use.
3. Run `node packages/shared/scripts/gen-message-overlays.mjs`: it lists the new file in `overlays.gen.ts` of the
   package (with `--check` it names every stale file). Never edit the table file or `overlays.gen.ts` by hand.

## What never to translate

- Placeholders in braces — `{count}`, `{files}`, `{product}`, `{org}` — stay exactly as written; you may move them.
- Setting keys and stored values (`smtp.enabled`, `locale.language`, `off`, `basic`), codes (`not_found`), header and
  file names, commands, URLs and example addresses (`example.com`).
- Product and tool names: `Prisma Memory`, `{product}`, the MCP server name `memory`, `memory_*` tools.
- In descriptions of settings, braces are examples of values, not placeholders: keep them as they are.
