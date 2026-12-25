// German descriptions of the integrations.* settings (table ../settings-integrations.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-integrations.ts";

export default overlay<typeof M>()({
  converter_url:
    "Dokumentkonverter (Basis-URL ohne /api/v1, zum Beispiel http://converter.example.com); leer – Markdown, reiner Text, PDF und CSV werden akzeptiert, und die Textebene eines PDF und die Tabelle einer CSV-Datei liest das Gedächtnis selbst. Das Erkennen von Scans und das Lesen von Word-, PowerPoint- und Excel-Dateien brauchen einen Konverterdienst der Art, die diese Version unterstützt; ein solcher Dienst ist in dieser Version nicht öffentlich verfügbar",
  converter_login:
    "Benutzername des Dienstkontos des Konverters; es braucht die Rollen admin_upload und export_manager (Prüfung mit der Schaltfläche „Verbindung prüfen“ in der Admin-Konsole)",
  converter_password: "Passwort des Dienstkontos des Konverters (verschlüsselt gespeichert)",
  converter_profile:
    "Verarbeitungsprofil des Konverters – nur fast-extraction: ein schneller Entwurf ohne vollständige Prüfung; andere Werte werden nicht gespeichert. Das Exportprofil wählt das Gedächtnis selbst anhand des Ergebnisses des Laufs",
  converter_classification:
    "Datenklassen-Kennzeichen, das ein Dokument zum Konverter mitführt (die eigene Kennzeichnung des Konverters, nicht die Klasse des Eintrags im Gedächtnis)",
  converter_timeout_sec:
    "Wie lange auf einen Lauf des Konverters gewartet wird, in Sekunden; danach schlägt der Konvertierungsschritt fehl und wird wiederholt",
  converter_poll_sec: "Wie oft der Zustand eines Laufs und eines Exports abgefragt wird, in Sekunden",
  converter_request_timeout_sec:
    "Wie lange auf EINE Anfrage an den Konverter gewartet wird (Anmeldung, ein Upload-Teil, eine Abfrage, der Download des Archivs), in Sekunden",
  converter_result_max_bytes:
    "Wie viele Bytes der Antwort des Konverters mit dem fertigen Text das Gedächtnis liest (standardmäßig 128 MiB): Die Antwort kann auch die Bilder des Dokuments enthalten. Eine größere Antwort wird als Archiv abgeholt; ein größeres Archiv macht das Dokument „zu groß für die Umwandlung in Text“. Von 1 MiB bis 1 GiB",
  converter_text_max_bytes:
    "Größter Dokumenttext, den das Gedächtnis vom Konverter übernimmt, in Bytes; größer – das Dokument ist „zu groß“. 0 – das Doppelte der Upload-Größengrenze",
  converter_max_reruns:
    "Wie oft den Konverter nach einem vorübergehenden Fehler gebeten wird, ein Dokument erneut zu verarbeiten, bevor „Fehlgeschlagen“ angezeigt wird (0–5); die Schaltfläche „Erneut versuchen“ beginnt die Zählung von vorn",
  converter_window:
    "Wie viele Dokumente dem Konverter gleichzeitig übergeben werden (1–8); der Rest wartet, reihum zwischen den Verfassenden. Erhöhen Sie den Wert über 1 nur, wenn der Konverter mehr als einen Worker hat",
  converter_run_deadline_hours:
    "Wie viele Stunden auf einen Lauf des Konverters gewartet wird, bevor er neu gestartet oder „Fehlgeschlagen“ angezeigt wird (9–72: Der Konverter selbst bricht einen Lauf nach 8 Stunden ab)",
  converter_accepted_suspect_min:
    "Nach wie vielen Minuten ein Dokument, das der Konverter angenommen, aber nie zu verarbeiten begonnen hat, als hängend gilt: Es belegt dann keinen Platz mehr in der Warteschlange, und die Administration erhält eine Warnung (5–720)",
  converter_accepted_rerun_min:
    "Nach wie vielen Minuten ein so hängendes Dokument erneut zur Verarbeitung gesendet wird (10–1.440, später als der Zeitpunkt, ab dem es als hängend gilt)",
  converter_ocr_rerun_delay_min:
    "Nach wie vielen Minuten die Texterkennung von Seiten, die der Konverter nicht lesen konnte, einmal wiederholt wird (1–1.440); nach der Wiederholung wird das Dokument so verarbeitet, wie es ist",
  converter_doc_error_max:
    "Wie oft hintereinander auf ein Dokument gewartet wird, dessen Ergebnis der Konverter nicht liefert, obwohl er arbeitet (8 sind etwa 2–3 Stunden), bevor „Fehlgeschlagen“ angezeigt wird (1–50); andere Dokumente laufen währenddessen weiter",
  converter_patience_hours:
    "Wie viele Stunden ein Dokument auf einen nicht erreichbaren Konverter wartet, bevor „Fehlgeschlagen“ angezeigt wird – die Administration kann es dann erneut versuchen (0–720). 0 – ohne Begrenzung warten: Versuche werden nicht verbraucht, und nach 4 Stunden Nichterreichbarkeit erhält die Administration eine Warnung",
  converter_dedup:
    "Vor dem Senden eines Dokuments an den Konverter nach einer bereits gesendeten Datei mit demselben Inhalt suchen: „document“ – das gefundene Dokument derselben Klasse wird beim Konverter erneut verarbeitet, ohne zweite Kopie (jeder Eintrag erhält seinen eigenen Lauf, Ergebnisse anderer Einträge werden nie wiederverwendet); „off“ – jede Datei wird neu gesendet",
  converter_formats:
    "Welche Dokumente für die Umwandlung in Text akzeptiert werden: eine Liste aus pdf, docx, doc, odt, rtf, pptx, ppt, odp, xlsx, ods, csv. Die Liste zählt für Office-Dateien: PDF wird immer akzeptiert; ohne Konverter wird auch CSV akzeptiert, unabhängig von der Liste, und das Gedächtnis liest beide selbst. Mit einem Konverter wird CSV akzeptiert, wenn csv in der Liste steht und der Konverter die schnelle Umwandlung von Office-Dateien unterstützt; dann liest der Konverter die Datei. Word-, PowerPoint- und Excel-Dateien werden nur akzeptiert, wenn ein verbundener Konverter die schnelle Umwandlung von Office-Dateien unterstützt; bis dahin nimmt das Gedächtnis sie nicht an. Office-Dateien mit Makros oder Passwort und ältere .xls-Tabellen werden nie akzeptiert",
  converter_office_test_hook:
    "Nur für Tests: Word-, PowerPoint- und Excel-Dateien werden von Testpersonen (attrs.test, eine Testdomain, keine Demo-Person, keine Verzeichnisverknüpfung) akzeptiert, bevor sie für alle freigegeben sind – für eine Live-Prüfung des Konverters. Funktioniert nur, wenn der Konverter die schnelle Umwandlung von Office-Dateien unterstützt; für alle anderen gilt die Formatliste. Solange die Einstellung eingeschaltet ist, ist der Systemzustand „eingeschränkt“",
  connectors_daily_items:
    "Standardlimit pro Tag für die Anzahl der Elemente, die ein Connector liefert (1 bis 100.000). Das gemeinsame Tageskontingent für Uploads der Person, als die Einträge geschrieben werden (limits.upload_daily), gilt weiterhin",
  connectors_daily_mb:
    "Standardlimit pro Tag für die Datenmenge, die ein Connector liefert, in MiB (1 bis 102.400). Das gemeinsame Tageskontingent für Uploads der Person, als die Einträge geschrieben werden, gilt weiterhin",
  connectors_enabled:
    "Connectors laufen: geplante Synchronisierungen, Webhook-Elemente und deren Übergabe an das Gedächtnis. Ohne hinzugefügten Connector geschieht nichts; false hält jeden Connector an, ohne ihn zu löschen",
  connectors_folder_roots:
    "Verzeichnisse, die ein Ordner-Connector lesen darf: absolute Pfade, die schreibgeschützt in die Worker eingebunden sind. Ein Ordner außerhalb davon wird abgelehnt; /, /proc, /sys, /dev, /etc und /run sind nie erlaubt",
  connectors_max_failures:
    "Fehlgeschlagene Läufe in Folge, nach denen ein Connector mit dem Status error anhält, bis eine Administration ihn fortsetzt (1 bis 100)",
  connectors_packs:
    "Optionale Voreinstellungen zum Laden, etwa ein regionales Paket: IDs der Pakete, die diese Version enthält. Leer: nur die eingebauten Connectors",
  connectors_private_networks:
    "Netze innerhalb der privaten Adressbereiche, die Connectors erreichen dürfen (je eine Adresse oder ein CIDR, etwa ein interner Registry-Server). Leer: Connectors erreichen nur öffentliche Adressen; Loopback-, Link-Local- und Cloud-Metadaten-Adressen sind nie erreichbar",
  connectors_sync_concurrency:
    "Wie viele Connector-Läufe ein Worker-Prozess gleichzeitig ausführt (1 bis 8)",
  zoom_client_id:
    "Client-ID der Zoom-Anwendung, die die Organisation für Transkripte von Meetings registriert hat (eine General app, user-managed, im eigenen Zoom-Konto der Organisation; ihre Weiterleitungsadresse ist die Adresse des Arbeitsplatzes, gefolgt von /auth/sources/callback). Sind das Client-Geheimnis und access.workplace_url gesetzt und Connectors nicht ausgeschaltet (integrations.connectors_enabled), wird die Art Zoom unter „Meine Quellen“ angeboten: Dort können Personen des Zoom-Kontos, in dem die Anwendung registriert ist, ihr eigenes Konto verbinden; einer Person aus einem anderen Zoom-Konto gelingt das womöglich nicht. Leer – die Art Zoom ist nicht verfügbar",
  zoom_client_secret:
    "Client-Geheimnis dieser Zoom-Anwendung (verschlüsselt gespeichert). Leer – die Art Zoom ist nicht verfügbar",
  google_client_id:
    "Client-ID des Google-OAuth-Clients, den die Organisation für Transkripte von Meetings registriert hat (Typ Web application, Nutzertyp Internal, mit aktivierter Google Meet REST API; seine Weiterleitungsadresse ist die Adresse des Arbeitsplatzes, gefolgt von /auth/sources/callback, und Google nimmt sie nur mit https und einem Hostnamen unter einer öffentlichen Top-Level-Domain an, nicht mit einer IP-Adresse oder einem Namen wie memory.internal). Sind das Client-Geheimnis und access.workplace_url gesetzt und Connectors nicht ausgeschaltet (integrations.connectors_enabled), wird die Art Google Meet unter „Meine Quellen“ angeboten: Verbinden können nur Konten der Organisation, der der Client gehört. Leer – die Art Google Meet ist nicht verfügbar",
  google_client_secret:
    "Client-Geheimnis dieses Google-OAuth-Clients (verschlüsselt gespeichert). Leer – die Art Google Meet ist nicht verfügbar",
  webhooks_enabled:
    "Lieferungen externer Systeme unter /api/v1/hooks/<connector id> annehmen (signierte Webhooks von Connectors). Aus: Die Adresse antwortet mit 404, als gäbe es sie nicht",
  webhooks_max_body_mb:
    "Größter Inhalt einer einzelnen Webhook-Anfrage, in MiB (1 bis 32); eine größere Anfrage wird abgelehnt, bevor sie gelesen wird",
  webhooks_shared_secret_enabled:
    "Zusätzlich ein Bearer-Push-Token statt einer Signatur annehmen, für Tools, die nicht signieren können. Die Echtheit des Inhalts ist dann nicht belegt; wiederholte Lieferungen werden nur über Elementschlüssel unterdrückt",
  webhooks_tolerance_sec:
    "Zulässige Abweichung zwischen der signierten Zeit eines Webhooks und der Uhr dieses Servers, in Sekunden (60 bis 900); eine ältere oder spätere Lieferung wird als möglicher Replay abgelehnt",
});
