// The mail (SMTP) settings form in German. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const SMTP_GROUPS: Messages<typeof en.SMTP_GROUPS> = [
    { title: "Server", fields: [
            { key: "host", category: "smtp", kind: "text", label: "E-Mail-Server", placeholder: "mail.example.com", hint: "Hostname oder IPv4-Adresse, ohne Schema und Port." },
            { key: "port", category: "smtp", kind: "number", label: "Port", hint: "587 für STARTTLS, 465 für TLS ab dem ersten Byte, 25 ohne Verschlüsselung." },
            { key: "security", category: "smtp", kind: "smtp_security", label: "Verschlüsselung", hint: "STARTTLS stuft Port 587 auf TLS hoch; TLS beginnt auf Port 465 ab dem ersten Byte. Das Serverzertifikat wird immer geprüft." },
            { key: "insecure_ack", category: "smtp", kind: "bool", label: "Ich verstehe: Ohne Verschlüsselung werden Benutzername, Passwort und Nachrichten als Klartext über das Netz übertragen" },
            { key: "ca_cert", category: "smtp", kind: "multiline", label: "Stammzertifikat des Servers (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Erforderlich, wenn das Zertifikat des E-Mail-Servers von einer internen CA stammt. Leer verwendet den System-Vertrauensspeicher des Servers des Gedächtnisses." },
            { key: "timeout_sec", category: "smtp", kind: "number", label: "Zeitlimit, s", hint: "1–120: Verbindung und jede Antwort des Servers." },
        ] },
    { title: "Absenderkonto", hint: "Ein leerer Benutzername sendet ohne Authentifizierung (Relay über die Adresse des Servers des Gedächtnisses).", fields: [
            { key: "username", category: "smtp", kind: "text", label: "Benutzername", placeholder: "memory@example.com" },
            { key: "password", category: "smtp", kind: "secret", label: "Passwort" },
        ] },
    { title: "Nachrichten", fields: [
            { key: "from_address", category: "smtp", kind: "text", label: "Absenderadresse", placeholder: "memory@example.com" },
            { key: "from_name", category: "smtp", kind: "text", label: "Absendername", get placeholder() { return `${productName()}`; } },
            { key: "workplace_url", category: "access", kind: "text", label: "Adresse des Arbeitsplatzes für Links", placeholder: "https://memory.example.com",
                hint: "E-Mails und Antworten an Agenten verlinken auf den Arbeitsplatz. Leer nennt den Abschnitt ohne Link." },
            { key: "admin_email", category: "smtp", kind: "text", label: "E-Mail-Adresse für Benachrichtigungen der Administration", placeholder: "admin@example.com",
                hint: "Empfängt Störungen und Berichte des Gedächtnisses. Leer zeigt Benachrichtigungen nur in der Konsole." },
        ] },
    { title: "Warteschlange", hint: "E-Mails werden in eine Warteschlange gestellt. Bei vorübergehenden Fehlern wird mit jeweils doppelter Wartezeit wiederholt, bis zu einer Stunde. Nach dem letzten Versuch wird die Nachricht mit einem Grund als fehlgeschlagen markiert.", fields: [
            { key: "max_attempts", category: "smtp", kind: "number", label: "Versuche pro Nachricht", hint: "1–20." },
            { key: "retry_base_sec", category: "smtp", kind: "number", label: "Anfängliche Wartezeit vor Wiederholung, s", hint: "1–3600." },
            { key: "keep_days", category: "smtp", kind: "number", label: "Aufbewahrung des E-Mail-Protokolls, Tage", hint: "1–365: Gesendete und aufgegebene Nachrichten werden aufbewahrt, dann gelöscht." },
        ] },
];

export const SMTP_ENABLED: Messages<typeof en.SMTP_ENABLED> = { key: "enabled", category: "smtp", kind: "bool", label: "E-Mail-Versand ist eingeschaltet",
    hint: "Ist er aus, warten Nachrichten in der Warteschlange. Schalten Sie ihn ein, sobald Server und Absenderadresse gesetzt sind. Die Test-E-Mail funktioniert auch bei ausgeschaltetem Versand." };

export const MAIL_KIND_TITLES: Messages<typeof en.MAIL_KIND_TITLES> = {
    test: "Testnachricht",
    approval: "Gegenzeichnungsantrag",
    meeting_delete: "Antrag auf Löschung einer Besprechung",
    curator_digest: "wöchentliche Zusammenfassung der Kuration",
    meeting_new: "Benachrichtigung über neue Besprechung",
    custody: "Übergabe der Einträge einer ausgeschiedenen Person",
};

