// The admin sign-in settings form in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { AdminField, AdminFieldKind, AdminFormGroup } from "../../lib/admin-form";
const A = (key: string, kind: AdminFieldKind, hint?: string, placeholder?: string): AdminField => ({ category: "admin", key, kind, hint, placeholder });

export const ADMIN_FORM_TEXT: Messages<typeof en.ADMIN_FORM_TEXT> = {
    approvalPendingText: "Diese Änderung braucht eine Gegenzeichnung durch ein anderes Admin-Konto oder das Sicherheitsaudit",
};

export const ADMIN_FORM_GROUPS: Messages<typeof en.ADMIN_FORM_GROUPS> = [
    { title: "Anmeldung", hint: "Anmeldung der Admin-Konten über den Identitätsanbieter (OpenID Connect) und die Adressen, von denen die Admin-Konsole geöffnet werden kann. Die Werte sind durch Anker festgeschrieben.", fields: [
            A("sso_login_enabled", "bool", "Einschalten, nachdem der Client eingerichtet und die Betriebsbereitschaft geprüft wurde. Bis dahin melden sich Admin-Konten ohne Single Sign-on an."),
            A("oidc_client_id", "text", "Im Modus „Standard“ können Sie den Client des Arbeitsplatzes verwenden: Die IT fügt genau eine Rücksprung-URL der Admin-Konsole hinzu. Der Modus „Gehärtet“ braucht einen eigenen Client memory-admin."),
            A("oidc_client_secret", "secret", "Das Client-Geheimnis desselben Clients (im Modus „Standard“ das des Arbeitsplatzes). Wird verschlüsselt gespeichert; das Audit-Protokoll hält nur seinen Fingerabdruck fest."),
            A("oidc_redirect_uri", "text", "Die genaue URL https://panel.example.com/admin/login/callback, passend zum Client beim Identitätsanbieter. Im Modus „Standard“ ohne Port und ohne „*“. HTTP ist nur für Tests mit localhost erlaubt.", "https://admin.example.test/admin/login/callback"),
            A("ad_admin_group", "text", "Optional: ein Gruppen-DN oder -Name. Nur deren Mitglieder mit der Rolle für Admin-Konten können sich anmelden."),
            A("oidc_username_form", "enum", "In welcher Form der Identitätsanbieter den Benutzernamen sendet: Kurzname, vollständiger UPN mit Domäne oder beides. Ein Name ohne Domäne wird nicht mit einem UPN abgeglichen."),
            A("networks", "lines", "Ein CIDR-Netz pro Zeile, höchstens so breit wie /16 (IPv4) oder /48 (IPv6). Leer schaltet die Netzprüfung aus.", "198.51.100.0/24"),
        ] },
    { title: "WebAuthn-Schlüssel", hint: "Hardwareschlüssel der Admin-Konten: Berühren, um sich anzumelden oder sensible Aktionen zu signieren.", fields: [
            A("webauthn_rp_id", "text", "Hostname der Admin-Konsole ohne Schema und Port; localhost für Tests.", "admin.example.test"),
            A("webauthn_origins", "lines", "Genaue Origins der Admin-Konsole, https://host[:port], einer pro Zeile. Für Tests: http://localhost:18083."),
            A("webauthn_uv", "enum", "„Erforderlich“ verlangt bei jeder Berührung des Schlüssels eine PIN oder einen Fingerabdruck."),
            A("webauthn_required", "bool", "Einschalten, sobald jedes Admin-Konto Schlüssel hat (Betriebsbereitschaft)."),
            A("webauthn_min_keys", "number", "1–5: erforderliche Schlüssel pro Admin-Konto, damit der Verlust eines Schlüssels die Anmeldung nicht verhindert."),
            A("stepup_max_min", "number", "1–15 Minuten: Eine sensible Aktion verlangt die Berührung des Schlüssels, wenn die letzte Berührung länger zurückliegt."),
            A("webauthn_aaguids", "lines", "Modus „Gehärtet“: Modelle gerätegebundener Schlüssel (AAGUID), eines pro Zeile. Ist die Liste leer, bestätigt eine Person die Gerätebindung unter Betriebsbereitschaft.", "00000000-0000-0000-0000-000000000000"),
        ] },
    { title: "Sitzungen", hint: "Eine Sitzung eines Admin-Kontos ist an die Adresse des Browsers gebunden; Lebensdauer und Leerlaufzeit werden nicht verlängert.", fields: [
            A("session_max_min", "number", "15–480 Minuten ab der Anmeldung; im Modus „Gehärtet“ höchstens 60."),
            A("session_idle_min", "number", "Abmeldung nach 5–120 Minuten ohne Aktivität; im Modus „Gehärtet“ höchstens 15."),
            A("tool_sessions", "bool", "Kurze Sitzungen für Skripte auf dem Server selbst, nur direkt über den Socket des Admin-Listeners."),
            A("tool_session_max_min", "number", "5–60 Minuten, nicht länger als die Sitzung, die sie ausgestellt hat."),
        ] },
    { title: "Sicherheitsmodus", hint: "„Standard“ führt Aktionen sofort aus und löst bei schwächerer Sicherheit Warnmeldungen aus. „Gehärtet“ verlangt Gegenzeichnungen und Schlüssel. Wechseln Sie den Modus mit „Gehärteten Modus einschalten“ unter Betriebsbereitschaft; die Rückkehr zu „Standard“ verlangt einen Antrag, den zwei Personen signiert haben.", fields: [
            { category: "security", key: "mode", kind: "enum", hint: "Nur Lesen: Der Modus kann in den Einstellungen nicht geändert werden." },
            { category: "security", key: "downgrade_delay_hours", kind: "number", hint: "24–168 Stunden zwischen Signatur und Ausführung der Rückkehr zum Modus „Standard“." },
        ] },
    { title: "Gegenzeichnung", hint: "Im Modus „Gehärtet“ warten sensible Aktionen auf die Signatur eines anderen Admin-Kontos oder des Sicherheitsaudits. Im Modus „Standard“ werden Aktionen sofort ausgeführt.", fields: [
            A("second_signature", "enum", "Vom Sicherheitsmodus bestimmt: in „Standard“ keine, in „Gehärtet“ immer erforderlich."),
            A("second_signature_ttl_hours", "number", "1–72 Stunden: Ein nicht signierter Antrag läuft nach dieser Zeit ab."),
        ] },
    { title: "Altzugänge und Notfallzugriff", hint: "Ältere Anmeldeverfahren und Notfallzugriff. Beim Einschalten des Modus „Gehärtet“ gelten hier strenge Werte.", fields: [
            A("system_key_admin", "bool", "Wenn ausgeschaltet, öffnet der Systemschlüssel die Admin-API nicht mehr. Verwenden Sie für die Wartung eine Sitzung oder die CLI auf dem Server."),
            A("local_login", "enum", "Die Anmeldung mit admin@local können Sie schließen, sobald die Anmeldung über den Identitätsanbieter und der Notfallzugriff funktionieren."),
            A("local_totp_required", "bool", "Kann eingeschaltet werden, sobald jedes lokale Admin-Konto eine Authenticator-App eingerichtet hat (Betriebsbereitschaft: local_admin_factor)."),
            A("auditor_key_access", "bool", "Das Sicherheitsaudit liest Audit-Protokoll, Bericht und Suchqualität mit einem persönlichen Agentenschlüssel."),
            A("service_keys_by_fingerprint", "bool", "Die Admin-Konsole gibt keine Geheimnisse an Dienste aus: Dienstschlüssel verwenden nur den Fingerabdruck des öffentlichen Schlüssels."),
            A("breakglass_max_hours", "number", "1–2 Stunden: Das Fenster für den Notfallzugriff schließt sich automatisch."),
            A("bastion_cidrs", "lines", "Ein CIDR-Netz pro Zeile: Der Notfallzugriff ist nur von einem Bastion-Host aus möglich."),
        ] },
    { title: "Warnmeldungen", hint: "E-Mail-Warnmeldungen zu Anmeldungen, Schlüsseln, Ankern und Notfallzugriff.", fields: [
            A("alert_recipients", "lines", "E-Mail-Adressen, eine pro Zeile.", "ops@example.test"),
            A("alert_digest_hour", "number", "0–23: Warnmeldungen mittlerer Dringlichkeit kommen zu dieser Stunde in einer täglichen Zusammenfassung."),
        ] },
    { title: "Einsicht für Admin-Konten", fields: [
            A("audit_show_personal_titles", "bool", "Titel persönlicher Einträge im Audit-Protokoll anzeigen."),
            A("search_quality_query_texts", "bool", "Häufige Anfragen ohne Ergebnis auf der Seite Suchqualität anzeigen."),
        ] },
    { title: "Lesen im Auftrag von Personen", hint: "Dienste, die im Auftrag einer Person lesen dürfen.", fields: [
            { category: "access", key: "obo_read_consent", kind: "enum", hint: "„Einwilligung erforderlich“ bittet die Person, am Arbeitsplatz für den unten genannten Zeitraum einzuwilligen." },
            { category: "access", key: "obo_read_consent_days", kind: "number", hint: "1–365 Tage." },
            { category: "access", key: "obo_read_alert_people_day", kind: "number", hint: "Warnmeldung, wenn ein Dienst an einem Tag im Auftrag von mehr als dieser Zahl von Personen liest." },
        ] },
    { title: "Externe Zustellung des Audit-Protokolls", hint: "Das Audit-Protokoll in einen externen Speicher (SIEM) kopieren.", fields: [
            { category: "observability", key: "audit_ship_mode", kind: "enum" },
            { category: "observability", key: "audit_ship_target", kind: "json", hint: "{\"file_dir\": \"/path\"} für Dateien (Tests); {\"host\", \"port\", \"ca_cert\", \"tls_server_name\"} für Syslog über TLS." },
            { category: "observability", key: "audit_ship_batch", kind: "number", hint: "50–5000 Ereignisse pro Paket." },
            { category: "observability", key: "audit_ship_interval_sec", kind: "number", hint: "5–300 Sekunden." },
            { category: "observability", key: "audit_ship_lag_sec", kind: "number", hint: "30–900 Sekunden: Warnmeldung, wenn die Zustellung weiter zurückfällt." },
        ] },
];

export const TEXT: Messages<typeof en.TEXT> = {
  openRequest: "Antrag öffnen",
  signBy: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Signieren bis ${value1} (${value2})`,
  request: (value1: string | number | null | undefined): string => `Antrag: ${value1}`,
};
