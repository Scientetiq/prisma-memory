// German texts of the directory connection check "Verbindung prüfen" in "Anmeldung und LDAP" (table ../ldap-check.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_CHECK } from "../ldap-check.ts";

export default overlay<typeof LDAP_CHECK>()({
  config_incomplete: "Die Einstellungen sind unvollständig oder enthalten Fehler",
  config_complete: "Die Einstellungen sind vollständig",
  config_disabled: "Die Einstellungen sind vollständig, aber die Anmeldung über das Verzeichnis ist ausgeschaltet (ldap.enabled)",
  tls_plain:
    "ohne Verschlüsselung, Passwörter gehen im Klartext durch das Netzwerk (die Bestätigung der Administration ist festgehalten: ldap.insecure_ack)",
  dns_failed: "{failure}. Nicht aufgelöst: {hosts}",
  dns_ok: "Die Hostnamen der Controller werden vom Server des Gedächtnisses aufgelöst",
  tcp_responding: "antwortet: {addresses}",
  tcp_skipped: "{responding}; übersprungen: {addresses}",
  ldaps_ok: "LDAPS: Zertifikat „{subject}“ von „{issuer}“ geprüft ({protocol})",
  tls_failed: "{failure}: {reason}",
  tls_altname:
    "Das Zertifikat gilt für {names}, geprüft wurde aber der Name „{checked}“. Verwenden Sie einen Controller-Namen aus dem Zertifikat oder legen Sie „Hostname des Zertifikats“ fest ({error})",
  tls_untrusted:
    "Das Zertifikat „{subject}“ wurde von „{issuer}“ ausgestellt, dem das Gedächtnis nicht vertraut. Fügen Sie das Stammzertifikat des Verzeichnisses in „Stammzertifikat des Verzeichnisses (PEM)“ ein ({error})",
  tls_expired: "Das Zertifikat „{subject}“ ist am {date} abgelaufen ({error})",
  tls_other_names: "andere Namen",
  starttls_ok: "StartTLS: gesicherter Kanal aufgebaut und Zertifikat geprüft",
  bind_ok: "Dienstkonto angenommen ({address})",
  base_dn_ok: "Base DN gefunden: {dn}",
  group_found: "Zugriffsgruppe gefunden: {group}",
  group_many: "Mehr als eine Gruppe passt zum Namen „{group}“. Geben Sie den DN an",
  group_missing: "Die Zugriffsgruppe „{group}“ wurde im Verzeichnis nicht gefunden",
  stopped:
    "Die Anmeldung des Dienstkontos ist gesperrt, nachdem das Verzeichnis sie abgelehnt hat. Es wurde keine Anfrage gesendet. Die Sperre dauert {when}",
  stopped_data:
    "Die Anmeldung des Dienstkontos ist gesperrt, nachdem das Verzeichnis sie abgelehnt hat (Daten {subcode}). Es wurde keine Anfrage gesendet. Die Sperre dauert {when}",
  stopped_until_change: "bis Sie das Passwort oder das Konto unter „Anmeldung und LDAP“ ändern",
  stopped_until_time: "bis mindestens {at} (beheben Sie den AD-Subcode im Verzeichnis)",
});
