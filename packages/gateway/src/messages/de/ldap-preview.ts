// German texts of the sign-in test in "Anmeldung und LDAP" (table ../ldap-preview.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { LDAP_PREVIEW } from "../ldap-preview.ts";

export default overlay<typeof LDAP_PREVIEW>()({
  attribute_missing: "{failure} (objectGUID ist nicht 16 Byte lang)",
  guid_conflict:
    "Die Anmeldung wird abgelehnt: Das Profil mit dieser E-Mail-Adresse oder Personalnummer ist bereits mit einem anderen Verzeichniskonto verknüpft (ein anderer objectGUID, verknüpft durch die Anmeldung oder die Organisationstabelle). Eine Übereinstimmung ändert die Verknüpfung nicht",
  guid_link_unconfirmed:
    "Die Anmeldung wird abgelehnt: Die Verknüpfung dieses objectGUID mit dem Profil ist nicht bestätigt (vorläufig aus der Organisationstabelle oder ausgeschaltet), und Personalnummer und E-Mail-Adresse im Verzeichnis verweisen auf ein anderes Profil",
  rights_base:
    "Mitarbeitende: ihr persönlicher Bereich, das Unternehmenswissen, ihre Teams und der Bereich ihrer Abteilung (aus der Organisationstabelle)",
  rights_note:
    "Das Profil wird bei der ersten Anmeldung angelegt; die Administration des Gedächtnisses weist Rollen zu",
  own_only:
    "Sie können die Anmeldung nur mit Ihrem eigenen Konto oder einem Test-Benutzernamen testen (Domäne .test oder corp.test). Die Admin-Konsole prüft das Passwort einer anderen Person nicht",
  empty_password: "Ein leeres Passwort wird nicht geprüft, da das Verzeichnis es als anonyme Anmeldung akzeptieren würde",
  domain_not_allowed: "Die Domäne „{domain}“ gehört nicht zu ldap.domains",
  ambiguous: "Der Filter hat mehr als einen Treffer gefunden. Die Anmeldung würde vor der Passwortprüfung abgelehnt",
  not_found: "Der Filter hat keine Einträge gefunden",
  bad_password: "Das Verzeichnis hat das Passwort abgelehnt (die Person würde „Benutzername oder Passwort stimmt nicht“ sehen)",
});
