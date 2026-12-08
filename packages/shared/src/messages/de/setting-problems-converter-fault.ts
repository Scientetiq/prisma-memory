// German problems of the converter fault setting (converter-fault.ts) (table ../setting-problems-converter-fault.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONVERTER_FAULT } from "../setting-problems-converter-fault.ts";

export default overlay<typeof SP_CONVERTER_FAULT>()({
  expectedASetOfValues: "erwartet wird eine Gruppe von Werten",
  conversionFaultsCanBeRequestedOnly: "Konvertierungsfehler lassen sich nur in einer Testinstallation anfordern",
  theSettingContainsUnexpectedFieldsRemove: "Die Einstellung enthält unerwartete Felder. Entfernen Sie sie",
  faultLocationAfterUploadStartsAfter: "Ort des Fehlers: nach Beginn des Uploads, nach Ende des Uploads, vor dem Festhalten der Übergabe, nach Erhalt des Textes, vor dem Speichern des Ergebnisses oder bei der Abfrage des Konverters",
  faultTypeWorkerShutdownConverterUnavailable: "Art des Fehlers: Worker wird beendet, Konverter nicht erreichbar, Konverterfehler oder unterbrochene Anfrage",
  repeatCountFrom1To: "Anzahl der Wiederholungen: von 1 bis {conversionFaultMaxTimes}",
  recordTitleSubstring4To200: "Teil des Eintragstitels: 4 bis 200 Zeichen, oder leer, um jeden Eintrag zu treffen",
});
