// Admin alerts page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LEVEL_FILTERS: Messages<typeof en.LEVEL_FILTERS> = [
    { value: "all", title: "Alle" },
    { value: "page", title: "Dringend" },
    { value: "high", title: "Hoch" },
    { value: "medium", title: "Mittel" },
    { value: "metric", title: "Zähler" },
];

export const STATUS_FILTERS: Messages<typeof en.STATUS_FILTERS> = [
    { value: "all", title: "Alle" },
    { value: "open", title: "Offen" },
    { value: "acked", title: "Quittiert" },
    { value: "closed", title: "Geschlossen" },
];

export const LEVEL_BADGES: Messages<typeof en.LEVEL_BADGES> = {
    page: { title: "dringend", tone: "danger", hint: "Sendet sofort eine E-Mail an die diensthabende Person, Tag und Nacht: Der Edge-Server könnte kompromittiert oder der Schutz umgangen sein" },
    high: { title: "hoch", tone: "danger", hint: "Sendet sofort eine E-Mail an die Empfänger der Warnmeldungen (Warnmeldungen nur für den Tag warten bis zur Arbeitszeit)" },
    medium: { title: "mittel", tone: "warn", hint: "Wird in die tägliche Übersicht aufgenommen" },
    metric: { title: "Zähler", tone: "info", hint: "Wird nur hier angezeigt, ohne E-Mail" },
};

export const STATUS_BADGES: Messages<typeof en.STATUS_BADGES> = {
    open: { title: "offen", tone: "danger" },
    acked: { title: "quittiert", tone: "ok" },
    closed: { title: "geschlossen", tone: "muted" },
};

export const SUBJECT_TITLES: Messages<typeof en.SUBJECT_TITLES> = {
    person_id: "Person", connection_id: "Verbindung", service: "Dienst", client_id: "Agent", ip_prefix: "Netzwerk", change: "Änderung", test: "Test",
};

export const HOST_FACT_TITLES: Messages<typeof en.HOST_FACT_TITLES> = {
    docker_members: "Mitglieder der Gruppe docker",
    sudo_members: "Mitglieder der Gruppe sudo",
    sudo_nopasswd: "sudo ohne Passwort",
    runner: "Bereitstellungs-Runner auf dem Server",
    docker_user_rules: "Eigene Regeln in der Kette DOCKER-USER",
    signer_owner: "Besitzer der Datei mit dem Vertrauensanker",
    relay_local: "Brücke läuft auf diesem Server",
    relay_egress_rule: "Ausgangsregel der Brücke passt zu Edge-Netzwerk und -Adresse",
    relay_egress_drops: "Von der Ausgangsregel verworfene Pakete der Brücke",
    relay_credentials: "Zugangsdaten der Brücke vorhanden",
    relay_stopped: "Brücke durch den Notaus gestoppt",
    host_addrs: "Adressen dieses Servers",
    edge_tls_not_after: "Ablaufdaten der Edge-Zertifikate (vorgelegte Zertifikate)",
    edge_tls_checked_at: "Zeitpunkt der Prüfung der Edge-Ablaufdaten",
    pki_leaves_not_after: "Ablaufdaten der Client-Zertifikate von Brücke und Proxy",
    pki_roots_not_after: "Ablaufdaten der Stammzertifikate",
    pki_bridge_clients_not_after: "Frühester Ablauf eines Client-Zertifikats der Brücke",
    pki_bridge_clients_missing: "Brücken-Clients mit nicht lesbaren Zertifikaten",
};

