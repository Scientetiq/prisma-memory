// Company knowledge review in French. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const orgReview: Messages<typeof en.orgReview> = {
  noCurators: (days: number | null): string => `Aucun responsable des connaissances : personne n’examine les nouvelles fiches de « Connaissances de l’entreprise », qui retournent automatiquement${days ? ` après ${pluralOf("fr", days, { one: `${days} jour`, other: `${days} jours` })}` : " à la fin de leur délai d’examen"}, et personne ne reçoit l’e-mail hebdomadaire.`,
  curatorsHint: (days: number | null, title: string): string => `Ce sont la personne responsable de la première équipe et 1 à 2 adjoints. Les nouvelles fiches de « Connaissances de l’entreprise » sont visibles aussitôt par tout le monde avec la mention « non confirmée » ; chaque semaine, les responsables des connaissances les confirment, les renvoient vers un projet ou les suppriment dans le portail (rubrique « ${title} »). Chaque responsable des connaissances agit pour tous. Sans confirmation, une fiche retourne automatiquement dans son espace d’origine${days ? ` après ${pluralOf("fr", days, { one: `${days} jour`, other: `${days} jours` })}` : ""}.`,
  confirmUsefulRecordsAndReturnTheRest: "Confirmez les fiches utiles et renvoyez les autres : environ 10 minutes par semaine.",
  nothingToReview: "Rien à examiner.",
  return: "Renvoyer",
  showingOfTheRestAreOnLater: (value0: unknown, value1: unknown): string => `Affichage de ${value0} sur ${value1} : les autres sont sur les pages suivantes ou apparaîtront après les décisions sur ces fiches.`,
  wasHereBeforeReview: "était ici avant l’examen",
  fromAnotherSpace: "d’un autre espace",
  fromTheAuthorSPersonalSpace2: "de l’espace personnel de la personne qui a créé la fiche",
  from: (value0: unknown): string => `de « ${value0} »`,
  toTheAuthorSPersonalSpace: "vers l’espace personnel de la personne qui a créé la fiche",
  toItsOriginalSpace: "vers son espace d’origine",
  to: (value0: unknown): string => `vers « ${value0} »`,
  returnTheRecordColleaguesWithoutAccessThere: (value0: unknown): string => `Renvoyer la fiche ${value0} ? Les collègues qui n’y ont pas accès ne la verront plus. La personne qui l’a créée le verra dans « Mon activité ».`,
  forDays: (value0: unknown): string => ` pendant ${value0} jours`,
  deleteTheRecordItWillReturnAnd: (value0: unknown, value1: unknown): string => `Supprimer la fiche ? Elle sera renvoyée ${value0}, puis placée aussitôt dans la corbeille de cet espace${value1} ; la personne qui l’a créée pourra l’y restaurer, et non dans « Connaissances de l’entreprise ».`,
  wrong: "Inexact",
  notForEveryone: "Pas pour tout le monde",
  hiddenFromAgents: "masquée aux agents",
  peopleMarkedWrongNotForEveryoneAgents: "Des personnes l’ont marquée « Inexact / Pas pour tout le monde » : les agents ne la trouvent plus tant que vous n’avez pas décidé",
  marksRemovedAwaitingADecision: "mentions retirées, en attente de décision",
  everyoneWhoMarkedItHasRemovedTheir: "Toutes les personnes qui l’avaient marquée ont retiré leur mention : les agents peuvent de nouveau la trouver, mais les responsables des connaissances doivent encore décider",
  useful: (value0: unknown): string => `Utile : ${value0}`,
  confirmedByTheCommunity: "confirmée par la communauté",
  addedByAnAgentWithExtendedAccess: "ajoutée par un agent disposant d’un accès étendu",
  aCuratorReviewsTheseRecordsEvenWhen: "Les responsables des connaissances examinent ces fiches même lorsque la communauté les a confirmées",
  authorHasLeftNowhereToReturnIt: "la personne qui l’a créée a quitté l’entreprise : aucun endroit où la renvoyer",
  confirmOrDeleteTheRecordItCannot: "Confirmez ou supprimez la fiche : elle ne peut pas retourner automatiquement",
  reviewPeriodEnded: "délai d’examen écoulé",
  willReturnAtTheNextCheckUnless: "Retournera à la prochaine vérification, sauf si vous la confirmez",
  readershipRestrictedTitleHidden: "Public restreint : titre masqué",
  youCannotSeeThisRecordACurator: "Vous ne pouvez pas voir cette fiche : une personne responsable des connaissances qui fait partie de son public peut l’ouvrir et décider.",
  willNotReturnAutomatically: "ne retournera pas automatiquement",
  willNotReturnUntilYouDecide: "ne retournera pas tant que vous n’aurez pas décidé",
  confirmedByTheCommunityWillNotReturn: "confirmée par la communauté ; ne retournera pas automatiquement",
  willReturnOn: (value0: unknown): string => `retournera le ${value0}`,
  noDeadline: "sans échéance",
  curatorsHaveNotReviewedThisRecordYet: "Les responsables des connaissances n’ont pas encore examiné cette fiche.",
  ifItContainsAnErrorOrInformation: "Si elle contient une erreur ou des informations qui ne sont pas destinées à tout le monde, marquez « Inexact / Pas pour tout le monde » : les agents IA ne la trouveront plus jusqu’à ce que les responsables des connaissances décident.",
  thisIsAnEarlierVersionMarkWrong: "Il s’agit d’une version antérieure : marquez « Inexact / Pas pour tout le monde » sur la version actuelle.",
  theOrgTableFillsInColleagueCards: "L’organigramme renseigne les fiches des collègues : les responsables des connaissances ne les renvoient pas, et les erreurs se corrigent dans l’organigramme.",
  markedWrongNotForEveryoneAgentsCannot: "Marquée « Inexact / Pas pour tout le monde » : les agents ne la trouvent plus tant que les responsables des connaissances n’ont pas décidé. Les personnes la voient avec cette mention.",
  theWrongNotForEveryoneMarksHave: "Les mentions « Inexact / Pas pour tout le monde » ont été retirées : les agents peuvent de nouveau la trouver, mais elle attend toujours la décision des responsables des connaissances.",
  willReturnTo: (value0: unknown): string => `retournera dans « ${value0} »`,
  willReturnToYourPersonalSpace: "retournera dans votre espace personnel",
  willReturnToTheAuthor: "retournera chez la personne qui l’a créée",
  ifItIsNotConfirmedByIt: (value0: unknown, value1: unknown): string => ` Si elle n’est pas confirmée d’ici le ${value0}, elle ${value1}.`,
  unconfirmedAllColleaguesAndTheirAgentsCan: (value0: unknown): string => `Non confirmée : tous les collègues et leurs agents peuvent voir la fiche, mais elle est moins bien classée dans la recherche. Les responsables des connaissances l’examinent chaque semaine.${value0}`,
  confirmedByACuratorWillNotReturn: "Confirmée par une personne responsable des connaissances ; ne retournera pas automatiquement.",
  confirmedByTheCommunityColleaguesFromDepartments: (value0: unknown): string => `Confirmée par la communauté : des collègues de ${value0} départements l’ont marquée « Utile ». Elle ne retournera pas automatiquement.`,
  addedByAnAiAgentWithExtended: "Ajoutée par un agent IA disposant d’un accès étendu : les responsables des connaissances l’examineront dans tous les cas.",
  to2: (value0: unknown): string => `vers « ${value0} »`,
  toYourPersonalSpace: "vers votre espace personnel",
  removeTheRecordFromCompanyKnowledgeColleagues: (value0: unknown): string => `Retirer la fiche de « Connaissances de l’entreprise » ${value0} ? Les collègues qui n’y ont pas accès ne la verront plus.`,
  wrong2: "Inexact",
  notForEveryone2: "Pas pour tout le monde",
  youMarked: (value0: unknown): string => `Vous avez marqué : « ${value0} ».`,
  after: (value0: unknown, value1: unknown): string => `, après ${value0} ${value1}`,
  nothingAwaitingReview: "Aucune fiche en attente d’examen.",
  hiddenAsWrongNotForEveryone: (value0: unknown): string => ` · masquées comme « Inexact / Pas pour tout le monde » : ${value0}`,
  awaitingReviewNewThisWeek: (value0: unknown, value1: unknown, value2: unknown): string => `En attente d’examen : ${value0} (nouvelles cette semaine : ${value1})${value2}`,
  oldestSince: (value0: unknown): string => ` · la plus ancienne depuis le ${value0}`,
  returningAutomaticallyInTheNext7Days: (value0: unknown, value1: unknown): string => ` · retour automatique dans les 7 prochains jours : ${value0}${value1}.`,
  weeklyCuratorEmailIsDisabledInSettings: "L’e-mail hebdomadaire aux responsables des connaissances est désactivé dans les paramètres (rubrique « Accès »).",
  monday2: "lundi",
  onAt: (value0: unknown, value1: unknown, value2: unknown): string => `le ${value0} à ${value1} (${value2})`,
  curatorEmailWhenThereAreRecordsTo: (value0: unknown): string => `E-mail aux responsables des connaissances, ${value0}, lorsqu’il y a des fiches à examiner : des nombres et un lien, sans titres de fiches.`,
  curatorEmailButEmailIsDisabledNothing: (value0: unknown): string => `E-mail aux responsables des connaissances, ${value0}, mais l’envoi d’e-mails est désactivé : rien n’est envoyé.`,
  lastReviewPeriodCheck: (value0: unknown): string => `Dernière vérification des délais d’examen : ${value0}`,
  returnedAutomatically: (value0: unknown): string => `retournées automatiquement : ${value0}`,
  returnedAfterReadershipWasRestricted: (value0: unknown): string => `retournées après restriction du public : ${value0}`,
  emailForTheWeek: (value0: unknown): string => `e-mail de la semaine ${value0}`,
  emailForWeek: (value0: unknown): string => `e-mail de la semaine ${value0}`,
  notSent: (value0: unknown): string => `${value0} : non envoyé`,
  reviewTitle: "Examen des connaissances de l’entreprise",
};

