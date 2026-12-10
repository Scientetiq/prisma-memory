// German texts of the local sign-in refusals (table ../local-login.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_LOGIN } from "../local-login.ts";

export default overlay<typeof LOCAL_LOGIN>()({
  invalid: "E-Mail-Adresse oder Passwort stimmt nicht.",
  limited: "Zu viele fehlgeschlagene Anmeldeversuche. Versuchen Sie es in {minutes} min erneut.",
  in_flight: "Eine Anmeldung wird bereits geprüft. Versuchen Sie es in einigen Sekunden erneut.",
  busy: "Der Server prüft gerade andere Anmeldungen. Versuchen Sie es in einigen Sekunden erneut.",
  workplace_only:
    "Die Anmeldung mit E-Mail-Adresse und Passwort wird nur vom Server des Arbeitsplatzes angenommen.",
  bad_request: "Senden Sie die E-Mail-Adresse mit bis zu 200 Zeichen und das Passwort mit bis zu 1024 Zeichen.",
  audit_down: "Das Audit-Protokoll ist nicht verfügbar, deshalb wurde die Anmeldung nicht abgeschlossen. Versuchen Sie es später erneut.",
  changed: "Das Konto hat sich geändert, während die Anmeldung geprüft wurde. Melden Sie sich erneut an.",
  internal: "Die Anmeldung wurde wegen eines internen Fehlers nicht abgeschlossen. Versuchen Sie es später erneut.",
  otp_required: "Geben Sie den Code aus Ihrer Authenticator-App ein.",
  bad_code: "Der Code ist falsch oder wurde bereits verwendet. Geben Sie einen neuen Code ein.",
  factor_locked: "Zu viele falsche Codes. Die Code-Eingabe ist vorübergehend gesperrt. Versuchen Sie es später erneut.",
  setup_required: "Richten Sie für die Anmeldung einen zweiten Faktor ein: eine Authenticator-App auf Ihrem Telefon.",
  setup_invalid: "Dieser Einrichtungsschritt ist abgelaufen oder wurde bereits verwendet. Melden Sie sich erneut an.",
  setup_ended: "Zu viele falsche Codes. Die Einrichtung wurde abgebrochen. Melden Sie sich erneut an, um neu zu beginnen.",
  factor_session_only: "Nur die im Arbeitsplatz angemeldete Person kann ihren zweiten Faktor verwalten.",
  factor_no_account: "Sie melden sich nicht mit E-Mail-Adresse und Passwort an, daher gibt es keinen zweiten Faktor zu verwalten.",
  factor_bad_request: "Senden Sie Ihr Passwort und, wo verlangt, einen Code aus der App oder einen Wiederherstellungscode.",
  factor_wrong_password: "Das Passwort ist falsch.",
  factor_already_active: "Ein zweiter Faktor ist bereits eingerichtet. Um ihn auf ein anderes Telefon zu übertragen, wählen Sie Ersetzen.",
  factor_not_active: "Es ist kein zweiter Faktor eingerichtet.",
  factor_required_on: "Der Administrator verlangt von allen einen zweiten Faktor, daher kann er nicht ausgeschaltet werden.",
  factor_nothing_pending: "Keine Einrichtung wartet auf einen Code, oder sie ist abgelaufen. Beginnen Sie erneut.",
});
