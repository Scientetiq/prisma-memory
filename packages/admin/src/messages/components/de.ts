// Component texts in German. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { pluralOf } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
export const ACTION_FORM_TEXT: Messages<typeof en.ACTION_FORM_TEXT> = {
  openRecord: "Eintrag öffnen",
  recordActions: "auf der Seite des Eintrags – „{value1}“ und „Löschen“",
  sending: "Wird gesendet …",
};

export const STEP_LABEL: Messages<typeof en.STEP_LABEL> = { ok: "erfolgreich", fail: "Fehler", warn: "Warnung", skip: "übersprungen" };

export const ADMIN_PLANE_STUB_TEXT: Messages<typeof en.ADMIN_PLANE_STUB_TEXT> = {
  stubText: "Dieser Abschnitt ist in dieser Version nicht verfügbar.",
};

export const AGENT_CARD_TEXT: Messages<typeof en.AGENT_CARD_TEXT> = {
  cloudAgent: "Cloud-Agent",
  agent: "Agent",
  keyPrefix: (prefix: string): string => `Schlüssel ${prefix}…`,
  validThrough: (day: string): string => `gültig bis einschließlich ${day}`,
  noExpiry: "ohne Ablauf",
  edgeSignIn: "externer Zugriff · Anmeldung auf der Seite des Gedächtnisses",
  reconnectEdge: "Zum erneuten Verbinden verbinden Sie den Agenten noch einmal und geben Ihr Passwort auf der Anmeldeseite des Gedächtnisses ein.",
  retiredByUpgrade: "Durch ein Update getrennt. Verbinden Sie diesen Agenten erneut auf der Seite „Agent verbinden“.",
  connectionExpiry: "{value1} · bis {value2}",
  disconnected: "getrennt",
  disconnect: "Trennen",
  disconnectConfirm: (title: string, hint: string): string => `${title} trennen? Die nächsten Anfragen werden abgelehnt. ${hint}`,
};

export const CONNECTION_KIND_TITLES: Messages<typeof en.CONNECTION_KIND_TITLES> = { vscode: "VS Code", claude_desktop: "Claude Desktop", chatgpt: "ChatGPT", local_other: "Anderer lokaler Agent" };

export const APPROVAL_PENDING_TEXT: Messages<typeof en.APPROVAL_PENDING_TEXT> = {
  request: "Anfrage: {value1}",
  openRequest: "Anfrage öffnen",
};

export const CONFIRM_DIALOG_TEXT: Messages<typeof en.CONFIRM_DIALOG_TEXT> = {
  change: "Was sich ändert",
  who: "Wer es sieht",
  undo: "Ob es sich rückgängig machen lässt",
  cancel: "Abbrechen",
};

export const CONVERTER_BLOCK_TEXT: Messages<typeof en.CONVERTER_BLOCK_TEXT> = {
  title: "Dokumentkonverter",
  state: "Status des Konverters",
  holdNew: "Neue Dokumente anhalten",
  holdNewConfirm: "Das Senden neuer Dokumente an den Konverter anhalten? Bereits gesendete Dokumente werden fertig verarbeitet. Das integrierte Lesen von PDF- und CSV-Dateien wird ebenfalls angehalten.",
  holdAll: "Alles anhalten",
  holdAllConfirm: "Die gesamte Dokumentkonvertierung anhalten? Die Dokumente warten, bis Sie „Fortsetzen“ wählen.",
  resume: "Fortsetzen",
  probe: "Verbindung prüfen",
  probing: "Wird geprüft …",
  accountChangedHint: "Wählen Sie dies nur, wenn das Konto des Gedächtnisses beim Konverter absichtlich geändert wurde. Dokumente, die vom bisherigen Konto gesendet wurden, werden erneut gesendet.",
  accountChanged: " Konto absichtlich geändert",
  lead: "Ein passend eingerichteter Konverter kann die von ihm unterstützten Dateien verarbeiten, darunter Scans und Office-Dateien, sowie die PDF-Dateien, die hochgeladen werden, während er verbunden ist; ohne ihn liest das Gedächtnis die Textebene von PDF-Dateien und die Tabellen aus CSV-Dateien selbst. Der Konverter wird von allen gemeinsam genutzt und verarbeitet Dokumente der Reihe nach. Ist er ausgelastet oder nicht erreichbar, warten die Dokumente und werden automatisch fortgesetzt, ohne Versuche zu verbrauchen. Eine von der Administration gesetzte Pause hält auch das integrierte Lesen von PDF- und CSV-Dateien an.",
  confirmNewAccount: "Um Dokumente mit dem neuen Konto erneut zu senden, wählen Sie „Konto absichtlich geändert“ und „Verbindung prüfen“.",
  recent: "Letzte Konvertierungen ({value1})",
  record: "Eintrag",
  status: "Status",
  atConverter: "Beim Konverter",
  waiting: "Wartet",
  retries: "Wiederholungen",
  orphans: "Nicht verwendete Kopien beim Konverter (letzte {value1})",
  orphansHint: "Kein Eintrag im Gedächtnis verweist mehr auf diese Kopien beim Konverter. Geben Sie deren IDs an die Administration des Konverters weiter, damit sie dort entfernt werden.",
  when: "Wann",
  whyUnused: "Warum nicht verwendet",
  converterId: "ID beim Konverter",
  document: "Dokument {document}",
};

