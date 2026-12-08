// The record corrections messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  tooLongUseAtMost2: "Texte trop long : 2 000 caractères au maximum pour expliquer brièvement ce qui est correct.",
  thisKindOfCorrectionDoesNot: "Ce type de correction ne s’applique pas à cette fiche.",
  theTranscriptPhraseMustBeBetween: "La phrase de la transcription doit comporter entre 8 et 1 000 caractères.",
  describeWhatIsCorrect: "Décrivez ce qui est correct.",
  selectTheNewerRecordFromThe: "Sélectionnez à nouveau la fiche plus récente dans la liste.",
  thisDoesNotLookLikeA: "Ceci ne ressemble pas à l’adresse d’une fiche. Collez le lien de la page de la fiche ou son numéro de fiche.",
  chooseAnotherRecordThisIsThe: "Choisissez une autre fiche : c’est la même.",
  describeWhatChangedOrPasteThe: "Décrivez ce qui a changé ou collez l’adresse d’une fiche plus récente.",
  enterTheNewNoteText: "Saisissez le nouveau texte de la note.",
  titleMustBeAtMost200: "Le titre doit comporter 200 caractères au maximum.",
  unknownCorrectionDecision: "Décision de correction inconnue",
  specifyWhoToReplaceAndTheir: "Indiquez qui remplacer et par qui.",
  namesMustBeAtMost120: "Les noms doivent comporter 120 caractères au maximum.",
  specifyDifferentNames: "Indiquez des noms différents.",
};

export const pageText: Messages<typeof en.pageText> = {
  theListCouldNotBeLoaded: "Impossible de charger la liste. Actualisez la page.",
  youNoLongerHaveAccessTo: "Vous n’avez plus accès à cette fiche",
  untitled: "Sans titre",
  noMoreRecords: "Plus aucune fiche.",
  record: "Fiche",
  proposedChanges: "Modifications proposées",
  who: "Qui",
  when: "Quand",
  decision: "Décision",
  whatChanged: "Ce qui a changé",
  state: "État",
  action: "Action",
};