export const QUOTA_KIND_TITLES: Messages<typeof en.QUOTA_KIND_TITLES> = {
    search: "Suchen", read: "Lesevorgänge", list: "Listen", text_tokens: "Textvolumen", originals: "Originale (Anzahl)",
    originals_mib: "Originale (MiB)", c2_items: "geschlossene Einträge (Anzahl)", c2_mib: "geschlossene Einträge (MiB)",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noAlertID: "Keine Warnmeldungs-ID",
  markedAsAcknowledged: "Als quittiert markiert",
  alertNotFoundItMayHaveExpired: "Warnmeldung nicht gefunden – sie ist möglicherweise abgelaufen",
  notAcknowledgedResponseValue1: (value1: string | number): string => `Nicht quittiert: Antwort ${value1}`,
  alertsWillAppearInAMinuteRefreshThePage: "Warnmeldungen erscheinen in einer Minute: Seite aktualisieren",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  alerts: "Warnmeldungen",
  alerts2: "Warnmeldungen",
  alertsBySeverity: "Warnmeldungen nach Schweregrad",
  alertsByStatus: "Warnmeldungen nach Status",
  alerts3: "Warnmeldungen",
  all: "alle",
  value1Value2: (value1: string | number, value2: string | number): string => `${value1} · ${value2}`,
  alerts4: "Warnmeldungen",
  noAlerts: "Keine Warnmeldungen.",
  when: "Zeitpunkt",
  severity: "Schweregrad",
  whatHappened: "Was ist passiert",
  acknowledged: "Quittiert",
  when2: "Zeitpunkt",
  firstSeenValue1: "erstmals gesehen {value1}",
  severity2: "Schweregrad",
  whatHappened2: "Was ist passiert",
  eventCode: "Ereigniscode",
  groupingSubjectIdentifierNotAName: "Gruppierungsmerkmal: Kennung, kein Name",
  tag1Value2Tag1: " · <tag1>{value2}</tag1>",
  tag1Value2Tag1Value3Value4: "<tag1>{value2}</tag1>{value3}{value4}",
  acknowledged2: "Quittiert",
  acknowledge: "Quittieren",
  pending: "ausstehend",
  alerts5: "Warnmeldungen",
  deliveryTest: "Zustellungstest",
  sendTestAlerts: "Testwarnmeldungen senden",
  queuing: "Wird eingereiht …",
  prepareDigestNow: "Tagesübersicht jetzt vorbereiten",
  queuing2: "Wird eingereiht …",
  aMemoryAdministratorCanSendTestAlertsAndPrepare: "Die Administration kann Testwarnmeldungen senden und eine außerplanmäßige Tagesübersicht vorbereiten.",
  hostFacts: "Angaben zum Host",
  hostFacts2: "Angaben zum Host",
  theHostCheckHasNotReportedAnyFactsYet: "Im Audit-Protokoll liegt kein Hostbericht vor. Das ist kein Prüfergebnis.",
  hostFactsStale: "Der letzte Bericht ist älter als 24 Stunden oder seine Zeitangabe ist ungültig.",
  hostFactsNoneKnown: "Der letzte Bericht enthält keine anzeigbaren Angaben.",
  lastCheckValue1: "Letzter Bericht: {value1}",
  edgeQuotasRequestsThatWouldBeRefused: "Edge-Kontingente: Anfragen, die abgelehnt würden",
  quotaReport: "Kontingentbericht",
  noRequestsWouldHaveBeenRefusedInTheLast: "In den letzten 14 Tagen wären keine Anfragen abgelehnt worden.",
  who: "Wer",
  quota: "Kontingent",
  daysWithRequestsThatWouldBeRefused: "Tage mit Anfragen, die abgelehnt würden",
  daysWithRefusedRequests: "Tage mit abgelehnten Anfragen",
  who2: "Wer",
  quota2: "Kontingent",
  daysWithRequestsThatWouldBeRefused2: "Tage mit Anfragen, die abgelehnt würden",
  daysWithRefusedRequests2: "Tage mit abgelehnten Anfragen",
  rows: "Zeilen",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  alertsLead: "Warnmeldungen betreffen Anmeldungen der Administration, Änderungen an Rollen, Schlüsseln und Schutz, die Zustellung des Audit-Protokolls und das Lesen im Auftrag von Personen sowie Ereignisse am Edge-Server und bei der Anmeldung von außen: stumme Dienste, Zertifikate, neue Verbindungen und Netzwerke sowie Zugriffsversuche auf das Edge-Netzwerk. Dringende und hohe Warnmeldungen werden sofort per E-Mail gesendet; mittlere kommen in eine tägliche Übersicht (admin.alert_digest_hour). Wiederholte Warnmeldungen werden in einer Zeile mit Wiederholungszähler zusammengefasst. E-Mails werden gesendet, wenn E-Mail eingeschaltet ist und Empfänger in admin.alert_recipients gesetzt sind; andernfalls erscheinen Warnmeldungen nur hier. Nicht zugestellte hohe Warnmeldungen gehen gesammelt in einer E-Mail hinaus, sobald der E-Mail-Versand wieder läuft. Warnmeldungen enthalten keinen Text von Einträgen, keine Suchanfragen und keine Passwörter.",
  testHint: "Drei Testwarnmeldungen – dringend, hoch und mittel – nehmen denselben Weg wie echte: Dringende und hohe Warnmeldungen kommen innerhalb einer Minute per E-Mail an; die mittlere kommt in die Übersicht („Tagesübersicht jetzt vorbereiten“). So prüfen Sie, ob Warnmeldungen die diensthabende Person erreichen.",
  hostFactsHint: "Hostberichte sind optional. Die Betriebsbereitschaft verwendet ausgewählte Angaben zur Brücke aus höchstens 24 Stunden alten Berichten.",
  quotaHint: "Über 14 Tage: Personen, deren externe Anfragen im Beobachtungsmodus (edge.quota_mode) abgelehnt worden wären oder durch Tageslimits abgelehnt wurden, und an wie vielen Tagen. Prüfen Sie vor dem Wechsel von der Beobachtung zur Durchsetzung, dass legitime Arbeit nicht beeinträchtigt wird.",
  administratorWithoutAProfile: "Admin-Konto ohne Profil",
  repeatedValue1Times: (value1: string | number): string => `${value1} Mal wiederholt`,
  fromTheEdgeValue1: (value1: string | number): string => `vom Edge-Server · ${value1}`,
  fromTheEdge: "vom Edge-Server",
  mailIsDisabledSmtpEnabled: "E-Mail ist ausgeschaltet (smtp.enabled)",
  noRecipientsSetAdminAlertRecipients: "keine Empfänger gesetzt (admin.alert_recipients)",
  alertEmailsAreNotBeingSentValue1AlertsAppear: (value1: string | number): string => `Warn-E-Mails werden nicht gesendet: ${value1}. Warnmeldungen erscheinen nur hier; hohe Warnmeldungen gehen gesammelt in einer E-Mail hinaus, sobald der E-Mail-Versand wieder läuft.`,
  testAlertsQueuedUrgentAndHighAlertsWillArrive: "Testwarnmeldungen eingereiht: Dringende und hohe kommen innerhalb einer Minute per E-Mail an; die mittlere kommt in die Übersicht",
  value1ResponseValue2: (value1: string | number, value2: string | number): string => `${value1} (Antwort ${value2})`,
  notQueuedValue1: (value1: string | number): string => `Nicht eingereiht: ${value1}`,
  digestQueuedEmailsValue1: (value1: string | number): string => `Übersicht eingereiht: E-Mails – ${value1}`,
  nothingToIncludeNoNewMediumAlertsOrUnreviewed: "Nichts aufzunehmen: keine neuen mittleren Warnmeldungen und keine ungesichteten Sicherheitswarnmeldungen",
  alertEmailsAreNotBeingSentEnableMailAnd: "Warn-E-Mails werden nicht gesendet: E-Mail einschalten und Empfänger festlegen",
  notQueuedResponseValue1: (value1: string | number): string => `Nicht eingereiht: Antwort ${value1}`,
  yes: "ja",
  no: "nein",
};