export const COPY_BLOCK_TEXT: Messages<typeof en.COPY_BLOCK_TEXT> = {
  copyLabel: (label: string): string => `Kopieren: ${label}`,
  copied: "Kopiert",
  copy: "Kopieren",
  failed: "Kopieren nicht möglich – markieren Sie den Text und kopieren Sie ihn manuell.",
};

export const ERROR_ACTIONS_TEXT: Messages<typeof en.ERROR_ACTIONS_TEXT> = {
  home: "Zurück zur Übersicht",
  failed: "Dieser Abschnitt konnte nicht geöffnet werden.",
  retryHint: " Versuchen Sie es erneut. Besteht das Problem weiter, wenden Sie sich an die Administration.",
  retrying: "Neuer Versuch …",
  retry: "Erneut versuchen",
  details: "Details für die IT",
};

export const EXTERNAL_NOTICES_TEXT: Messages<typeof en.EXTERNAL_NOTICES_TEXT> = {
  dismiss: "Verstanden",
};

export const HEALTH_BANNER_TEXT: Messages<typeof en.HEALTH_BANNER_TEXT> = {
  unreachable: "Gateway nicht verfügbar.",
  instance: (id: string): string => `Instanz ${id}`,
  statusLine: "{value1}Gateway: {value2}",
  missingSettings: "Pflichteinstellungen fehlen, daher antwortet das Gedächtnis weder Agenten noch Diensten (HTTP 503). Die Admin-Konsole bleibt verfügbar. Ergänzen Sie sie unter <mark1>Einstellungen</mark1> – sie sind mit „nicht gesetzt“ markiert.",
  failClosed: "Das Gateway lehnt Anfragen absichtlich ab, bis die folgenden Prüfungen bestanden sind. Die Admin-Konsole bleibt verfügbar. Richten Sie es unter <mark1>Einstellungen</mark1> ein.",
};

export const STATUS_TITLES: Messages<typeof en.STATUS_TITLES> = { ok: "in Ordnung", degraded: "eingeschränkt in Betrieb", fail_closed: "lehnt Anfragen ab (fail-closed)" };

export const HEALTH_DEGRADED_TEXT: Messages<typeof en.HEALTH_DEGRADED_TEXT> = {
  genericExplain: "Lesen und Volltextsuche funktionieren. Verarbeitungsschritte, die ein Modell oder Speicher brauchen, warten auf einen neuen Versuch.",
  fresh: "neu",
  freshCount: ", neu: {value1}",
  statusLine: "{value1}Gateway: <mark1>eingeschränkt in Betrieb</mark1>{value2}{value3}",
  failedChecks: " – fehlgeschlagene Prüfungen: {value1}.",
  details: "Details",
  overview: "Was Aufmerksamkeit braucht, steht in der Übersicht",
};

export const LLM_STATE_BLOCK_TEXT: Messages<typeof en.LLM_STATE_BLOCK_TEXT> = {
  title: "Modell",
  state: "Status des Modells",
  resume: "Fortsetzen",
  resumeConfirm: "Modellanfragen fortsetzen? Pausen in der Testwarteschlange bleiben bestehen.",
  tryNow: "Jetzt versuchen",
  lead: "Ein Modell bedient das ganze Unternehmen und bearbeitet Anfragen nacheinander. Ist es ausgelastet oder antwortet langsam, wartet die Verarbeitung und versucht es automatisch erneut.",
  pausedBy: "Angehalten von",
};

