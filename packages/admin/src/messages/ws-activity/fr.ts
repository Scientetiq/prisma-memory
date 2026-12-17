// The activity page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const pageText: Messages<typeof en.pageText> = {
  myActions: "Mon activité",
  automatic: "automatique",
  theWorkspaceLoadedThisAutomaticallyWhen: "Le portail a chargé cela automatiquement à l’ouverture d’une page : ce n’était pas une action d’une personne ou d’un agent.",
  whatYouAndYourAgentsDid: "Ce que vous et vos agents avez fait en votre nom. Le texte des recherches et le contenu des fiches n’apparaissent jamais ici.",
  whatToShow: "Ce qu’il faut afficher",
  whoseActions: "Actions de qui",
  actionType: "Type d’action",
  auditLog: "journal d’audit",
  noMoreActions: "Aucune autre action.",
  noMatchingActions: "Aucune action correspondante.",
  showHighlights: "Afficher les faits marquants",
  noActionsYetUploadAFile: "Aucune action pour l’instant : importez un fichier ou connectez un agent, ses actions apparaîtront ici.",
  connectAnAgent: "<tag0/>Connecter un agent",
  pages: "Pages",
  backToTheStart: "← retour au début",
  earlier: "plus anciennes →",
  records: "fiches : {value0}",
  last: "{value0}, dernière — ",
  details: "Détails",
  tool: "Outil",
  program: "Agent",
  sourceTheProgramSuppliesItsOwn: (value0: string | number | null | undefined): string => `Source : ${value0}. L’agent indique lui-même son nom ; cela n’a pas d’effet sur l’accès.`,
  results: "Résultats",
  quotedTitle: (value0: string | number | null | undefined): string => `« ${value0} »`,
};
