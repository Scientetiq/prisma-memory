// German refusals of the company-account sign-in and of the test sign-in a person reads (table ../ldap-sign-in.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { LDAP_SIGN_IN } from "../ldap-sign-in.ts";

export default overlay<typeof LDAP_SIGN_IN>()({
  too_many_failed_attempts_for: "Zu viele fehlgeschlagene Versuche für dieses Konto. Versuchen Sie es in {minutes} Min. erneut (Das Limit ldap.max_failures_per_login schützt das Konto in AD vor einer Sperre)",
  the_audit_log_is_unavailable: "Das Audit-Protokoll ist nicht verfügbar, daher wurde die Anmeldung nicht abgeschlossen. Versuchen Sie es später erneut",
  too_many_failed_sign_in: "Zu viele fehlgeschlagene Anmeldeversuche. Versuchen Sie es in {minutes} Min. erneut.",
  the_password_is_longer_than: "Das Passwort ist länger als 1024 Zeichen",
  the_installation_is_not_serving: "Die Installation nimmt keine Anfragen an (fail-closed): siehe /api/v1/health",
  sign_in_with_a_company: "Die Anmeldung mit einem Unternehmenskonto wird nur vom Server des Arbeitsplatzes angenommen",
  incorrect_login_or_password: "Benutzername oder Passwort stimmt nicht",
  in_flight_account: "Eine Anmeldung für dieses Konto wird bereits geprüft. Versuchen Sie es in einigen Sekunden erneut",
  in_flight_address: "Zu viele Anmeldeversuche von dieser Adresse. Versuchen Sie es in einigen Sekunden erneut",
  unanswered_bind: "das Verzeichnis hat auf die Passwortprüfung nicht geantwortet. Der Versuch zählt zum Limit fehlgeschlagener Anmeldungen des Kontos, da das Verzeichnis ihn möglicherweise ebenfalls gezählt hat",
  password_login_off: "Die Anmeldung mit dem Passwort des Unternehmenskontos ist in dieser Installation geschlossen. Verwenden Sie auf der Anmeldeseite „Mit Single Sign-on des Unternehmens anmelden“",
  name_rules: "Anmeldename – wie im Unternehmen: jsmith, jsmith@example.com oder EXAMPLE\\jsmith (lateinische Buchstaben, keine Leerzeichen)",
});