export const LOGIN_STATUS_CARD_TEXT: Messages<typeof en.LOGIN_STATUS_CARD_TEXT> = {
  unavailable: "Übersicht {value1} nicht verfügbar: {value2}",
  lastCheck: "Letzte Prüfung",
  notInNinetyDays: "keine in den letzten 90 Tagen",
  passed: "bestanden",
  failed: "fehlgeschlagen{value1}",
  lastSignIn: "Letzte erfolgreiche Anmeldung",
  lastDay: "Letzte 24 Stunden",
  counts: "Anmeldungen – {value1}, abgelehnt – {value2} · <mark1>Anmeldungen im Audit-Protokoll</mark1>",
};

export const MEETING_ROW_TEXT: Messages<typeof en.MEETING_ROW_TEXT> = {
  ready: "Fertig",
  failed: "Konnte nicht verarbeitet werden",
  processing: "Wird verarbeitet",
  untitled: "Ohne Titel",
  projectMeeting: "Projektbesprechung",
  noProjectMeetings: "Noch keine Projektbesprechungen. Eine Besprechung erscheint hier, wenn eine ihrer Entscheidungen an das Projekt übergeben wird oder die Besprechungsleitung sie als Projektbesprechung markiert.",
};

export const MISSING_PLAIN: Messages<typeof en.MISSING_PLAIN> = {
  title: "Seite nicht gefunden",
  lead: "Der Link ist möglicherweise veraltet, oder die Adresse enthält einen Tippfehler. Vielleicht wurde der Eintrag gelöscht oder verschoben – versuchen Sie die Suche.",
  home: "Zurück zur Übersicht",
  search: "Suche",
};

export const PAGER_TEXT: Messages<typeof en.PAGER_TEXT> = {
  first: "« Erste Seite",
  back: "‹ Zurück",
  next: "Weiter ›",
  last: "dies ist die letzte Seite",
  total: "Gesamt",
};

export const PEOPLE_PICKER_TEXT: Messages<typeof en.PEOPLE_PICKER_TEXT> = {
  get waitingPlain(): string { return `hat sich noch nicht bei ${productName()} angemeldet – laden Sie die Person nach der ersten Anmeldung ein`; },
  get invitePlain(): string { return `hat sich noch nicht bei ${productName()} angemeldet – tritt bei der ersten Anmeldung dem Projekt bei`; },
  sessionEnded: "Ihre Sitzung ist beendet – aktualisieren Sie die Seite und melden Sie sich erneut an",
  searchFailed: "Die Suche hat nicht geantwortet – versuchen Sie es erneut",
  seconds: (seconds: number): string => `${seconds} s`,
  oneMinute: "eine Minute",
  rateLimited: (wait: string): string => `Zu viele Suchen hintereinander – warten Sie ${wait} und tippen Sie dann weiter`,
  networkFailed: "Die Suche hat nicht geantwortet – prüfen Sie Ihre Verbindung und versuchen Sie es erneut",
  searching: "Personen mit Zugriff auf das Gedächtnis werden gesucht …",
  notFound: "Keine Person mit Zugriff auf das Gedächtnis passt zu Ihrer Suche. Prüfen Sie die Schreibweise oder geben Sie die vollständige E-Mail-Adresse ein.",
  notSelected: (query: string): string => `„${query}“ ist nicht ausgewählt – wählen Sie aus den Vorschlägen eine Person aus, um sie einzuladen`,
  inviteColleague: "Person einladen",
  newOwner: "Neue verantwortliche Person",
  inviteAnother: "Weitere Person einladen",
  anotherPlaceholder: "Weitere Person: Nachname, Vorname oder E-Mail",
  placeholder: "Nachname, Vorname oder E-Mail der Person",
  actHint: "Beginnen Sie mit Nachname, Vorname oder E-Mail. Das Gedächtnis schlägt Personen mit Zugriff vor. Mit der Auswahl wird die Person sofort zum Projekt eingeladen.",
  singleHint: "Wählen Sie eine Person, die schon im Projekt ist, oder beginnen Sie mit Nachname, Vorname oder E-Mail.",
  collectHint: "Beginnen Sie mit Nachname, Vorname oder E-Mail. Das Gedächtnis schlägt Personen mit Zugriff vor. Jede eingeladene Person erhält eine eigene Zeile. Das ist optional – Sie können Personen auch später auf der Projektseite einladen.",
  inviteToProject: "Zum Projekt einladen",
  emailPending: "per E-Mail – das Gedächtnis prüft sie, wenn das Projekt angelegt wird",
  removePerson: (name: string): string => `${name} entfernen`,
  remove: "Entfernen",
  chooseAnother: "Andere Person wählen",
  limit: "Sie können höchstens {value1} Personen auf einmal einladen. Fügen Sie die übrigen auf der Projektseite hinzu.",
  suggestions: "Passende Personen",
  currentMembers: "Bereits im Projekt",
  inviteByEmail: (email: string): string => `Per E-Mail einladen: ${email}`,
  emailSearchFailed: "Die Suche hat nicht geantwortet – das Gedächtnis prüft die E-Mail-Adresse, wenn das Projekt angelegt wird",
  invite: "Einladen",
  inviteShort: "Einladen",
  alreadyMember: "bereits im Projekt",
  notSignedIn: "Im Unternehmensverzeichnis vorhanden, aber noch nicht im Gedächtnis angemeldet",
  firstTen: "Die ersten 10 werden angezeigt – grenzen Sie die Suche über den Nachnamen ein.",
  role: "Berechtigungen der eingeladenen Person",
  inviting: "Wird eingeladen …",
  moreChars: (n: number): string => pluralOf("de", n, { one: `Noch ${n} Zeichen eingeben`, other: `Noch ${n} Zeichen eingeben` }),
};

