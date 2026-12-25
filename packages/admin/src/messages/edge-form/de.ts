// The edge settings form in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { EdgeGroup } from "../../lib/edge-form";
type Stage = "P0" | "1a" | "1b" | "1c" | "1d" | "1e" | "1f" | "S2-3" | "4" | "E2" | "5";

export const GROUPS_BY_STAGE: Messages<typeof en.GROUPS_BY_STAGE> = {

  P0: [],

  "1a": [],

  "1b": [
    { title: "Edge-Export", hint: "Der Edge-Export stellt eine externe Nur-Lese-Kopie der offenen Einträge bereit. Schalten Sie ihn über die persönliche Sitzung einer Person mit der Rolle Administration ein (im Modus advanced mit Gegenzeichnung), nur bei funktionierendem Exporter und bestandenen Netzwerkprüfungen.", fields: [
      { key: "export_enabled", kind: "bool", label: "Offene Einträge an den Edge-Server senden", category: "edge" },
      { key: "bridge_url", kind: "text", label: "URL der Edge-Brücke", placeholder: "https://bridge.example.test",
        hint: "Die Brücke empfängt die Kopie und die Widerrufe; ihre Adresse ist in den Ankern des internen Netzes fest hinterlegt. Im Modus basic verwenden Sie https://memory-relay:8445 (ein Dienst auf diesem Server, von der Bereitstellung festgelegt); im Modus advanced die Adresse des Brückenservers.", category: "edge" },
      { key: "originals_max_mib", kind: "number", label: "Größte Originaldatei auf dem Edge-Server, MiB", hint: "1–20: Größere Dateien sind nur intern verfügbar. Die von deploy/compose/setup edge-link eingerichtete Verbindung exportiert keine Originale.", category: "edge" },
    ] },
    { title: "Aktualität und Widerruf", hint: "Der Edge-Server liefert keine Daten mehr, wenn der Kontakt zum Gedächtnis zu lange abbricht; Widerrufe von Einträgen sollten binnen Sekunden ankommen.", fields: [
      { key: "deadman_theta_sec", kind: "number", label: "Sekunden ohne Kontakt, bevor der Edge-Server keine Daten mehr liefert", hint: "60–600, innerhalb der Grenzen der Anker.", category: "edge" },
      { key: "revoke_lag_warn_sec", kind: "number", label: "Warnmeldung, wenn der Widerruf länger dauert als, s", hint: "5–300.", category: "edge" },
      { key: "revoke_lag_alarm_sec", kind: "number", label: "Dringende Warnmeldung, wenn der Widerruf länger dauert als, s", hint: "30–900.", category: "edge" },
    ] },
    { title: "Abgleich und Berechtigungen", fields: [
      { key: "reconcile_light_min", kind: "number", label: "Abgleichintervall mit dem Edge-Server, Minuten", hint: "5–60.", category: "edge" },
      { key: "reconcile_full_hour", kind: "number", label: "Stunde des nächtlichen Vollabgleichs", hint: "0–23, in Serverzeit.", category: "edge" },
      { key: "projection_refresh_sec", kind: "number", label: "Intervall der vollständigen Aktualisierung der Berechtigungen am Edge-Server, s", hint: "60–3600; Einschränkungen von Berechtigungen werden sofort gesendet.", category: "edge" },
    ] },
    { title: "Agentenverbindungen", fields: [
      { key: "max_concurrent_per_connection", kind: "number", label: "Gleichzeitige Anfragen pro Verbindung", hint: "1–8.", category: "edge" },
      { key: "connection_expiry_warn_days", kind: "number", label: "Tage vor Ablauf der Verbindung für die Warnmeldung", hint: "1–14.", category: "edge" },
    ] },
  ],

  "1c": [
    { title: "Verzeichniskanal für die externe Anmeldung", hint: "Der Authentifizierungsdienst sendet Passwörter der externen Anmeldung über den Kanal an das Verzeichnis, der unter „Anmeldung und LDAP“ eingestellt ist. Im Modus basic ist unverschlüsselter Verkehr (mit Bestätigung des Risikos) oder StartTLS erlaubt, mit einer Warnung der Prüfung. Im Modus advanced ist LDAPS Pflicht.", fields: [
      { category: "edge", key: "ldap_require_ldaps", kind: "bool", label: "Passwörter der externen Anmeldung nur über LDAPS prüfen", hint: "StartTLS und unverschlüsselte Anmeldung ablehnen. Im Modus basic standardmäßig aus; im Modus advanced Pflicht, dort braucht das Ausschalten eine Gegenzeichnung. Solange die externe Anmeldung offen ist, sind Änderungen nur in der persönlichen Sitzung einer Person mit der Rolle Administration möglich." },
    ] },
  ],

  "1d": [
    { title: "Tageskontingente", hint: "Was eine Person pro Tag von außen tun kann, über alle Verbindungen und Agenten hinweg. Eine neue Installation setzt sie durch: Aufrufe über dem Kontingent werden mit einer Meldung abgelehnt, die sagt, wann das Kontingent zurückgesetzt wird. Um zuerst zu beobachten, wählen Sie Beobachten: Aufrufe über dem Kontingent werden protokolliert, aber erlaubt, und der Kontingentbericht unter „Warnmeldungen“ und die Morgenzusammenfassung zeigen, wem etwas verweigert worden wäre. Im Modus advanced öffnet sich das Schreiben von außen nur mit Durchsetzung; im Modus basic hält die Beobachtung nichts geschlossen, und das Speichern sagt, dass die Kontingente nur zählen. Die Rückkehr zur Beobachtung oder eine Änderung der Kontingente braucht im Modus advanced eine Gegenzeichnung; im Modus basic gilt sie sofort und löst eine dringende Warnmeldung aus.", fields: [
      { category: "edge", key: "quota_mode", kind: "text", label: "Kontingentmodus", hint: "observe – nur protokollieren; enforce – Aufrufe über dem Kontingent mit einer Meldung ablehnen, die erklärt, wann das Kontingent zurückgesetzt wird und an wen man sich wendet." },
      { category: "edge", key: "quota_daily", kind: "json", label: "Tageskontingente pro Person",
        hint: "search, read, list – Aufrufe; text_tokens – gelieferter Text; originals und originals_mib – Dateien und MiB; c2_items und c2_mib – Schreibanfragen und MiB; tz – Zeitzone des Tages." },
    ] },
    { title: "Verbindungswarnungen", hint: "Die Verbindung bleibt bestehen. Warnmeldungen erscheinen auf der Seite „Warnmeldungen“ und, wenn die E-Mail zu Warnmeldungen eingerichtet ist, in der täglichen Übersicht.", fields: [
      { category: "edge", key: "max_new_connections_alert_day", kind: "number", label: "Warnmeldung, wenn neue Verbindungen pro Person und Tag überschreiten", hint: "1–100." },
      { category: "edge", key: "geo_alert_enabled", kind: "bool", label: "Warnmeldung bei einem neuen Netzpräfix für eine externe Verbindung" },
      { category: "edge", key: "geoip_db_path", kind: "text", label: "Datei der Länder- und Netzdatenbank (reserviert)", hint: "Reserviert. Diese Version liest die Einstellung, öffnet aber die Datenbank nicht. Netzwerk-Warnmeldungen verwenden IPv4-Präfixe /16 und IPv6-Präfixe /32." },
    ] },
    { title: "Warn-E-Mails", fields: [
      { category: "admin", key: "alert_work_hours", kind: "json", label: "Arbeitszeiten für Warnmeldungen nur tagsüber", hint: "weekdays – „09:00-19:00“ an Wochentagen; tz – Zeitzone." },
      { category: "admin", key: "alert_cooldown_min", kind: "number", label: "Pause zwischen Wiederholungen derselben Warnmeldung, Minuten", hint: "5–1440." },
    ] },
    { title: "Sonde und synthetische Anmeldung", hint: "Externe Prüfungen, ob der Edge-Server antwortet und die Anmeldung funktioniert. Nur einschalten, solange die Sonde als Systemdienst oder Container läuft.", fields: [
      { category: "edge", key: "probe_base_url", kind: "text", label: "URL der externen Sonde", placeholder: "https://memory-edge.example.test", hint: "Nur HTTPS, mit dem Edge-Host aus den Ankern: Dorthin werden Passwort und Code der synthetischen Anmeldung gesendet. Änderungen brauchen im Modus advanced eine Gegenzeichnung; im Modus basic gelten sie sofort und lösen eine dringende Warnmeldung aus. Leer schaltet die Sondenanfragen aus." },
      { category: "edge", key: "probe_connect_addr", kind: "text", label: "Externer Listener des gemeinsamen Proxys", placeholder: "203.0.113.10:443",
        hint: "Adresse und Port des externen Listeners des gemeinsamen Proxys. Der Hostname des Edge-Servers wird in SNI und Host gesendet und zur Prüfung des Zertifikats verwendet. Verwenden Sie weder eine interne Adresse noch die Adresse eines vertrauenswürdigen Proxys. Ohne konfigurierte Adresse laufen weder die Sonde noch die synthetische Anmeldung." },
      { category: "edge", key: "probe_inner_hosts", kind: "lines", label: "Interne Hostnamen, die an der externen Adresse geprüft werden", placeholder: "memory.example.test",
        hint: "Einer pro Zeile, bis zu 20: Gedächtnis, Konsole, Anmeldung der Mitarbeitenden und weitere Dienste. Jeder muss an der externen Adresse eine 404-Antwort des Proxys oder eine TLS-Ablehnung erhalten. Die Sonde fügt selbst einen zufälligen Hostnamen in der Domain des Edge-Servers hinzu." },
      { category: "edge", key: "probe_interval_min", kind: "number", label: "Sondenintervall, Minuten", hint: "1–60." },
      { category: "edge", key: "synthetic_login_account", kind: "text", label: "Konto der synthetischen Anmeldung", placeholder: "probe-login@example.test", hint: "E-Mail-Adresse oder Benutzername des Dienstkontos; Passwort und Code-Geheimnis liegen im Verzeichnis der Dienstschlüssel. Änderungen brauchen im Modus advanced eine Gegenzeichnung; im Modus basic gelten sie sofort und lösen eine dringende Warnmeldung aus." },
      { category: "edge", key: "synthetic_login_interval_min", kind: "number", label: "Intervall der synthetischen Anmeldung, Minuten", hint: "15–1440." },
      { category: "edge", key: "probe_enabled", kind: "bool", label: "Sonde der externen Adresse ist eingeschaltet" },
      { category: "edge", key: "synthetic_login_enabled", kind: "bool", label: "Synthetische Anmeldung ist eingeschaltet" },
    ] },
  ],

  "1e": [
    { title: "Wer den externen Zugriff einschalten darf", hint: "Personen schalten ihn selbst am Arbeitsplatz aus dem Firmennetz ein. Eine leere Gruppenliste erlaubt niemandem etwas.", fields: [
      { category: "edge", key: "login_groups", kind: "lines", label: "AD-Gruppen, die den Zugriff einschalten dürfen", placeholder: "CN=memory-external,OU=Groups,DC=example,DC=test",
        hint: "Ein DN oder Gruppenname pro Zeile, bis zu 50." },
      { category: "edge", key: "deny_groups", kind: "lines", label: "Gruppen ohne externe Anmeldung", hint: "Verbot hat Vorrang vor Erlaubnis." },
      { category: "edge", key: "deny_admin_count", kind: "bool", label: "Konten mit dem Flag adminCount verbieten" },
      { category: "edge", key: "optin_first_confirm", kind: "text", label: "Erstaktivierung", hint: "office_or_support – aus dem Büronetz oder mit Bestätigung durch den Support; none – keine Bestätigung." },
      { category: "edge", key: "office_networks", kind: "lines", label: "Büronetze (kein VPN)", placeholder: "192.0.2.0/24", hint: "Nicht größer als /16 bei IPv4 oder /48 bei IPv6. Leer: Die Erstaktivierung braucht den Support." },
    ] },
    { title: "Verzeichnis und Passwörter", hint: "Externe Passwörter werden überhaupt nicht geprüft, solange der Sperrschwellenwert des AD unbekannt ist (−1).", fields: [
      { category: "edge", key: "ad_lockout_threshold", kind: "number", label: "Sperrschwellenwert des AD", hint: "−1 – unbekannt; 0 – keine Sperre; 1–999." },
      { category: "edge", key: "ad_lockout_window_min", kind: "number", label: "Zeitfenster des Zählers für falsche Passwörter im AD, Minuten", hint: "−1 – unbekannt; 1–1440." },
      { category: "edge", key: "ad_pdc", kind: "text", label: "Primärer Domänencontroller (PDC-Emulator)", placeholder: "pdc.example.test", hint: "Sein Zähler für falsche Passwörter wird gelesen. Verwenden Sie denselben Hostnamen oder dieselbe IP wie bei einem Controller unter „Anmeldung und LDAP“: Der Dienst kontaktiert keine andere Adresse, und externe Passwörter werden nicht geprüft. Leer verhindert die Prüfung ebenfalls. Die Erkennung im Verzeichnis nutzt die Controller unter „Anmeldung und LDAP“." },
      { category: "edge", key: "login_domain", kind: "text", label: "E-Mail-Domain für kurze Benutzernamen", placeholder: "example.test", hint: "Leer: Es ist eine vollständige E-Mail-Adresse nötig." },
      { category: "edge", key: "badpwd_reserve_min", kind: "number", label: "Für die interne Anmeldung reservierte Versuche", hint: "2–10." },
      { category: "edge", key: "password_failures_per_window", kind: "number", label: "Falsche externe Passwörter pro Zeitfenster", hint: "1–3." },
      { category: "edge", key: "password_window_min", kind: "number", label: "Zeitfenster des Budgets, Minuten", hint: "15–1440." },
      { category: "edge", key: "password_failures_per_day", kind: "number", label: "Externe Fehlversuche pro Konto und Tag", hint: "1–20." },
      { category: "edge", key: "team_link_failures_per_hour", kind: "number", label: "Abgelehnte Anmeldungen pro Team-Link und Stunde", hint: "0 — aus der Zahl der Kolleginnen und Kollegen mit externem Zugriff berechnet; 3–1000 — diese Zahl." },
      { category: "edge", key: "team_link_failures_per_day", kind: "number", label: "Abgelehnte Anmeldungen pro Team-Link und Tag", hint: "0 — aus der Zahl der Kolleginnen und Kollegen mit externem Zugriff berechnet; 3–10000 — diese Zahl." },
      { category: "edge", key: "link_failures_before_freeze", kind: "number", label: "Falsche Passwörter pro persönlichem Link bis zum Einfrieren", hint: "5–100." },
      { category: "edge", key: "team_link_pause_min", kind: "number", label: "Automatische Pause eines Team-Links, Minuten", hint: "5–1440." },
      { category: "edge", key: "global_binds_per_min", kind: "number", label: "Passwortprüfungen im Verzeichnis pro Minute", hint: "5–600." },
      { category: "edge", key: "ad_sweep_min", kind: "number", label: "Intervall der Verzeichniserkennung, Minuten", hint: "1–60." },
      { category: "edge", key: "ad_state_max_age_hours", kind: "number", label: "Höchstalter der AD-Informationen, Stunden", hint: "1–72." },
      { category: "edge", key: "ad_pso_visible", kind: "bool", label: "Von der IT bestätigt: Passwortrichtlinien (PSO) sind sichtbar", hint: "Ohne Bestätigung der IT bleiben unsichtbare PSOs ein Risiko. Das Einschalten schwächt den Schutz vor einer Sperrung im Verzeichnis; für Gegenzeichnungen gelten dieselben Regeln wie beim Sperrschwellenwert des AD." },
      { category: "edge", key: "decoy_guids", kind: "lines", label: "Köderkonten (objectGUID)", hint: "Bis zu 10; eine Anmeldung mit einem davon löst eine Warnmeldung aus." },
    ] },
    { title: "Passwort-Raten und Limits", fields: [
      { category: "edge", key: "spray_alert_accounts_10min", kind: "number", label: "Warnmeldung: Fehlversuche über mehrere Personen in 10 Minuten" },
      { category: "edge", key: "spray_pause_accounts_10min", kind: "number", label: "Automatische Pause: Fehlversuche über mehrere Personen in 10 Minuten", hint: "Mindestens der Schwellenwert der Warnmeldung." },
      { category: "edge", key: "spray_alert_group_percent", kind: "number", label: "Warnmeldung: Anteil der Zugriffsgruppe, %", hint: "Gilt, wenn kleiner als die Zahl oben; mindestens 3 Konten." },
      { category: "edge", key: "spray_pause_group_percent", kind: "number", label: "Automatische Pause: Anteil der Zugriffsgruppe, %", hint: "Mindestens der Anteil der Warnmeldung; mindestens 5 Konten." },
      { category: "edge", key: "spray_auto_pause", kind: "bool", label: "Automatische Pause von 15 Minuten" },
      { category: "edge", key: "login_ip_limits", kind: "json", label: "Limits nach Adresse und Benutzername" },
      { category: "edge", key: "nat_cidrs", kind: "lines", label: "Gemeinsame NAT-Adressen des Unternehmens", placeholder: "198.51.100.0/24", hint: "Bis zu 50 Netze, nicht größer als /16 bei IPv4 oder /48 bei IPv6; für sie gelten höhere Limits pro Adresse." },
      { category: "edge", key: "login_step_floor_ms", kind: "number", label: "Mindestantwortzeit eines Anmeldeschritts, ms", hint: "500–10.000." },
      { category: "edge", key: "login_check_timeout_sec", kind: "number", label: "Zeitlimit der Passwortprüfung, Sekunden", hint: "2–20." },
      { category: "edge", key: "check_unhealthy_queue", kind: "number", label: "Länge der Prüfwarteschlange, ab der der Zustand als gestört gilt", hint: "10–200." },
    ] },
    { title: "Agentenverbindungen", fields: [
      { category: "edge", key: "mfa_mode", kind: "text", label: "Zweiter Faktor", hint: "off – ausgeschaltet, optional – nach Wahl, required – verpflichtend; nie unter der Grenze der Edge-Anker. Eine Abschwächung gilt im Modus basic sofort (nur in der persönlichen Sitzung, solange die externe Anmeldung offen ist) und braucht im Modus advanced eine Gegenzeichnung. Prüfen Sie vor der Pflicht die Abdeckung auf der Seite „Zweiter Faktor“." },
      { category: "edge", key: "access_token_min", kind: "number", label: "Lebensdauer des Zugriffstokens, Minuten", hint: "5–60." },
      { category: "edge", key: "connection_idle_days", kind: "number", label: "Zeitlimit bei Inaktivität der Verbindung, Tage", hint: "1–90." },
      { category: "edge", key: "connection_max_days", kind: "number", label: "Maximale Lebensdauer der Verbindung, Tage", hint: "1–90." },
      { category: "edge", key: "max_active_connections", kind: "number", label: "Verbindungen pro Person", hint: "1–20." },
      { category: "edge", key: "login_session_hours", kind: "number", label: "Anmeldesitzung mit Faktor, Stunden", hint: "1–24." },
      { category: "edge", key: "login_session_hours_no_mfa", kind: "number", label: "Anmeldesitzung ohne Faktor, Stunden", hint: "1–12." },
      { category: "edge", key: "grant_ttl_min", kind: "number", label: "Lebensdauer der Autorisierung vor dem Codeaustausch, Minuten", hint: "1–30." },
      { category: "edge", key: "refresh_reuse_grace_sec", kind: "number", label: "Zeitfenster für wiederholte Erneuerung, Sekunden", hint: "0–60." },
      { category: "edge", key: "refresh_reuse_action", kind: "text", label: "Bei erneuter Verwendung des Erneuerungstokens", hint: "revoke_connection – Verbindung widerrufen; reject_only – nur ablehnen." },
      { category: "edge", key: "account_page_enabled", kind: "bool", label: "Seite „Meine Verbindungen“ außerhalb des Firmennetzes" },
      { category: "edge", key: "disabled_clients", kind: "lines", label: "Ausgeschaltete Programme (client_id)" },
    ] },
    { title: "Externe Anmeldung", hint: "Neue externe Anmeldungen. Bestehende Verbindungen funktionieren auch bei ausgeschalteter Anmeldung weiter, bis sie ablaufen oder widerrufen werden.", fields: [
      { category: "edge", key: "login_enabled", kind: "bool", label: "Externe Anmeldung ist eingeschaltet" },
    ] },
  ],

  "1f": [
    { title: "Zweiter Faktor", hint: "Der Modus selbst („Zweiter Faktor“ unter „Agentenverbindungen“) ist standardmäßig ausgeschaltet. Eine Abschwächung des Modus oder der Schutzmaßnahmen braucht im Modus advanced eine Gegenzeichnung; im Modus basic gilt sie sofort und löst eine dringende Warnmeldung aus.", fields: [
      { category: "edge", key: "mfa_provider", kind: "text", label: "Art des zweiten Faktors", hint: "totp – eine Code-App auf dem Telefon." },
      { category: "edge", key: "mfa_required_grace_days", kind: "number", label: "Übergangsfrist für Verbindungen ohne Faktor nach Einführung der Pflicht, Tage", hint: "0–60." },
      { category: "edge", key: "mfa_issuer_label", kind: "text", label: "Name in der Code-App", hint: "1–40 Zeichen, ohne Doppelpunkt. Leer – der Name des Systems." },
      { category: "edge", key: "mfa_fresh_login_min", kind: "number", label: "Aktualität der Anmeldung für die Einrichtung des Faktors, Minuten", hint: "2–60. Eine Erhöhung braucht im Modus advanced eine Gegenzeichnung; im Modus basic gilt sie sofort und löst eine dringende Warnmeldung aus." },
      { category: "edge", key: "mfa_pending_ttl_min", kind: "number", label: "Zeitlimit für den ersten Einrichtungscode, Minuten", hint: "5–60. Eine Erhöhung braucht im Modus advanced eine Gegenzeichnung; im Modus basic gilt sie sofort und löst eine dringende Warnmeldung aus." },
      { category: "edge", key: "recovery_low_threshold", kind: "number", label: "Erinnern, wenn höchstens so viele Wiederherstellungscodes übrig sind", hint: "0–5; 0 schaltet Erinnerungen aus." },
    ] },
    { title: "Falsche Codes", hint: "Über dem Limit wird die Anmeldung mit Code gesperrt, und die Person erhält eine E-Mail. Mehr falsche Codes zuzulassen oder das Zeitfenster oder die Sperre zu verkürzen, braucht im Modus advanced eine Gegenzeichnung; im Modus basic gilt es sofort und löst eine dringende Warnmeldung aus.", fields: [
      { category: "edge", key: "code_failures_per_window", kind: "number", label: "Höchstzahl falscher Codes pro Zeitfenster", hint: "1–20." },
      { category: "edge", key: "code_failures_window_min", kind: "number", label: "Zeitfenster für falsche Codes, Minuten", hint: "5–120." },
      { category: "edge", key: "code_failures_per_day", kind: "number", label: "Höchstzahl falscher Codes pro Tag", hint: "5–100." },
      { category: "edge", key: "code_lock_min", kind: "number", label: "Dauer der Sperre der Anmeldung mit Code, Minuten", hint: "15–1440." },
    ] },
  ],

  "S2-3": [],

  "4": [],

  E2: [],

  "5": [],
};
