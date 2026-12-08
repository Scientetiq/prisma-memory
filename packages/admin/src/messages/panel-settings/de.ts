// The settings page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  title: "Einstellungen",
  lead: "Alle Einstellungen des Gedächtnisses werden hier in der Datenbank gespeichert, nicht in Dateien oder Umgebungsvariablen. Änderungen gelten ohne Neustart: Das Gedächtnis lädt die Einstellungen jede Minute neu.",
  ranking: "Ranking und Themenwörterbuch",
  anchors: "Vertrauensanker",
  loadWhat: "Einstellungen",
  missingTitle: (n) => `Pflichteinstellungen fehlen (${n}):`,
  missingHint: ". Solange sie leer sind, steht das Gedächtnis Kolleginnen und Kollegen und deren Agenten nicht zur Verfügung. Nur diese Konsole bleibt zugänglich.",
  sections: "Abschnitte der Einstellungen",
  missingBadge: "Pflichteinstellungen fehlen",
  unknownSection: "Dieser Abschnitt der Einstellungen ist der Konsole noch nicht bekannt. Die Bezeichnungen sind technische Namen.",
  empty: "In diesem Abschnitt gibt es noch keine Einstellungen.",
  converter: "Dokumentkonverter",
  converterHint: "Melden Sie sich mit dem Dienstkonto an (Benutzername und Passwort des Konverters oben) und prüfen Sie dessen Rollen: <upload>admin_upload</upload> und <export>export_manager</export> sind erforderlich. Speichern Sie die Einstellungen vor der Prüfung.",
  checkConverter: "Verbindung zum Konverter prüfen",
  checking: "Wird geprüft …",
  converterCheckHint: "Diese Prüfung ändert nichts: Anmelden, „Wer bin ich“ abfragen, Abmelden. Das Audit-Protokoll hält die Prüfung ohne Zugangsdaten fest.",
};
