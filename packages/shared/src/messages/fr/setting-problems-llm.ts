// French (fr) texts of ../setting-problems-llm.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_LLM } from "../setting-problems-llm.ts";

export default overlay<typeof SP_LLM>()({
  noMoreThanOneRequestTo: "pas plus d’une requête à la fois vers le modèle ; une valeur avec un autre nombre ou un autre champ n’est pas enregistrée",
  expectedASetOfValues: "un ensemble de valeurs est attendu",
  theSettingContainsUnexpectedFieldsRemove: "le paramètre contient des champs inattendus. Retirez-les",
  pauseWhenTheModelIsBusy: "pause lorsque le modèle est occupé : un nombre entier de secondes, de 10 secondes à une heure",
  maximumPauseWhenTheModelIs: "pause maximale lorsque le modèle est occupé : au moins égale à la pause initiale et d’au plus 6 heures",
  consecutiveSlowResponsesBeforePausing1: "réponses lentes consécutives avant la pause : de 1 à 20",
  waitAfterAnInterruptedRequest0: "attente après une requête interrompue : de 0 à 15 minutes, exprimée en secondes",
  requestCompletionTimeAllowedAtShutdown: "délai accordé à une requête pour se terminer à l’arrêt : de 0 à 25 secondes",
  timeBeforeAnAlertForA: "délai avant une alerte pour une longue attente : de 1 à 168 heures",
  pauseBeforeRetryingAWholeNumber: "pause avant une nouvelle tentative : un nombre entier de secondes, de 5 secondes à une heure",
  maximumPauseBeforeRetryingAtLeast: "pause maximale avant une nouvelle tentative : au moins égale à la pause initiale et d’au plus 6 heures",
  daytimeWaitBeforeDeferringAMeeting: "attente de jour avant de reporter une réunion à la file de nuit : de 0 à 1440 minutes",
  consecutiveSlowResponsesBeforeARecord: "réponses lentes consécutives avant qu’une fiche soit jugée trop longue : de 2 à 20",
  provideARecordTitleSubstringOf: "indiquez un fragment du titre de la fiche, de 8 à 200 caractères. Une panne ne peut être demandée que pour vos propres fiches de test",
  alwaysBusyYesOrNo: "« toujours occupé » : oui ou non",
  numberOfBusyResponses0To: "nombre de réponses « occupé » : de 0 à 20",
  faultTypeBusyUnavailableNetworkInterruption: "type de panne : occupé, indisponible, interruption du réseau, délai dépassé, erreur de passerelle, clé refusée ou modèle inconnu",
  aConfigurationFaultKeyOrModel: "une panne de configuration (clé ou nom de modèle) ne peut être définie que sur « toujours ». Elle ne modifie pas le nombre de tentatives",
  timeToHoldTheModel0: "durée de maintien du modèle : de 0 à 60 secondes, exprimée en millisecondes",
  cannedResponseYesOrNo: "« réponse préenregistrée » : oui ou non",
  cannedResponsesAndModelHoldsAre: "les réponses préenregistrées et les maintiens du modèle ne sont autorisés que sur une installation de test",
});
