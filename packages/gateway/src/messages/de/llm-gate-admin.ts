// German texts of the model gate in the admin panel (table ../llm-gate-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { LLMG } from "../llm-gate-admin.ts";

export default overlay<typeof LLMG>()({
  modelConfigurationIsNotUsable: "Die Modelleinstellungen sind nicht verwendbar: {modelConfigurationText}",
  noRecordWaits: "kein Eintrag wartet",
  recordWaits: "1 Eintrag wartet",
  recordsWait: "{pending} Einträge warten",
  aiIsOffForAModel: "KI ist ausgeschaltet: {value} auf ein Modell",
  modelBudgetExhaustedUntilTheBudget:
    "Das Modellbudget ist aufgebraucht: {value}, bis das Budget erhöht wird oder der nächste Zeitraum beginnt",
  recordsWait2: "{blocked} Einträge warten",
  forAPermittedModel: "{detail}; {value} auf ein zulässiges Modell",
  theModelIsUnavailableWithThe:
    "Das Modell ist mit den aktuellen Einstellungen nicht verfügbar: Prüfen Sie Gateway-Adresse, Schlüssel und Modellnamen",
  respondsTooSlowly: "antwortet zu langsam",
  isBusy: "ist ausgelastet",
  theModelCallsArePausedUntil: "Das Modell {value}: Aufrufe sind bis {hhmm} pausiert",
  theModelHasAnsweredWithAn:
    "Das Modell hat {answered_error_streak}-mal hintereinander mit einem Fehler geantwortet – siehe Liste „Unverarbeitet“",
  oneDay: "einem Tag",
  modelRequestsHaveBeenWaitingMore: "Modellanfragen warten seit mehr als {value}: {forModel}",
  nightJobsHaveBeenWaitingMore:
    "Nachtaufträge warten seit mehr als {span} wegen des nächtlichen Modelllimits. Der Rest läuft in den folgenden Nächten. Warten auf das Modell: {forModel}",
  setByAnAdministrator: "von der Administration festgelegt",
  aCheckIsRunning: "eine Prüfung läuft",
  theModelIsReservedForDeveloper: "das Modell ist für Testprüfungen der Entwicklung reserviert",
  pausedUntil: "pausiert bis {hhmm}: {why}",
  modelDisabledUsingCannedResponses: "Modell ausgeschaltet: Es werden Standardantworten verwendet",
  theModelRequiresATestLease: "Das Modell braucht eine Testfreigabe: Die Freigabe läuft um {hhmm} ab",
  theModelRequiresATestLease2: "Das Modell braucht eine Testfreigabe: Es ist keine Freigabe aktiv",
  waitingForTheModel: "Warten auf das Modell: {forModel}",
  theModelIsWorking: "Das Modell arbeitet",
  theRequestBodyIsNotJson: "Der Anfragetext ist kein JSON",
  theRequestBodyMustBeA: "Der Anfragetext muss ein JSON-Objekt sein",
  ownerMustBeToCharactersLatin: "owner muss aus 1 bis 80 Zeichen bestehen: lateinische Buchstaben, Ziffern und . _ : @ -",
  pauseDurationTtlSecMustBe: "Die Dauer der Pause (ttl_sec) muss eine ganze Zahl von 30 Sekunden bis 4 Stunden sein",
  pauseReasonReasonMustBeFloor:
    "Der Grund der Pause (reason) muss floor (Testwarteschlange), test (Test) oder admin (Administration) sein",
  explanationNoteMustBeAString: "Die Erläuterung (note) muss eine Zeichenkette mit bis zu 120 Zeichen sein",
  leaseDurationTtlSecMustBe: "Die Dauer der Freigabe (ttl_sec) muss eine ganze Zahl von 10 Sekunden bis 2 Minuten sein",
  registrationDurationTtlSecMustBe:
    "Die Dauer der Anmeldung (ttl_sec) muss eine ganze Zahl von 15 Sekunden bis 5 Minuten sein",
  hoursSpan: "{hours} Std.",
  minutesSpan: "{minutes} Min.",
  recordsWaitCount: { one: "{count} Eintrag wartet", other: "{count} Einträge warten" },
  theModelHasAnsweredWithAnCount: {
    one: "das Modell hat {count}-mal in Folge mit einem Fehler geantwortet – siehe die Liste der unverarbeiteten Einträge",
    other: "das Modell hat {count}-mal in Folge mit einem Fehler geantwortet – siehe die Liste der unverarbeiteten Einträge",
  },
});
