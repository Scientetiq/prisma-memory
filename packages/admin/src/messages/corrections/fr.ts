// The corrections texts in French. Same constants and keys as en.ts.
import { text as closed } from "../closed-class/fr";
import type { OpenCheckMark } from "../../lib/types";
import type { CorrectionView } from "../../lib/types";
import type { Messages } from "../../i18n/core";
import * as en from "./en";
export const text: Messages<typeof en.text> = {
  closedCheckResult: (mark: OpenCheckMark): string => text.closedResult(closed.reasonSummary(mark, false)),

  ownTextTitle: (type: string, event: string | null): string => text.changeText((event ? OWN_TEXT_NOUN[event] : null) ?? OWN_TYPE_NOUN[type] ?? text.record),
  actorsField: (event: string | null): string => text.separatedByCommas(event === "action" ? text.whoDoesIt : event === "decision" ? text.whoDecided : text.whoSaidIt),
  decidedLine: (status: string, role: keyof typeof DECIDED_BY_TITLES, day: string): string => status === "rejected" ? text.rejectedBy(DECIDED_BY_TITLES[role], day) : text.confirmedBy(DECIDED_BY_TITLES[role], day),
  correctionLine: (v: Pick<CorrectionView, "status" | "kind" | "by_role" | "quote_checked" | "effect" | "newer" | "via" | "link_status">, day: string): string => {
    const who = CORRECTION_BY_TITLES[v.by_role] ?? CORRECTION_BY_TITLES.reader;
    if (v.status === "proposed") return text.proposedByAwaitingADecision(who, day);
    let line: string;
    switch (v.kind) {
      case "extraction_error": line = text.correctedBy(who, day, v.quote_checked ? text.confirmedByAPhrase : text.notConfirmedByAQuote); break;
      case "outdated": line = v.effect === "link" ? v.newer?.title ? text.markedAsReplacedBy(v.newer.title, day) : text.markedAsReplacedByANewer(day) : text.markedByAsNoLongerValid(who, day); break;
      case "own_note": line = text.noteReplacedBy(who, day); break;
      default: line = text.correctedBy2(who, day);
    }
    if (v.via === "mcp" && v.link_status === "active") line += text.byAnAgentUnconfirmed;
    if (v.via === "plan") line += text.byChangePlan;
    return line;
  },
  proposedAssignees: (names: readonly string[]): string => text.assignees(names.length ? names.join(", ") : text.noAssignees),
  proposedNewer: (title: string | null): string => text.newerRecord2(title || text.untitled),
  knownResult: (applied: boolean): string => text.thisCorrectionAlreadyExists(applied ? text.applied : text.awaitingADecision),
  closedResult: (why: string | null): string => text.savedButOnlyPeopleCanSee(why ? ` : ${why}` : text.informationThatCannotBeShownTo),
  otherCases: "Autres cas",
  record: "fiche",
  changeText: (value0: string | number | null | undefined): string => `Modifier le texte : ${value0}`,
  whoDoesIt: "Qui s’en charge",
  whoDecided: "Qui a décidé",
  whoSaidIt: "Qui l’a dit",
  separatedByCommas: (value0: string | number | null | undefined): string => `${value0} (à séparer par des virgules)`,
  currentlyChooseADateToReplace: (value0: string | number | null | undefined): string => `Actuellement : « ${value0} ». Choisissez une date pour la remplacer ; laissez le champ vide pour conserver l’échéance actuelle.`,
  applied: "appliquée",
  awaitingADecision: "en attente de décision",
  theCorrectionIsSavedInMemory: "La correction est enregistrée dans la mémoire pour que le prochain agent ne répète pas l’erreur. La version précédente reste dans l’historique de la fiche.",
  theRecordAuthorMeetingParticipantsAnd: "La personne qui a créé la fiche, les personnes qui participent à la réunion et les propriétaires de l’espace peuvent la corriger directement. Votre correction leur sera envoyée pour approbation.",
  afterSavingYourAiAgentsWill: "Après l’enregistrement, vos agents IA ne verront plus cette fiche et la version précédente ira dans la corbeille.",
  yourAiAgentsWillContinueTo: "Vos agents IA continueront à voir la fiche si le contrôle automatique ne détecte rien dans son titre ni dans son texte. Sinon, seules les personnes verront la nouvelle version, et vous verrez pourquoi.",
  thisIsALongNotePaste: "Cette note est longue. Collez le texte de remplacement complet.",
  transcriptExcerptAroundTheEventCopy: "Extrait de la transcription autour de l’événement : copiez une phrase à partir d’ici :",
  aNewMeetingVersionResetsCorrections: "Une nouvelle version de la réunion réinitialise les corrections. Si la réunion est importée de nouveau, les décisions seront extraites de nouveau ; les corrections apportées à cette version ne seront pas reprises et devront être refaites.",
  ifTheSameAssigneeWasRecorded: "Si la même personne chargée a été enregistrée par erreur dans plusieurs décisions, remplacez-la partout dans un seul plan de modifications. Vous vérifierez la liste et l’appliquerez sur la page du plan.",
  proposalSentUntilItIsApproved: "Proposition envoyée. Tant qu’elle n’est pas approuvée, elle n’est visible que de vous et des personnes qui peuvent l’approuver.",
  confirmThisCorrectionEveryoneWhoCan: "Confirmer cette correction ? Toute personne qui peut voir la fiche la verra.",
  confirmThatTheCorrectionIsAccurate: "Confirmer que la correction est exacte ? La mention « non confirmée » disparaîtra.",
  removeThisCorrectionItWillNo: "Retirer cette correction ? Elle ne s’appliquera plus.",
  memoryCorrectionsAwaitingYourDecisionAnd: "Corrections de fiches en attente de votre décision, et corrections que vous avez proposées.",
  colleaguesProposedCorrectionsToRecordsYou: "Des collègues ont proposé des corrections à des fiches que vous pouvez corriger directement. Tant qu’aucune décision n’est prise, la personne qui propose et toutes celles qui peuvent l’approuver voient la proposition. Une fois approuvée, toute personne qui peut voir la fiche la verra.",
  correctionsYouMadeOrProposedWhile: "Corrections que vous avez faites ou proposées. Tant qu’une proposition attend une décision, vous et les personnes qui peuvent l’approuver pouvez la voir, et vous pouvez la retirer.",
  applied2: "Appliquée",
  awaitingADecision2: "En attente de décision",
  rejected2: "Refusée",
  withdrawn2: "Retirée",
  outOfDateRecordChanged2: "Périmée : fiche modifiée",
  planCancelledNotApplied: "Plan annulé : correction non appliquée",
  notSavedTryAgain: "Non enregistrée : réessayez",
  notApplied2: "Non appliquée",
  rejectedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Refusée par ${value0} · ${value1}`,
  confirmedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Confirmée par ${value0} · ${value1}`,
  theRecordOrCorrectionIsUnavailable: "La fiche ou la correction est indisponible : elle n’existe pas ou vous n’y avez pas accès.",
  noDecisionInThisMeetingHas: "Aucune décision de cette réunion n’a cette personne chargée.",
  theMeetingIsBeingMovedBetween: "La réunion est en cours de déplacement entre le stockage ouvert et le stockage fermé. Réessayez dans une minute.",
  theMeetingSSpaceIsArchived: "L’espace de la réunion est en archive : ses fiches ne peuvent pas être modifiées.",
  meetingParticipantsTheAuthorAndThe: "Les personnes qui participent à la réunion, celle qui l’a créée et les propriétaires de l’espace peuvent corriger ces décisions directement ou par proposition. Vous n’avez pas cette autorisation.",
  changeAtLeastOneFieldTitle: "Modifiez au moins un champ : titre, énoncé, échéance ou personnes chargées.",
  changeTheNoteTextOrTitle: "Modifiez le texte ou le titre de la note.",
  confirmedByAPhrase: "confirmée par une phrase",
  notConfirmedByAQuote: "non confirmée par une citation",
  correctedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Corrigée par ${value0}, ${value1} · ${value2}`,
  markedAsReplacedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Marquée comme remplacée par « ${value0} », ${value1}`,
  markedAsReplacedByANewer: (value0: string | number | null | undefined): string => `Marquée comme remplacée par une fiche plus récente, ${value0}`,
  markedByAsNoLongerValid: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Marquée comme n’étant plus valable par ${value0}, ${value1}`,
  noteReplacedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Note remplacée par ${value0}, ${value1}`,
  correctedBy2: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Corrigée par ${value0}, ${value1}`,
  byAnAgentUnconfirmed: " (par un agent, non confirmée)",
  byChangePlan: " · par plan de modifications",
  proposedByAwaitingADecision: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Proposée par ${value0}, ${value1} : en attente de décision`,
  correctionRecord: "fiche de correction",
  newerRecord: "fiche plus récente",
  correction: "Correction",
  title: (value0: string | number | null | undefined): string => `Titre : ${value0}`,
  statement: (value0: string | number | null | undefined): string => `Énoncé : ${value0}`,
  dueDateRemoved: "Échéance : supprimée",
  dueDate: (value0: string | number | null | undefined): string => `Échéance : ${value0}`,
  noAssignees: "aucune personne chargée",
  assignees: (value0: string | number | null | undefined): string => `Personnes chargées : ${value0}`,
  phrase: (value0: string | number | null | undefined): string => `Phrase : « ${value0} »`,
  untitled: "Sans titre",
  newerRecord2: (value0: string | number | null | undefined): string => `Fiche plus récente : « ${value0} »`,
  newerRecordYouDoNotHave: "Fiche plus récente : vous n’y avez pas accès",
  thisCorrectionAlreadyExists: (value0: string | number | null | undefined): string => `Cette correction existe déjà (${value0}).`,
  openCorrectedRecord: "Ouvrir la fiche corrigée",
  savedOnlyPeopleCanSeeThe: "Enregistré. Seules les personnes voient la nouvelle version ; la version précédente est dans la corbeille.",
  savedYourAiAgentsCanSee: "Enregistré. Vos agents IA peuvent voir la fiche corrigée.",
  informationThatCannotBeShownTo: " des informations qui ne peuvent pas être montrées aux agents IA",
  savedButOnlyPeopleCanSee: (value0: string | number | null | undefined): string => `Enregistré, mais seules les personnes peuvent voir la nouvelle version : le contrôle automatique a détecté${value0}. La version précédente est dans la corbeille.`,
  correctedWithoutAConfirmingPhraseThe: "Correction faite sans phrase de confirmation. La fiche porte la mention « non confirmée par une citation ».",
  correctedAgentsWillFindTheCorrected: "Correction faite. Les agents trouveront la version corrigée.",
  correctionSavedAlongsideTheRecordSearch: "Correction enregistrée à côté de la fiche. La recherche trouve les deux.",
  markedAsReplacedByANewer2: "Fiche marquée comme remplacée par une fiche plus récente. Utilisez la fiche plus récente pour répondre aux agents ; les résultats de recherche n’affichent pas encore cette mention.",
  titleCannotBeEmpty: "Le titre ne peut pas être vide.",
  titleMustBeAtMost200: "Le titre doit comporter au plus 200 caractères.",
  statementCannotBeEmpty: "L’énoncé ne peut pas être vide.",
  statementMustBeAtMost2: "L’énoncé doit comporter au plus 2 000 caractères.",
  enterADueDateOrSelect: "Saisissez une échéance ou sélectionnez « Sans échéance », mais pas les deux.",
  chooseADueDateFromThe: "Choisissez une échéance dans le calendrier.",
  useNoMoreThan20Assignees: "Indiquez au plus 20 personnes chargées.",
  anAssigneeSNameMustBe: "Le nom d’une personne chargée doit comporter au plus 120 caractères.",
  thisExactPhraseWasNotFound: "Cette phrase exacte est introuvable dans la transcription. Copiez-la depuis l’extrait ci-dessus ou enregistrez sans phrase.",
  thePhraseCouldNotBeChecked: "La phrase n’a pas pu être vérifiée dans la transcription à temps. Rien n’a changé. Réessayez dans une minute ou enregistrez sans phrase.",
  youCannotSeeThisMeetingS: "Vous ne pouvez pas voir la transcription de cette réunion. Enregistrez la correction sans phrase.",
  thisKindOfCorrectionDoesNot: "Ce type de correction ne s’applique pas à cette fiche.",
  thisRecordHasAlreadyBeenCorrected: "Cette fiche a déjà été corrigée. Corrigez la version actuelle.",
  aPersonMustPerformThisAction: "Cette action doit être effectuée par une personne. Ouvrez-la dans le portail.",
  tooLongUseAtMost2: "Trop long : 2 000 caractères au plus pour expliquer brièvement ce qui est correct.",
  theSpecifiedRecordIsOlderThan: "La fiche indiquée est plus ancienne que la fiche corrigée. Choisissez celle qui l’a remplacée.",
  theAuthorOfTheRecordBeing: "La personne qui a créé la fiche corrigée ne peut pas voir cette fiche. Choisissez une fiche du même espace.",
  thisSpaceIsArchivedItsRecords: "Cet espace est en archive. Ses fiches ne peuvent pas être corrigées.",
  theNoteAuthorAndSpaceOwner: "La personne qui a créé la note et les propriétaires de l’espace peuvent remplacer la note.",
  theRecordAuthorMeetingParticipantsAnd2: "La personne qui a créé la fiche, les personnes qui participent à la réunion et les propriétaires de l’espace peuvent corriger cette fiche.",
  aDecisionHasAlreadyBeenMade: "Une décision a déjà été prise, ou la proposition a été retirée.",
  theRecordChangedAfterThisProposal: "La fiche a changé après cette proposition : la proposition est donc périmée. Si la correction est toujours nécessaire, proposez-la de nouveau.",
  aNewVersionCannotBeRejected: "Une nouvelle version ne peut pas être refusée. Corrigez-la de nouveau à la place.",
  thisMeetingHasTooManyEvents: "Cette réunion compte trop d’événements pour un seul plan de modifications. Contactez l’équipe d’administration.",
  theSpecifiedNewerRecordHasItself: "La fiche plus récente indiquée a elle-même été remplacée. Collez l’adresse de sa version actuelle.",
  theNoteTextIsTooLong: "Le texte de la note est trop long. Raccourcissez-le ou importez-le comme document dans « Mes fiches ».",
  theRecordIsBeingChangedTry: "La fiche est en cours de modification. Réessayez dans une minute.",
  checkTheFormFieldsSomethingIs: "Vérifiez les champs du formulaire : certains ne sont pas remplis correctement.",
  openCurrentVersion: "Ouvrir la version actuelle",
  rejectedLine: "Refusée",
  withdrawnLine: "Retirée",
  outOfDateRecordChangedLine: "Périmée : fiche modifiée",
  notAppliedLine: "Non appliquée",
};
export const CORRECTION_KIND_TITLES: Messages<typeof en.CORRECTION_KIND_TITLES> = {
  "extraction_error": "Détails de la réunion incorrects (échéance, personne chargée ou énoncé)",
  "wrong": "Faux sur le fond",
  "outdated": "N’est plus valable",
  "own_note": "Remplacer le texte de la note"
} as const;
export const OWN_TEXT_NOUN: Messages<typeof en.OWN_TEXT_NOUN> = {
  "decision": "décision",
  "action": "tâche",
  "question_risk": "fiche de risque",
  "fact": "fait"
};
export const OWN_TYPE_NOUN: Messages<typeof en.OWN_TYPE_NOUN> = {
  "note": "note",
  "document": "document",
  "profile": "profil",
  "summary": "compte rendu",
  "event": "fiche"
};
export const CORRECTION_KIND_HINTS: Messages<typeof en.CORRECTION_KIND_HINTS> = {
  "extraction_error": "L’échéance, la personne chargée, l’énoncé ou le titre est incorrect. Modifiez les champs et, si possible, collez une phrase de la transcription qui confirme la correction.",
  "wrong": "Cela a été dit dans la réunion ou le document, mais c’est faux. La fiche reste telle quelle, avec votre correction à côté.",
  "outdated": "La décision a été annulée ou remplacée. S’il existe une fiche plus récente, collez son adresse pour que les agents l’utilisent à la place.",
  "own_note": "La recherche trouvera le nouveau texte ; la version précédente restera dans l’historique."
} as const;
export const CORRECTION_STATE_TITLES: Messages<typeof en.CORRECTION_STATE_TITLES> = {
  "applied": "appliquée",
  "proposed": "en attente de décision",
  "rejected": "refusée",
  "withdrawn": "retirée",
  "superseded": "périmée : fiche modifiée",
  "cancelled": "non appliquée",
  "planned": "non appliquée"
} as const;
export const CORRECTION_BY_TITLES: Messages<typeof en.CORRECTION_BY_TITLES> = {
  "author": "la personne qui a créé la fiche",
  "space_owner": "la personne propriétaire de l’espace",
  "participant": "une personne qui participe à la réunion",
  "space_member": "un membre de l’espace",
  "reader": "un collègue"
} as const;
export const OLD_VERSION: Messages<typeof en.OLD_VERSION> = {
  "visible": "Ceci est une version précédente de la fiche. La version actuelle, corrigée, est :",
  "hidden": "Ceci est une version précédente de la fiche. Vous n’avez pas accès à la version actuelle.",
  "none": "Cette fiche n’est plus valable."
} as const;
export const CORRECTIONS_SECTIONS: Messages<typeof en.CORRECTIONS_SECTIONS> = {
  "toConfirm": "En attente de votre décision",
  "mine": "Vos corrections",
  "whoSees": "Qui peut la voir ?"
} as const;
export const CORRECTIONS_EMPTY: Messages<typeof en.CORRECTIONS_EMPTY> = {
  "toConfirm": "Rien n’attend votre décision pour le moment. Lorsqu’un collègue proposera une correction à votre fiche, elle apparaîtra ici.",
  "mine": "Vous avez repéré une erreur ? Ouvrez la fiche et sélectionnez « Corriger ». La version précédente restera dans l’historique de la fiche."
} as const;
export const DECIDED_BY_TITLES: Messages<typeof en.DECIDED_BY_TITLES> = {
  "author": "la personne qui a créé la fiche",
  "space_owner": "la personne propriétaire de l’espace",
  "participant": "une personne qui participe à la réunion",
  "space_member": "un membre de l’espace",
  "reader": "un collègue"
} as const;
export const DECISION_DONE: Messages<typeof en.DECISION_DONE> = {
  "confirm": "Correction confirmée",
  "reject": "Correction refusée",
  "withdraw": "Correction retirée"
} as const;
