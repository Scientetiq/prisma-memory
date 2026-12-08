// German texts of the reasons why the sign-in check service is closed (table ../authcheck-closed.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { AUTHCHECK_CLOSED } from "../authcheck-closed.ts";

export default overlay<typeof AUTHCHECK_CLOSED>()({
  threshold_unknown:
    "Die Sperrschwelle von AD ist nicht festgelegt (edge.ad_lockout_threshold). Passwörter für die Anmeldung von außen werden nicht geprüft",
  window_unknown: "Das Zeitfenster des AD-Zählers für falsche Passwörter ist nicht festgelegt (edge.ad_lockout_window_min)",
  pdc_unset: "Der primäre Domänencontroller ist nicht festgelegt (edge.ad_pdc)",
  pdc_unreachable: "Der primäre Domänencontroller antwortet nicht",
  counter_unreadable: "Der Zähler für falsche Passwörter im Verzeichnis kann nicht gelesen werden",
  pso_unreadable: "Die Passwortrichtlinie (PSO) konnte nicht aus dem Verzeichnis gelesen werden",
  tls_none: "Es besteht keine gesicherte Verbindung zum Verzeichnis",
  no_keys: "Dem Dienst zur Anmeldeprüfung fehlen Anfrageschlüssel oder Signaturschlüssel des Edge-Servers",
  anchors_invalid: "Die Vertrauensanker des Edge-Servers haben die Prüfung nicht bestanden",
  login_disabled: "Die Anmeldung von außen ist ausgeschaltet (edge.login_enabled)",
  settings_invalid: "Die Einstellungen des Dienstes zur Anmeldeprüfung sind beschädigt",
  groups_unreadable: "Die Gruppen für Anmeldung und Sperre können nicht aus dem Verzeichnis gelesen werden",
  pdc_not_emulator:
    "edge.ad_pdc fehlt in ldap.servers, ist nicht der PDC-Emulator, oder seine Rolle kann nicht gelesen werden",
  closed: "Der Dienst zur Anmeldeprüfung ist aus einem Grund gesperrt, den das Gateway nicht kennt",
});
