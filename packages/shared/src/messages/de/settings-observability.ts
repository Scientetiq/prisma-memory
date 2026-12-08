// German descriptions of the observability.* settings (table ../settings-observability.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-observability.ts";

export default overlay<typeof M>()({
  otlp_endpoint:
    "Adresse eines OTLP-Collectors. Reserviert: Diese Version liest den Wert nicht und exportiert nichts über OTLP",
  log_level: "Protokollstufe des Gateways und der Worker (debug, info, warn, error); wird beim Prozessstart gelesen",
  outcomes:
    "Suchergebnisse aus dem Audit-Protokoll – ohne Eintragstexte und ohne Zahlen pro Person. Alle 15 Minuten verknüpft das Gedächtnis jede Suche mit dem, was danach geöffnet und geschrieben wurde. read_window_min – wie viele Minuten nach einer Suche ein Lesezugriff oder eine Notiz mit demselben Schlüssel als „aus diesen Ergebnissen“ zählt (1–60); reformulate_window_sec – eine neue Abfrage innerhalb dieser Sekunden ohne Lesezugriffe gilt als Umformulierung (10–600); session_gap_min – die Pause, nach der eine neue Sitzung beginnt (5–240); min_group – Zahlen und Texte werden nur angezeigt, wenn mindestens so viele verschiedene Personen dahinterstehen (2–50). Änderungen gelten für neue Suchen. enabled = false – neue Ergebnisse werden nicht berechnet, frühere bleiben",
  audit_ship_mode:
    "Versand des Audit-Protokolls an einen externen Empfänger: off – nicht versendet; file – JSONL-Dateien (Testinstallationen); syslog_tls – Syslog über TLS (RFC 5425). Es verlassen nur Dienstfelder von Ereignissen das System, ohne die Texte von Einträgen und Abfragen",
  audit_ship_target:
    "Wohin das Audit-Protokoll versendet wird: {\"file_dir\": \"…\"} für file oder {\"host\", \"port\", \"ca_cert\", \"tls_server_name\"} für syslog_tls",
  audit_ship_batch: "Wie viele Audit-Ereignisse auf einmal versendet werden (50–5.000)",
  audit_ship_interval_sec: "Wie oft das Audit-Protokoll versendet wird, in Sekunden (5–300)",
  audit_ship_lag_sec:
    "Leseverzögerung des Audit-Protokolls, in Sekunden (30–900): Jüngere Ereignisse werden nicht versendet, damit späte Transaktionen Zeit haben, abgeschlossen zu werden",
  audit_archive_keep_months:
    "Wie viele Monate das Audit-Archiv einen Monat aufbewahrt, nachdem er aus dem Audit-Protokoll entfernt wurde (0–240; 0 – das Archiv für immer aufbewahren). Ist diese Zeit abgelaufen, werden die Teile und das Manifest des Monats aus dem Speicher entfernt; seine Zeile in audit_archive_runs bleibt (Status expired), sodass die Hashkette über die Monate weiterhin prüfbar ist. Monate, die das Protokoll noch hält, werden nie aus dem Archiv entfernt, und solange observability.audit_archive_mode aus ist (off), wird nichts entfernt",
  audit_archive_mode:
    "Archiv des Audit-Protokolls: off – nichts wird archiviert, und das Protokoll behält jeden Monat; export – jeder Monat, der älter als die Aufbewahrung ist, wird in den Speicher für geschlossene Daten exportiert (gzip-NDJSON-Teile und ein Manifest unter audit-archive/, mit einer Hashkette über die Monate) und durch erneutes Herunterladen geprüft, das Protokoll behält den Monat; export_and_drop – nach einem geprüften Export wird der Monat abgetrennt und aus dem Protokoll entfernt, nur im Nachtfenster und erst, nachdem der Versand des Audit-Protokolls ihn passiert hat. Ohne Speicher für geschlossene Daten wird nichts exportiert oder entfernt",
  audit_open_reads:
    "Was mit dem Lesen, Suchen oder Auflisten von Daten, die für Agenten offen sind, geschieht, wenn das Audit-Protokoll sein Ereignis nicht annimmt: spool – das Ereignis wartet in der Audit-Outbox der Steuerdatenbank, und der Worker verschiebt es ins Protokoll, sobald dieses wieder erreichbar ist (markiert als spooled, mit der ursprünglichen Zeit); die Anfrage wird bedient. strict – die Anfrage wird ebenfalls bedient, solange das Ereignis in der Outbox liegt, aber abgelehnt, wenn weder das Protokoll noch die Outbox es angenommen hat. Das Lesen geschlossener Daten wird ohne Ereignis immer abgelehnt",
  audit_retention_months:
    "Wie viele volle Monate das Audit-Protokoll aufbewahrt, bevor ein Monat archiviert wird (3–120). Ältere Monate werden exportiert und im Modus export_and_drop aus dem Protokoll entfernt",
});
