// Messages in the language of the current request, in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const STATUS_TEXT: Messages<typeof en.STATUS_TEXT> = {
  expired: "Ihre Sitzung ist beendet",
  idsRequired: "Es wurden keine Eintrags-IDs übergeben",
  tooMany: (max) => `Es können höchstens ${max} Einträge auf einmal angefordert werden`,
};
