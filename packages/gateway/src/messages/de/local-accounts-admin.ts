// German texts of the local-account administration refusals (table ../local-accounts-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_ACCOUNTS } from "../local-accounts-admin.ts";

export default overlay<typeof LOCAL_ACCOUNTS>()({
  link_invalid: "Dieser Link ist nicht mehr gültig. Fordern Sie bei der Administration einen neuen an.",
  setup_bad_request: "Senden Sie den Link und das neue Passwort.",
  too_short: "Das Passwort muss mindestens 12 Zeichen lang sein.",
  too_long: "Das Passwort darf höchstens 1024 Zeichen lang sein.",
  same_as_login: "Das Passwort darf nicht Ihre E-Mail-Adresse oder deren erster Teil sein.",
  one_character: "Das Passwort darf nicht aus einem einzigen wiederholten Zeichen bestehen.",
  common: "Dieses Passwort ist zu verbreitet. Wählen Sie ein anderes.",
  security_mode_advanced: "Lokale Konten werden nur im Sicherheitsmodus basic verwaltet.",
  directory_person:
    "Diese Person meldet sich über das Firmenverzeichnis an, deshalb wird für sie kein lokales Konto angelegt.",
  account_exists: "Diese Person hat bereits ein lokales Konto mit Passwort. Setzen Sie das Passwort zurück.",
  account_disabled: "Das lokale Konto dieser Person ist deaktiviert.",
  person_inactive: "Die Karte dieser Person ist inaktiv.",
  login_case_conflict:
    "Dieser Anmeldename unterscheidet sich vom Anmeldenamen einer vorhandenen Person nur in der Groß- und Kleinschreibung.",
  bad_login: "Der Anmeldename muss eine E-Mail-Adresse mit bis zu 200 Zeichen sein.",
  bad_name: "Geben Sie den Namen der Person an, 1 bis 200 Zeichen.",
});
