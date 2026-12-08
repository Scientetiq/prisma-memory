// German texts of the person's default for new records in the personal space (table ../upload-default.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { UPLOAD_DEFAULT } from "../upload-default.ts";

export default overlay<typeof UPLOAD_DEFAULT>()({
  saved_open:
    "Gespeichert und für Ihre Agenten sichtbar: {path}. Kolleginnen und Kollegen sehen ihn nicht. Auf der Seite des Eintrags können Sie ihn wieder verbergen.",
  saved_open_pending_conversion:
    "Angenommen: {path}. Der Text wird nach der Umwandlung auf Passwörter, Schlüssel und personenbezogene Daten geprüft; bis dahin sehen Agenten die Datei nicht. Findet die Prüfung etwas, bleibt das Dokument vor Agenten verborgen.",
  saved_hidden_by_check:
    "Gespeichert, aber vor Agenten verborgen: {path}. Die Prüfung auf Geheimnisse hat etwas gefunden, das Agenten nicht sehen sollen; die Seite des Eintrags zeigt, was sie gefunden hat.",
  human_only: "Nur Sie selbst können nach der Anmeldung am Arbeitsplatz diese Seite sehen und diese Auswahl ändern.",
  human_only_hint: "Arbeitsplatz öffnen",
  choice_disabled:
    "Die Administration hat für alle eine einheitliche Voreinstellung festgelegt; eine persönliche Auswahl ist nicht möglich.",
  value_invalid: "value: \"closed\", \"open\" oder null (die Voreinstellung Ihrer Administration).",
  unknown_fields: "Unbekannte Felder: {fields}; angenommen wird nur value.",
});
