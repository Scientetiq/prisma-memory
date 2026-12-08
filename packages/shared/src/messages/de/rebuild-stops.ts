// German texts of ../rebuild-stops.ts: why the re-computation of the vectors stopped or waits, what the disk gate of a rebuild found, and why the full-text language of a records database was not applied. Embedder ids, data classes, setting keys, sizes and codes in the placeholders stay as written.
import { overlay } from "../../i18n-overlay.ts";
import type { REBUILD_STOP } from "../rebuild-stops.ts";

export default overlay<typeof REBUILD_STOP>()({
  provider_failed: "das Modell für semantische Suche von {what} ist ausgefallen; der nächste Durchlauf versucht es erneut",
  aborted: "die Anfrage von {what} wurde abgebrochen",
  connection_not_usable: "die Verbindung von {what} zum Dienst für semantische Suche ist nicht nutzbar: Prüfen Sie Adresse, Schlüssel und Modell",
  unknown_failure: "unbekannter Fehler",
  source_check_failed: "die Quellenprüfung von {id} in {cls} ist fehlgeschlagen ({code}): Prüfen Sie die Eintrags- und die Kontrolldatenbank",
  no_code: "kein Code",
  id_not_index_rule: "Embedder-ID {id} entspricht nicht der Regel für Vektorindizes",
  index_missing: "Vektorindex von {id} fehlt in {cls}: Wenden Sie das Schema an",
  index_not_made: "der Vektorindex von {id} kann in {cls}{code} nicht erstellt werden: Wenden Sie das Schema an oder prüfen Sie den Embedder",
  stalled: "mehr als {max} Textabschnitte werden vom Modell für semantische Suche von {id} abgelehnt",
  other_embedder: "die Fassade antwortete für einen anderen Embedder als {id}",
  legacy_model_moved: "{id} enthält Vektoren von {was}, aber seine Verbindung nennt jetzt {now}: Tragen Sie {was} wieder in retrieval.embeddings_model ein",
  lock_waits: "ein Stapel wartete in {runs} Durchläufen nacheinander länger als 5 s auf eine Sperre",
  disk_skip: "freier Speicherplatz nicht geprüft (processing.rebuild_disk = skip)",
  disk_no_report: "noch kein Bericht über den freien Speicherplatz des Datenbank-Datenträgers (läuft das Gateway?); mit processing.rebuild_disk = skip läuft die Neuberechnung auch ohne Bericht",
  disk_report_old: "der Bericht über den freien Speicherplatz des Datenbank-Datenträgers ist älter als {minutes} Minuten (läuft das Gateway?)",
  disk_unguarded: "freier Speicherplatz nicht geprüft: Das Gateway überwacht keinen Datenträgerpfad (MEMORY_DISK_GUARD_PATHS ist leer)",
  disk_require_unguarded: "processing.rebuild_disk = require, aber das Gateway überwacht keinen Datenträgerpfad: Setzen Sie MEMORY_DISK_GUARD_PATHS für das Gateway oder setzen Sie processing.rebuild_disk auf auto",
  disk_not_enough: "nicht genug freier Speicherplatz: {free} frei, die Neuberechnung braucht etwa {need}, und {ratio} % von {total} müssen frei bleiben",
  disk_enough: "{free} frei, etwa {need} nötig",
  fts_unknown_config: "unbekannte Konfiguration der Textsuche: {configs}",
  fts_needs_rebuild: "die Datenbank enthält Textabschnitte: Die Änderung der Sprache erfordert einen Neuaufbau des Volltextindex",
  fts_held: "nicht angewendet: Die Eintragsdatenbank der Klasse {cls} kann die Änderung noch nicht übernehmen; beide Eintragsdatenbanken wechseln ihre Sprache gemeinsam",
});
