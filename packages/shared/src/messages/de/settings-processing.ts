// German descriptions of the processing.* settings (table ../settings-processing.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-processing.ts";

export default overlay<typeof M>()({
  night_window:
    "Nachtfenster der aufwendigen Hintergrundverarbeitung: Wochentage und Wochenenden als HH:MM-HH:MM nach dem Tag, an dem das Fenster beginnt; eine optionale tz (ein IANA-Name), sonst die Zeitzone der Installation (locale.timezone)",
  chunk:
    "Wie Text für die Suche in Textabschnitte zerlegt wird: Ziel-, Höchst- und Mindestgröße eines Textabschnitts in Tokens und die größte Überlappung zwischen benachbarten Abschnitten",
  budgets:
    "Wie viel Text in einem Aufruf und in Teilen an das Modell geht: Eine lange Besprechung wird Teil für Teil verarbeitet",
  events:
    "Extraktion von Ereignissen aus Besprechungen: Entscheidungen, Aufgaben, Fristen. suppress_corrected (standardmäßig true): Ein Besprechungsereignis, das eine Person korrigiert hat (memory_correct extraction_error), wird durch eine wiederholte Extraktion nicht zurückgebracht – das Modell findet es erneut, es wird aber verborgen gespeichert, und Suche und Besprechungsseite behalten die korrigierte Version; die Anzahl steht im Bericht, Zeile „Nicht wiederhergestellt: von einer Person korrigiert“. false – das korrigierte Ereignis und das neue Modellereignis sind beide aktuell. Fehlt ein Feld im gespeicherten Wert, bedeutet das true",
  concurrency:
    "Wie viele Modellanfragen tagsüber und nachts gleichzeitig laufen. Fest auf eine Anfrage zur Zeit: Speichern mit einer anderen Zahl oder einem anderen Feld wird abgelehnt, und jeder gespeicherte Wert gilt als eine Anfrage zur Zeit",
  llm_gate:
    "Schutz des Modells vor überzähligen Anfragen. busy_backoff_sec – wie lange gewartet wird, wenn das Modell „ausgelastet“ geantwortet hat (10 Sekunden bis eine Stunde): Die Pause verdoppelt sich mit jedem neuen „ausgelastet“ bis busy_backoff_cap_sec, eine erfolgreiche Antwort setzt sie zurück. slow_streak_open – nach wie vielen „nicht rechtzeitig geantwortet“ in Folge ebenfalls pausiert wird. after_abort_hold_sec – wie lange das Modell nach einer abgebrochenen Anfrage nicht aufgerufen wird: Es rechnet sie möglicherweise noch. shutdown_grace_sec – wie viel Zeit eine laufende Anfrage beim Anhalten der Verarbeitung bekommt, bevor sie unterbrochen wird (der Schritt wird nach dem Start fortgesetzt). waiting_alert_hours – nach wie vielen Stunden des Wartens auf das Modell die Admin-Konsole eine Warnung zeigt",
  llm_retry:
    "Wiederholung eines Schritts, wenn das Modell nicht rechtzeitig geantwortet hat: Die erste Pause ist base_sec (5 Sekunden bis eine Stunde), danach verdoppelt sie sich bis cap_sec. now_patience_min – wie viele Minuten eine Besprechung mit „Jetzt verarbeiten“ tagsüber auf ein ausgelastetes Modell wartet, bevor sie in die Nachtverarbeitung wechselt; 0 – direkt in die Nacht. poison_after – nach wie vielen „nicht rechtzeitig“ in Folge, während das Modell andere Einträge beantwortet, ein Eintrag als zu lang gilt: Tagsüber wechselt er in die Nacht, nachts wartet er auf die Administration („Erneut versuchen“). Antworten, die das Schema nicht erfüllen, werden mit processing.retries wiederholt",
  retries:
    "Wiederholungen von Verarbeitungsaufträgen: wie oft und mit welcher Pause; per_call_sec – die Zeit für einen Modellaufruf, aus der die Frist einer langen, in Teilen verarbeiteten Besprechung berechnet wird",
  daytime_token_cap:
    "Tageslimit der Modellarbeit an Besprechungen – Tokens pro Tag, ab Mitternacht in der Zeitzone des Nachtfensters. Eine Besprechung, die das Limit überschreiten würde, wartet auf die Nachtverarbeitung; die Schaltfläche „Jetzt verarbeiten“ ist nicht begrenzt. Das Limit ist ungefähr: Bereits angenommene und noch in Verarbeitung befindliche Besprechungen werden nicht gezählt, daher kann das Modell an einem Tag mehr leisten. 0 – aus",
  nighttime_token_cap:
    "Wie viele Tokens das Modell in einer Nacht für alle Hintergrundarbeiten verbraucht: Neuberechnung für eine neue Prompt-Version, vergangene Besprechungen und andere Nachtaufträge. Ist das Limit erreicht, hält die Nachtverarbeitung bis zur nächsten Nacht an; „Jetzt“-Besprechungen und die Schaltfläche „Jetzt verarbeiten“ sind nicht begrenzt. Etwa 107 Tausend Tokens entsprechen einer zweistündigen Besprechung. Eine ganze Zahl von 10.000 bis 200.000.000; nie leer",
  entity_linking:
    "Verknüpfung von Einträgen mit Unternehmen, Geschäften und Projekten: external_lookup – Namen in den Connectors nachschlagen, die eine Entitätssuche anbieten (boolean oder null); max_lookups_per_record – höchstens so viele Nachschlagevorgänge pro Eintrag (eine ganze Zahl von 0 bis 100); andere Schlüssel werden abgelehnt. Eine Änderung an external_lookup wirkt, sobald die Worker ihre Einstellungen erneut gelesen haben, was sie jede Minute versuchen; ein Name, dessen Nachschlagen bereits begonnen hat, kann noch an weitere Connectors gehen. Dieser Schalter steuert Nachschlagevorgänge der Pipeline; Verbindungstests senden nur die feste synthetische Abfrage „connection test“",
  prompts:
    "Prompt-Versionen der Verarbeitungsschritte: Eine neue Version führt dazu, dass Einträge nachts neu berechnet werden",
  backfill_per_night: "Einträge pro Nacht bei der Neuberechnung für eine neue Version",
  profiles_sync_at:
    "Zeitpunkt des täglichen Aufbaus der Karten von Personen und Abteilungen. Reserviert: Diese Version liest den Wert nicht",
  report_at:
    "Zeitpunkt des Morgenberichts an die Administration. Reserviert: Diese Version liest den Wert nicht",
  class_move_fault:
    "Nur für Tests: ein angeordneter Fehler bei einem Klassenwechsel – {\"pause_sec\": N} (eine Pause zwischen dem Kopieren und dem Löschen der Quellzeilen), {\"fail\": \"verify\"} (die Prüfung der Zeilenanzahl schlägt fehl), {\"fail\": \"storage\"} (das Verschieben der Originaldatei schlägt fehl), {\"keep\": true} (ein fehlgeschlagener Wechsel lässt seine Zeilen stehen – um den Abgleich zu testen), {\"pause_before_check_sec\": N} (eine Pause nach dem Kopieren, vor der Freigabeprüfung eines Wechsels in die offene Klasse: Der Test ändert währenddessen Einstellungen). Solange der Wert nicht leer ist, ist der Systemzustand „eingeschränkt“",
  links_test_hook:
    "Nur für Tests: Anlegen und Lesen von Links von Testpersonen derselben Instanz; White-Box-Linkkopien ohne den Graphen. Solange die Einstellung eingeschaltet ist, ist der Systemzustand „eingeschränkt“",
  llm_fault:
    "Nur für Tests ohne Modell: {\"title_contains\": \"…\" (8–200 Zeichen, erforderlich), \"busy\": true – immer fehlschlagen, \"busy_times\": N – die ersten N Male fehlschlagen, \"kind\": busy | unavailable | network | timeout | http_500 | http_401 | unknown_model, \"hold_ms\": das Modell bis zu 60000 ms festhalten, \"fake_ok\": true – eine vorgefertigte Antwort}. Gilt nur für Einträge mit dieser Teilzeichenfolge im Titel. Vorgefertigte Antworten und Festhalten sind nur auf einer Testinstallation erlaubt. Solange der Wert nicht leer ist, ist der Systemzustand „eingeschränkt“",
  open_check_fault:
    "Nur für Tests: {\"busy\": true, \"title_contains\": \"…\"} – die Freigabeprüfung von Einträgen und Dokumenten mit dieser Teilzeichenfolge im Titel (oder Dateinamen) antwortet „der Prüfserver ist ausgelastet“, bevor die Regeln laufen – sowohl im Gateway als auch im Worker nach der Konvertierung. Solange der Wert nicht leer ist, ist der Systemzustand „eingeschränkt“",
  conversion_fault:
    "Nur für Tests auf einer Testinstallation: ein angeordneter Konvertierungsfehler – {\"point\": after_session | after_complete | before_submitted_patch | after_fetch | before_final | poll, \"action\": crash (der Worker hält an) | unavailable (der Konverter ist nicht erreichbar) | http500 (ein Konverterfehler) | abort (die Anfrage wird abgebrochen), \"times\": wie oft insgesamt (1–50, standardmäßig 1), \"title_contains\": eine Teilzeichenfolge des Titels oder Dateinamens (leer – jedes Dokument)}. Solange der Wert nicht leer ist, ist der Systemzustand „eingeschränkt“",
  disk_guard_fault:
    "Nur für Tests auf einer Testinstallation: den freien Speicherplatz auf den Pfaden des Speicherplatz-Stopps vortäuschen – {\"free_percent\": N} (0–100, N % frei) oder {\"unreadable\": true} (der Pfad kann nicht gelesen werden); „path“ – nur dieser Pfad der Liste, ohne ihn – alle. Funktioniert nur, wenn die Pfadliste gesetzt ist. Ein leeres Objekt – aus; ohne Test-Hooks wird ein nicht leerer Wert nicht gespeichert. Solange der Wert nicht leer ist, ist der Systemzustand „eingeschränkt“",
  scheduler_interval_sec:
    "Wie oft, in Sekunden, der Scheduler Verarbeitungsschritte startet (standardmäßig alle 5 Minuten); die Schrittkette eines Eintrags läuft ohne Wartezeit",
  reclaim_running_on_start:
    "Laufende Schritte beim Start eines Workers auf „wartend“ zurücksetzen (sie waren durch den Neustart verwaist); schalten Sie die Einstellung aus, wenn mehrere Worker-Instanzen laufen",
  converter_holds:
    "Pause der Dokumentkonvertierung: „new“ – neue Dokumente warten, die bereits an den Konverter gesendeten werden fertiggestellt; „all“ – alles steht still. Leer – keine Pause. Während der Pause werden Verarbeitungsversuche nicht verbraucht",
  documents_lane:
    "Wann ein von einer Person hochgeladenes Dokument (am Arbeitsplatz, durch einen Agenten oder über die Ingest-API) beschrieben und verknüpft wird: now – direkt nach dem Upload, auf der Tagesspur mit niedrigerer Priorität als Besprechungen und ausdrückliche Anfragen „Jetzt verarbeiten“, innerhalb des Tageslimits für Tokens (das Limit zählt nur abgeschlossene Schritte, daher kann ein Schwung von Uploads es überschreiten); night – im Nachtfenster. Von einer früheren Version aktualisierte Installationen behalten night. Massenimporte wählen ihre eigene Spur",
  rebuild_disk:
    "Prüfung des freien Speicherplatzes zu Beginn eines Laufs der Neuberechnung der Vektoren: wenn der Worker schätzt, dass der Lauf Vektoren hinzufügt, überspringen auto und require das Füllen der Vektoren ohne einen höchstens zehn Minuten alten Bericht des Gateways; mit einer Messung setzt das Füllen voraus, dass nach dem geschätzten Zuwachs mindestens 15 % des gemessenen Volumes frei bleiben; wenn der Bericht meldet, dass kein Datenträgerpfad überwacht wird, erlaubt auto das Füllen, und require überspringt es; eine neue Suchsprache bei gefüllter Datenbank folgt derselben Regel; skip – keine Prüfung",
});
