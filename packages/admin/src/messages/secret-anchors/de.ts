// Secret-anchor hints in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ANCHOR_MESSAGES: Messages<typeof en.ANCHOR_MESSAGES> = {
  oidc: "bei Änderung von Aussteller, Client-ID oder Stammzertifikat das Client-Geheimnis erneut eingeben",
  ldap: "bei Änderung von Verzeichnisserver, Port, Verschlüsselung, Zertifikat oder Konto das Passwort des Dienstkontos erneut eingeben",
  smtp: "bei Änderung von Mailserver, Port, Verschlüsselung, Zertifikat oder Benutzername das E-Mail-Passwort erneut eingeben"
};
