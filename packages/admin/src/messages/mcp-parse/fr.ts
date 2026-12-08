// The MCP error texts of the workspace in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  keyNotAccepted: "Clé non acceptée",
  theInstanceIsNotServingRequests: "L’instance ne traite pas les requêtes (fail-closed)",
  requestLimitExceeded: "Limite de requêtes dépassée",
  gatewayReturnedHttpError: (value0: string | number | null | undefined): string => `La passerelle a renvoyé l’erreur HTTP ${value0}`,
  mcpProtocolError: "Erreur de protocole MCP",
  gatewayResponseIsMissingResult: "La réponse de la passerelle ne contient pas de résultat",
  toolReturnedAnError: "L’outil a renvoyé une erreur",
  since: (value0: string | number | null | undefined): string => ` depuis ${value0}`,
  thisSpaceIsArchivedItIs: (value0: string | number | null | undefined): string => `Cet espace est archivé${value0} : il est en lecture seule. Vous ne pouvez pas y ajouter de fiches, en déplacer vers l’espace ou hors de l’espace, les montrer aux agents ni les restaurer depuis la corbeille. La personne propriétaire de l’espace ou l’équipe d’administration de la mémoire peut le désarchiver.`,
  s: (value0: string | number | null | undefined): string => `${value0} s`,
  aFewSeconds: "quelques secondes",
  memoryIsBusyWithTooMany: (value0: string | number | null | undefined): string => `La mémoire reçoit trop de requêtes. Réessayez dans ${value0}.`,
  memoryIsUnavailableTryAgainIn: "La mémoire est indisponible : réessayez dans quelques minutes. Si le problème persiste, contactez l’équipe d’administration de la mémoire.",
  waitSAndTryAgain: (value0: string | number | null | undefined): string => `patientez ${value0} s, puis réessayez`,
  waitAMomentAndTryAgain: "patientez un instant, puis réessayez",
  tooFrequent: (value0: string | number | null | undefined): string => `Requêtes trop fréquentes : ${value0}.`,
  thisIsAClosedRecordOnly: "Cette fiche est fermée : seules les personnes qui y ont accès peuvent la lire ici, dans le portail ; les agents IA ne la voient pas. Si c’est votre fiche, vous pouvez la montrer aux agents depuis sa page.",
  theRecordSectionOrSpaceWas: "La fiche, la section ou l’espace est introuvable, ou vous n’y avez pas accès.",
  memoryIsNotRespondingTryAgain: "La mémoire ne répond pas : réessayez dans quelques minutes.",
  theConnectionToMemoryWasInterrupted: "La connexion à la mémoire a été interrompue : impossible de confirmer l’enregistrement. Vérifiez la liste avant de réessayer.",
  theConnectionToMemoryWasInterrupted2: "La connexion à la mémoire a été interrompue : impossible de confirmer l’enregistrement. Vérifiez la liste avant de réessayer ; renvoyer le même texte ne créera pas de doublon.",
  thisActionIsUnavailableToYou: "Cette action n’est pas disponible pour vous.",
  checkTheInformationYouEntered: "Vérifiez les informations saisies.",
  memoryReturnedAnErrorTryAgain: "La mémoire a renvoyé une erreur : réessayez. Si le problème persiste, contactez l’équipe d’administration de la mémoire.",
  cannotShowToAgents: (value0: string | number | null | undefined): string => `Impossible de montrer aux agents : ${value0}`,
  theRecordWasNotAcceptedAs: "La fiche n’a pas été acceptée comme ouverte : elle semble contenir des informations qui n’ont pas leur place ici.",
  tooMuchData: (value0: string | number | null | undefined): string => `Trop de données : ${value0}`,
  theOperationIsStillRunning: (value0: string | number | null | undefined): string => `L’opération est toujours en cours : ${value0}`,
};
