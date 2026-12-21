// Connector page messages in German. Same keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const connectors: Messages<typeof en.connectors> = {
  "personalDestination": "Persönlicher Bereich der ausführenden Person",
  "entityDestination": "Entitätsregister; kein Ziel für Einträge",
  "openRecords": "Einträge sind für Agenten sichtbar",
  "choiceHint": "Suchen Sie vor dem Ausfüllen der Konfiguration nach Personen und Bereichen. Die Vorschläge enthalten Namen und IDs.",
  "peopleSearch": "Person nach Name oder Benutzername suchen",
  "spaceSearch": "Bereich nach Name oder Kürzel suchen",
  "searchChoices": "Auswahl suchen",
  "moreChoices": "Es gibt weitere Treffer. Grenzen Sie die Suche ein, um Ihre Person oder Ihren Bereich zu finden.",

  "page": "Connectors",
  "lead": "Quellen verbinden und sehen, wohin Einträge gehen, wer sie schreibt und was Aufmerksamkeit braucht.",
  "add": "Connector hinzufügen",
  "choose": "1. Art des Connectors wählen",
  "configure": "2. Quelle konfigurieren",
  "secrets": "3. Geheimnisse festlegen",
  "target": "4. Ziel wählen",
  "activateHint": "5. Entwurf anlegen, Test ausführen, dann auf der Detailseite aktivieren.",
  "kind": "Art",
  "name": "Name",
  "scope": "Reichweite",
  "instance": "Installation",
  "person": "Persönlich",
  "owner": "ID der ausführenden Person",
  "ownerHint": "Besprechungen und persönliche Quellen verwenden Ihr eigenes verknüpftes Profil. Team-Quellen brauchen eine aktive Person mit Schreibzugriff.",
  "space": "ID des Zielbereichs",
  "personalSpace": "Leer lassen für Ihren persönlichen Bereich. Quellen nur für Entitäten haben kein Ziel.",
  "closed": "Einträge sind geschlossen",
  "spaceClass": "Einträge folgen der Klasse des Zielbereichs; ein offener Bereich macht sie für Agenten sichtbar.",
  "create": "Entwurf anlegen",
  "created": "Entwurf angelegt. Schließen Sie den Verbindungstest ab, bevor Sie aktivieren.",
  "partial": "Entwurf angelegt, aber ein Geheimnis konnte nicht gespeichert werden. Öffnen Sie den Connector und legen Sie das Geheimnis erneut fest.",
  "open": "Connector öffnen",
  "back": "Zurück zu Connectors",
  "save": "Konfiguration speichern",
  "saved": "Gespeichert. Ein geändertes Ziel, eine geänderte Datenklasse oder eine andere ausführende Person pausiert den Connector.",
  "working": "Wird gespeichert …",
  "done": "Aktion abgeschlossen. Aktualisieren Sie, um den aktuellen Stand zu sehen.",
  "queued": "Lauf eingereiht. Aktualisieren Sie, um das Ergebnis zu sehen; ein eingereihter Test ist kein bestandener Test.",
  "once": "Signaturgeheimnis des Webhooks",
  "onceWarning": "Speichern Sie dieses Geheimnis jetzt. Es wird nur in diesem Ergebnis angezeigt. Tragen Sie es nie in Konfigurationsfelder oder URLs ein.",
  "hideSecret": "Geheimnis ausblenden",
  "webhook": "Webhook-Adresse",
  "publicBase": "Öffentliche Gateway-URL",
  "publicHint": "Geben Sie die öffentliche Gateway-Adresse an, die die Absender verwenden. Sie kann von der Adresse der Admin-Konsole abweichen. Diese Vorschau wird nicht gespeichert.",
  "notVerified": "nicht an einem echten Konto geprüft",
  "status": "Status",
  "destination": "Ziel und Datenklasse",
  "runAs": "Einträge werden geschrieben als",
  "sharedBudget": "Das Tagesbudget für Uploads dieser Person teilt sich mit ihren eigenen Uploads und anderen Connectors.",
  "noOwner": "Entitätsregister: keine ausführende Person und kein Upload-Budget.",
  "lastRun": "Letzte Synchronisierung",
  "nextRun": "Nächste Synchronisierung",
  "lastOk": "Letzte erfolgreiche Synchronisierung",
  "lastError": "Letzter Fehler",
  "empty": "Noch keine Connectors. Fügen Sie eine Quelle hinzu, um zu beginnen.",
  "runs": "Läufe",
  "items": "Elemente",
  "reason": "Grund und nächster Schritt",
  "seen": "Gesehen",
  "staged": "Zwischengespeichert",
  "counts": "Synchronisierungszähler, letzte 24 Stunden",
  "partialCounts": "Die Zähler sind unvollständig: Das Seitenlimit für die letzten Läufe wurde erreicht.",
  "webhookCounts": "Webhook-Zustellungen erscheinen unter „Elemente“; die Synchronisierungszähler zählen nur Abruf-Läufe.",
  "filter": "Elemente filtern",
  "all": "Alle Status",
  "next": "Nächste Seite",
  "previous": "Neueste Seite",
  "refresh": "Aktualisieren",
  "type": "Typ",
  "externalId": "ID des Quellelements",
  "version": "Version",
  "record": "Eintrags-ID",
  "none": "Keine",
  "error": "Dieser Abschnitt konnte nicht geladen werden.",
  "unknown": "Ein unbekannter Connector-Fehler ist aufgetreten.",
  "unknownAction": "Prüfen Sie die Konfiguration des Connectors und die Dienstprotokolle; melden Sie den Code, wenn es weiter auftritt.",
  "fieldError": "Prüfen Sie die Konfigurationsfelder:",
  "invalid": "Prüfen Sie die übermittelten Felder. Kennungen müssen UUIDs in Kleinbuchstaben sein.",
  "readOnly": "Diese Ansicht ist nur lesbar.",
  "confirmDelete": "Ich habe verstanden: Beim Löschen des Connectors werden seine Konfiguration und die zwischengespeicherten Elemente entfernt. Importierte Einträge bleiben erhalten.",
  "consent": "Einwilligung für Besprechungen",
  "ackConsent": "Ich habe diese Einwilligung gelesen und bestätige sie als ausführende Person.",
  "consentUnavailable": "Die aktuelle Einwilligung für Besprechungen konnte nicht geladen werden. Eine Bestätigung ist nicht möglich.",
  "consentAction": "Lesen Sie die Einwilligung für Besprechungen unten und bestätigen Sie sie als ausführende Person.",
  "noSecret": "Diese Art braucht keine Geheimnisse des Anbieters.",
  "secretSet": "Festgelegt; gespeicherte Werte werden nie zurückgegeben.",
  "secretUnset": "Nicht festgelegt",
  "fingerprint": "Fingerabdruck",
  "secretPlaceholder": "Neuen Geheimniswert eingeben",
  "rotation": "Das bisherige Signaturgeheimnis bleibt 24 Stunden gültig. Aktualisieren Sie den Absender, bevor dieses Fenster endet.",
  "rotationConfirm": "Ich bin bereit, das neue Signaturgeheimnis zu speichern und den Absender zu aktualisieren.",
  "schedule": "Synchronisierungsintervall (Sekunden)",
  "dailyItems": "Tageslimit für Elemente",
  "dailyMb": "Tagesvolumen (MiB)",
  "participants": "Teilnehmende der Besprechung",
  "ownerOnly": "Nur die ausführende Person",
  "attended": "Ausführende Person und zugeordnete E-Mail-Adressen der Anwesenden",
  "onChange": "Wenn sich Inhalte der Quelle ändern",
  "newVersion": "Dokumentversionen behalten",
  "newRecord": "Neuen Eintrag anlegen",
  "onDelete": "Wenn die Quelle ein Element löscht",
  "keep": "Importierten Eintrag behalten",
  "trash": "Infrage kommende importierte Einträge in den Papierkorb verschieben",
  "optional": "Standard aus dem Manifest verwenden / weglassen",
  "trueValue": "Ja",
  "falseValue": "Nein",
  "actions": {
    "test": "Verbindung testen",
    "run": "Jetzt synchronisieren",
    "pause": "Pausieren",
    "resume": "Aktivieren / fortsetzen",
    "reconfirm": "Einwilligung für Besprechungen bestätigen",
    "rotate": "Webhook-Geheimnis erneuern",
    "delete": "Connector löschen",
    "secret": "Geheimnis speichern"
  },
  "states": {
    "draft": "Entwurf",
    "active": "Aktiv",
    "paused": "Pausiert",
    "error": "Braucht Aufmerksamkeit",
    "needs_reconfirm": "Einwilligung erforderlich",
    "revoked": "Widerrufen",
    "pending": "Eingereiht",
    "queued": "Eingereiht",
    "webhook": "Webhook: erneut abrufen",
    "running": "Läuft",
    "ok": "Erfolgreich",
    "failed": "Fehlgeschlagen",
    "aborted": "Unterbrochen",
    "staged": "Zwischengespeichert",
    "delivering": "Wird zugestellt",
    "delivered": "Zugestellt",
    "unchanged": "Unverändert",
    "held": "Zurückgehalten",
    "skipped": "Übersprungen",
    "deleted_at_source": "An der Quelle gelöscht",
    "test": "Verbindungstest",
    "sync": "Synchronisierung",
    "pull": "Synchronisierung",
    "backfill": "Nachladen"
  },
  "jsonHint": "Geben Sie für strukturierte Werte JSON ein. Die Konfiguration enthält keine Geheimnisse."
};

