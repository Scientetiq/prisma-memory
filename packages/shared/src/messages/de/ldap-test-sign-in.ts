// German texts of the steps of the directory test sign-in and the Active Directory subcodes (table ../ldap-test-sign-in.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_TEST } from "../ldap-test-sign-in.ts";

export default overlay<typeof LDAP_TEST>()({
  addresses: "erreichbare Adressen: {list}",
  addresses_none: "erreichbare Adressen: keine",
  service_bind: "Dienstkonto angenommen ({server})",
  user_search: "Treffer des Filters: {count}",
  user_search_many: "Treffer des Filters: {count} (es muss genau ein Treffer sein. Die Anmeldung wird abgelehnt, bevor das Passwort geprüft wird)",
  user_bind_held: "Das Passwort wurde nicht geprüft, weil dieses Verzeichniskonto zu viele Fehlversuche in Folge hatte",
  user_bind_rejected: "Das Verzeichnis hat das Passwort abgelehnt",
  user_bind_rejected_why: "Das Verzeichnis hat das Passwort abgelehnt: {why}",
  subcode_unknown: "Subcode {code}",
  user_bind_ok: "Passwort vom Verzeichnis angenommen",
  group_ok: "Zugriffsgruppe: {groups}",
  group_none: "Die Person gehört zu keiner Zugriffsgruppe, deshalb wurde die Anmeldung abgelehnt",
  ad_525: "Konto nicht gefunden",
  ad_52e: "falsches Passwort",
  ad_530: "Anmeldung zu dieser Zeit gesperrt",
  ad_531: "Anmeldung von diesem Rechner aus gesperrt",
  ad_532: "Passwort abgelaufen",
  ad_533: "Konto deaktiviert",
  ad_701: "Konto abgelaufen",
  ad_773: "Passwortänderung erforderlich",
  ad_775: "Konto gesperrt",
});
