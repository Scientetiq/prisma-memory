// German texts of the alerts about security-relevant changes (table ../alerts.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { ALERT } from "../alerts.ts";

export default overlay<typeof ALERT>()({
  ssoLoginDisabled:
    "Die persönliche Anmeldung der Administration ist ausgeschaltet. Prüfen Sie die Einstellung und stellen Sie die Anmeldung wieder her.",
  ldapPlainOpen:
    "Die externe Anmeldung ist offen ({flags}), und die Passwörter der Anmeldung gehen unverschlüsselt an den Domänencontroller{who}: {keys}",
  ldapPlainWho: ", {who}",
  anchoredChanged: "Verankerte Einstellungen wurden geändert, während die Anker nicht aktiv waren{who}: {keys}",
  anchoredWho: ", Administration: {who}",
  channelChanged:
    "Der Kanal für Warnmeldungen per E-Mail wurde geändert{who}: {keys}. Die Benachrichtigung geht an die bisherigen und die neuen Empfänger",
  byWho: " ({who})",
  externalWeakenedAction: "Externer Perimeter im Modus basic: Aktion {action} ausgeführt{who}{pre}",
  externalWeakenedKeys: "Externer Perimeter im Modus basic: {keys} abgeschwächt{who}{pre}",
  previousTransportFailed: "; der bisherige E-Mail-Transport konnte die Nachricht nicht senden",
  edgeOpenedByInstaller: "Der Zugriff von außen wurde vom Installationsprogramm auf dem Server geöffnet: {switches}",
  recoveryChanged:
    "Geschützte Einstellungen wurden über die Wiederherstellung des Servers geändert (Befehlszeile auf dem Server): {keys}",
  breakglassLocked:
    "Der Notfallzugriff ist für eine Stunde gesperrt: {failures} fehlgeschlagene Versuche in der letzten Stunde",
  breakglassOpened:
    "Ein Notfallzugriffsfenster wurde geöffnet ({reason}) bis {until} UTC",
  sessionsRevokedCli:
    "Alle Sitzungen der Admin-Konten wurden über die Befehlszeile des Servers widerrufen: {count}. Abgebrochene Anfragen zur Gegenzeichnung: {cancelled}",
  systemKeyIssuedCli:
    "Der Systemschlüssel wurde über die Befehlszeile des Servers ausgestellt (Fingerabdruck {fingerprint}). Widerrufene frühere Schlüssel: {revoked}",
  systemKeyRotatedCli:
    "Der Systemschlüssel wurde über die Befehlszeile des Servers rotiert (Fingerabdruck {fingerprint}). Widerrufene frühere Schlüssel: {revoked}",
  basicReturnCanceledCli:
    "Die Anfrage zur Rückkehr in den Modus basic wurde über die Befehlszeile des Servers abgebrochen",
  edgePreparedUnverified: {
    one: "Das Gateway konnte die Markierung „Edge vorbereitet“ {count} Mal in Folge nicht prüfen. Bis die Prüfung besteht, muss eine Person die Warn-E-Mail mit ihrer eigenen Sitzung ausschalten",
    other: "Das Gateway konnte die Markierung „Edge vorbereitet“ {count} Mal in Folge nicht prüfen. Bis die Prüfung besteht, muss eine Person die Warn-E-Mail mit ihrer eigenen Sitzung ausschalten",
  },
  routeWithoutClass:
    "Route der Admin-API ohne Klasse: {method} {path}",
  recoveryActor:
    "Befehlszeile auf dem Server",
  roleGrantedRecovery:
    "Rolle {role} an {login} vergeben ({who})",
  roleRevokedRecovery:
    "Rolle {role} von {login} entzogen ({who})",
  basicReturnCanceled:
    "Die Anfrage zur Rückkehr in den Modus basic wurde abgebrochen ({login})",
  sessionAddressChanged:
    "Die Sitzung des Admin-Kontos {login} kam von einer anderen Adresse und wurde widerrufen",
  sessionEndRequested:
    "Eine Administration hat das Beenden der Sitzung einer anderen Administration angefordert",
  setupModeExpired:
    "Der Einrichtungsmodus wurde geschlossen: Seine Zeit ist abgelaufen. Die Konfiguration über die API folgt wieder den üblichen Regeln",
  failedSignInsForLogin: {
    one: "{count} fehlgeschlagener Anmeldeversuch eines Admin-Kontos für {login} in 15 Minuten",
    other: "{count} fehlgeschlagene Anmeldeversuche eines Admin-Kontos für {login} in 15 Minuten",
  },
  failedSignInsFromAddress: {
    one: "{count} fehlgeschlagener Anmeldeversuch eines Admin-Kontos von {ip} in 15 Minuten",
    other: "{count} fehlgeschlagene Anmeldeversuche eines Admin-Kontos von {ip} in 15 Minuten",
  },
  adminSignedIn:
    "Das Admin-Konto {login} hat sich angemeldet ({method})",
  signInMethodSso:
    "Single Sign-on",
  signInMethodSsoKey:
    "Single Sign-on und Sicherheitsschlüssel",
  signInMethodSsoEmergency:
    "Single Sign-on, Notfallzugriff",
  webauthnKeyCopied:
    "Der Schlüssel des Admin-Kontos {login} scheint eine Kopie zu sein. Sein Signaturzähler ist nicht gestiegen, daher wurde der Schlüssel ausgeschaltet",
  webauthnKeyRegistered:
    "Das Admin-Konto {login} hat einen WebAuthn-Schlüssel registriert",
  webauthnKeyRegisteredEmergency:
    "Das Admin-Konto {login} hat während des Notfallzugriffs einen WebAuthn-Schlüssel registriert",
  webauthnKeyDeleted:
    "Das Admin-Konto {login} hat den eigenen WebAuthn-Schlüssel gelöscht",
  webauthnKeyDisabled:
    "Das Admin-Konto {login} hat den WebAuthn-Schlüssel einer anderen Person ausgeschaltet. Verbleibende Schlüssel dieser Person: {left}{tail}",
  webauthnFewerKeys:
    " – weniger als {min}. Bitten Sie die Person, einen Ersatz zu registrieren",
  webauthnOnlyEmergency:
    " – die Person kann sich nur über den Notfallzugriff anmelden",
  firstAdminAssigned:
    "{login} wurde als erste Administration des Gedächtnisses eingesetzt (Befehl first-admin mit dem Installationscode)",
  archiveHashMismatch:
    "Die heruntergeladenen Bytes des Audit-Archivs weichen vom aufgezeichneten Hash ab: {what} von {partition} ({reason}); Download {download} fehlgeschlagen – stellen Sie seine Bytes nicht wieder her, prüfen Sie den Bucket für geschlossene Daten und vergleichen Sie das Manifest mit audit_archive_runs, bevor Sie es erneut versuchen",
  archiveManifest:
    "das Manifest",
  archivePart:
    "Teil {part}",
  systemKeyWhileDisabled:
    "Ein Systemschlüssel wurde vorgelegt, obwohl Systemschlüssel ausgeschaltet sind (admin.system_key_admin)",
  actedWithoutConsent:
    "Der Dienst „{service}“ hat im Auftrag einer Person gehandelt, die nicht eingewilligt hat. Der Lesezugriff in ihrem Auftrag wurde eingeschränkt",
  personLinkEndedSessions:
    "Die Änderung der Personenverknüpfung eines Admin-Kontos hat dessen laufende Sitzungen beendet",
  groupMembershipExpired:
    "Mitgliedschaft in Verzeichnisgruppen abgelaufen: {groups} Gruppe(n) seit {hours} h nicht geprüft, {removed} Mitgliedschaft(en) entfernt, bis das Verzeichnis antwortet (eine Gruppe über ldap.group_max_members kommt nicht von selbst zurück)",
  approvalRequested:
    "Neue Anfrage zur Gegenzeichnung von {login}: {summary}",
  approvalExecuted:
    "Anfrage zur Gegenzeichnung ({action}) ausgeführt, Antwort {status}",
  adminListenerAbsent:
    "Das Gateway läuft nach der Einrichtung ohne seinen Admin-Listener (MEMORY_ADMIN_LISTEN ist nicht gesetzt). Persönliche Sitzungen sind nicht verfügbar, und die Gruppe „always“, die Warn-E-Mail und die Rollen „Nur Menschen“ sind nicht wirksam. Stellen Sie die Konfiguration mit dem Admin-Listener wieder her",
  roleGrantedUnverified:
    "Die Rolle {role} wurde für {login} außerhalb einer persönlichen Sitzung der Administration oder vor der Audit-Protokollierung vergeben. Prüfen Sie sie und entziehen Sie die Rolle im Zweifel",
  localSignInWithoutFactor:
    "Das lokale Admin-Konto {login} hat sich nur mit einem Passwort angemeldet: Es ist kein zweiter Faktor eingerichtet",
  advancedEnabled:
    "Gehärteter Modus eingeschaltet ({login}). Widerrufene Systemschlüssel: {keys}, widerrufene Sitzungen: {sessions}",
  strictModeEnabled:
    "Strenger Verwaltungsmodus eingeschaltet (gehärtet, {login})",
  basicReturnRequested:
    "Anfrage zur Rückkehr in den Standardmodus von {login}. Ausführbar ab {at} UTC, sobald eine andere Administration sie signiert hat",
  basicReturned:
    "Der Modus wurde auf Standard zurückgesetzt ({login}). Abgebrochene Anfragen zur Gegenzeichnung: {count}",
  toolSessionIssued:
    "Das Admin-Konto {login} hat eine Werkzeugsitzung ausgestellt",
  adminDeactivated:
    "Admin-Konto deaktiviert. Widerrufene Sitzungen: {count}",
  gateBatchRefused:
    "Einstellungsstapel abgelehnt. Bei offenem Perimeter würde er eine Bedingung der Schranke abschwächen ({keys}){who}",
  setupModeClosedBy:
    "Der Einrichtungsmodus wurde geschlossen ({by}){keyChange}. Die Konfiguration über die API folgt wieder den üblichen Regeln",
  setupModeClosedAdvanced:
    "der Sicherheitsmodus wurde auf „Gehärtet“ gestellt",
  setupModeKeyReplaced:
    ", der Systemschlüssel wurde ersetzt",
  setupModeKeyRevoked:
    ", der Systemschlüssel wurde widerrufen",
  setupModeOpened:
    "Der Einrichtungsmodus wurde von {login} für {hours} h geöffnet: Bis er schließt, können der Systemschlüssel und der Bereitstellungsbefehl ändern, was sonst nur eine Person in einer persönlichen Sitzung ändert",
  actorSystemKey:
    "Systemschlüssel",
  profileActiveRoleRevokedSecond:
    "Das Profil {login} ist wieder aktiv, und die Rolle {role} wurde entzogen. Vergeben Sie die Rolle mit einer Gegenzeichnung erneut, um sie wiederherzustellen ({who})",
  profileActiveRoleRevokedHuman:
    "Das Profil {login} ist wieder aktiv, und die Rolle {role} wurde entzogen. Nur eine Administration in einer persönlichen Sitzung kann sie wiederherstellen ({who})",
  profileActiveAgain:
    "Das Profil {login} und die Rolle {role} sind wieder aktiv ({who})",
  identityLinksChanged:
    "Der Import der Organisationstabelle hat Admin- oder Audit-Konten für {login} geändert ({who})",
  roleAssigned:
    "Rolle {role} an {login} vergeben ({who})",
  roleRevoked:
    "Rolle {role} von {login} entzogen ({who})",
  oboKeyRegistered:
    "Schlüssel für den Dienst {service} registriert, der im Auftrag einer Person handelt",
  diskLow:
    "{percent} % frei ({where}), unter {min} %. Dateiuploads sind gesperrt. Lesen und Suche funktionieren weiterhin",
  diskInvalidPath:
    "Ungültiger Pfad: Er muss mit „/“ beginnen ({where}). Dateiuploads sind gesperrt. Lesen und Suche funktionieren weiterhin",
  diskUnchecked:
    "Der Speicherplatz konnte nicht geprüft werden ({where}). Dateiuploads sind gesperrt. Lesen und Suche funktionieren weiterhin",
  diskWhere:
    "Pfad {n} von {total} in MEMORY_DISK_GUARD_PATHS",
  actorProvision: "Serverkommandozeile (provision)",
  actorCli: "Serverkommandozeile",
  callReplayMismatch:
    "Ein Aufruf von außen kam unter einer Kennung, die bereits für einen anderen Aufruf erfasst ist. Er wurde nicht ausgeführt. Prüfen Sie die Brücke und den externen Server",
  callAnswerFiltered: "Die Antwort auf einen Aufruf von außen ({tool}) wurde vom ausgehenden Filter zurückgehalten. Der Aufruf selbst wurde ausgeführt",
  edgeCallsAccountPaused:
    "Aufrufe von außen einer Person haben eine Schwelle für Löschungen oder Änderungen überschritten. Der Zugriff von außen ist für sie pausiert; heben Sie die Pause nach der Prüfung auf der Seite des externen Zugriffs auf",
  insideSignInRetired:
    "Ein Update hat die Anmeldung von Agenten innerhalb des Netzes entfernt. Getrennte Agentenverbindungen: {count}. Die Personen verbinden ihre Agenten auf der Seite „Agent verbinden“ neu. Schlüssel von Skripten und Diensten funktionieren weiter.",
});
