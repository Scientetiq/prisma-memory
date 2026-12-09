// The spaces and projects pages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  spacesAndProjects: "Espaces et projets",
  youDoNotHaveAnySpacesYet: "Vous n’avez encore aucun espace. Contactez l’équipe d’administration de la mémoire.",
  spacesAndProjects2: "Espaces et projets",
  sharedMemoryFoldersEachHasItsOwn: "Dossiers partagés de la mémoire : chacun a son propre public.",
  noProjectsYet: "Aucun projet pour l’instant.",
  hideArchive: "Masquer l’archive",
  completedProjectsAndTeamsReadOnly: "Projets et équipes terminés : lecture seule.",
  whatYouCanDoWithArchivedRecords: "Ce que vous pouvez faire des fiches archivées",
  archive: "archive",
  nothingFurther: "Rien de plus.",
  theArchiveIsEmpty: "L’archive est vide.",
  archivedBy: (value0: unknown): string => `, archivé par ${value0}`,
  archived: "archivé",
  back: "Retour",
  spacesAndProjects3: "Espaces et projets",
  spacesAndProjects4: "Espaces et projets",
  newProjectLine: "<tag1/>Nouveau projet",
  projectArchiveLine: "<tag1/>Archive du projet",
  archivedSinceLine: "archivé depuis {value1}{value2}",
  projectArchiveLine2: "<tag1/>Archive du projet<tag2/>",
  projectPageLine: "<tag1/>Page du projet",
  projectPageLine2: "<tag1/>Page du projet",
  openColleaguesLine: "<tag1/><tag2>{value1} <tag3>Ouvrir « Collègues »</tag3></tag2>",
};

export const spaceRecords: Messages<typeof en.spaceRecords> = {
  folders: "Dossiers",
  decisionTypes: "Types de décision",
  allRecordsAreInTheFoldersAbove: "Toutes les fiches se trouvent dans les dossiers ci-dessus.",
  path: "Chemin",
  goToSpacesAndProjects: "Aller aux espaces et projets",
  search: "Recherche",
  closedRecordTitleHiddenHere: "Fiche fermée : titre masqué ici",
  whatToDoWithIt: "Que faire de cette fiche",
  generatedAutomaticallyPleaseCheck: "Générée automatiquement : à vérifier",
  generatedAutomatically: "générée automatiquement",
  placedHereFrom: (value0: unknown): string => `placée ici depuis ${value0}`,
  placedHereFromTitle: "La même fiche que dans son espace d’origine, affichée aussi ici ; la mettre à la corbeille la retire des deux",
  recentRecordsLine: "<tag1/>Fiches récentes",
  listCouldNotBeLoadedLine: "Impossible de charger la liste : {value1}",
  pageNotFoundTheLinkMayLine: "<tag1>Page introuvable.</tag1> Le lien est peut-être périmé, ou vous n’y avez pas accès. {value1}",
  listCouldNotBeLoadedLine2: "<tag1>Impossible de charger la liste.</tag1> {value1}",
  whatThisMeansLine: "<tag1/><tag2>{value1} : {value2}. <tag3>Ce que cela signifie</tag3></tag2>",
  noVisibleRecordsHereYourOwnLine: "Aucune fiche visible ici : {value1} ; {value2}. Vos propres fiches fermées et vos actions se trouvent dans <tag1>« Mes fiches »</tag1>.",
  moreRecordsLine: "Plus de fiches<tag1/>",
};

export const spaceParts: Messages<typeof en.spaceParts> = {
  whatThisMeans: "Ce que cela signifie",
  whatThisMeans2: "Ce que cela signifie",
};
