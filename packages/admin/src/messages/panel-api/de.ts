// The panel API messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  atMostCharacters: (value1: string | number | null | undefined): string => `Höchstens ${value1} Zeichen`,
  typeAtLeastCharacters: (value1: string | number | null | undefined): string => `Mindestens ${value1} Zeichen eingeben`,
  suggestionsAreUnavailableInAuditorView: "Vorschläge sind in der Audit-Ansicht nicht verfügbar",
  yourPanelSessionHasEndedSignIn: "Ihre Sitzung in der Admin-Konsole wurde beendet; melden Sie sich erneut an",
};
