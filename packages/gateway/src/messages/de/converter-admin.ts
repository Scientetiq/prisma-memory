// German texts of the document converter in the admin panel (table ../converter-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { CONV } from "../converter-admin.ts";

export default overlay<typeof CONV>()({
  theConverterIsNotConfiguredIn:
    "Der Konverter ist nicht eingerichtet: Das Gedächtnis nimmt Text und Markdown an. PDF- und Office-Dateien brauchen einen Dokumentkonverter der Art, die diese Version unterstützt; ein solcher Dienst ist in dieser Version nicht öffentlich verfügbar. Wenn Sie einen haben, tragen Sie unter „Einstellungen“ im Abschnitt „Integrationen“ seine Adresse, das Konto und das Passwort ein.",
  theConverterAccountChangedTheNew:
    "Das Konto beim Konverter hat sich geändert. Das neue Konto sieht die Dokumente nicht, die das alte gesendet hat, deshalb werden keine neuen Kopien angelegt. Wurde die Änderung absichtlich vorgenommen, wählen Sie „Konto absichtlich geändert“ und dann „Verbindung prüfen“, um die Dokumente erneut zu senden.",
  theConverterIsNotConfiguredEnter:
    "Der Konverter ist nicht eingerichtet. Tragen Sie unter „Einstellungen“ seine Adresse, das Konto und das Passwort ein und wählen Sie „Verbindung prüfen“.",
  theConverterDeniedAccessToThe:
    "Der Konverter hat dem Konto des Gedächtnisses den Zugriff verweigert. Prüfen Sie unter „Einstellungen“ den Benutzernamen und das Passwort und wählen Sie „Verbindung prüfen“. Die Dokumente warten.",
  signInsAreBlockedUntil: " – Anmeldungen sind bis {hhmm} gesperrt",
  theConverterTemporarilyLockedTheMemory:
    "Der Konverter hat das Konto des Gedächtnisses nach fehlgeschlagenen Anmeldungen vorübergehend gesperrt{value}. Die Dokumente warten.",
  theConverterWasNotRespondingWe:
    "Der Konverter hat nicht geantwortet. Es wird geprüft, ob er jetzt antwortet. Die Dokumente warten und werden automatisch fortgesetzt.",
  nextCheckAt: "; nächste Prüfung um {hhmm}",
  theConverterHasNotRespondedDocuments:
    "Der Konverter hat nicht geantwortet{value}. Die Dokumente warten und werden automatisch fortgesetzt{value2}.",
  anAdministratorPausedAllConversionSelect:
    "Die Administration hat die gesamte Konvertierung angehalten. Wählen Sie „Fortsetzen“, um weiterzumachen.",
  anAdministratorPausedNewDocumentsDocuments:
    "Die Administration hat neue Dokumente angehalten. Dokumente, die bereits an den Konverter gesendet wurden, werden abgeschlossen. Wählen Sie „Fortsetzen“, um die Pause aufzuheben.",
  newDocumentsArePausedBecauseThe:
    "Neue Dokumente sind angehalten, weil der Konverter mehrmals hintereinander unerwartete Antworten geliefert hat. Möglicherweise wurde er aktualisiert. Dokumente, die bereits gesendet wurden, werden abgeschlossen. Prüfen Sie den Konverter und wählen Sie „Fortsetzen“.",
  newDocumentsArePausedBecauseThe2:
    "Neue Dokumente sind angehalten, weil der Konverter seit mehr als 3 Stunden kein Ergebnis geliefert hat. Wählen Sie „Fortsetzen“, um die Pause für 3 Stunden aufzuheben.",
  runningAgainTheConverterIsResponding:
    "Läuft wieder. Der Konverter antwortet und erhält die Dokumente nacheinander, bis das erste fertig ist.",
  theDocumentConverterIsNotConfigured: "der Dokumentkonverter ist nicht eingerichtet",
  theConverterAccountChangedAndNeeds:
    "das Konto beim Konverter hat sich geändert und muss von der Administration bestätigt werden („Verarbeitung“, „Verbindung prüfen“){waitTail}",
  theConverterDeniedAccessToThe2:
    "der Konverter hat dem Konto des Gedächtnisses den Zugriff verweigert. Prüfen Sie die Einstellungen und wählen Sie „Verbindung prüfen“{waitTail}",
  theConverterLockedTheMemoryS: "der Konverter hat das Konto des Gedächtnisses gesperrt{value}{waitTail}",
  newDocumentsAreOnHoldBecause:
    "neue Dokumente sind angehalten, weil der Konverter eine unerwartete Antwort geliefert hat. Prüfen Sie ihn und wählen Sie „Fortsetzen“{waitTail}",
  theConverterHasBeenUnresponsiveFor:
    "der Konverter antwortet seit mehr als {GATE_ALERT_AFTER_HOURS} Stunden nicht (seit {hhmm}){waitTail}",
  aDocumentHasBeenWaitingFor: "ein Dokument wartet seit mehr als einem Tag auf den Konverter{waitTail}",
  theDocumentConverterIsNotConfigured2: "der Dokumentkonverter ist nicht eingerichtet{waitTail}",
  theConverterHasBeenUnresponsiveDocuments: "der Konverter antwortet nicht{value}. Die Dokumente warten{waitTail}",
  aDocumentHasBeenWaitingFor2:
    "ein Dokument wartet seit mehr als {CONVERTER_WAIT_WARN_HOURS} Stunden auf den Konverter{waitTail}",
  theConverterHasReturnedNoResults: "der Konverter hat seit mehr als {value} Stunden kein Ergebnis geliefert{waitTail}",
  documentsAcceptedByTheConverterBut:
    "Dokumente, die der Konverter angenommen hat, aber zu lange nicht startet: {suspect}{waitTail}",
  anAdministratorPausedConversion: "die Administration hat die Konvertierung angehalten",
  anAdministratorPausedNewDocuments: "die Administration hat neue Dokumente angehalten",
  runningWaiting: "läuft; wartend: {waiting}",
  theRequestBodyIsNotJson: "Der Anfragetext ist kein JSON",
  theRequestBodyMustBeA: "Der Anfragetext muss ein JSON-Objekt sein",
  theDatabaseDoesNotContainProcessing: "Die Datenbank enthält processing.converter_holds nicht",
  liveOr: "live: 0 oder 1",
  scopeNewNewDocumentsWaitAnd:
    "scope: new (neue Dokumente warten, bereits gesendete werden abgeschlossen) oder all (die gesamte Verarbeitung stoppt)",
  recordIdRecordUuid: "record_id: UUID des Eintrags",
  confirmNewPrincipalTrueOrFalse: "confirm_new_principal: true oder false",
  theDocumentConverterIsNotConfigured3: "Der Dokumentkonverter ist nicht eingerichtet. Legen Sie integrations.converter_url fest",
  runningSentence: "Läuft.",
  runningWord: "läuft",
  sinceTime: " seit {hhmm}",
  untilTime: " bis {hhmm}",
  waitingSuffix: "; wartend: {waiting}",
  waitKind_queue: "in der Warteschlange",
  waitKind_at_converter: "beim Konverter",
  waitKind_doc_error: "Der Konverter hat das Ergebnis für dieses Dokument noch nicht zurückgegeben",
  waitKind_unavailable: "Konverter nicht erreichbar",
  waitKind_config: "Der Konverter hat dem Konto des Gedächtnisses den Zugriff verweigert",
  waitKind_hold: "von der Administration angehalten",
  waitKind_ocr_rerun: "Texterkennung wird wiederholt",
  waitKind_shaky: "Der Konverter arbeitet unzuverlässig",
  waitKind_storage: "Speicher nicht erreichbar",
  waitKind_other: "sonstiges",
  probe_not_configured: "Der Konverter ist nicht eingerichtet. Geben Sie seine Adresse, das Konto und das Passwort unter „Einstellungen“ ein.",
  probe_unavailable: "Der Konverter antwortet nicht. Die Verbindungsprüfung ohne Anmeldung ist fehlgeschlagen. Dokumente warten und werden automatisch weiterverarbeitet, sobald er antwortet.",
  probe_rejected: "Der Konverter hat dem Konto des Gedächtnisses den Zugriff verweigert. Prüfen Sie Benutzername und Passwort unter „Einstellungen“.",
  probe_locked: "Der Konverter hat das Konto des Gedächtnisses nach fehlgeschlagenen Anmeldungen vorübergehend gesperrt. Versuchen Sie es später erneut.",
  probe_failed: "Die Verbindungsprüfung ist fehlgeschlagen. Der Konverter hat eine unerwartete Antwort geliefert.",
  probe_needs_confirm: "Die Anmeldung war erfolgreich, aber das Konto beim Konverter hat sich geändert und sieht keine Dokumente, die das bisherige Konto gesendet hat. Wurde es absichtlich geändert, wählen Sie „Konto absichtlich geändert“ und prüfen Sie die Verbindung erneut, damit die Dokumente noch einmal gesendet werden.",
  probe_ok: "Die Verbindung funktioniert.",
});