export const PERSON_SUGGEST_TEXT: Messages<typeof en.PERSON_SUGGEST_TEXT> = {
  linkedPerson: "Person aus dem Link",
  selected: "ausgewählt: {value1}{value2}",
  unavailable: "Vorschläge sind nicht verfügbar – Sie können den vollständigen Benutzernamen eingeben",
  searching: "Wird gesucht …",
  notFound: "Keine aktive Person passt zu Ihrer Suche",
};

export const SLUG_PREVIEW: Messages<typeof en.SLUG_PREVIEW> = {
  label: "Adresse",
  empty: "Die Adresse wird aus dem Namen gebildet",
  edit: "ändern",
  note: "Ist die Adresse schon vergeben, wird eine Zahl angehängt.",
};

export const RECORD_ROW_TEXT: Messages<typeof en.RECORD_ROW_TEXT> = {
  untitled: "Ohne Titel",
};

export const REPORT_DESPITE_TEXT: Messages<typeof en.REPORT_DESPITE_TEXT> = {
  summary: "Von der verfassenden Person trotz Funden in den letzten {value1} h verfügbar gemacht: {value2}; davon nur Text – {value3}. Vom Worker abgelehnt: {value4}.",
  record: "Eintrag",
  space: "Bereich",
  author: "Verfasst von",
  when: "Wann",
  accepted: "Akzeptierte Funde",
  authorOnly: "nur für die verfassende Person sichtbar",
  shared: "für andere sichtbar",
  textOnly: "nur Text (nicht vollständig geprüft)",
};

