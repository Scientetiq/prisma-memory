// The LDAP sign-in form in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const LDAP_GROUPS: Messages<typeof en.LDAP_GROUPS> = [
    { title: "Controller", fields: [
            { key: "servers", kind: "hosts", label: "Verzeichniscontroller", placeholder: "dc1.example.test\ndc2.example.test",
                hint: "Einer pro Zeile: Controller- oder Domänenname (alle Adressen von example.test werden geprüft) oder eine IP-Adresse. Den Port geben Sie separat an." },
            { key: "port", kind: "number", label: "Port", hint: "0 wählt den Standard des Modus: 636 für LDAPS, 389 für StartTLS oder ohne Verschlüsselung." },
            { key: "connect_timeout_sec", kind: "number", label: "Zeitlimit für den Verbindungsaufbau, s", hint: "1–60: So lange wird pro Adresse gewartet, bevor die nächste versucht wird." },
            { key: "timeout_sec", kind: "number", label: "Zeitlimit für Vorgänge, s", hint: "1–120: Bind und Suche." },
        ] },
    { title: "Verschlüsselung", fields: [
            { key: "tls_mode", kind: "tls", label: "Modus", hint: "LDAPS nutzt TLS ab dem ersten Byte auf Port 636; StartTLS stellt Port 389 auf TLS um. Im Modus „basic“ können Sie das Risiko bestätigen und ohne Verschlüsselung arbeiten, wenn die Controller kein LDAPS unterstützen. Die Passwörter der Mitarbeitenden bei der Anmeldung von außen nutzen denselben Kanal. Der Modus „advanced“ verlangt für die Anmeldung von außen LDAPS." },
            { key: "insecure_ack", kind: "bool", label: "Ich weiß: Ohne Verschlüsselung werden die Passwörter der Personen, auch die bei der Anmeldung von außen, im Klartext über das Netz übertragen" },
            { key: "ca_cert", kind: "multiline", label: "Stammzertifikat des Verzeichnisses (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Eine Zertifikatskette wird akzeptiert. Leer verwendet den Systemspeicher des Servers des Gedächtnisses; Zertifizierungsstellen von Unternehmen fehlen dort meist." },
            { key: "tls_server_name", kind: "text", label: "Hostname des Zertifikats", placeholder: "dc1.example.test",
                hint: "Erforderlich, wenn die Controller per IP-Adresse angegeben sind: Das Zertifikat wird gegen diesen Namen geprüft, während die Verbindung die IP-Adresse nutzt." },
        ] },
    { title: "Dienstkonto und Suche", fields: [
            { key: "bind_dn", kind: "text", label: "DN des Dienstkontos", placeholder: "CN=svc-memory,OU=Service Accounts,DC=corp,DC=example",
                hint: "Nur lesender Zugriff auf das Verzeichnis: Damit wird eine Person gefunden, bevor ihr Passwort geprüft wird." },
            { key: "bind_password", kind: "secret", label: "Passwort des Dienstkontos" },
            { key: "base_dn", kind: "text", label: "Wo Personen gesucht werden (Base DN)", placeholder: "DC=corp,DC=example" },
            { key: "user_filter", kind: "multiline", label: "Suchfilter für Personen",
                hint: "{account} ist der Kurzname (user aus CORP\\user oder user@example.com); {upn} ist der Name wie eingegeben. Werte werden nach RFC 4515 maskiert." },
            { key: "attributes", kind: "json", label: "Attributnamen", hint: "Verzeichnisattribute für Benutzername, vollständigen Namen, Abteilung, Gruppen, objectGUID, Personalnummer, Position (title, für die Verzeichnissuche) und Vornamen (given_name, in AD givenName, für die Begrüßung am Arbeitsplatz)." },
        ] },
    { title: "Wer sich anmelden darf", fields: [
            { key: "password_login", kind: "bool", label: "Verzeichnispasswort auf der Anmeldeseite des Arbeitsplatzes",
                hint: "Aus: Personen melden sich nur über den Identitätsanbieter an; ausschalten, wenn der Identitätsanbieter einen zweiten Faktor verlangt. Wirkt nur, solange die Anmeldung über den Identitätsanbieter eingeschaltet und ausgefüllt ist. Die Anmeldung von außen, die Personensuche und die Gruppen nutzen weiterhin das Verzeichnis." },
            { key: "login_groups", kind: "lines", label: "Zugriffsgruppen", placeholder: "CN=memory-users,OU=Groups,DC=corp,DC=example",
                hint: "Eine pro Zeile: DN oder Name (CN). Nur Mitglieder können sich anmelden; die Karte einer Person wird bei der ersten Anmeldung angelegt." },
            { key: "nested_groups", kind: "bool", label: "Verschachtelte Gruppen einbeziehen", hint: "Transitive Mitgliedschaftsregel von AD; nur für Gruppen, die per DN angegeben sind." },
            { key: "domains", kind: "hosts", label: "Zulässige Domänen für die Anmeldung", placeholder: "example.com\nCORP",
                hint: "Leer lässt jede Domäne zu (Personen werden weiterhin unter Base DN gesucht). CORP erlaubt die Anmeldung als CORP\\user." },
        ] },
    { title: "Mitgliedschaft in Bereichen über Gruppen", hint: "Die verantwortliche Person eines Projekts bindet eine Verzeichnisgruppe: Deren Mitglieder werden Mitglieder des Bereichs. Kann das Verzeichnis eine Gruppe innerhalb der unten genannten Frist nicht bestätigen (Verzeichnis nicht erreichbar oder ausgeschaltet, Gruppe gelöscht), verlieren ihre Mitglieder diese Mitgliedschaft bis zum nächsten erfolgreichen Abgleich; der Fehler erscheint im Bericht und im Zustand.", fields: [
            { key: "group_sync_minutes", kind: "number", label: "Intervall der Gruppenprüfung, Minuten", hint: "0–1440: Der Beitritt zu einer Gruppe fügt die Mitgliedschaft hinzu, der Austritt entfernt sie. 0 prüft nur bei der Anmeldung oder über die Schaltfläche." },
            { key: "group_stale_hours", kind: "number", label: "Mitgliedschaft läuft ohne Prüfung ab, Stunden",
                hint: "0–720, mindestens zwei Abgleichperioden plus eine Stunde; 0 – nie (wie bisher). Solange der regelmäßige Abgleich ausgeschaltet ist (oben 0) und das Verzeichnis eingeschaltet ist, läuft nichts ab und die Betriebsbereitschaft warnt." },
            { key: "group_max_members", kind: "number", label: "Maximale Gruppengröße", hint: "1–5000 aktive Konten. Größere Gruppen können nicht gebunden werden. Eine gebundene Gruppe, die über das Limit wächst, wird nicht geprüft; die Mitgliedschaft bleibt eingefroren." },
            { key: "project_groups_base", kind: "text", label: "Gruppenzweig für Bereiche", placeholder: "OU=Projects,DC=corp,DC=example",
                hint: "Leer lässt jede Gruppe unter Base DN zu. Gruppen außerhalb dieses Zweigs können weder gefunden noch gebunden werden." },
        ] },
    { title: "Sitzung am Arbeitsplatz", hint: "Gilt für alle Anmeldearten. Änderungen beenden bestehende Sitzungen nicht. Die neue Dauer gilt für künftige Anmeldungen; das neue Zeitlimit bei Inaktivität gilt sofort.", fields: [
            { key: "session_days", category: "access", kind: "number", label: "Gültigkeit der Anmeldung, Tage", hint: "1–30: Nach dieser Zeit müssen sich die Personen erneut anmelden; keine Verlängerung." },
            { key: "session_idle_hours", category: "access", kind: "number", label: "Zeitlimit bei Inaktivität, Stunden", hint: "Die Sitzung endet nach so vielen Stunden ohne Anfragen. 0 schaltet das Zeitlimit aus; höchstens 720." },
        ] },
    { title: "Hilfe bei der Anmeldung", hint: "Wird auf der Anmeldeseite des Arbeitsplatzes unter „Probleme bei der Anmeldung?“ und bei Ablehnungen durch die Zugriffsgruppe angezeigt, sowohl bei der Anmeldung mit Passwort als auch beim Single Sign-on. Leer zeigt „Wenden Sie sich an den Support Ihres Unternehmens“.", fields: [
            { key: "support_contact", category: "access", kind: "text", label: "Kontakt für Support", placeholder: "Support: help@example.com",
                hint: "Bis zu 300 Zeichen in einer Zeile. Geben Sie eine E-Mail-Adresse oder Telefonnummer des Supports an, keine persönlichen Daten von Mitarbeitenden: Jede Person kann sie auf der Anmeldeseite lesen, ohne angemeldet zu sein." },
        ] },
    { title: "Limits für fehlgeschlagene Anmeldungen", hint: "Fehlversuche von einer Adresse werden innerhalb des jüngsten Zeitfensters gezählt. Aufeinanderfolgende Fehlversuche eines Kontos folgen AD: Der Zähler wird zurückgesetzt, wenn nach dem letzten Fehlversuch das Fenster verstrichen ist. Beim Erreichen des Limits pausiert die Anmeldung mit „Erneuter Versuch in N Minuten“, ohne das Verzeichnis zu kontaktieren. Ein Konto hat unabhängig vom Namensformat (Kurzname, E-Mail oder Domänenname) einen Zähler. Versuche ohne Antwort des Verzeichnisses zählen ebenfalls. Ein Neustart des Gedächtnisses setzt die Zähler nicht zurück. Änderungen gelten sofort ohne Neustart.", fields: [
            { key: "failure_window_minutes", kind: "number", label: "Zeitfenster für fehlgeschlagene Anmeldungen, Minuten",
                hint: "5–1440. Mindestens so lang wie das Zeitfenster, nach dem AD den Zähler für falsche Passwörter zurücksetzt. Bis die IT Sperrschwelle und Zeitfenster von AD nennt, gelten 30 Minuten und zwei Fehlversuche pro Konto." },
            { key: "max_failures_per_login", kind: "number", label: "Pro Konto",
                hint: "1–20 aufeinanderfolgende Fehlversuche. Bleiben Sie unter der Sperrschwelle von AD und lassen Sie der Person Versuche übrig: höchstens T − R, wobei T die Sperrschwelle von AD ist und R = max(2, ceil(T/3)). Bei einer Schwelle von 5 höchstens 3, bei 10 höchstens 6." },
            { key: "max_failures_per_ip", kind: "number", label: "Pro Adresse", hint: "1–100 pro Zeitfenster." },
        ] },
];

