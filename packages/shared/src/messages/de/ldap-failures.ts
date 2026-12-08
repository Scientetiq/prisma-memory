// German texts of why a directory sign-in failed, or why its check failed (table ../ldap-failures.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_FAILURES } from "../ldap-failures.ts";

export default overlay<typeof LDAP_FAILURES>()({
  ldap_disabled:
    "Die Anmeldung über das Unternehmensverzeichnis ist ausgeschaltet. Die Administration des Gedächtnisses kann sie in der Admin-Konsole unter „Anmeldung und LDAP“ einschalten",
  ldap_not_configured:
    "Die Anmeldung über das Verzeichnis ist nicht vollständig eingerichtet. Die Administration kann „Anmeldung und LDAP“ in der Admin-Konsole prüfen",
  ldap_dns_failed:
    "Der Server des Gedächtnisses kann den Hostnamen des Verzeichnis-Controllers nicht auflösen. Tragen Sie die IP-Adressen der Controller und den Namen für die Zertifikatsprüfung ein oder richten Sie DNS auf dem Server des Gedächtnisses ein",
  ldap_unreachable:
    "Der Server des Gedächtnisses erreicht die Verzeichnis-Controller nicht. Prüfen Sie Adresse, Port und Netzwerkzugriff vom Server des Gedächtnisses aus",
  ldap_tls_failed:
    "Eine gesicherte Verbindung zum Verzeichnis konnte nicht aufgebaut werden. Prüfen Sie den Verschlüsselungsmodus, das Stammzertifikat und den Zertifikatsnamen",
  ldap_service_bind_failed:
    "Das Verzeichnis hat das Dienstkonto des Gedächtnisses abgelehnt. Prüfen Sie dessen DN und Passwort unter „Anmeldung und LDAP“",
  ldap_base_dn_invalid:
    "Der eingestellte Base DN existiert im Verzeichnis nicht. Prüfen Sie ihn unter „Anmeldung und LDAP“",
  ldap_search_failed:
    "Das Verzeichnis konnte die Person nicht suchen. Prüfen Sie den Filter „Wer sich anmelden darf“ und die Berechtigungen des Dienstkontos",
  ldap_timeout:
    "Das Verzeichnis hat nicht rechtzeitig geantwortet. Prüfen Sie die Erreichbarkeit der Controller und die Zeitlimits unter „Anmeldung und LDAP“",
  ldap_attribute_missing:
    "Das Verzeichnis hat ein erforderliches Attribut nicht zurückgegeben. Prüfen Sie die Attributnamen unter „Anmeldung und LDAP“",
  checkAfterSuspension: "„Verbindung prüfen“ ist während der Sperre frühestens um {at} möglich",
  checkDuringSuspension:
    "während der Sperre kann nur eine Person in einer persönlichen Sitzung „Verbindung prüfen“ nutzen, höchstens einmal alle 5 Minuten. Systemschlüssel, Sitzungen von Werkzeugen und Notfallsitzungen können es nicht nutzen",
  detailAndCheck: "{detail}; {check}",
});
