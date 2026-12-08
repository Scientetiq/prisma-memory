// First-run texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  firstRunCodeHint: "Der Code liegt auf dem Server: Die Einrichtung hat ihn in die Datei secrets/gateway/first-run-code im Home-Verzeichnis der Installation geschrieben, und die Zeile Install code in der Zusammenfassung der Einrichtung zeigt den Befehl, der ihn ausgibt. Existiert diese Datei nicht, hat das Gateway einmalig einen Code in sein Protokoll geschrieben (Ereignis first_run_code_generated). Nur wer Zugriff auf den Server hat, kann ihn sehen.",
  theGatewayReturnedHTTP: (value1: string | number | null | undefined): string => `Das Gateway hat HTTP ${value1} gemeldet`,
  tooManyIncorrectCodesInARow: (value1: string | number | null | undefined): string => `Zu viele falsche Codes hintereinander. Versuchen Sie es in ${value1} Min. erneut.`,
  theFirstAdministratorHasAlreadyBeenCreated: "Das erste Admin-Konto wurde bereits erstellt. Melden Sie sich mit diesem Konto an.",
  theSetupCodeDidNotWorkCheck: "Der Code der Einrichtung hat nicht funktioniert. Geben Sie ihn auf dem Server erneut aus, mit dem Befehl aus der Zeile Install code in der Zusammenfassung der Einrichtung (die Datei secrets/gateway/first-run-code im Home-Verzeichnis der Installation; existiert sie nicht, das Ereignis first_run_code_generated im Protokoll des Gateways), kopieren Sie nur den Code ohne Zeichen dahinter und geben Sie ihn erneut ein.",
};
