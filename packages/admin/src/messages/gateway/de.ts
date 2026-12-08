// Messages in the language of the current request, in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const GATEWAY_TEXT: Messages<typeof en.GATEWAY_TEXT> = {
  unreachable: "Das Gateway antwortet nicht. Prüfen Sie, ob der Gateway-Dienst läuft und von der Admin-Konsole aus erreichbar ist",
  responseLost: "Die Antwort des Gedächtnisses wurde unterbrochen. Es ist nicht bekannt, ob die Aktion ausgeführt wurde",
  httpError: (status) => `Das Gateway hat den HTTP-Fehler ${status} zurückgegeben`,
  healthUnexpected: "Das Gateway hat auf /api/v1/health eine unerwartete Antwort zurückgegeben",
  healthUnreachable: "Das Gateway antwortet nicht",
};
