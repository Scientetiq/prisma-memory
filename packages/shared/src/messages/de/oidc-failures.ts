// German texts of why a sign-in through the identity provider failed, or why its check failed (table ../oidc-failures.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { OIDC_FAILURES } from "../oidc-failures.ts";

export default overlay<typeof OIDC_FAILURES>()({
  oidc_disabled:
    "Die Anmeldung über den Identitätsanbieter ist ausgeschaltet. Die Administration des Gedächtnisses kann sie in der Admin-Konsole unter „Single Sign-on“ einschalten",
  oidc_not_configured:
    "Die Einrichtung der Anmeldung über den Identitätsanbieter ist unvollständig. Die Administration kann sie in der Admin-Konsole unter „Single Sign-on“ abschließen",
  oidc_dns_failed:
    "Der Server des Gedächtnisses kann den Hostnamen des Identitätsanbieters nicht auflösen. Prüfen Sie die Adresse des Ausstellers und das DNS des Servers des Gedächtnisses",
  oidc_unreachable:
    "Der Server des Gedächtnisses erreicht den Identitätsanbieter nicht. Prüfen Sie die Adresse des Ausstellers und den Netzwerkzugriff vom Server des Gedächtnisses aus (Port 443)",
  oidc_tls_failed:
    "Eine gesicherte Verbindung zum Identitätsanbieter konnte nicht aufgebaut werden. Prüfen Sie das Stammzertifikat unter „Single Sign-on“",
  oidc_timeout:
    "Der Identitätsanbieter hat nicht rechtzeitig geantwortet. Prüfen Sie seine Erreichbarkeit und das Zeitlimit unter „Single Sign-on“",
  oidc_bad_response:
    "Der Identitätsanbieter hat keine gültige OpenID-Connect-Antwort zurückgegeben. Prüfen Sie die Adresse des Ausstellers (in Keycloak: …/realms/ gefolgt vom Namen des Realms)",
  oidc_address_blocked:
    "Eine Netzwerkregel auf dem Server des Gedächtnisses sperrt die Adresse des Identitätsanbieters. Prüfen Sie „Private Netze des Anbieters“ unter „Single Sign-on“",
  oidc_discovery_invalid:
    "Die Metadaten des Identitätsanbieters sind für die Anmeldung ungültig. Siehe „Anbieter prüfen“ unter „Single Sign-on“",
  oidc_client_rejected:
    "Der Identitätsanbieter hat den Client des Gedächtnisses abgelehnt. Prüfen Sie die Client-ID und das Client-Geheimnis unter „Single Sign-on“",
  oidc_code_invalid: "Die Anmeldung wurde nicht abgeschlossen. Der Anmeldecode ist abgelaufen oder wurde bereits verwendet. Beginnen Sie erneut",
  oidc_token_invalid: "Der Identitätsanbieter hat ein Token zurückgegeben, das die Prüfung nicht bestanden hat. Die Anmeldung wurde abgelehnt",
  oidc_claim_missing:
    "Im Token des Identitätsanbieters fehlt ein erforderlicher Claim. Prüfen Sie die Claims, die der Client ausstellt (LDAP_ID, email, groups), und die Claim-Namen unter „Single Sign-on“",
  oidc_claim_invalid:
    "Die Kontodaten des Identitätsanbieters enthalten ungültige Zeichen. Wenden Sie sich an die Administration des Gedächtnisses",
  oidc_state_invalid: "Der Anmeldeversuch ist abgelaufen oder wurde bereits abgeschlossen. Beginnen Sie erneut",
  oidc_provider_error: "Der Identitätsanbieter konnte die Anmeldung nicht abschließen",
  oidc_rate_limited: "Zu viele Anmeldeversuche über den Identitätsanbieter. Warten Sie eine Minute",
  oidc_request_invalid: "Die Anmeldeantwort des Identitätsanbieters hat ein ungültiges Format. Beginnen Sie erneut",
  oidc_internal:
    "Die Anmeldung über den Identitätsanbieter ist wegen eines internen Fehlers im Gedächtnis fehlgeschlagen. Versuchen Sie es erneut oder melden Sie sich mit Benutzername und Passwort an",
});
