// Gateway error texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  keyNotAccepted: "Schlüssel nicht akzeptiert",
  theInstanceIsNotServingRequests: "Die Instanz bearbeitet keine Anfragen (fail-closed)",
  requestLimitExceeded: "Anfragelimit überschritten",
  gatewayReturnedHttpError: (value0: string | number | null | undefined): string => `Das Gateway hat den HTTP-Fehler ${value0} gemeldet`,
  mcpProtocolError: "MCP-Protokollfehler",
  gatewayResponseIsMissingResult: "In der Antwort des Gateways fehlt result",
  toolReturnedAnError: "Das Werkzeug hat einen Fehler gemeldet",
  since: (value0: string | number | null | undefined): string => ` seit ${value0}`,
  thisSpaceIsArchivedItIs: (value0: string | number | null | undefined): string => `Dieser Bereich ist archiviert${value0}: Er ist schreibgeschützt. Sie können keine Einträge hinzufügen, hinein- oder herausverschieben, Agenten zeigen oder aus dem Papierkorb wiederherstellen. Die für den Bereich verantwortliche Person oder die Administration kann den Bereich aus dem Archiv holen.`,
  s: (value0: string | number | null | undefined): string => `${value0} s`,
  aFewSeconds: "einigen Sekunden",
  memoryIsBusyWithTooMany: (value0: string | number | null | undefined): string => `Das Gedächtnis ist durch zu viele Anfragen ausgelastet. Versuchen Sie es in ${value0} erneut.`,
  memoryIsUnavailableTryAgainIn: "Das Gedächtnis ist nicht erreichbar – versuchen Sie es in einigen Minuten erneut. Wenn das Problem bestehen bleibt, wenden Sie sich an die Administration.",
  waitSAndTryAgain: (value0: string | number | null | undefined): string => `${value0} s warten und erneut versuchen`,
  waitAMomentAndTryAgain: "kurz warten und erneut versuchen",
  tooFrequent: (value0: string | number | null | undefined): string => `Zu häufig – ${value0}.`,
  thisIsAClosedRecordOnly: "Dies ist ein geschlossener Eintrag: Nur Personen mit Zugriff können ihn hier am Arbeitsplatz lesen – KI-Agenten sehen ihn nicht. Ist es Ihr Eintrag, können Sie ihn auf seiner Seite Agenten zeigen.",
  theRecordSectionOrSpaceWas: "Der Eintrag, der Abschnitt oder der Bereich wurde nicht gefunden, oder Sie haben keinen Zugriff darauf.",
  memoryIsNotRespondingTryAgain: "Das Gedächtnis antwortet nicht – versuchen Sie es in einigen Minuten erneut.",
  theConnectionToMemoryWasInterrupted: "Die Verbindung zum Gedächtnis wurde unterbrochen, daher ist unklar, ob gespeichert wurde. Prüfen Sie die Liste, bevor Sie es erneut versuchen.",
  theConnectionToMemoryWasInterrupted2: "Die Verbindung zum Gedächtnis wurde unterbrochen, daher ist unklar, ob gespeichert wurde. Prüfen Sie die Liste, bevor Sie es erneut versuchen – ein erneutes Senden desselben Texts erzeugt kein Duplikat.",
  thisActionIsUnavailableToYou: "Diese Aktion steht Ihnen nicht zur Verfügung.",
  checkTheInformationYouEntered: "Prüfen Sie Ihre Eingaben.",
  memoryReturnedAnErrorTryAgain: "Das Gedächtnis hat einen Fehler gemeldet – versuchen Sie es erneut. Wenn das Problem bestehen bleibt, wenden Sie sich an die Administration.",
  cannotShowToAgents: (value0: string | number | null | undefined): string => `Agenten nicht zeigbar: ${value0}`,
  theRecordWasNotAcceptedAs: "Der Eintrag wurde nicht als offen akzeptiert: Er scheint Informationen zu enthalten, die dort nicht hingehören.",
  tooMuchData: (value0: string | number | null | undefined): string => `Zu viele Daten: ${value0}`,
  theOperationIsStillRunning: (value0: string | number | null | undefined): string => `Der Vorgang läuft noch: ${value0}`,
};
