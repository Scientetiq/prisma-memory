// Form messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const FORM_TEXT: Messages<typeof en.FORM_TEXT> = {
 openAckMissing: "Bestätigen Sie Ihr Einverständnis: Die Einträge des Projekts werden von den KI-Agenten der Teilnehmenden gelesen",
 openAckNote: "Wählen Sie in Schritt 2 „Ich verstehe …“ aus – oder wählen Sie „Nur für Menschen“",
};