export const LDAP_ENABLED: Messages<typeof en.LDAP_ENABLED> = { key: "enabled", kind: "bool", label: "Anmeldung am Arbeitsplatz mit dem Unternehmenskonto ist eingeschaltet",
    hint: "Schalten Sie sie ein, sobald Controller, Dienstkonto, Base DN und Zugriffsgruppe ausgefüllt sind; sonst verweigert das Gateway das Speichern." };

export const TLS_MODES: Messages<typeof en.TLS_MODES> = [
    { value: "ldaps", title: "LDAPS (636)" },
    { value: "starttls", title: "StartTLS (389)" },
    { value: "none", title: "Keine Verschlüsselung" },
];

export const SMTP_SECURITY_MODES: Messages<typeof en.SMTP_SECURITY_MODES> = [
    { value: "starttls", title: "STARTTLS (587)" },
    { value: "tls", title: "TLS (465)" },
    { value: "none", title: "Keine Verschlüsselung" },
];

export const LDAP_STEP_TITLES: Messages<typeof en.LDAP_STEP_TITLES> = {
    config: "Einstellungen",
    dns: "DNS",
    tcp: "TCP",
    addresses: "Adressen",
    tls: "TLS",
    service_bind: "Bind des Dienstkontos",
    base_dn: "Base DN",
    groups: "Zugriffsgruppen",
    user_search: "Personensuche",
    user_bind: "Passwortprüfung",
    group_check: "Gruppenmitgliedschaft",
    failure: "Fehler",
    unexpected: "unerwartete Antwort",
};