export const connectorErrors: Messages<typeof en.connectorErrors> = {
  "egress_request_invalid": {
    "text": "Der Connector hat eine Anfrage gebaut, die die Egress-Richtlinie ablehnt (Methode, Header, Größe oder eine Adresse, die das Zugriffstoken des Laufs enthält).",
    "action": "Melden Sie das der Entwicklung des Connectors; der Lauf wird automatisch wiederholt."
  },
  "egress_dns": {
    "text": "Der Hostname des Anbieters konnte nicht aufgelöst werden.",
    "action": "Prüfen Sie die Adresse und das DNS der Worker; der Lauf wird automatisch wiederholt."
  },
  "egress_tls": {
    "text": "Die TLS-Verbindung zum Anbieter ist fehlgeschlagen (Zertifikat oder Handshake).",
    "action": "Prüfen Sie das Zertifikat des Anbieters; der Lauf wird automatisch wiederholt."
  },
  "egress_unreachable": {
    "text": "Der Anbieter war nicht erreichbar.",
    "action": "Keine, wenn es kurz dauert; der Lauf wird automatisch wiederholt."
  },
  "egress_timeout": {
    "text": "Der Anbieter hat nicht rechtzeitig geantwortet.",
    "action": "Keine, wenn es kurz dauert; der Lauf wird automatisch wiederholt."
  },
  "egress_too_large": {
    "text": "Die Antwort des Anbieters war größer, als der Connector lesen darf.",
    "action": "Verringern Sie die Seitengröße des Connectors; der Lauf wird automatisch wiederholt."
  },
  "egress_aborted": {
    "text": "Die Anfrage wurde gestoppt (der Lauf ist beendet oder die Worker wurden gestoppt).",
    "action": "Keine: Der nächste Lauf macht weiter."
  },
  "egress_bad_json": {
    "text": "Die Antwort des Anbieters war nicht das JSON, das der Connector erwartet hat.",
    "action": "Prüfen Sie die Adresse des Connectors; der Lauf wird automatisch wiederholt."
  },
  "auth_failed": {
    "text": "Der Anbieter hat die Zugangsdaten des Connectors abgelehnt.",
    "action": "Legen Sie in den Geheimnissen des Connectors einen gültigen Schlüssel oder Token fest und setzen Sie ihn dann fort."
  },
  "rate_limited": {
    "text": "Der Dienst hat darum gebeten, langsamer zu arbeiten.",
    "action": "Warten Sie: Die Verarbeitung wird nach der verlangten Pause automatisch fortgesetzt."
  },
  "vendor_unavailable": {
    "text": "Der Dienst des Anbieters hat mit einem eigenen Fehler geantwortet.",
    "action": "Keine, wenn es kurz dauert; der Lauf wird automatisch wiederholt."
  },
  "vendor_not_found": {
    "text": "Der Anbieter hat geantwortet, dass die angeforderte Ressource nicht existiert.",
    "action": "Prüfen Sie die Adresse und die Konfiguration des Connectors."
  },
  "vendor_refused": {
    "text": "Der Anbieter hat die Anfrage abgelehnt.",
    "action": "Prüfen Sie die Konfiguration des Connectors."
  },
  "secret_unreadable": {
    "text": "Ein Geheimnis des Connectors lässt sich nicht entschlüsseln (der Einstellungsschlüssel hat sich geändert oder der Wert ist beschädigt).",
    "action": "Legen Sie das Geheimnis erneut fest und setzen Sie den Connector dann fort."
  },
  "secret_missing": {
    "text": "Ein erforderliches Geheimnis des Connectors ist nicht festgelegt.",
    "action": "Legen Sie das Geheimnis fest und setzen Sie den Connector dann fort."
  },
  "config_invalid": {
    "text": "Die Konfiguration des Connectors passt nicht zu seiner Art.",
    "action": "Korrigieren Sie die Konfiguration und setzen Sie den Connector dann fort."
  },
  "kind_unknown": {
    "text": "Diese Version enthält keinen Connector dieser Art (oder sein Paket ist nicht eingeschaltet).",
    "action": "Schalten Sie das Paket in integrations.connectors_packs ein oder löschen Sie den Connector."
  },
  "pull_unsupported": {
    "text": "Dieser Connector ruft nichts selbst ab; er empfängt nur Webhooks.",
    "action": "Keine: Senden Sie Elemente an seine Webhook-Adresse."
  },
  "folder_root_denied": {
    "text": "Der Ordner des Connectors liegt nicht unter einem erlaubten Stammverzeichnis (integrations.connectors_folder_roots).",
    "action": "Binden Sie den Ordner unter einem erlaubten Stammverzeichnis ein oder fügen Sie das Stammverzeichnis hinzu und setzen Sie den Connector dann fort."
  },
  "entity_system:missing": {
    "text": "Der Connector schreibt Entitäten, hat aber keinen Systemcode.",
    "action": "Legen Sie den Systemcode des Connectors fest und setzen Sie ihn dann fort."
  },
  "entity_system:invalid": {
    "text": "Der Systemcode des Connectors ist kein gültiger Code.",
    "action": "Korrigieren Sie den Systemcode und setzen Sie den Connector dann fort."
  },
  "entity_system:reserved": {
    "text": "Der Systemcode des Connectors ist vom Gedächtnis oder von einem Paket reserviert.",
    "action": "Wählen Sie einen anderen Systemcode und setzen Sie den Connector dann fort."
  },
  "entity_system:taken": {
    "text": "Ein anderer Connector schreibt bereits Entitäten unter diesem Systemcode.",
    "action": "Wählen Sie einen anderen Systemcode und setzen Sie den Connector dann fort."
  },
  "state_too_large": {
    "text": "Der Connector hat versucht, mehr als 16 KiB Zustand zu speichern.",
    "action": "Melden Sie das der Entwicklung des Connectors."
  },
  "state_readonly": {
    "text": "Der Connector hat versucht, seinen Zustand während eines Tests zu ändern, der nichts schreibt.",
    "action": "Melden Sie das der Entwicklung des Connectors."
  },
  "state_not_json": {
    "text": "Der Connector hat versucht, einen Zustand zu speichern, der kein einfaches JSON ist.",
    "action": "Melden Sie das der Entwicklung des Connectors."
  },
  "storage_unavailable": {
    "text": "Der Objektspeicher ist nicht erreichbar.",
    "action": "Prüfen Sie den Objektspeicher; die Verarbeitung wird automatisch wiederholt."
  },
  "oauth_refused": {
    "text": "Die Autorisierung dieses Connectors beim Anbieter kann nicht mehr verwendet werden.",
    "action": "Öffnen Sie „Meine Quellen“ und verbinden Sie das Konto neu, oder pausieren Sie den Connector und setzen Sie ihn fort. Tritt es wieder auf, prüft ein Administrator die Anwendung beim Anbieter: Die API ist aktiviert und die Berechtigung ist erlaubt."
  },
  "oauth_app_missing": {
    "text": "Die Verbindung zu diesem Anbieter ist hier nicht eingerichtet, oder der Anbieter lehnt die Anwendung ab.",
    "action": "Ein Administrator prüft, dass Connectors eingeschaltet sind, dass die Adresse des Arbeitsplatzes festgelegt ist und dass Client-ID und Client-Secret der Anwendung in den Einstellungen stehen."
  },
  "oauth_scope_missing": {
    "text": "Der Anbieter hat eine Berechtigung nicht erteilt, die dieser Connector braucht.",
    "action": "Verbinden Sie das Konto neu und erlauben Sie sie."
  },
  "listing_too_large": {
    "text": "Die Liste der Besprechungen eines Tages beim Anbieter ist länger, als ein Connector verfolgen kann.",
    "action": "Pausieren Sie den Connector und setzen Sie ihn fort, um diesen Tag erneut zu versuchen. Eine neue Verbindung beginnt ein neues Lesen, das erst nach diesem Tag beginnt, wenn der Tag mehr als 30 Tage zurückliegt."
  },
  "oauth_attempt_pending": {
    "text": "Das Konto wurde gerade verbunden, daher hat dieser Lauf das Abrufen nicht begonnen.",
    "action": "Keine: Das Abrufen wurde absichtlich ausgelassen."
  },
  "oauth_owner_inactive": {
    "text": "Die Person, als die der Connector schreibt, ist nicht aktiv. Der Connector wurde geschlossen und seine Token wurden entfernt.",
    "action": "Keine: An diesem Connector ist nichts zu tun."
  },
  "connector_not_active": {
    "text": "Der Connector ist nicht aktiv, daher wurde der angeforderte Lauf nicht gestartet.",
    "action": "Setzen Sie den Connector fort und starten Sie den Lauf erneut."
  },
  "connector_revoked": {
    "text": "Der Connector wurde widerrufen oder gelöscht, während der Lauf wartete.",
    "action": "Keine."
  },
  "lease_lost": {
    "text": "Ein anderer Worker-Prozess hat den Lauf übernommen, nachdem dieser nicht mehr geantwortet hat.",
    "action": "Keine: Ein Lauf macht weiter."
  },
  "interrupted": {
    "text": "Der Worker-Prozess, der den Lauf ausgeführt hat, wurde vor dem Ende des Laufs beendet.",
    "action": "Keine: Der nächste Lauf macht weiter."
  },
  "aborted": {
    "text": "Die Worker wurden während des Laufs gestoppt; die Position der zuletzt abgeschlossenen Seite bleibt erhalten.",
    "action": "Keine: Der nächste Lauf macht weiter."
  },
  "deadline": {
    "text": "Der Lauf hat länger gedauert, als ein Lauf dauern darf; die Position der zuletzt abgeschlossenen Seite bleibt erhalten.",
    "action": "Keine: Der nächste Lauf macht dort weiter, wo dieser aufgehört hat."
  },
  "internal": {
    "text": "Ein unerwarteter Fehler hat die Verarbeitung unterbrochen.",
    "action": "Die Verarbeitung wird automatisch wiederholt; prüfen Sie die Dienstprotokolle, wenn es weiter auftritt."
  },
  "egress_blocked:url": {
    "text": "Die eingestellte Adresse ist keine gültige URL für einen Connector (Benutzernamen, Passwörter und Port 0 werden abgelehnt).",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:scheme": {
    "text": "Der Connector darf nur https verwenden (unverschlüsseltes http nur innerhalb der erlaubten privaten Netze).",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:host": {
    "text": "Der Connector hat einen Host angefragt, den er nicht erreichen darf (sein Manifest oder seine eingestellte Adresse nennt den einzigen erlaubten Host).",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:private": {
    "text": "Die Adresse liegt in einem privaten Netz, das integrations.connectors_private_networks nicht aufführt.",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:loopback": {
    "text": "Die Adresse ist eine Loopback-Adresse dieses Servers; Connectors erreichen sie nie.",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:link_local": {
    "text": "Die Adresse ist eine Link-Local-Adresse; Connectors erreichen sie nie.",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:metadata": {
    "text": "Die Adresse ist ein Metadatendienst einer Cloud; Connectors erreichen ihn nie.",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:reserved": {
    "text": "Die Adresse liegt in einem reservierten Bereich oder einem Bereich für besondere Zwecke; Connectors erreichen sie nie.",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "egress_blocked:redirect": {
    "text": "Der Anbieter hat mit einer Weiterleitung geantwortet, der der Connector nicht folgen darf.",
    "action": "Korrigieren Sie die Adresse oder die erlaubten privaten Netze unter „Integrationen“ und setzen Sie den Connector dann fort."
  },
  "owner_inactive": {
    "text": "Die Person, als die der Connector schreibt, fehlt, ist deaktiviert oder eine Demo-Person.",
    "action": "Wählen Sie eine aktive ausführende Person und setzen Sie den Connector dann fort."
  },
  "run_as_denied": {
    "text": "Der Connector schreibt Besprechungen oder in einen persönlichen Bereich, und die ausführende Person hat ihn nicht selbst angelegt oder ihre Einwilligung für Besprechungen nicht selbst bestätigt.",
    "action": "Löschen Sie den Connector; die Person verbindet ihre eigenen Besprechungen und persönlichen Quellen."
  },
  "space_denied": {
    "text": "Der Zielbereich ist archiviert oder nicht mehr vorhanden, oder die ausführende Person kann dort nicht mehr schreiben.",
    "action": "Stellen Sie die Mitgliedschaft der Person wieder her oder wählen Sie ein anderes Ziel und setzen Sie den Connector dann fort."
  },
  "space_unsupported": {
    "text": "Connectors schreiben in dieser Version nicht in den unternehmensweiten Bereich.",
    "action": "Wählen Sie einen Team-, Projekt- oder persönlichen Bereich als Ziel."
  },
  "class_gate": {
    "text": "Der Connector liefert nur geschlossene Einträge, und der Zielbereich würde diesen Eintrag offen machen.",
    "action": "Wählen Sie einen geschlossenen Bereich als Ziel oder stellen Sie die Datenklasse des Connectors so ein, dass sie dem Bereich folgt."
  },
  "consent_outdated": {
    "text": "Der Text der Einwilligung für Besprechungen hat sich geändert, seit die ausführende Person ihn bestätigt hat.",
    "action": "Die ausführende Person bestätigt den aktuellen Text. Zurückgehaltene Besprechungen, deren Inhalt noch aufbewahrt wird, gehen dann zurück in die Zustellung, die ihre üblichen Prüfungen anwendet und einen aktiven Connector braucht."
  },
  "open_check": {
    "text": "Der Eintrag wäre für Agenten sichtbar, und die Freigabeprüfung hat etwas gefunden, das geschlossen bleiben muss.",
    "action": "Korrigieren Sie den Inhalt an der Quelle oder liefern Sie ihn in einen geschlossenen Bereich."
  },
  "class_denied": {
    "text": "Das Gedächtnis hat sich geweigert, diesen Eintrag mit dieser Datenklasse zu schreiben.",
    "action": "Prüfen Sie den Zielbereich und seine Klasse."
  },
  "never_open": {
    "text": "Eine Regel dieser Installation hält diesen Inhalt aus der offenen Klasse heraus.",
    "action": "Liefern Sie ihn in einen geschlossenen Bereich."
  },
  "placement_unavailable": {
    "text": "Dieselbe Datei existiert bereits in einem anderen Bereich der ausführenden Person, und das Gedächtnis kann sie nicht in den Zielbereich des Connectors legen.",
    "action": "Verschieben oder entfernen Sie die vorhandene Kopie und wiederholen Sie dann das zurückgehaltene Element."
  },
  "over_daily_budget": {
    "text": "Dieses Element allein ist größer als das gesamte tägliche Upload-Budget der ausführenden Person und würde deshalb ewig warten.",
    "action": "Erhöhen Sie limits.upload_daily und wiederholen Sie dann das zurückgehaltene Element, oder senden Sie ein kleineres Element aus der Quelle."
  },
  "versions_unavailable": {
    "text": "Das Dokument hat sich an der Quelle geändert, und diese Installation kann noch keine Dokumentversionen behalten.",
    "action": "Warten Sie auf Dokumentversionen oder stellen Sie den Connector so ein, dass er bei einer Änderung einen neuen Eintrag anlegt."
  },
  "version_denied": {
    "text": "Das Dokument hat sich an der Quelle geändert, und die ausführende Person darf keine Version hinzufügen (jemand anderes hat die aktuelle Version verfasst).",
    "action": "Machen Sie die verfassende Person zur ausführenden Person oder stellen Sie den Connector so ein, dass er bei einer Änderung einen neuen Eintrag anlegt; wiederholen Sie dann das zurückgehaltene Element."
  },
  "record_moved": {
    "text": "Das Dokument hat sich an der Quelle geändert, und der daraus entstandene Eintrag wurde aus dem Zielbereich des Connectors verschoben; der Connector folgt ihm nicht.",
    "action": "Verschieben Sie den Eintrag zurück oder löschen Sie ihn, um einen neuen Eintrag zu erhalten, und wiederholen Sie dann das zurückgehaltene Element."
  },
  "over_connector_daily": {
    "text": "Dieses Element allein ist größer als das gesamte Tagesvolumen des Connectors und würde deshalb ewig warten.",
    "action": "Erhöhen Sie das Tagesvolumen des Connectors (Richtlinie daily_mb oder integrations.connectors_daily_mb) und wiederholen Sie dann das zurückgehaltene Element."
  },
  "connector_daily": {
    "text": "Das eigene Tageskontingent des Connectors (Elemente oder Volumen) ist aufgebraucht.",
    "action": "Keine: Die wartenden Elemente werden am nächsten Tag von selbst zugestellt. Ein erhöhtes Tageskontingent gilt sofort für neue Elemente; bereits wartende Elemente warten weiterhin bis zum nächsten Tag."
  },
  "upload_daily": {
    "text": "Das tägliche Upload-Budget der ausführenden Person ist aufgebraucht (es teilt sich mit ihren eigenen Uploads).",
    "action": "Keine: Die Zustellung geht am nächsten Tag von selbst weiter."
  },
  "in_progress": {
    "text": "Der Zieleintrag wurde gerade verschoben; die Zustellung wird automatisch wiederholt.",
    "action": "Keine."
  },
  "invalid_argument": {
    "text": "Das Gedächtnis hat das Element als ungültig abgelehnt.",
    "action": "Korrigieren Sie das Element an der Quelle und senden Sie es erneut."
  },
  "too_large": {
    "text": "Das Element ist größer, als diese Installation annimmt.",
    "action": "Senden Sie ein kleineres Element oder erhöhen Sie das Upload-Limit."
  },
  "staged_missing": {
    "text": "Der zwischengespeicherte Inhalt des Elements ist nicht mehr vorhanden (nach 7 Tagen ohne Zustellung entfernt).",
    "action": "Senden Sie das Element erneut aus der Quelle."
  },
  "staged_invalid": {
    "text": "Der zwischengespeicherte Inhalt des Elements konnte nicht gelesen werden.",
    "action": "Senden Sie das Element erneut aus der Quelle."
  },
  "format_not_accepted": {
    "text": "Dieses Dateiformat nimmt das Gedächtnis derzeit nicht an.",
    "action": "Schalten Sie das Format ein (Dokumentkonverter) und senden Sie die Datei erneut."
  },
  "entities_unresolved": {
    "text": "Zugestellt; einige Entitätsverweise des Elements wurden nicht gefunden und nicht verknüpft.",
    "action": "Keine: Die Verknüpfung über den Namen erfolgt in der Verarbeitung."
  },
  "delete_kept": {
    "text": "An der Quelle gelöscht; der Eintrag bleibt im Gedächtnis (der Connector behält Einträge, wenn die Quelle sie löscht).",
    "action": "Keine; löschen Sie den Eintrag von Hand, wenn er entfernt werden soll, oder stellen Sie den Connector so ein, dass solche Einträge in den Papierkorb verschoben werden."
  },
  "delete_trashed": {
    "text": "An der Quelle gelöscht; der Eintrag wurde in den Papierkorb der ausführenden Person verschoben. Nur seine letzte Fassung wird entfernt: Frühere Versionen einer an der Quelle geänderten Besprechung und frühere Einträge einer geänderten Notiz oder eines geänderten Dokuments bleiben im Gedächtnis.",
    "action": "Keine; die Person kann ihn aus dem Papierkorb wiederherstellen, solange der Papierkorb ihn aufbewahrt, und frühere Versionen von Hand löschen, wenn sie entfernt werden sollen."
  },
  "delete_skipped_shared": {
    "text": "An der Quelle gelöscht; der Eintrag bleibt, weil der Connector ihn nicht allein angelegt hat: Er existierte schon vor dem Connector, ein anderes Element eines Connectors verweist auf ihn, jemand hat dieselbe Datei in einen anderen Bereich gelegt, oder er hat jetzt eine andere verantwortliche Person.",
    "action": "Keine; löschen Sie den Eintrag von Hand, wenn er entfernt werden soll."
  },
  "delete_skipped_moved": {
    "text": "An der Quelle gelöscht; der Eintrag bleibt, weil er nicht mehr im Zielbereich des Connectors liegt (verschoben, oder das Ziel ist nicht nutzbar, z. B. archiviert). Die Löschung wird nicht erneut versucht.",
    "action": "Keine; löschen Sie den Eintrag von Hand, wenn er entfernt werden soll."
  },
  "delete_skipped_owner": {
    "text": "An der Quelle gelöscht; der Eintrag bleibt, weil die ausführende Person bei der Bearbeitung der Löschung nicht handeln konnte (fehlt, ist deaktiviert oder nicht die Person, als die der Connector schreibt). Die Löschung wird nicht erneut versucht.",
    "action": "Keine; löschen Sie den Eintrag von Hand, wenn er entfernt werden soll."
  },
  "delete_no_record": {
    "text": "An der Quelle gelöscht, bevor daraus ein Eintrag wurde, oder sein Eintrag ist bereits weg.",
    "action": "Keine."
  },
  "delete_failed": {
    "text": "An der Quelle gelöscht; das Verschieben des Eintrags in den Papierkorb ist mehrmals fehlgeschlagen, der Eintrag bleibt.",
    "action": "Prüfen Sie das Gateway-Protokoll; löschen Sie den Eintrag von Hand, wenn er entfernt werden soll."
  },
  "operator_unlinked": {
    "text": "Ihr Admin-Konto hat kein aktives Profil einer Person.",
    "action": "Verknüpfen Sie Ihr Konto mit einer Person, bevor Sie persönliche Quellen oder Besprechungen verbinden."
  },
  "connector_untested": {
    "text": "Dieser Entwurf hat keinen erfolgreichen Verbindungstest.",
    "action": "Führen Sie einen Test aus, aktualisieren Sie, um das Ergebnis zu sehen, und aktivieren Sie dann."
  },
  "connector_config": {
    "text": "Die Konfiguration passt nicht zu dieser Art von Connector.",
    "action": "Korrigieren Sie die markierten Felder und speichern Sie erneut."
  },
  "connector_request": {
    "text": "Die Connector-Anfrage enthält ein ungültiges Feld.",
    "action": "Prüfen Sie Name, Kennungen, Ziel und Feldformate."
  },
  "connector_policy": {
    "text": "Die Synchronisierungsrichtlinie ist ungültig.",
    "action": "Prüfen Sie das Intervall und die Tageslimits anhand des Manifests."
  },
  "connector_kind": {
    "text": "Diese Art von Connector ist nicht verfügbar.",
    "action": "Wählen Sie eine Art, die in dieser Installation eingeschaltet ist."
  },
  "connector_kind_personal": {
    "text": "Diese Art verbindet jede Person selbst unter „Meine Quellen“.",
    "action": "Bitten Sie die Person, ihr eigenes Konto unter „Meine Quellen“ zu verbinden. Hier ändern Sie nur den Namen, den Zeitplan und die Tageslimits."
  },
  "connector_owner": {
    "text": "Dieser Connector braucht eine ausführende Person.",
    "action": "Wählen Sie eine aktive Person, die in das Ziel schreiben darf."
  },
  "connector_scope": {
    "text": "Diese Reichweite wird von dieser Art von Connector nicht unterstützt.",
    "action": "Wählen Sie eine angebotene Reichweite."
  },
  "connector_preset": {
    "text": "Diese Voreinstellung für Connectors ist nicht verfügbar.",
    "action": "Schalten Sie das Paket ein oder legen Sie den Connector ohne Voreinstellung an."
  },
  "connector_secret": {
    "text": "Das Geheimnis konnte nicht gespeichert werden.",
    "action": "Geben Sie einen Wert mit 1–8192 Zeichen ein und versuchen Sie es erneut."
  },
  "connector_secret_name": {
    "text": "Dieses Geheimnis wird von dieser Art von Connector nicht vorgesehen.",
    "action": "Verwenden Sie die benannten Geheimnisfelder; erneuern Sie stattdessen das Signaturgeheimnis des Webhooks."
  },
  "connector_consent": {
    "text": "Die Einwilligung für Besprechungen wurde nicht bestätigt.",
    "action": "Lesen Sie die aktuelle Einwilligung für Besprechungen und bestätigen Sie sie als ausführende Person."
  },
  "connector_no_meetings": {
    "text": "Dieser Connector liefert keine Besprechungen.",
    "action": "Eine Einwilligung für Besprechungen ist nicht nötig."
  },
  "connector_no_pull": {
    "text": "Dieser Connector empfängt Elemente, statt sie abzurufen.",
    "action": "Senden Sie eine signierte Webhook-Anfrage."
  },
  "connector_no_webhook": {
    "text": "Dieser Connector hat keinen Webhook-Endpunkt.",
    "action": "Verwenden Sie für diese Art von Connector die Synchronisierung."
  },
  "connector_busy": {
    "text": "Ein Lauf ist bereits eingereiht oder läuft.",
    "action": "Warten Sie auf sein Ergebnis und aktualisieren Sie diese Seite."
  },
  "run_as_fixed": {
    "text": "Die ausführende Person lässt sich bei diesem Connector nicht ändern.",
    "action": "Löschen Sie ihn und lassen Sie die neue Person ihren eigenen Connector anlegen."
  },
  "personal_target": {
    "text": "Ein persönlicher Bereich kann nicht als Team-Ziel angegeben werden.",
    "action": "Lassen Sie das Ziel leer, um Ihren eigenen persönlichen Bereich zu verwenden."
  },
  "entity_scope": {
    "text": "Entitätsregister erfordern die Reichweite „Installation“.",
    "action": "Wählen Sie die Reichweite „Installation“ ohne ausführende Person."
  },
  "role_forbidden": {
    "text": "Die Rolle Ihres Admin-Kontos darf diese Aktion nicht ausführen.",
    "action": "Bitten Sie die Administration, diese Änderung vorzunehmen."
  },
  "breakglass_only": {
    "text": "Der Notfallzugriff erlaubt nur einschränkende Aktionen.",
    "action": "Pausieren oder löschen Sie den Connector; verwenden Sie für andere Änderungen den gewöhnlichen Admin-Zugriff."
  },
  "forbidden": {
    "text": "Ihr Konto darf diese Aktion nicht ausführen.",
    "action": "Prüfen Sie Ihre Rolle und die ausführende Person."
  },
  "not_found": {
    "text": "Der Connector wurde nicht gefunden.",
    "action": "Kehren Sie zur Liste zurück und aktualisieren Sie."
  },
  "gateway_unreachable": {
    "text": "Das Gateway ist nicht erreichbar.",
    "action": "Prüfen Sie den Gateway-Dienst und versuchen Sie es erneut."
  },
  "response_lost": {
    "text": "Die Antwort ging verloren; das Ergebnis ist unbekannt.",
    "action": "Aktualisieren Sie und prüfen Sie den Connector, bevor Sie eine Aktion wiederholen."
  },
  "tool_error": {
    "text": "Das externe Werkzeug für die Suche ist fehlgeschlagen.",
    "action": "Prüfen Sie das eingestellte Werkzeug und seine Argumente; die Suche wird wiederholt."
  },
  "pack_disabled": {
    "text": "Das optionale Connector-Paket ist ausgeschaltet.",
    "action": "Schalten Sie das Paket unter „Integrationen“ ein."
  },
  "headers_missing": {
    "text": "Die Signatur-Header des Webhooks fehlen.",
    "action": "Stellen Sie den Absender so ein, dass er den unveränderten Body nach Standard Webhooks signiert."
  },
  "headers_invalid": {
    "text": "Die Signatur-Header des Webhooks sind ungültig.",
    "action": "Prüfen Sie das Signaturformat beim Absender."
  },
  "timestamp_out_of_window": {
    "text": "Der Zeitstempel des signierten Webhooks liegt außerhalb des zulässigen Zeitfensters.",
    "action": "Gleichen Sie die Uhr des Absenders ab und senden Sie eine neu signierte Anfrage."
  },
  "secret_invalid": {
    "text": "Das Signaturgeheimnis des Webhooks ist ungültig.",
    "action": "Erneuern Sie das Geheimnis und aktualisieren Sie den Absender."
  },
  "signature_mismatch": {
    "text": "Die Signatur des Webhooks passt nicht zu seinem unveränderten Body.",
    "action": "Verwenden Sie das aktuelle Signaturgeheimnis und signieren Sie genau die gesendeten Bytes."
  },
  "push_token": {
    "text": "Die Zugangsdaten für den Push sind ungültig.",
    "action": "Verwenden Sie aktuelle Zugangsdaten, die für diesen Connector berechtigt sind."
  },
  "push_disabled": {
    "text": "Die Webhook-Annahme ist für diese Installation ausgeschaltet.",
    "action": "Schalten Sie die Webhook-Annahme unter „Integrationen“ ein, nachdem Sie ihre Reichweite geprüft haben."
  }
};

export const connectorSkipReasons: Messages<typeof en.connectorSkipReasons> = {
  "no_transcript": {
    "text": "Die Besprechung hatte kein fertiges Transkript, als der Connector ihren Tag abschloss.",
    "action": "Schalten Sie beim Anbieter Transkripte ein."
  },
  "transcript_unreadable": {
    "text": "Das Transkript der Besprechung ließ sich nicht verwenden: Es hatte keinen verwendbaren Text, oder die Antwort des Anbieters dazu hatte nicht die erwartete Form.",
    "action": "Keine: Melden Sie es, wenn es häufig vorkommt."
  },
  "transcript_too_large": {
    "text": "Die Besprechung überschreitet eine Grenze einer Besprechung: die Größe ihres Transkripts, die Zahl ihrer Transkripte oder Segmente oder die zum Lesen nötigen Anfragen.",
    "action": "Keine."
  },
  "download_host_unlisted": {
    "text": "Eine Download-Adresse der Besprechung oder eine Weiterleitung von ihr gehörte nicht zu denen, denen der Connector folgen darf.",
    "action": "Melden Sie das der Entwicklung des Connectors."
  },
  "download_refused": {
    "text": "Der Anbieter hat die Anfrage nach den Daten dieser Besprechung abgelehnt.",
    "action": "Prüfen Sie beim Anbieter, wer die Daten dieser Besprechung herunterladen darf."
  },
  "provider_gone": {
    "text": "Der Anbieter hat geantwortet, dass die Daten dieser Besprechung nicht verfügbar sind.",
    "action": "Keine."
  },
  "provider_unavailable": {
    "text": "Diese Besprechung konnte nicht gelesen werden, bevor der Connector ihren Tag abschloss: Eine Anfrage dafür ist fehlgeschlagen, oder das Lesen dauerte länger als die Zeit, die für eine Besprechung vorgesehen ist.",
    "action": "Verbinden Sie das Konto unter „Meine Quellen“ neu, um sie erneut zu lesen, wenn die Besprechung noch in den Tagen liegt, die ein erstes Lesen abdeckt. Wird die Besprechung nach einer neuen Verbindung genauso übersprungen, dauert ihr Lesen vielleicht länger als die Zeit, die für eine Besprechung vorgesehen ist, oder eine Anfrage dafür ist erneut fehlgeschlagen."
  },
  "field_invalid": {
    "text": "Kennung, Beginn oder Element der Besprechung konnten nicht verwendet werden.",
    "action": "Melden Sie das der Entwicklung des Connectors."
  }
};
