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
});
