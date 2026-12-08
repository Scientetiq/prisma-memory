// The skill install error texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  skillInstallInvalidArchiveAddressFormat: "skill-install: ungültiges Format der Archivadresse",
  skillInstallArchiveChecksumIsNot: "skill-install: Prüfsumme des Archivs ist keine SHA-256-Prüfsumme",
  invalidLineBreakInConnectionParameters: "Ungültiger Zeilenumbruch in den Verbindungsparametern",
};