export const REPORT_QUALITY_TEXT: Messages<typeof en.REPORT_QUALITY_TEXT> = {
  details: "Mehr auf der Seite „Suchqualität“",
  title: "Suchqualität in dieser Woche",
  week: (span: string): string => `Für die Woche ${span}.`,
  searches: "Suchanfragen",
  nothingFound: "Nichts gefunden",
  firstThree: "Aus den ersten drei gelesen",
  nothingOpened: "Nichts geöffnet",
  largestChange: "Größte Änderung seit der letzten Woche: {value1}.",
  periodSearches: "Suchanfragen in diesem Zeitraum",
  rollout: "Nutzung",
  rolloutHint: (span: string, counted: string): string => `Wie Personen beginnen, das Gedächtnis zu nutzen. Für die Woche ${span}; nur Zahlen, ohne Namen und Eintragsinhalte.${counted}`,
  conversations: "Gespräche von KI-Agenten mit dem Gedächtnis",
  notCalculated: "Diese Woche wurde noch nicht berechnet – schauen Sie später wieder vorbei.",
  conversationCount: "Gespräche von KI-Agenten mit dem Gedächtnis – {value1}",
  queryCount: "mit einer Frage an das Gedächtnis – {value1}",
  pastNotesFound: "frühere gespeicherte Notizen gefunden – {value1}",
  pastNotesOpened: "eine dieser Notizen geöffnet – {value1}",
  colleagueNotes: "Notizen anderer Personen gefunden – {value1}",
  overviewPastNotes: "Die Übersicht über Neues zu Beginn hat frühere Notizen gefunden – {value1}",
  conversationHint: "Ein Gespräch ist ein Zeitraum mit Aktivität eines Agenten ohne Pause von mehr als 30 Minuten. Der Agent prüft zu Beginn jedes Gesprächs die Übersicht über Neues, daher wird sie getrennt gezählt.",
  openCheck: "Freigabeprüfung",
  agentNotes: "Neue Notizen von KI-Agenten – {value1}, davon {value2} als geschlossen gespeichert; weitere {value3} wurden von der Freigabeprüfung blockiert und nicht gespeichert.",
  other: "sonstige",
  otherChecks: "Sonstige Auslöser von Prüfungen: {value1}.",
  notesBySpace: "Notizen nach Bereich",
  space: "Bereich",
  kind: "Art",
  notes: "Notizen",
  newThisWeek: "Neu in dieser Woche",
  personalSpaces: "Persönliche Bereiche ({value1})",
  archived: "archiviert",
  spaceFallback: "Bereich",
  totalNotes: "Notizen insgesamt",
  individualSpaces: "Einzelne Bereiche",
  privacyHint: "Nur Zahlen. Persönliche und kleine Bereiche sind in einzelnen Zeilen zusammengefasst, damit die Notizen einer einzelnen Person nicht erkennbar sind.",
  adoptionHeading: "So beginnen Personen, das Gedächtnis zu nutzen",
  catalogCount: "Personen im Verzeichnis – {value1}",
  step: "Schritt",
  people: "Personen",
  insufficientData: "zu wenige Daten",
  usualDays: (days: string): string => `meist ${days} Tage`,
  firstRead: "Von der ersten Anmeldung bis zum ersten Eintrag, den ein Agent geöffnet hat – {value1}",
  funnelHint: "Die Schritte zeigen den aktuellen Stand: Wird ein Schlüssel widerrufen, ist Schritt 2 wieder nicht erfüllt. Die Schritte 3–4 umfassen die letzten 12 Monate, ab Beginn der Zählung.",
};

export const RETRY_LATER_TEXT: Messages<typeof en.RETRY_LATER_TEXT> = {
  get limited(): string { return `${productName()} bittet Sie zu warten – diese Seite wird automatisch aktualisiert.`; },
  refreshSoon: "Diese Seite wird in Kürze automatisch aktualisiert.",
  retry: "Erneut versuchen",
  retryNow: "Jetzt erneut versuchen",
};

export const ROW_MENU_TEXT: Messages<typeof en.ROW_MENU_TEXT> = {
  more: "Weitere Aktionen",
};

export const SECRET_BOX_TEXT: Messages<typeof en.SECRET_BOX_TEXT> = {
  copy: "Kopieren",
  copied: "Kopiert",
  failed: "Kopieren nicht möglich – markieren Sie den Wert und kopieren Sie ihn manuell",
};

