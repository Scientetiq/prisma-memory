// German texts of the password-change refusals (table ../local-password-change.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_PASSWORD } from "../local-password-change.ts";

export default overlay<typeof LOCAL_PASSWORD>()({
  session_only: "Nur die am Arbeitsplatz angemeldete Person kann ihr Passwort ändern.",
  bad_request: "Senden Sie das aktuelle und das neue Passwort, jeweils mit bis zu 1024 Zeichen.",
  no_account: "Dieses Konto hat hier kein eigenes Passwort, deshalb gibt es nichts zu ändern.",
  wrong_current: "Das aktuelle Passwort stimmt nicht.",
  limited: "Zu viele falsche Versuche. Versuchen Sie es in {minutes} min erneut.",
  in_flight: "Eine Passwortänderung wird bereits geprüft. Versuchen Sie es in einigen Sekunden erneut.",
  busy: "Der Server prüft gerade andere Anmeldungen. Versuchen Sie es in einigen Sekunden erneut.",
  same_as_current: "Das neue Passwort muss sich vom aktuellen unterscheiden.",
  too_short: "Das Passwort muss mindestens 12 Zeichen lang sein.",
  too_long: "Das Passwort darf höchstens 1024 Zeichen lang sein.",
  same_as_login: "Das Passwort darf nicht Ihre E-Mail-Adresse oder deren erster Teil sein.",
  one_character: "Das Passwort darf nicht aus einem einzigen wiederholten Zeichen bestehen.",
  common: "Dieses Passwort ist zu verbreitet. Wählen Sie ein anderes.",
  audit_down: "Das Audit-Protokoll ist nicht verfügbar, deshalb wurde das Passwort nicht geändert. Versuchen Sie es später erneut.",
  changed: "Das Konto hat sich geändert, während das Passwort geprüft wurde. Es wurde nichts geändert. Versuchen Sie es erneut.",
  internal: "Das Passwort wurde wegen eines internen Fehlers nicht geändert. Versuchen Sie es später erneut.",
});
