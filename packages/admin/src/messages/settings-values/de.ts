// The setting value validation texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTINGS_VALUES_TEXT: Messages<typeof en.SETTINGS_VALUES_TEXT> = {
  numberRequired: "Zahl eingeben",
  booleanRequired: "„An“ oder „Aus“ wählen",
  invalidJson: (message: string): string => `Ungültiges JSON: ${message}`,
  arrayRequired: "Ein JSON-Array wird erwartet: [ … ]",
  objectRequired: "Ein JSON-Objekt wird erwartet: { … }",
  secretEdgeSpaceHint: "Das Passwort beginnt oder endet mit einem Leerzeichen. Es wird so gespeichert, wie es eingegeben wurde.",
  changedInOtherWindow: "Diese Einstellung wurde in einem anderen Fenster geändert. Aktualisieren Sie die Seite",
  clearKeyQuestion: (key: string, dirty: boolean): string => `Schlüssel „${key}“ leeren? Das Gedächtnis funktioniert für alle Kolleginnen und Kollegen und ihre Agenten nicht mehr, bis ein neuer Schlüssel eingegeben wird. Die Konsole zeigt keine Schlüssel an: Um den Dienst wiederherzustellen, brauchen Sie den Schlüssel selbst.${dirty ? " Nicht gespeicherte Änderungen an anderen Feldern dieser Kategorie gehen verloren." : ""}`,
  emptiedQuestion: (keys: string[]): string => `${keys.length === 1 ? `Die Pflichteinstellung „${keys[0]}“ ist leer.` : `Pflichteinstellungen sind leer: ${keys.map((k) => `„${k}“`).join(", ")}.`} Wenn Sie jetzt speichern, funktioniert das Gedächtnis für alle Kolleginnen und Kollegen und ihre Agenten nicht mehr, bis die Werte wieder eingegeben sind. Mit leerem Wert speichern?`,
  requiredEmptyError: "Pflichteinstellung: Ein leerer Wert stoppt das Gedächtnis für alle. Geben Sie einen Wert ein. Zum Leeren ist eine Bestätigung nötig.",
  changedElsewhere: "die Einstellung wurde in einem anderen Tab geändert. Aktualisieren Sie die Seite und versuchen Sie es erneut",
};
