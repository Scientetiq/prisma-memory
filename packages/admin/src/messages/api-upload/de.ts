// The file upload API messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const UPLOAD_TEXT: Messages<typeof en.UPLOAD_TEXT> = {
  tooLarge: (max: number): string => `Die Datei ist größer als ${max} MB`,
  origin: "Dateien können nur von Seiten des Arbeitsplatzes hochgeladen werden",
  expired: "Ihre Sitzung ist beendet – melden Sie sich erneut an",
  formRequired: "Erwartet wurde ein Formular mit einer Datei",
  fileRequired: "Es wurde keine Datei übergeben",
  invalidSpace: "Ungültiger Bereich",
  cannotWrite: "Sie dürfen in diesen Bereich nicht schreiben. Wählen Sie Ihren persönlichen Bereich oder einen Bereich, in dem Sie verantwortlich oder Mitglied sind",
};