export const TEST_LOGIN_OUTCOMES: Messages<typeof en.TEST_LOGIN_OUTCOMES> = {
    create_card: "Die Anmeldung gelingt: Die Karte der Person wird bei der ersten Anmeldung angelegt",
    login: "Die Anmeldung gelingt: Die Karte der Person wurde gefunden",
    not_in_group: "Die Anmeldung wird abgelehnt: Die Person gehört keiner Zugriffsgruppe an (ldap.login_groups)",
    no_mail: "Die Anmeldung wird abgelehnt: Das Konto hat keine E-Mail-Adresse, die als Benutzername im Gedächtnis erforderlich ist",
    conflict: "Die Anmeldung wird abgelehnt: Zwei Personenkarten passen. Führen Sie sie zusammen oder korrigieren Sie Personalnummer oder E-Mail-Adresse.",
    person_inactive: "Die Anmeldung wird abgelehnt: Die Karte der Person im Gedächtnis ist ausgeschaltet",
    not_found: "Der Filter hat keine Einträge gefunden",
    ambiguous: "Der Filter hat mehr als einen Eintrag gefunden; die Anmeldung wird vor der Passwortprüfung abgelehnt",
    bad_password: "Das Verzeichnis hat das Passwort abgelehnt",
    empty_password: "Leere Passwörter werden nicht geprüft",
    account_state: "Das Verzeichnis hat die Anmeldung wegen des Kontozustands abgelehnt",
    domain_not_allowed: "Die Domäne ist nicht zulässig (ldap.domains)",
    guid_conflict: "Die Anmeldung wird abgelehnt: Die Karte ist bereits mit einem anderen Verzeichniskonto verknüpft",
    guid_link_unconfirmed: "Die Anmeldung wird abgelehnt: Die Verknüpfung des Kontos mit der Karte ist nicht bestätigt",
    ldap_attribute_missing: "Die Anmeldung wird abgelehnt: Das Verzeichnis hat die objectGUID des Kontos nicht geliefert",
};

