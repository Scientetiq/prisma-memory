// The meetings page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const pageText: Messages<typeof en.pageText> = {
  meetingsWithMe: "Mes réunions",
  requestsToDeleteYourMeetings: "Demandes de suppression de vos réunions",
  aParticipantAskedToDeleteA: "Une personne qui participe à une réunion a demandé qu’elle soit supprimée. Si elle n’y était pas, retirez-la de la liste des participants pour conserver la réunion. Sur la page de la réunion, « Supprimer la fiche » envoie la réunion à la corbeille ; « Conserver la réunion » montre votre réponse à cette personne, la décision finale revenant à l’équipe d’administration de la mémoire.",
  untitled: "(sans titre)",
  requestedBy: (value0: string | number | null | undefined): string => `demandée par ${value0}`,
  removeFromParticipants: (value0: string | number | null | undefined): string => `Retirer ${value0} de la liste des participants`,
  yourDeletionRequests: "Vos demandes de suppression",
  theMeetingOrganiserOrMemoryAdministrator: "La personne qui organise la réunion ou l’équipe d’administration de la mémoire peut supprimer une réunion. Les réunions supprimées disparaissent de cette liste.",
  organiser: (value0: string | number | null | undefined): string => `organisée par ${value0}`,
  theAdministratorKeptTheMeeting: "l’équipe d’administration a conservé la réunion",
  theOrganiserKeptItTheAdministrator: "La personne qui organise la réunion l’a conservée : l’équipe d’administration tranchera",
  awaitingADecision: "en attente de décision",
  meetingsForThisProject: "Réunions de ce projet",
  meetings: "Réunions",
  project: "Projet : {value0}",
  projectNotFoundAmongYourSpaces: "Projet introuvable parmi vos espaces",
  showAllMeetings: "Afficher toutes les réunions",
  meetingsWhoseDecisionsWereHandedOver: "Réunions dont les décisions ont été transmises à ce projet, et réunions que la personne qui les organise a rattachées à ce projet.",
  whichMeetingsToShow: "Réunions à afficher",
  meetingList: "liste des réunions",
  backToTheStartOfThe: "Retour au début de la liste",
  searchMemory: "Rechercher dans la mémoire",
};
