// German (de) texts of ../search-language.ts. Placeholders, setting keys and commands stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { SEARCH_LANGUAGE } from "../search-language.ts";

export default overlay<typeof SEARCH_LANGUAGE>()({
  languageDiffers: "{cls}: Die Stichwortsuche nutzt {applied}; zur Sprache der Installation würde {expected} gehören. "
    + "Um die Suchsprache zu ändern, öffnen Sie in der Admin-Konsole die Einstellungen, Abschnitt „Suche“, oder "
    + "führen Sie im Sicherheitsmodus basic auf dem Server memory-admin search-language set {names} aus. Um {applied} "
    + "beizubehalten und diesen Hinweis zu beenden, speichern Sie diese Liste als search.fts_configs",
  accepted: "ein Neuaufbau auf {target} ist angenommen und wartet auf den Worker",
  recovering: "ein unterbrochener Neuaufbau wird wieder aufgenommen; sehen Sie in einer Minute noch einmal nach",
  changing: "der Zustand ändert sich gerade; lesen Sie ihn erneut",
  busy: "Das war gerade nicht möglich. Versuchen Sie es erneut",
  usePanel: "Hier können Sie nur prüfen; starten Sie in der Admin-Konsole",
  stopped: "angehalten: {text}. Die Arbeit geht von selbst weiter, sobald die Ursache behoben ist",
  stoppedForGood: "angehalten: {text}",
  notRecorded: "Der Start konnte nicht aufgezeichnet werden, daher wurde nichts geändert. Versuchen Sie es erneut",
  defect: "die gespeicherten Einstellungen der Suchsprache stimmen nicht überein: {text}. Bis das behoben ist, kann "
    + "kein neuer Wechsel beginnen",
  defectRestore: "{text}. Stellen Sie die Installation aus einer Sicherung wieder her; schreiben Sie die "
    + "Einstellungszeile nicht von Hand",
  preferenceChanged: "die Installation verlangt {wish} als Suchsprache, der offene Neuaufbau führt aber auf {target}; "
    + "sehen Sie noch einmal nach, wenn er beendet ist",
});