export const MATCHED_BY: Messages<typeof en.MATCHED_BY> = {
    guid: "über objectGUID (frühere Anmeldung)", guid_confirmed: "über objectGUID aus der Organisationstabelle, bestätigt durch Personalnummer oder E-Mail-Adresse",
    guid_restored: "über objectGUID, bestätigt durch Personalnummer oder E-Mail-Adresse", guid_unconfirmed: "über objectGUID, Verknüpfung nicht bestätigt",
    employee_id: "über Personalnummer", mail: "über E-Mail-Adresse",
};

export const TEXT: Messages<typeof en.TEXT> = {
  membershipExpiry: "Ablauf der Mitgliedschaft – ganze Stunden 0–720; 0 – Mitgliedschaft aus Verzeichnisgruppen läuft nie ab",
  chooseEncryption: "Verschlüsselung wählen",
  chooseAnEncryptionMode: "Wählen Sie einen Verschlüsselungsmodus",
  invalidJSON: (value1: string | number | null | undefined): string => `Ungültiges JSON: ${value1}`,
  aJSONObjectIsRequired: "Ein JSON-Objekt ist erforderlich: { … }",
  enterANumber: "Zahl eingeben",
  enterANumber2: "Zahl eingeben",
  anAccessGroupMemoryUsersIsRequired: "eine Zugriffsgruppe (memory-users) ist erforderlich; ohne sie kann sich niemand anmelden",
  baseDNIsRequired: "Base DN ist erforderlich",
  theServiceAccountPasswordIsRequired: "das Passwort des Dienstkontos ist erforderlich",
  theServiceAccountDNIsRequired: "der DN des Dienstkontos ist erforderlich",
  atLeastOneControllerIsRequired: "mindestens ein Controller ist erforderlich",
  theGroupBranchMustBeADN: "der Gruppenzweig muss ein DN sein, zum Beispiel OU=Projects,DC=corp,DC=example; leer lässt jede Gruppe unter Base DN zu",
  theGroupBranchMustBeOneLine: "der Gruppenzweig muss eine Zeile mit höchstens 1024 Zeichen sein",
  maximumGroupSizeMustBeAnInteger: "die maximale Gruppengröße muss eine ganze Zahl von 1 bis 5000 Personen sein",
  groupVerificationMustBeAnIntegerFrom: "die Gruppenprüfung muss eine ganze Zahl von 0 bis 1440 Minuten sein; 0 prüft nur bei der Anmeldung oder über die Schaltfläche",
  theFailedSignInWindowMustBe: "das Zeitfenster für fehlgeschlagene Anmeldungen muss eine ganze Zahl von 5 bis 1440 Minuten sein, mindestens so lang wie das Sperrfenster von AD",
  attemptsPerLoginMustBeAnInteger: "die Versuche pro Benutzername müssen eine ganze Zahl von 1 bis 20 pro Zeitfenster für fehlgeschlagene Anmeldungen sein, unter der Sperrschwelle von AD",
  attemptsPerAddressMustBeAnInteger: "die Versuche pro Adresse müssen eine ganze Zahl von 1 bis 100 pro Zeitfenster für fehlgeschlagene Anmeldungen sein",
  operationTimeoutMustBeSeconds: "das Zeitlimit für Vorgänge muss 1–120 Sekunden betragen",
  connectionTimeoutMustBeSeconds: "das Zeitlimit für den Verbindungsaufbau muss 1–60 Sekunden betragen",
  attributeMustBeAnLDAPAttributeName: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Attribut ${value1}: „${value2}“ muss ein LDAP-Attributname sein (lateinische Buchstaben, Ziffern und Bindestriche)`,
  isNotADomainExampleComOr: (value1: string | number | null | undefined): string => `„${value1}“ ist weder eine Domäne (example.com) noch ein NetBIOS-Name (CORP)`,
  eachGroupMustBeADNOr: "jede Gruppe muss ein DN oder Name (CN) in einer Zeile mit höchstens 1024 Zeichen sein",
  atMostAccessGroups: "höchstens 20 Zugriffsgruppen",
  theFilterNeedsAnShortNameOr: "der Filter braucht den Platzhalter {account} (Kurzname) oder {upn} (Name wie eingegeben)",
  theFilterMustBeOneLDAPExpression: "der Filter muss ein einziger LDAP-Ausdruck mit ausgeglichenen Klammern sein",
  baseDNMustLookLikeDCCorp: "Base DN muss wie DC=corp,DC=example oder OU=Users,DC=corp,DC=example aussehen",
  baseDNMustBeOneLineAt: "Base DN muss eine Zeile mit höchstens 1024 Zeichen sein",
  theServiceAccountDNMustBeOne: "der DN des Dienstkontos muss eine Zeile mit höchstens 1024 Zeichen sein",
  theCertificateNameMustBeAHost: "der Zertifikatsname muss ein Hostname sein, zum Beispiel dc1.example.test",
  theRootCertificateCouldNotBeParsed: "das Stammzertifikat konnte nicht gelesen werden: kein Block -----BEGIN CERTIFICATE-----",
  withoutEncryptionPasswordsTravelAsPlainText: "ohne Verschlüsselung werden Passwörter im Klartext übertragen: Bestätigen Sie das Risiko oder wählen Sie LDAPS oder StartTLS",
  portMustBeAnIntegerFromTo: "der Port muss eine ganze Zahl von 1 bis 65535 sein; 0 wählt den Standard des Modus (636 für LDAPS, 389 für StartTLS oder ohne Verschlüsselung)",
  isNotAHostNameOrIP: (value1: string | number | null | undefined): string => `„${value1}“ ist weder ein Hostname noch eine IP-Adresse (den Port geben Sie separat an)`,
  atMostControllers: "höchstens 8 Controller",
  noSessionWasCreatedNoPersonS: "Es wurde keine Sitzung erstellt, keine Personenkarte geändert und kein Passwort gespeichert",
  memberOfSpaces: (value1: string | number | null | undefined): string => `Mitglied in Bereichen: ${value1}`,
  rolesNone: (value1: string | number | null | undefined): string => `Rollen: keine${value1}`,
  roles: (value1: string | number | null | undefined): string => `Rollen: ${value1}`,
  defaultPermissions: (value1: string | number | null | undefined): string => `Standardberechtigungen: ${value1}`,
  thePreviousDirectoryLinkWasDisabledSign: "Die bisherige Verknüpfung mit dem Verzeichnis war ausgeschaltet; die Anmeldung stellt sie wieder her",
  theCardSLoginWillChangeTo: (value1: string | number | null | undefined): string => `Der Benutzername der Karte ändert sich zu ${value1} (die E-Mail-Adresse im Verzeichnis hat sich geändert)`,
  noPersonSCardExistsOneWill: "Es gibt keine Personenkarte; bei der ersten Anmeldung wird eine angelegt",
  cardMatched: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Karte: ${value1}, gefunden ${value2}`,
  matchingCardsConflict: (value1: string | number | null | undefined): string => `Passende Karten: ${value1}; Konflikt`,
  none: "keine",
  matchingAccessGroups: (value1: string | number | null | undefined): string => `Passende Zugriffsgruppen: ${value1}`,
  noEmail: "keine E-Mail-Adresse",
  fromFullName: "– (aus dem vollständigen Namen)",
  memoryLoginEmailFullNameGivenName: (value1: string | number | null | undefined, value2: string | number | null | undefined, value3: string | number | null | undefined, value4: string | number | null | undefined, value5: string | number | null | undefined): string => `Benutzername im Gedächtnis (E-Mail): ${value1}; vollständiger Name: ${value2}; Vorname: ${value3}; Abteilung: ${value4}; Personalnummer: ${value5}`,
  directoryRecord: (value1: string | number | null | undefined): string => `Verzeichniseintrag: ${value1}`,
  adSubcodeThePersonSeesOnlyIncorrect: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `AD-Subcode ${value1}${value2} (die Person sieht nur „Benutzername oder Passwort stimmt nicht“)`,
  notSpecified: "nicht angegeben",
  outcome: (value1: string | number | null | undefined): string => `Ergebnis: ${value1}`,
  membershipExpiryTooShort: (value1: string | number | null | undefined, value2: string | number | null | undefined, value3: string | number | null | undefined): string => `Die Gültigkeit der Mitgliedschaft muss zwei Abgleichperioden plus eine Stunde abdecken: ${value1} Std. sind weniger als 2 × ldap.group_sync_minutes = ${value2} Min. + 60 Min. (mindestens ${value3} Std. festlegen oder 0 – nie)`,
};