export const REVIEW_MORE: Messages<typeof en.REVIEW_MORE> = [
  "Les nouvelles fiches de « Connaissances de l’entreprise » apparaissent ici. Chaque responsable des connaissances agit pour tous.",
  "Sans confirmation, une fiche retourne dans son espace d’origine à la fin de son délai d’examen.",
  "Les fiches marquées « Inexact / Pas pour tout le monde » sont masquées aux agents jusqu’à votre décision et apparaissent en premier.",
] as const;

export const REVIEW_FOR_EMPLOYEE: Messages<typeof en.REVIEW_FOR_EMPLOYEE> = {
  title: "Cette rubrique s’adresse aux responsables des connaissances de « Connaissances de l’entreprise »",
  what: "Les responsables des connaissances examinent chaque semaine les nouvelles fiches de « Connaissances de l’entreprise » : les fiches utiles sont confirmées, et les fiches non confirmées retournent automatiquement dans leur espace d’origine.",
  you: "Sur la page d’une fiche, vous pouvez la marquer « Utile » ou « Inexact / Pas pour tout le monde ». La seconde mention la masque aussitôt aux agents jusqu’à la décision des responsables des connaissances.",
  who: "L’équipe d’administration de la mémoire désigne les responsables des connaissances.",
  open: ((value0: unknown): string => `Ouvrir « ${value0} »`)("Connaissances de l’entreprise"),
} as const;