export const SECTION_SETTINGS_FORM_TEXT: Messages<typeof en.SECTION_SETTINGS_FORM_TEXT> = {
  ldapInsecure: "Ohne Verschlüsselung laufen die Passwörter der Personen als Klartext über das Netz. Wer den Datenverkehr zwischen dem Server des Gedächtnisses und dem Verzeichniscontroller einsehen kann, kann sie lesen. Im Modus basic wird das unterstützt, wenn die Controller kein LDAPS anbieten; Passwörter von Personen, die sich von außen anmelden, nutzen denselben Kanal. Im Modus advanced verlangt die externe Anmeldung Verschlüsselung. Wechseln Sie zu LDAPS oder StartTLS, sobald Ihre Controller es unterstützen.",
  smtpInsecure: "Ohne Verschlüsselung laufen Benutzername, Passwort und E-Mails des Absenders als Klartext über das Netz. Wer den Datenverkehr zwischen dem Server des Gedächtnisses und dem Mailserver einsehen kann, kann sie lesen. Verwenden Sie im Normalbetrieb STARTTLS oder TLS.",
  checkSavedFirst: "Sie haben ungespeicherte Änderungen, aber die Prüfungen laufen mit der gespeicherten Konfiguration. Mit der gespeicherten Konfiguration fortfahren? Wählen Sie zuerst „Speichern“, um Ihre Änderungen zu prüfen.",
  ldapPasswordHint: "Passwort des Dienstkontos für das Verzeichnis.",
  clearPassword: "Passwort leeren",
  saveLogin: "Anmeldeeinstellungen speichern",
  dirtyLogin: "Sie haben ungespeicherte Anmeldeeinstellungen. Seite verlassen und sie verlieren?",
  oidcSecretHint: "Das Geheimnis finden Sie in den Client-Einstellungen beim Identitätsanbieter (in Keycloak: im Tab „Zugangsdaten“ des Clients).",
  clearSecret: "Geheimnis leeren",
  saveSso: "Einstellungen für Single Sign-on speichern",
  dirtySso: "Sie haben ungespeicherte Einstellungen für Single Sign-on. Seite verlassen und sie verlieren?",
  smtpPasswordHint: "Passwort des Kontos für den E-Mail-Versand.",
  saveMail: "E-Mail-Einstellungen speichern",
  dirtyMail: "Sie haben ungespeicherte E-Mail-Einstellungen. Seite verlassen und sie verlieren?",
  setKeep: "gesetzt, unverändert lassen",
  notSet: "nicht gesetzt",
  workspaceValue: "Für diesen Arbeitsplatz: {value1}",
  pemFormat: "Format: ein Block von {value1} bis {value2}",
  example: "Zum Beispiel: {value1}",
  set: "gesetzt",
  missing: "nicht gesetzt",
  requiredHint: "Ohne dieses Feld kann der Abschnitt nicht eingeschaltet werden",
  saving: "Wird gespeichert …",
  invalidFields: "Einige Regeln sind nicht erfüllt – siehe die Hinweise unter den Feldern.",
  checksUseSaved: "Sie haben ungespeicherte Änderungen – die folgenden Prüfungen verwenden die gespeicherten Einstellungen.",
  mailSavesFirst: "Sie haben ungespeicherte Änderungen – die Test-E-Mail unten speichert sie zuerst.",
};

export const SETTINGS_SEARCH_TEXT: Messages<typeof en.SETTINGS_SEARCH_TEXT> = {
  label: "Einstellung finden",
  hint: "Zum Beispiel „Papierkorb“, „Modell“ oder der Name einer Einstellung. Die Suche läuft über Bezeichnung oder Schlüssel in allen Abschnitten.",
  empty: "Nichts gefunden. Versuchen Sie ein anderes Wort oder einen anderen Einstellungsnamen.",
};

export const SHELL_TEXT: Messages<typeof en.SHELL_TEXT> = {
  logout: "Abmelden",
  skip: "Zum Inhalt springen",
  closeMenu: "Menü schließen",
  openMenu: "Menü öffnen",
  navigation: "Navigation",
  sections: "Abschnitte",
};

export const SPACE_CARD_TEXT: Messages<typeof en.SPACE_CARD_TEXT> = {
  noData: "keine Daten",
  archived: "{value1}archiviert",
  newProject: "Neues Projekt",
  newProjectHint: "Gemeinsames Gedächtnis des Projektteams",
  recordNoun: (n: number): string => pluralOf("de", n, { one: "Eintrag", other: "Einträge" }),
  processingCount: (n: number): string => `${formatCount(n)} in Verarbeitung`,
};

export const SPACE_SEARCH_TEXT: Messages<typeof en.SPACE_SEARCH_TEXT> = {
  searchIn: (name: string): string => `In „${name}“ suchen`,
};

export const TABLE_WRAP_TEXT: Messages<typeof en.TABLE_WRAP_TEXT> = {
  moreColumns: "weitere Spalten →",
  start: "← zurück zum Anfang",
};

export const TEST_AFTER_SAVE_TEXT: Messages<typeof en.TEST_AFTER_SAVE_TEXT> = {
  saveFailedText: "Die Einstellungen wurden nicht gespeichert – korrigieren Sie die markierten Felder oben. Es wurde keine E-Mail gesendet.",
  sending: "Wird gesendet …",
  saving: "Wird gespeichert …",
  hint: "Die obigen Einstellungen werden vor dem Versand der E-Mail gespeichert, damit sie Ihre Änderungen berücksichtigt.",
};