export const MAIL_STATUS_TITLES: Messages<typeof en.MAIL_STATUS_TITLES> = {
    pending: "wartet",
    sending: "wird gesendet",
    sent: "gesendet",
    failed: "fehlgeschlagen",
    cancelled: "abgebrochen",
};

export const SMTP_ERROR_TITLES: Messages<typeof en.SMTP_ERROR_TITLES> = {
    smtp_not_configured: "E-Mail ist nicht eingerichtet",
    smtp_dns_failed: "Servername konnte nicht aufgelöst werden",
    smtp_unreachable: "Server ist nicht erreichbar",
    smtp_timeout: "Server hat nicht geantwortet",
    smtp_tls_failed: "Verschlüsselungs- oder Zertifikatsfehler",
    smtp_auth_failed: "Server hat die Authentifizierung abgelehnt",
    smtp_rejected: "Server hat die Zustellung verweigert",
    smtp_temporary: "vorübergehende Ablehnung",
    smtp_interrupted: "Zustellung wurde unterbrochen",
    smtp_failed: "E-Mail wurde nicht gesendet",
    participant_removed: "Person wurde aus der Besprechung entfernt",
    recipient_not_participant: "Empfangende Person nimmt nicht an der Besprechung teil",
    recipient_check_failed: "Empfangende Person konnte nicht überprüft werden",
    custody_not_current: "Verwahrung stimmt nicht mehr mit der Nachricht überein",
};

export const TEXT: Messages<typeof en.TEXT> = {
  unencryptedDelivery: "unverschlüsselte Zustellung",
  portNormallyUsesButTLSFromThe: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Port ${value1} verwendet normalerweise ${value2}, ausgewählt ist aber TLS ab dem ersten Byte. Die Testnachricht wartet möglicherweise bis zum Zeitlimit. TLS verwendet normalerweise Port 465.`,
  noEncryption: "keine Verschlüsselung",
  portNormallyExpectsTLSFromTheFirst: (value1: string | number | null | undefined): string => `Port 465 erwartet normalerweise TLS ab dem ersten Byte, ausgewählt ist aber „${value1}“. Die Testnachricht wartet möglicherweise bis zum Zeitlimit. STARTTLS verwendet normalerweise 587; unverschlüsselte Zustellung verwendet 25.`,
  aLoginIsSetWithoutAPassword: "Ein Benutzername ist ohne Passwort gesetzt; setzen Sie ein Passwort oder leeren Sie den Benutzernamen, um ohne Authentifizierung zu senden",
  aSenderAddressIsRequired: "Eine Absenderadresse ist erforderlich",
  aServerIsRequiredMailExampleCom: "Ein Server ist erforderlich (mail.example.com)",
  mailLogRetentionMustBeDays: "Die Aufbewahrung des E-Mail-Protokolls muss 1–365 Tage betragen",
  retryDelayMustBeSeconds: "Die Wartezeit vor Wiederholung muss 1–3600 Sekunden betragen",
  attemptsMustBe: "Die Zahl der Versuche muss 1–20 betragen",
  timeoutMustBeSeconds: "Das Zeitlimit muss 1–120 Sekunden betragen",
  administratorEmailMustBeAnEmailAddress: "Die E-Mail-Adresse der Administration muss eine E-Mail-Adresse sein",
  senderNameMustBeOneLineAt: "Der Absendername muss einzeilig sein, höchstens 100 Zeichen lang, ohne Anführungszeichen oder spitze Klammern",
  senderAddressMustBeAnEmailAddress: "Die Absenderadresse muss eine E-Mail-Adresse sein (memory@example.com)",
  loginMustBeOneLineAtMost: "Der Benutzername muss einzeilig sein, höchstens 254 Zeichen lang",
  theRootCertificateCouldNotBeParsed: "Das Stammzertifikat konnte nicht gelesen werden: kein Block -----BEGIN CERTIFICATE-----",
  withoutEncryptionMailLoginAndPasswordTravel: "Ohne Verschlüsselung werden E-Mails, Benutzername und Passwort als Klartext übertragen; bestätigen Sie das Risiko oder wählen Sie STARTTLS",
  encryptionMustBeSTARTTLSTLSOrNo: "Die Verschlüsselung muss STARTTLS, TLS oder keine Verschlüsselung sein",
  portMustBeForSTARTTLSForTLS: "Der Port muss 1–65535 sein (587 für STARTTLS, 465 für TLS)",
  serverMustBeAHostNameMail: "Der Server muss ein Hostname (mail.example.com) oder eine IPv4-Adresse sein, ohne Schema und Port",
};