export const FROM_KIND: Messages<typeof en.FROM_KIND> = { project: "d’un projet", team: "d’une équipe", personal: "de l’espace personnel de la personne qui a créé la fiche" };

export const ORG_REVIEW_TEXT: Messages<typeof en.ORG_REVIEW_TEXT> = {
  confirmReview: "Confirmer la fiche pour tout le monde ? La mention « non confirmée » sera retirée, la fiche ne retournera pas à la fin de son délai d’examen et les agents la retrouveront.",

  orgNarrowHint: "Cette réunion se trouve dans « Connaissances de l’entreprise », où tous les collègues peuvent la voir. Après modification de la liste des personnes qui y participent, seules la personne qui l’organise et celles qui y participent la verront, et elle retournera dans son espace d’origine.",

  orgNarrowStayHint: "Cette réunion se trouve dans « Connaissances de l’entreprise », où tous les collègues peuvent la voir. Après modification de la liste des personnes qui y participent, seules la personne qui l’organise et celles qui y participent la verront.",
  usefulHint: "Deux mentions « Utile » de départements différents confirment la fiche par la communauté : elle ne retournera pas à la fin de son délai d’examen. Les mentions de collègues sans département sont comptées, mais ne contribuent pas à la confirmation.",
  wrongConfirm: "Les agents ne trouveront plus la fiche aussitôt, jusqu’à la décision des responsables des connaissances. Ceux-ci verront votre mention et votre nom.",
  wrongHint: "Pour « Inexact », expliquez ce qui est exact : cela devient une correction de la fiche. Pour « Pas pour tout le monde », l’explication est facultative.",
};

export const VIEW_BADGE: Messages<typeof en.VIEW_BADGE> = {
  unreviewed: { text: "non confirmée" },
  confirmed: { text: "confirmée par les responsables des connaissances" },
  community: { text: "confirmée par la communauté" },
  disputed: { text: "marquée « Inexact / Pas pour tout le monde »" },
};

export const WRONG_REASONS: Messages<typeof en.WRONG_REASONS> = [
  { label: "Inexact : la fiche contient une erreur" },
  { label: "Pas pour tout le monde : contient des informations confidentielles" },
];

export const ORG_DONE: Messages<typeof en.ORG_DONE> = {
  useful: "Mention « Utile » ajoutée.",
  unuseful: "Mention « Utile » retirée.",
  wrong: "Mention ajoutée : les agents ne trouvent plus la fiche tant que les responsables des connaissances n’ont pas décidé.",
  unwrong: "Votre mention a été retirée.",
  confirm: "Fiche confirmée pour tout le monde.",
  return: "Fiche renvoyée.",
  delete: "Fiche renvoyée et placée dans la corbeille.",
};

export const ORG_PARTIAL: Messages<typeof en.ORG_PARTIAL> = {
  delete_partial: "La fiche a été renvoyée à la personne qui l’a créée, mais n’a pas pu y être supprimée : cette personne ou la personne propriétaire de cet espace peuvent la supprimer.",
} as const;

export const WEEKDAYS: Messages<typeof en.WEEKDAYS> = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
