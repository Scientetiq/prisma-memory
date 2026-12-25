// German problems of the model call settings (llm-state.ts) (table ../setting-problems-llm.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_LLM } from "../setting-problems-llm.ts";

export default overlay<typeof SP_LLM>()({
  noMoreThanOneRequestTo: "höchstens eine Anfrage an das Modell gleichzeitig; ein Wert mit einer anderen Zahl oder einem anderen Feld wird nicht gespeichert",
  expectedASetOfValues: "erwartet wird eine Gruppe von Werten",
  theSettingContainsUnexpectedFieldsRemove: "Die Einstellung enthält unerwartete Felder. Entfernen Sie sie",
  pauseWhenTheModelIsBusy: "Pause bei ausgelastetem Modell: eine ganze Zahl von Sekunden, von 10 Sekunden bis zu einer Stunde",
  maximumPauseWhenTheModelIs: "Höchstpause bei ausgelastetem Modell: mindestens so lang wie die anfängliche Pause und bis zu 6 Stunden",
  consecutiveSlowResponsesBeforePausing1: "aufeinanderfolgende langsame Antworten vor einer Pause: 1 bis 20",
  waitAfterAnInterruptedRequest0: "Wartezeit nach einer unterbrochenen Anfrage: 0 bis 15 Minuten, in Sekunden angegeben",
  requestCompletionTimeAllowedAtShutdown: "erlaubte Zeit zum Beenden einer Anfrage beim Herunterfahren: 0 bis 25 Sekunden",
  timeBeforeAnAlertForA: "Zeit bis zur Warnmeldung bei langem Warten: 1–168 Stunden",
  pauseBeforeRetryingAWholeNumber: "Pause vor dem erneuten Versuch: eine ganze Zahl von Sekunden, von 5 Sekunden bis zu einer Stunde",
  maximumPauseBeforeRetryingAtLeast: "Höchstpause vor dem erneuten Versuch: mindestens so lang wie die anfängliche Pause und bis zu 6 Stunden",
  daytimeWaitBeforeDeferringAMeeting: "Wartezeit am Tag, bevor eine Besprechung in die Nachtwarteschlange verschoben wird: 0 bis 1440 Minuten",
  consecutiveSlowResponsesBeforeARecord: "aufeinanderfolgende langsame Antworten, bevor ein Eintrag zu lange dauert: 2 bis 20",
  provideARecordTitleSubstringOf: "Geben Sie einen Teil des Eintragstitels von 8 bis 200 Zeichen an. Ein Fehler kann nur für Ihre eigenen Testeinträge angefordert werden",
  alwaysBusyYesOrNo: "„immer ausgelastet“: ja oder nein",
  numberOfBusyResponses0To: "Anzahl der Antworten „ausgelastet“: 0 bis 20",
  faultTypeBusyUnavailableNetworkInterruption: "Art des Fehlers: ausgelastet, nicht erreichbar, Netzwerkunterbrechung, Zeitüberschreitung, Gateway-Fehler, abgelehnter Schlüssel oder unbekanntes Modell",
  aConfigurationFaultKeyOrModel: "Ein Konfigurationsfehler (Schlüssel oder Modellname) kann nur auf „immer“ gesetzt werden. Er ändert die Anzahl der Versuche nicht",
  timeToHoldTheModel0: "Haltezeit des Modells: 0 bis 60 Sekunden, in Millisekunden angegeben",
  cannedResponseYesOrNo: "„vorgefertigte Antwort“: ja oder nein",
  cannedResponsesAndModelHoldsAre: "Vorgefertigte Antworten und Haltezeiten des Modells sind nur in einer Testinstallation erlaubt",
});