export const TOASTS_TEXT: Messages<typeof en.TOASTS_TEXT> = {
  failed: "Die Aktion konnte nicht abgeschlossen werden – aktualisieren Sie die Seite und versuchen Sie es erneut",
  close: "Benachrichtigung schließen",
};

export const UI_TEXT: Messages<typeof en.UI_TEXT> = {
  details: "Details für die IT",
  responseLost: "Die Verbindung zum Gedächtnis wurde unterbrochen, bevor die Antwort vollständig war.",
  directoryUnavailable: "Das Unternehmensverzeichnis antwortet nicht – versuchen Sie es später erneut.",
  failed: "Das Gedächtnis hat einen Fehler zurückgegeben.",
  loadFailed: "Laden nicht möglich: {value1}.",
  externalUnavailable: "Die Anmeldung von außen ist auf diesem Server nicht eingerichtet – informieren Sie die Administration.",
  externalUnavailableAdmin: "Die Anmeldung von außen ist auf diesem Server nicht eingerichtet: Das Gateway kann die signierten Vertrauensanker des externen Perimeters nicht lesen (keine MCP-Adresse). Prüfen Sie die Verbindung zum externen Server (setup edge-link) und die Gateway-Protokollzeile edge_document_unavailable.",
  confirmationNotShown: "Es wurde nichts ausgeführt: Die Bestätigung für diese Aktion konnte nicht angezeigt werden. Sie braucht Skripte im Browser. Erlauben Sie Skripte für diese Website, laden Sie die Seite neu und versuchen Sie es erneut.",
};

export const VIEW_AS_TEXT: Messages<typeof en.VIEW_AS_TEXT> = {
  auditorBarText: "Sie sehen die Admin-Konsole als Sicherheitsaudit. Audit-Protokoll, Bericht und Suchqualität sind verfügbar; Änderungen sind ausgeschaltet.",
  returnAdmin: "Zurück zum Admin-Modus",
};

export const GROUP_VALIDITY_TEXT: Messages<typeof en.GROUP_VALIDITY_TEXT> = {
  stale: "Nicht rechtzeitig geprüft: Mitglieder entfernt, bis das Verzeichnis antwortet",
  validUntil: "Mitgliedschaft gültig bis {until}",
};

export const PAGER_NOUNS: Messages<typeof en.PAGER_NOUNS> = {
  rows: "Zeilen", records: "Einträge", meetings: "Besprechungen", colleagues: "Personen", clients: "Clients", consents: "Einwilligungen",
  proposals: "Vorschläge", versions: "Versionen", alerts: "Warnmeldungen", decisions: "Entscheidungen", risks: "Fragen und Risiken", deadlines: "Fristen",
};

export const PAGER_COUNTS: Messages<typeof en.PAGER_COUNTS> = {
  rows: (n: number): string => `Angezeigte Zeilen: ${n}`,
  records: (n: number): string => `Angezeigte Einträge: ${n}`,
  meetings: (n: number): string => `Angezeigte Besprechungen: ${n}`,
  colleagues: (n: number): string => `Angezeigte Personen: ${n}`,
  clients: (n: number): string => `Angezeigte Clients: ${n}`,
  consents: (n: number): string => `Angezeigte Einwilligungen: ${n}`,
  proposals: (n: number): string => `Angezeigte Vorschläge: ${n}`,
  versions: (n: number): string => `Angezeigte Versionen: ${n}`,
  alerts: (n: number): string => `Angezeigte Warnmeldungen: ${n}`,
  decisions: (n: number): string => `Angezeigte Entscheidungen: ${n}`,
  risks: (n: number): string => `Angezeigte Fragen und Risiken: ${n}`,
  deadlines: (n: number): string => `Angezeigte Fristen: ${n}`,
  custom: (noun: string, n: number): string => `${noun} angezeigt: ${n}`,
  local: (label: string, total: number, shown: number, page: number, pages: number): string => `${label}: ${total}${total > shown ? ` · angezeigt ${shown}` : ""}${pages > 1 ? ` · Seite ${page} von ${pages}` : ""}`,
};

export const STATUS_LINE_TEXT: Messages<typeof en.STATUS_LINE_TEXT> = {
  setupOpenUntil: "Einrichtungsmodus offen bis",
  securityBasic: "Sicherheitsmodus: basic",
  securityAdvanced: "Sicherheitsmodus: advanced",
  returnRequested: " (Rückkehr zu basic angefragt)",
  details: "Details",
};
