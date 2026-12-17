// German texts of the summaries of the alerts the background jobs raise (table ../job-alerts.ts). Stored when raised and
// shown on the "Alerts" page; partition names, codes, receivers and service names in the placeholders stay as written.
import { overlay } from "../../i18n-overlay.ts";
import type { JOB_ALERT } from "../job-alerts.ts";

export default overlay<typeof JOB_ALERT>()({
  auditReconcileMismatch:
    "Abgleich des Audit-Protokolls für {day}: {inDb} in der Datenbank, {sent} gesendet. Fehlende Ereignisse werden erneut gesendet",
  archiveWaiting: {
    one: "{count} Monat des Audit-Protokolls, der älter als die Aufbewahrung ist, wartet seit mehr als {days} Tagen auf das Archiv. Der älteste, {partition}, wartet seit {since}: {why}",
    other: "{count} Monate des Audit-Protokolls, die älter als die Aufbewahrung sind, warten seit mehr als {days} Tagen auf das Archiv. Der älteste, {partition}, wartet seit {since}: {why}",
  },
  archiveHoldWindow:
    "die Entfernung wartet auf das Nachtfenster",
  archiveHoldShipCursor:
    "die Entfernung wartet, bis der Versand des Audit-Protokolls den Monat passiert hat",
  archiveHoldHistoryCursor:
    "die Entfernung wartet auf den laufenden Vorgang „Verlauf senden“ des Versands des Audit-Protokolls",
  archiveHoldLockTimeout:
    "die Entfernung konnte die Sperre des Audit-Protokolls nicht erhalten",
  archiveHoldLockConflict:
    "die Entfernung ist auf einen Sperrkonflikt gestoßen",
  archiveHoldNoStorage:
    "der Speicher für geschlossene Daten ist nicht eingerichtet",
  archiveHoldFacts:
    "die Fakten des Monats konnten nicht in die Steuerdatenbank kopiert werden",
  archiveLastFailed:
    "der letzte Versuch ist fehlgeschlagen ({error})",
  archiveStatusIs:
    "der Status seines Archivs ist {status}",
  archiveNotExported:
    "er ist noch nicht exportiert",
  archiveFailed:
    "Das Audit-Archiv von {partition} ist fehlgeschlagen ({error}); der Monat bleibt im Audit-Protokoll und wird später erneut exportiert",
  auditWritesFailed:
    "Schreibvorgänge ins Audit-Protokoll sind fehlgeschlagen: {count} Ereignis(se) warteten in der Audit-Outbox ({source}); sie werden verschoben, sobald das Protokoll antwortet",
  auditJournalConflict:
    "Das Audit-Protokoll enthielt bereits eine Zeile unter der ID und der Wiedergabezeit von {count} wartenden Ereignis(sen), die sich nicht als das Ereignis bestätigen ließ (journal_conflict); die Ereignisse wurden nicht verworfen: Sie wurden unter einer neuen Zeit gespeichert oder bleiben in audit_outbox als abgelehnt (rejected) markiert. Prüfen Sie, wer in audit_events schreibt",
  auditOutboxRefused:
    "Das Audit-Protokoll hat {count} Ereignis(se) aus der Audit-Outbox abgelehnt ({code}); sie bleiben in audit_outbox als abgelehnt (rejected) markiert",
  auditShipFailed:
    "Das Audit-Protokoll wird seit {minutes} min nicht gesendet. Empfänger {sink}, Code {code}",
  auditShipLag:
    "Die Zustellung des Audit-Protokolls liegt {minutes} min zurück. Empfänger {sink}",
  instanceExportStarted:
    "Ein Serverjob hat einen Export des Gedächtnisses gestartet (die ganze Installation oder ein Bereich): Einträge beider Klassen werden in eine Datei auf dem Server geschrieben",
  mailOnHold:
    "E-Mail ist angehalten: {what} ({code}). Nachrichten warten in der Warteschlange ({held} in diesem Durchlauf); nächster Versuch in {minutes} min, sofort nach neuen E-Mail-Einstellungen oder einer erfolgreichen Testnachricht",
  mailLoginRefused:
    "der Mailserver hat die Anmeldung des E-Mail-Kontos abgelehnt",
  mailNoEncryption:
    "die Verschlüsselung mit dem Mailserver (STARTTLS oder TLS) wurde nicht hergestellt",
  readOnBehalfOfMany:
    "Der Dienst „{service}“ hat im Auftrag von {people} verschiedenen Personen an einem Tag gelesen (Schwelle {limit})",
  pinMismatch:
    "Die Anker-Pins stimmen nicht mit den Einstellungen der Datenbank überein. {count} Schlüssel werden als nicht gesetzt behandelt",
  floorButton:
    "Nur „Gehärteten Modus einschalten“ unter „Betriebsbereitschaft“ ändert den Modus in der Datenbank. Dabei werden der Systemschlüssel der Agenten und die aktiven Sitzungen widerrufen",
  floorMismatchDatabase:
    "Die Datenbank steht im Standardmodus, die signierten internen Anker verlangen aber den gehärteten Modus, daher gilt der gehärtete Modus. {button} – tragen Sie nach Verwendung der Schaltfläche die Untergrenze des gehärteten Modus in die Anker ein",
  innerRowMismatch:
    "Die Zeile {serial} der internen Anker weicht vom signierten Dokument ab. Die Worker haben sie nicht bestätigt, daher kann sie die Sicherheitsuntergrenze nicht aufheben. Sie wurde außerhalb des Gateway-Laders geschrieben. Prüfen Sie, wer in die Datenbank geschrieben hat",
  edgeAnchorsRejected:
    "Das Gateway hat die Edge-Anker in seinem Verzeichnis abgelehnt ({code}). Ihr MFA-Minimum wurde nicht angewendet, daher gilt weiterhin die vorherige Zeile",
  edgeAnchorsAppliedMode:
    "Edge-Vertrauensanker angewendet, Seriennummer {serial} (Mindestmodus des zweiten Faktors: {mode})",
  anchorsKindInner:
    "intern",
  anchorsKindEdge:
    "Edge",
  anchorsSerialTaken:
    "Die Seriennummer {serial} der Anker ({kind}) gehört in der Datenbank bereits zu einem anderen Dokument mit einem anderen sha256. Das Dokument wurde nicht angewendet, die bisherigen Anker bleiben in Kraft. Prüfen Sie, wer in die Datenbank geschrieben hat, und verwenden Sie dann ein neues 2-von-3-Dokument mit höherer Seriennummer",
  anchorsRowDiffers:
    "Die Zeile der Anker ({kind}) mit der Seriennummer {serial} in der Datenbank weicht vom signierten Dokument ab: Nach einer Rückstufung des Sicherheitsmodus ist ein neues 2-von-3-Dokument oder die Markierung für deaktivierte Anker nötig",
  anchorsApplied:
    "Vertrauensanker angewendet: {kind}, Seriennummer {serial}",
  policyMismatch:
    "Die Richtliniendatei der Einstellungen passt nicht zu den Ankern. Änderungen an Einstellungen sind gesperrt, bis die Anker erneut signiert sind",
  anchorsRetired:
    "Das Dokument zur Außerbetriebnahme der internen Anker wurde angewendet, Seriennummer {serial}. Die internen Anker sind außer Betrieb. Das frühere Verhalten gilt ohne Sicherheitsuntergrenze",
  edgeAnchorsApplied:
    "Edge-Vertrauensanker angewendet, Seriennummer {serial}",
  anchorsDisabled:
    "Vertrauensanker durch die Markierung {file} deaktiviert (letzte Seriennummer {serial}). Das frühere Verhalten gilt, und die Pins sind inaktiv",
  anchorsRejected:
    "Die neuen Vertrauensanker wurden abgelehnt ({reason}). Die bisherigen Anker bleiben in Kraft",
  modeWatchReadFailed:
    "Die Überwachung des Sicherheitsmodus konnte diese Werte nicht aus der Datenbank lesen: {list}. Sie hat den strengeren Modus angewendet und prüft in einer Stunde erneut",
  downgradePendingSigned:
    "Eine Anfrage zur Rückkehr in den Standardmodus steht aus (signiert): Sie kann frühestens ab {at} UTC angewendet werden. Brechen Sie sie ab, wenn Sie sie nicht gestellt haben",
  downgradePendingUnsigned:
    "Eine Anfrage zur Rückkehr in den Standardmodus wartet auf eine Signatur: Sie kann frühestens ab {at} UTC angewendet werden. Brechen Sie sie ab, wenn Sie sie nicht gestellt haben",
  floorMismatchSetting:
    "Die Datenbank zeigt den Standardmodus, die signierten internen Anker verlangen aber den gehärteten Modus. Der aktive Modus ist gehärtet. {button} – prüfen Sie, wer den Modus außerhalb des normalen Verfahrens geändert hat und wie",
  floorMismatchSql:
    "Die signierten internen Anker verlangen den gehärteten Modus, die Datenbank zeigt aber eine Untergrenze „Standard“. Die Zeile der Anker fehlt oder hat ihre Untergrenze verloren. Der aktive Modus ist gehärtet. {button}",
  adminsShort:
    "Im gehärteten Modus haben weniger als zwei Administrationen des Gedächtnisses Schlüssel ({count}). Niemand kann die Rückkehr in den Standardmodus signieren",
  completionPendingSinceUnknown:
    "Der aktive Modus ist gehärtet, und der „Abschluss“ steht aus: {missing}. Es konnte nicht gelesen werden, wann der Modus eingeschaltet wurde",
  completionPendingDays:
    "Das Gedächtnis wurde vor {days} Tagen in den gehärteten Modus versetzt, und der „Abschluss“ steht aus: {missing}",
  serviceSilent:
    "Der Dienst {service} antwortet nicht: letzter Herzschlag vor {minutes} min",
  serviceCertExpires:
    "Das Zertifikat des Dienstes {service} läuft in {days} Tagen ab.",
  trustRootChanged:
    "Die Vertrauenswurzel der Anker hat sich für {service} geändert: {before}… → {after}…",
  bridgeCertNotPresented:
    "Für {service} wurde eine Abweichung beim Clientzertifikat der Brücke gemeldet. Prüfen Sie den laufenden Dienst",
  certDateUnreadable:
    "Das Ablaufdatum des Zertifikats {label} kann nicht mehr gelesen werden ({word}). Zuletzt bekanntes Datum: {date}",
  certDateNotRead:
    "Nach der Wartezeit liegt kein verwertbares Ablaufdatum für das Zertifikat {label} vor{why}",
  certWhyNoRootsRow:
    ": kein verwertbares Ablaufdatum für dieses Wurzelzertifikat",
  certWhyNoFile:
    ": Es wurde keine Datei gemeldet",
  certExpires:
    "Das Zertifikat {label} läuft in {days} Tagen ab (Stufe {step}){pre}",
  certDateFromFile:
    " – Ablaufdatum aus der Datei, vom laufenden Dienst noch nicht bestätigt",
  certStillPrevious:
    "Zertifikat {label}: Eine Abweichung wurde gemeldet. Prüfen Sie das installierte und das verwendete Zertifikat",
  certNotYetVerifiable:
    "Zertifikat {label}: Das gemeldete Ablaufdatum aus der Datei ist nicht bestätigt",
  edgeCertsUnconfirmed:
    "Die Bestätigung der Edge-Zertifikate ist unvollständig oder veraltet. Letzte Prüfung: {at}",
  edgeCertsUnread:
    "Nach 24 Stunden Wartezeit lagen keine verwertbaren Ablaufdaten der Edge-Zertifikate vor",
  logpumpSilent:
    "Der Verarbeiter der Kernel-Protokolle von Edge (edge-logpump) antwortet seit {minutes} min nicht. Ausgehende Netzwerkversuche von Edge sind derzeit nicht sichtbar",
  mfaModeChanged:
    "Modus des zweiten Faktors für die externe Anmeldung: {from} → {to}",
  manyNewConnections:
    "Eine Person hat an einem Tag {count} neue externe Verbindungen aufgebaut (Schwelle {limit})",
  newNetworkConnection:
    "Eine externe Verbindung kam aus einem neuen Netz {prefix}",
  anchorsRejectedAtStart:
    "Vertrauensanker beim Start abgelehnt ({reason}). Der Prozess {process} wird nicht gestartet",
});
