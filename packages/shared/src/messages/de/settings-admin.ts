// German descriptions of the admin.* settings (table ../settings-admin.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-admin.ts";

export default overlay<typeof M>()({
  sso_login_enabled:
    "Anmeldung der Administration an der Admin-Konsole über den Identitätsanbieter (OpenID Connect), mit Prüfung des Kontos gegen das Verzeichnis und die Rolle. Aus – die Anmeldung an der Admin-Konsole bleibt wie bisher (admin@local). Das Ausschalten ist eine Abschwächung: eine Warnmeldung im Modus basic, eine Gegenzeichnung im Modus advanced",
  oidc_client_id:
    "OIDC-Client für die Admin-Konsole: im Modus basic kann es der Client des Arbeitsplatzes sein (mit einer eigenen exakten Weiterleitungsadresse der Admin-Konsole und demselben Geheimnis); im Modus advanced – ein eigener Client für die Admin-Konsole",
  oidc_client_secret: "Geheimnis des OIDC-Clients der Admin-Konsole (verschlüsselt gespeichert)",
  oidc_redirect_uri:
    "Weiterleitungsadresse der Admin-Konsole nach der Anmeldung über den Anbieter: die https-Adresse der Seite /admin/login/callback (bei einer Testinstallation – http://localhost)",
  ad_admin_group:
    "Verzeichnisgruppe, ohne die sich ein Admin-Konto nicht anmeldet (optional): ein DN oder ein Gruppenname. Leer – geprüft werden nur die Rolle und die Verknüpfung mit der Personenkarte",
  oidc_username_form:
    "In welcher Form der Anbieter den Namen des Admin-Kontos übergibt (preferred_username): any – der Kurzname oder der vollständige UPN mit Domain, beides; account – nur der Kurzname (sAMAccountName); upn – nur der vollständige UPN. Ein Name ohne Domain wird nie mit einem UPN abgeglichen",
  networks:
    "Netze, aus denen die Admin-Konsole erreichbar ist (CIDR, bis zu 20, für IPv4 höchstens /16 breit und für IPv6 höchstens /48). Leer – jedes Netz (wie bisher)",
  webauthn_rp_id: "Name der Admin-Konsole für WebAuthn-Schlüssel (RP ID) – der Hostname der Admin-Konsole ohne Port",
  webauthn_origins:
    "Exakte Origins der Admin-Konsole für WebAuthn-Schlüssel (https://name[:port]); bei einer Testinstallation – http://localhost:18083",
  webauthn_uv:
    "Nutzerverifizierung am Schlüssel (PIN oder Fingerabdruck): required – verpflichtend, preferred – wenn möglich",
  webauthn_required:
    "Ein WebAuthn-Schlüssel ist für die Anmeldung jedes Admin-Kontos verpflichtend. Wird erst eingeschaltet, wenn „Betriebsbereitschaft“ erfüllt ist (alle haben Schlüssel, der Notfallzugriff ist eingerichtet). Ein Admin-Konto mit registriertem Schlüssel meldet sich damit auch an, wenn die Einstellung ausgeschaltet ist",
  webauthn_min_keys: "Wie viele Schlüssel jedes Admin-Konto haben muss (1–5): einen Hauptschlüssel und einen Ersatzschlüssel",
  stepup_max_min:
    "Wie viele Minuten eine Berührung des Schlüssels als frisch gilt, um die Anfrage einer anderen Person zu signieren, den eigenen Schlüssel zu löschen und eine Werkzeugsitzung zu eröffnen (1–15)",
  session_max_min:
    "Wie viele Minuten eine Sitzung eines Admin-Kontos ab der Anmeldung dauert (15–480). Im Modus advanced – höchstens 60",
  session_idle_min:
    "Nach wie vielen Minuten ohne Aktion eine Sitzung eines Admin-Kontos endet (5–120). Im Modus advanced – höchstens 15",
  tool_sessions:
    "Sitzungen für Werkzeuge auf dem Server selbst: Die Administration stellt einem Skript eine kurze Sitzung aus. Aus – es werden keine ausgestellt",
  tool_session_max_min: "Wie viele Minuten eine Werkzeugsitzung dauert (5–60)",
  second_signature:
    "Die Gegenzeichnung bestimmt der Sicherheitsmodus (security.mode): Im Modus basic gibt es keine – Aktionen wirken sofort, das Audit-Protokoll vermerkt, dass eine Gegenzeichnung nötig gewesen wäre, und Abschwächungen des externen Perimeters lösen eine Warnmeldung aus; im Modus advanced ist sie immer eingeschaltet. Der Wert selbst wird im Modus basic nicht gelesen",
  second_signature_ttl_hours: "Wie viele Stunden eine Anfrage auf Gegenzeichnung auf eine Entscheidung wartet (1–72)",
  system_key_admin:
    "Der Systemschlüssel öffnet die Admin-API (wie bisher). Aus – jeder Systemschlüssel wird mit einer Warnmeldung abgelehnt; die Wartung läuft über eine Sitzung der Administration oder die CLI auf dem Server",
  local_login:
    "Anmeldung als admin@local: open – wie bisher; breakglass – nur, solange ein Fenster für den Notfallzugriff offen ist; off – geschlossen",
  auditor_key_access:
    "Das Sicherheitsaudit liest das Audit-Protokoll, den Bericht und „Suchqualität“ mit einem persönlichen Agentenschlüssel (wie bisher). Aus – nur mit einer Sitzung in der Admin-Konsole",
  service_keys_by_fingerprint:
    "Dienstschlüssel nur per Fingerabdruck: Der Betrieb des Dienstes erzeugt das Geheimnis auf seiner Seite, und die Admin-Konsole sieht es nie. Bei Diensten „im Auftrag von“ immer so",
  breakglass_max_hours: "Wie viele Stunden ein Fenster für den Notfallzugriff offen bleibt (1–2)",
  bastion_cidrs:
    "Adressen des Bastion-Hosts, von dem aus der Notfallzugriff geöffnet wird (CIDR, bis zu 10). Leer – der Notfallzugriff kann nicht geöffnet werden",
  alert_recipients:
    "Wer E-Mails mit Warnmeldungen für die Administration erhält (bis zu 10 Adressen). Leer – es werden keine E-Mails gesendet, und Warnmeldungen sind nur in der Admin-Konsole sichtbar (die Adresse smtp.admin_email der Administration ist kein Ersatz)",
  alert_digest_hour: "Zu welcher Stunde (0–23) die tägliche Zusammenfassung der mittleren Warnmeldungen eintrifft",
  audit_show_personal_titles:
    "Der Administration die Titel persönlicher Einträge im Audit-Protokoll zeigen. Aus – Titel persönlicher Einträge sind verborgen",
  search_quality_query_texts:
    "Der Administration die Texte häufiger leerer Suchen in „Suchqualität“ zeigen (Texte ohne Personenbezug, und nur, wenn genug verschiedene Personen gefragt haben)",
  webauthn_aaguids:
    "Modelle der gerätegebundenen Schlüssel der Admin-Konten (AAGUIDs der Form 00000000-0000-0000-0000-000000000000, bis zu 50). Nur ein Hinweis in „Betriebsbereitschaft“ für den Modus advanced: Der Schlüssel meldet die AAGUID selbst, eine Person bestätigt, dass er gerätegebunden ist",
  alert_work_hours:
    "Arbeitszeiten für Warnmeldungen „nur tagsüber“: Wochentage von–bis, mit einer optionalen Zeitzone tz (sonst die Zone der Installation). Außerhalb des Zeitfensters warten solche Warnmeldungen, bis es beginnt",
  alert_cooldown_min: "Pause zwischen wiederholten E-Mails zur selben Warnmeldung, in Minuten (5–1.440)",
  local_totp_required:
    "Jedes lokale Admin-Konto (admin_users) muss sich mit einem zweiten Faktor anmelden: einem Code aus einer Authenticator-App oder einem Wiederherstellungscode. Kann nur eingeschaltet werden, wenn jedes aktivierte lokale Admin-Konto einen eingerichtet hat (Punkt local_admin_factor der Betriebsbereitschaft); das Einschalten beendet die ohne Faktor ausgestellten Sitzungen. Aus – ein Konto mit Faktor wird weiterhin danach gefragt, eines ohne meldet sich mit dem Passwort an (wie bisher)",
});
