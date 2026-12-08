// Document versions in the workspace, in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const VERSIONS_TEXT: Messages<typeof en.VERSIONS_TEXT> = {
  title: "Versions",
  hint: "Une nouvelle version remplace la précédente dans la recherche et pour les agents. Les versions antérieures sont conservées : ouvrez-en une pour la lire ou télécharger son fichier.",
  version: (n: number): string => `Version ${n}`,
  current: "actuelle",
  thisPage: "vous êtes ici",
  open: "Ouvrir",
  by: (who: string): string => `par ${who}`,
  unknownSize: "taille inconnue",
  processing: "en cours de traitement",
  notAccepted: "refusée",
  olderNotice: "Ceci est une version antérieure du document. La recherche et les agents utilisent la version actuelle.",
  openCurrent: "Ouvrir la version actuelle",

  /** The page of a converted new version that the worker has not finished yet. */
  pendingLead: "Nouvelle version en cours de traitement.",
  pendingText: "Elle remplacera la version actuelle une fois le fichier converti et vérifié. D’ici là, la recherche et les agents utilisent la version actuelle.",
  /** A converted new version that did not replace the current one. */
  refusedLead: "Cette nouvelle version a été refusée.",
  refusedFallback: "La version précédente reste la version actuelle.",
  forDocument: "Ouvrir le document",

  upload: {
    button: "Importer une nouvelle version",
    summary: "Importer une nouvelle version",
    hint: "Choisissez le fichier mis à jour. Il remplace ce document dans la recherche ; la version actuelle reste dans l’historique. Pour rétablir une version antérieure, téléchargez-la puis importez-la ici.",
    file: "Fichier",
    busy: "Importation…",
    noFile: "Choisissez d’abord un fichier",
    accepted: (n: number): string => `La version ${n} est importée : c’est maintenant la version actuelle.`,
    acceptedPending: (n: number): string => `La version ${n} est importée. Elle deviendra la version actuelle une fois le fichier traité ; d’ici là, la version actuelle reste utilisée.`,
    same: "Ce fichier est déjà la version actuelle du document.",
    samePending: (n: number): string => `Ce fichier est déjà en cours de traitement comme version ${n}. Elle deviendra la version actuelle à la fin du traitement ; d’ici là, la version précédente reste utilisée.`,
    failed: "La nouvelle version n’a pas été importée.",
    notCurrent: "Une version plus récente de ce document existe. Ouvrez la version actuelle et importez le fichier à cet endroit.",
    network: "L’importation n’est pas parvenue à la mémoire. Vérifiez la connexion et réessayez.",
  },

  /** "My records": a document with earlier versions, and a converted new version still waiting. */
  badge: (n: number): string => n === 1 ? `${n} version` : `${n} versions`,
  badgeTitle: "Ce document a des versions antérieures : elles sont listées sur sa page",
  badgePending: "Nouvelle version · en cours de traitement",
  badgeRefused: "Nouvelle version · refusée",

  /** Delete of a document with earlier versions: the whole chain goes to the trash and comes back together. */
  deleteConfirm: (n: number): string =>
    `Supprimer ce document avec ${n === 1 ? "sa version antérieure" : `ses ${n} versions antérieures`} ? Ils disparaîtront aussitôt de la recherche et de la lecture et iront ensemble dans la corbeille ; vous pourrez les restaurer ensemble jusqu’à la fin du délai de conservation de la corbeille (30 jours).`,

  /** Delete on the page of a new version still being processed or not accepted: only this upload goes, not the document. */
  deletePendingConfirm: "Supprimer cette nouvelle version importée ? Seul cet import ira dans la corbeille ; le document et ses versions restent tels quels. Vous pourrez le restaurer jusqu’à la fin du délai de conservation de la corbeille (30 jours).",

  /** Stage hints of the worker's finisher (codes `version_wait:*` and `version_refused`). */
  stageWait: { title: "attend la version actuelle du document", advice: "Rien à faire : les tentatives ne sont pas comptées ; la nouvelle version est terminée dès que le document est libre." },
  stageRefused: { title: "la nouvelle version n’a pas été ajoutée au document", advice: "Une nouvelle tentative donnera le même résultat. Ouvrez la fiche : elle explique pourquoi et ce qu’il faut faire du fichier." },

  badId: "Document inconnu : ouvrez le document et importez la nouvelle version depuis sa page",
};
