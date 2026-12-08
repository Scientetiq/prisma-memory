// The review page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const texts: Messages<typeof en.texts> = {
  confirm: "Confirmer",
  delete: "Supprimer",
  moreDetails: "Plus de détails",
  awaitingADecision: (value0: unknown): string => `En attente de décision : ${value0}`,
  hiddenFromAgentsUntilYouDecideThese: (value0: unknown): string => `Masquées aux agents jusqu’à votre décision : ${value0} ; elles apparaissent en premier.`,
  nothingFurther: "Rien d’autre.",
  record: "Fiche",
  author: "Créée par",
  whereFromAndWhen: "Provenance et date",
  marks: "Mentions",
  decision: "Décision",
  record2: "Fiche",
  untitled: "Sans titre",
  author2: "Créée par",
  leftTheCompany: "a quitté l’entreprise",
  whereFromAndWhen2: "Provenance et date",
  marks2: "Mentions",
  decision2: "Décision",
  oldestRecordArrivedOnLine: "La fiche la plus ancienne est arrivée le <tag1/>.",
  arrivedOnLine: "arrivée le <tag1/> · {value1}",
};

export const actions: Messages<typeof en.actions> = {
  chooseWrongOrNotForEveryone: "Choisissez « Inexact » ou « Pas pour tout le monde ».",
  explainWhatIsCorrectThisWillBecome: "Expliquez ce qui est exact : cela deviendra une correction de la fiche.",
  tooLongMaximum2000Characters: "Texte trop long : 2 000 caractères maximum.",
  recordNotFoundOrNotVisibleTo: "Fiche introuvable ou non visible pour vous.",
  unknownAction: "Action inconnue.",
};
