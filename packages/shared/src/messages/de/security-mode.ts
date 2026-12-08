// German texts of the security modes and of the gates of the external perimeter (table ../security-mode.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SM } from "../security-mode.ts";

export default overlay<typeof SM>()({
  noEncryption: "keine Verschlüsselung",
  theDirectoryConnectionDoesNotUse:
    "Die Verbindung zum Verzeichnis nutzt kein LDAPS, aber „Passwörter der externen Anmeldung nur über LDAPS prüfen“ ist eingeschaltet (edge.ldap_require_ldaps). Setzen Sie ldap.tls_mode = ldaps, bevor Sie das Flag einschalten, oder schalten Sie die Einstellung aus",
  theDirectoryConnectionIsUnencryptedAnd:
    "Die Verbindung zum Verzeichnis ist unverschlüsselt, und „Ich weiß: Ohne Verschlüsselung…“ ist nicht angehakt (ldap.tls_mode = none ohne ldap.insecure_ack)",
  advancedModeDisallowsAnUnencryptedDirectory:
    "Der gehärtete Modus (advanced) erlaubt keine unverschlüsselte Verbindung zum Verzeichnis (ldap.tls_mode = none)",
  alertEMailIsEnabledSmtp: "Der Versand von Warnmeldungen per E-Mail ist eingeschaltet (smtp.enabled)",
  alertRecipientsAreSetAdminAlert: "Empfänger für Warnmeldungen sind festgelegt (admin.alert_recipients)",
  directoryUsesLdapsOnlyLdapTls: "Das Verzeichnis wird nur über LDAPS genutzt (ldap.tls_mode = ldaps)",
  externalSignInRequiresLdapsEdge: "Die externe Anmeldung verlangt LDAPS (edge.ldap_require_ldaps)",
  theDirectoryChannelIsAllowedBy:
    "Der Kanal zum Verzeichnis ist im aktuellen Modus erlaubt (ldap.tls_mode, ldap.insecure_ack, edge.ldap_require_ldaps)",
  theModeDoesNotAllowThe: "Der Modus erlaubt die Verbindung zum Verzeichnis nicht",
  adLockoutThresholdIsSetEdge: "Die Sperrschwelle von AD ist festgelegt (edge.ad_lockout_threshold)",
  adLockoutWindowIsSetEdge: "Das Sperrfenster von AD ist festgelegt (edge.ad_lockout_window_min)",
  pdcIsSetAndMatchesA: "Der PDC ist festgelegt und entspricht einem Controller in ldap.servers (edge.ad_pdc)",
  pdcEdgeAdPdcDoesNot:
    "Der PDC (edge.ad_pdc) entspricht keinem Controller in ldap.servers (gleicher Name oder gleiche IP). Die Anmeldeprüfung nimmt keinen Kontakt zu ihm auf und lehnt alle ab",
  pdcIsSetEdgeAdPdc: "Der PDC ist festgelegt (edge.ad_pdc)",
  automaticPauseOnPasswordSprayingIs:
    "Die automatische Pause bei Passwort-Spraying ist eingeschaltet (edge.spray_auto_pause)",
  adAdministratorsCannotSignInFrom:
    "AD-Administratoren können sich nicht von außen anmelden (edge.deny_admin_count)",
  signInGroupsAreSetEdge: "Gruppen für die Anmeldung sind festgelegt (edge.login_groups)",
  singleSignOnIsEnabledFor:
    "Single Sign-on ist für die Administration eingeschaltet (admin.sso_login_enabled)",
  signInCheckServiceReportsConnection: "Der Dienst der Anmeldeprüfung meldet die Verbindung: {said}",
  signInCheckServiceReportsConnection2:
    "Der Dienst der Anmeldeprüfung meldet die Verbindung {value}, die Einstellungen sehen aber {value2} vor. Er hat die Einstellungen noch nicht übernommen (er lädt sie einmal pro Minute neu) oder konnte sie nicht neu laden",
  theSignInCheckHasNot:
    "Die Anmeldeprüfung hat den PDC-Emulator und die Budgets nicht bestätigt (pdc_emulator, budgets_ok im Heartbeat von memory-authcheck)",
  theSignInCheckSPdc:
    "Die Antwort der Anmeldeprüfung zur PDC-Rolle ist älter als 10 Minuten oder hat kein Alter (pdc_checked_age_sec im Heartbeat von memory-authcheck plus das Alter der Zeile). Das Verzeichnis antwortet nicht, die Prüfung hat zu lange gedauert oder der Dienst reagiert nicht",
  theSignInCheckReportsOn:
    "Die Anmeldeprüfung meldet die Verbindung zum Verzeichnis für einen anderen Sicherheitsmodus oder meldet keinen Modus (security_mode im Heartbeat von memory-authcheck). Sie hat die Einstellungen noch nicht neu geladen",
  thisBatchAlsoChangesDirectoryPdc:
    "Dieser Änderungssatz ändert auch Einstellungen zu Verzeichnis, PDC oder Budgets. Speichern Sie diese zuerst, warten Sie, bis die Anmeldeprüfung sie übernommen hat (bis zu anderthalb Minuten), und schalten Sie dann die Anmeldung ein",
  theSignInCheckHasNot2:
    "Die Anmeldeprüfung hat die aktuellen Einstellungen zu Verzeichnis, PDC oder Budgets noch nicht übernommen (settings_digest im Heartbeat von memory-authcheck weicht vom Fingerabdruck der Einstellungen ab)",
  servicesAreOutsideTheContainerOr: "Dienste laufen außerhalb des Containers oder reagieren nicht: {notContainer}",
  exporterHasNotConfirmedTheCurrent:
    "Der Exporter hat die aktuellen Anker nicht bestätigt (anchors_serial im Heartbeat muss mindestens der angewendeten Seriennummer entsprechen)",
  edgeAndBridgeHaveNotConfirmed:
    "Edge und Brücke haben die aktuellen Anker nicht bestätigt (die Heartbeats brauchen aktuelle Zeilen für {side} und ein anchors_serial, das mindestens so hoch ist wie die angewendete Seriennummer)",
  theLatestEdgeReconciliationDidNot: "Der letzte Abgleich des Edge-Servers ist nicht sauber durchgelaufen",
  noHighAlertEMailWas:
    "In den letzten 7 Tagen wurde keine dringende Warnmeldung erfolgreich per E-Mail zugestellt",
  theAdminListenerIsNotIsolated:
    "Der Admin-Listener ist nicht auf einem Unix-Socket isoliert (MEMORY_ADMIN_LISTEN)",
  internalAnchorsWithAnAdvancedSecurity: "Interne Anker mit einer Sicherheitsuntergrenze „advanced“ sind angewendet",
  securityFloorInTheAnchors: "Sicherheitsuntergrenze in den Ankern",
  ofInternalAnchorsWithAnAdvanced:
    "2-aus-3 interne Anker mit einer Sicherheitsuntergrenze „advanced“ sind nicht angewendet",
  signTheDocumentOnTheInner:
    "Signieren Sie das Dokument im inneren Perimeter mit security_mode_min: advanced (memory-admin-cli anchors draft --floor advanced) und wenden Sie es an",
  theTrustRootsForTheEdge:
    "Die Vertrauenswurzeln für Edge, Brücke, authcheck und edge-sync nutzen Schlüssel in menschlicher Hand",
  trustRoots: "Vertrauenswurzeln",
  trustRootsHaveNotSwitchedTo: "Die Vertrauenswurzeln sind nicht auf Schlüssel in menschlicher Hand umgestellt",
  servicesReportingARootFingerprintOf:
    "Dienste, die einen Wurzel-Fingerabdruck melden: {reportedCount} von {ROOT_SERVICES_MIN}",
  basicMachineKeysDestroyed: "Maschinenschlüssel des Standardmodus vernichtet",
  basicMachineKeys: "Maschinenschlüssel des Standardmodus",
  destructionOfTheBasicMachineKeys: "Die Vernichtung der Maschinenschlüssel des Standardmodus ist nicht bestätigt",
  accountsHaveBeenRemovedFromDocker:
    "Konten sind aus docker und sudo entfernt, und der Server hat keinen Bereitstellungs-Runner",
  hostAccounts: "Host-Konten",
  itHasNotConfirmedRemovalOf: "Die IT hat das Entfernen der Konten aus docker und sudo nicht bestätigt",
  releasesAreSignedWithHumanHeld:
    "Releases sind mit Schlüsseln in menschlicher Hand signiert, und maschinelle Release-Signaturen werden abgelehnt",
  humanHeldReleaseKey: "Release-Schlüssel in menschlicher Hand",
  switchingReleaseSigningToHumanHeld:
    "Die Umstellung der Release-Signatur auf Schlüssel in menschlicher Hand ist nicht bestätigt",
  followTheReleaseSignersStepIn:
    "Stellen Sie die Signatur der Releases auf die Schlüssel von Personen um und prüfen Sie, dass die alte maschinelle Signatur abgelehnt wird. Bestätigen Sie danach release_signers_human",
  alertMailWarning: "Warnmeldungen per E-Mail funktionieren nicht: Warnmeldungen erscheinen nur im Panel. Richten Sie E-Mail und Empfänger für Warnmeldungen ein, damit Administratoren rechtzeitig davon erfahren.",
  ldapPlainWarning: "Anmeldepasswörter von außen gehen unverschlüsselt an den Domänencontroller",
  ldapStarttlsWarning: "Anmeldepasswörter von außen gehen über StartTLS statt LDAPS an den Domänencontroller: „Passwörter der externen Anmeldung nur über LDAPS prüfen“ (edge.ldap_require_ldaps) ist ausgeschaltet",
  channelUnrecognized: "nicht erkannt",
  ldapPlainRisk: "Ohne Verschlüsselung sendet der Gedächtnis-Server das Passwort einer Person bei der externen Anmeldung im Klartext an den Domänencontroller, sodass jeder, der den Datenverkehr in diesem Teil des internen Netzes sieht, es lesen kann. Ohne TLS kann das Gedächtnis außerdem nicht prüfen, ob der Controller echt ist. Dieselbe Person könnte eine Antwort „Passwort korrekt“ unterschieben und sich von außen als ein anderer Mitarbeiter anmelden, weil der zweite Faktor im Modus basic ausgeschaltet ist. Der einzige Schutz ist eine verschlüsselte Verbindung zum Verzeichnis: LDAPS oder StartTLS.",
  ldapReportedPlainWarning: "Der Dienst zur Anmeldeprüfung meldet: Anmeldepasswörter von außen gehen unverschlüsselt an den Domänencontroller, obwohl die Einstellungen Verschlüsselung verlangen",
  ldapReportedStarttlsWarning: "Der Dienst zur Anmeldeprüfung meldet: Anmeldepasswörter von außen gehen über StartTLS an den Domänencontroller, obwohl die Einstellungen LDAPS vorsehen",
  c2NeedsLoginAndExport: "Schreiben von außen erfordert die eingeschaltete Anmeldung von außen und das Senden von Einträgen an den Edge (edge.login_enabled, edge.export_enabled)",
  c2NeedsQuotaEnforce: "die Tageslimits von außen lehnen Aufrufe über dem Limit ab (edge.quota_mode = enforce)",
  c2NeedsActions: "mindestens eine Aktion ist von außen erlaubt (edge.c2_actions)",
  c2NeedsPause: "alle vier Pausenschwellen für das Schreiben von außen sind festgelegt (edge.c2_pause)",
  adviceQuotaObserve: "Die Tageskontingente von außen zählen Suchen, Lesen und Auflisten nur (edge.quota_mode = observe): Ein solcher Aufruf über dem Kontingent wird trotzdem ausgeführt; das Schreiben von außen behält in jedem Modus seine eigenen Tagesgrenzen. Damit solche Aufrufe abgelehnt werden, setzen Sie edge.quota_mode auf enforce.",
  adviceC2PauseIncomplete: "Nicht jede Pausenschwelle für das Schreiben von außen ist festgelegt (edge.c2_pause): Für eine fehlende gilt die Schwelle des Produkts. Legen Sie alle vier Schwellen für das Schreiben von außen fest.",
  adviceSprayAutoPauseOff: "Die automatische Pause bei Passwort-Spraying ist ausgeschaltet (edge.spray_auto_pause): Werden die Passwörter vieler Personen gleichzeitig ausprobiert, wird die Anmeldung von außen nicht pausiert, es geht nur ein Alarm hinaus. Damit sie automatisch pausiert, schalten Sie edge.spray_auto_pause ein.",
  adviceProfileUnconfirmed: "Einstellungen, die schwächer als ihr Standard sind und seit ihrer letzten Änderung niemand bestätigt hat: {keys}. Bestätigen Sie sie auf der Seite „Betriebsbereitschaft“ oder setzen Sie sie zurück.",
  c2CallexecNotReady: "der Aufrufausführer (memory-callexec) hat einen Schlüssel für Aufrufe und die Signaturschlüssel des Edge nicht bestätigt",
  c2CallexecAnchorsOld: "der Aufrufausführer (memory-callexec) hat die aktuellen Anker des Edge nicht bestätigt",
  c2CallsListenerClosed: "das Gateway hat den Socket für Aufrufe von außen nicht geöffnet oder hat kein Token dafür",
  passwordSourceDisagrees:
    "die Anmeldeprüfung, die Edge-Anker des Gateways und die angewendeten Edge-Anker nennen nicht dasselbe Passwort für die Anmeldung von außen (password_source: das Passwort des Verzeichnisses oder das Passwort für Agenten). Installieren Sie dieselben signierten Edge-Anker auf beiden Servern und starten Sie die Anmeldeprüfung neu",
  noPersonalAdmin:
    "Noch niemand ist als persönlicher Administrator bestätigt: Ohne einen solchen lässt sich im Admin-Bereich nichts ändern, was nur eine Person ändern darf. Führen Sie auf dem Server aus: memory-admin personal-admin confirm --login <Anmeldung des Admin-Bereichs>",
});
