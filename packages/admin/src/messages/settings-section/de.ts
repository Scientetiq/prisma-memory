// Settings section save messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTINGS_SECTION_TEXT: Messages<typeof en.SETTINGS_SECTION_TEXT> = {
  unknownSection: (category: string): string => `Das Gateway kennt den Abschnitt ${category} nicht. Aktualisieren Sie das Schema (contracts/schema) und starten Sie das Gateway neu`,
  stale: "Nichts gespeichert: Einige Einstellungen wurden in einem anderen Fenster geändert. Laden Sie die Seite neu und versuchen Sie es erneut",
  staleFields: (labels: string): string => `In einem anderen Fenster geändert: ${labels}`,
  fixFields: "Korrigieren Sie die markierten Felder. Nichts gespeichert",
  noChanges: "Keine Änderungen zu speichern",
  notSavedFields: "Nicht gespeichert: Korrigieren Sie die markierten Felder",
  notSaved: (message: string): string => `Nicht gespeichert: ${message}`,
  changed: (labels: string): string => `Geändert: ${labels}`,
  sessionsEnded: (label: string, n: number): string => `${label}: ${n} – die Einstellungen der Anmeldung wurden geändert; Personen müssen sich erneut anmelden`,
  saved: (n: number): string => `Gespeichert: ${n}`,
};
