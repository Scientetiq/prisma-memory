import { EDGE_SHOW } from "../../lib/edge-status";
import { OLD_VERSION } from "../corrections/fr";
import type { OpenCheckMark } from "../../lib/types";
import { text as closed } from "../closed-class/fr";
import { text as decision } from "../decisions/fr";
import { text as due } from "../due-check/fr";
import { MEETING_PEOPLE_PLAIN as people, HANDOVER_PLAIN, RETURN_PERSONAL } from "../plain/fr";
import { RECORD_TYPE_TITLES, EVENT_KIND_TITLES, SOURCE_KIND_TITLES, SPACE_ROLE_YOU } from "../labels/fr";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const bulkActorFormText: Messages<typeof en.bulkActorFormText> = {
  replaceAnAssigneeInAllDecisions: "Remplacer une personne chargée dans toutes les décisions",
  createChangePlan: "Créer un plan de modifications",
  creating: "Création…",
  whoToReplaceAsRecordedIn: "Qui remplacer (tel qu’indiqué dans les décisions)",
  replaceWith: "Remplacer par",
};

export const copyLinkText: Messages<typeof en.copyLinkText> = {
  copied: "Copié",
  copyLink: "Copier le lien",
  recordLinkCopied: "Lien de la fiche copié",
  couldNotCopyTheLinkCopy: "Copie du lien impossible : copiez l’adresse depuis la barre d’adresse de votre navigateur.",
};

export const correctBlockText: Messages<typeof en.correctBlockText> = {
  candidateCaption: (type: string, event: string | null, day: string | null): string => {
    const kind = ((event ? EVENT_KIND_TITLES[event] : null) ?? RECORD_TYPE_TITLES[type] ?? type).replace(/^./, c => c.toUpperCase());
    return ` · ${kind}${day ? ` · ${day}` : ""}`;
  },

  title: "Titre",
  statement: "Énoncé",
  dueDate: "Échéance",
  noDueDate: "<tag0/> Sans échéance",
  phraseFromTheTranscript: "Phrase de la transcription",
  optionalAnExactPhrase81: "Facultatif : une phrase exacte, de 8 à 1 000 caractères. La mémoire la comparera à la transcription.",
  whatIsCorrectInYourOwn: "Ce qui est correct, avec vos propres mots",
  fillInThisFieldOrSpecify: "Remplissez ce champ ou indiquez une fiche plus récente, ou les deux.",
  newerRecord: "Fiche plus récente",
  untitled: "Sans titre",
  pasteARecordLink: "Collez un lien de fiche",
  linkToTheNewerRecordPage: "Lien vers la page de la fiche plus récente",
  linkToTheRecordPage: "lien vers la page de la fiche",
  text: "Texte",
  findANewerRecord: "Trouver une fiche plus récente",
  partOfTheTitle: "partie du titre",
  search: "Rechercher",
  noResultsForTryAnotherWord: "Aucun résultat pour « {value0} ». Essayez un autre mot ou collez un lien.",
  searchDidNotRespondPasteA: "La recherche n’a pas répondu. Collez un lien vers la fiche.",
  saveCorrection: "Enregistrer la correction",
  saving: "Enregistrement…",
  correct: "Corriger",
};

export const correctLinkText: Messages<typeof en.correctLinkText> = {
  correct: "<tag0/>Corriger",
};

export const correctionsBlockText: Messages<typeof en.correctionsBlockText> = {
  confirm: "Confirmer",
  reject: "Refuser",
  thisIsIncorrect: "C’est inexact",
  withdraw: "Retirer",
  correctionsToThisRecord: "Corrections de cette fiche",
  whoCorrectedTheRecordAndHow: "Qui a corrigé la fiche et comment. Les corrections appliquées prennent effet aussitôt ; les propositions attendent la décision de la personne qui a créé la fiche, des personnes qui participent à la réunion ou de la personne propriétaire de l’espace.",
};

export const decisionsListText: Messages<typeof en.decisionsListText> = {
  actorNames: (kind: string | null, names: readonly string[]): string => `${kind === "decision" ? decision.whoDecided : kind === "action" ? decision.whoDoesIt : decision.whoSaidIt} : ${names.join(", ")}`,
  handoverLabel: (title: string | null): string => `${HANDOVER_PLAIN.link} : ${title || decisionsListText.decision}`,
  dueLine: (check: boolean): string => `Échéance : {date}${check ? ` <check>${due.checkTheDueDate}</check>` : ""}`,
  groupHeading: (kind: string, count: number): string => `${({ decision: decision.decisions, action: decision.tasks, question_risk: decision.risksAndQuestions, fact: decision.facts } as Record<string, string>)[kind] ?? decision.other} <count>${count}</count>`,

  untitled: "(sans titre)",
  dueDate: "Échéance : {value0}{value1}",
  decision: "décision",
  showAll: "Tout afficher ({value0})",
};

export const edgeActionsText: Messages<typeof en.edgeActionsText> = {
  failure: (message: string): string => `${EDGE_SHOW.failed} : ${message}`,

  recordIdIsMissing: "Identifiant de la fiche manquant",
};

export const edgeStatusBlockText: Messages<typeof en.edgeStatusBlockText> = {
  externalCopy: "Copie externe",
  theExternalCopyContainsOpenRecords: "La copie externe contient des fiches ouvertes pour les agents IA de collègues connectés depuis l’extérieur du réseau de l’entreprise.",
};

export const meetingProjectText: Messages<typeof en.meetingProjectText> = {
  decisionsLegend: (limit: number | null): string => meetingProjectText.meetingDecisions.replace("{value0}", limit ? meetingProjectText.atMostAtATime(limit) : ""),

  handOverTheSelectedDecisionsTo: "Transmettre les décisions sélectionnées au projet ?",
  eachSelectedDecisionWillBecomeA: "Chaque décision sélectionnée deviendra une fiche distincte du projet. La réunion restera telle quelle ; les membres du projet n’en verront pas la transcription.",
  allProjectMembersIncludingThoseWho: "Tous les membres du projet, y compris les personnes qui n’étaient pas à la réunion ; dans un projet où les nouvelles fiches sont visibles par les agents IA, leurs agents les verront aussi.",
  youCannotTakeBackWhatHas: "Ce qui a été lu ne peut pas être repris : vous pouvez supprimer la fiche du projet, mais quelqu’un l’a peut-être déjà lue.",
  handOver: "Transmettre",
  iHaveReviewedTheDecisionsAnd: "J’ai examiné les décisions et j’accepte que les membres du projet puissent les voir",
  untitledDecision: "Décision sans titre",
  meetingAndProject: "Réunion et projet",
  theMeetingStaysWithItsOrganiser: "La réunion reste à la personne qui l’organise. Vous pouvez transmettre ses décisions à un projet, chacune sous forme de fiche du projet. Les membres du projet ne verront pas la transcription.",
  youMarkedThisMeetingAsBelonging: "Vous avez indiqué que cette réunion appartient au projet <tag0>« {value0} »</tag0>. Elle apparaît dans « Réunions de ce projet » pour les personnes qui participent à la réunion et peuvent lire ce projet.",
  markWhichProjectThisMeetingBelongs: "Indiquez à quel projet appartient cette réunion. Elle apparaîtra dans « Réunions de ce projet » pour les personnes qui participent à la réunion et peuvent lire le projet. L’accès à la réunion ne changera pas.",
  changeProjectMark: "Modifier le rattachement au projet",
  mark: "Indiquer",
  saving: "Enregistrement…",
  projectMeeting: "Réunion de projet",
  notAProjectMeeting: "— pas une réunion de projet —",
  handOverAllDecisionsToA: "<tag0/>Transmettre toutes les décisions à un projet…",
  sendToProject: "Transmettre au projet",
  handingOver: "Transmission…",
  project: "Projet",
  chooseAProject: "— choisir un projet —",
  atMostAtATime: (value0: string | number | null | undefined): string => ` (${value0} au maximum à la fois)`,
  meetingDecisions: "Décisions de la réunion{value0}",
  eachDecisionSTextWillBe: "Le texte de chaque décision sera transmis tel quel au projet. Si une décision contient des informations qui doivent rester dans la réunion, décochez sa case et transmettez-la séparément après avoir modifié le texte.",
};

export const orgReviewBlockText: Messages<typeof en.orgReviewBlockText> = {
  usefulCount: (count: number, departments: number): string => orgReviewBlockText.markedUsefulBy.replace("{value0}", String(count)).replace("{value1}", departments ? orgReviewBlockText.departments(departments) : ""),
  wrongGroupLines: (groups: readonly { label: string; names: string }[]): string => groups.map(g => `${g.label} : ${g.names}`).join(" ; ") + ".",

  companyKnowledge: "Connaissances de l’entreprise",
  departments: (value0: string | number | null | undefined): string => ` (départements : ${value0})`,
  markedUsefulBy: "Marquée « Utile » par : {value0}{value1}.",
  previewIsReadOnly: "L’aperçu est en lecture seule.",
  removeUseful: "Retirer « Utile »",
  useful: "Utile",
  undoAnnotation: "Annuler la mention",
  wrongNotForEveryone: "Inexact / Pas pour tout le monde",
  mark: "Marquer",
  whatIsCorrectForWrong: "Ce qui est correct (pour « Inexact »)",
  forExampleApprovalTakes5Working: "par exemple : la validation prend 5 jours ouvrés, et non 3",
  confirm: "Confirmer",
  returnToSource: "Renvoyer à la source",
  restore: "Renvoyer",
  returnTheRecordToWhereIt: "Renvoyer la fiche là d’où elle vient ? Les collègues sans accès à cet endroit ne la verront plus. La personne qui l’a créée le verra dans « Mon activité ».",
  delete: "Supprimer",
  deleteTheRecordItWillReturn: "Supprimer la fiche ? Elle retournera là d’où elle vient et ira aussitôt dans la corbeille de cet endroit. La personne qui l’a créée pourra l’y restaurer, et non depuis « Connaissances de l’entreprise ».",
};

export const ownerActionsText: Messages<typeof en.ownerActionsText> = {
  derivedHint: (hidden: boolean): string => `${hidden ? closed.thisRecordIsPartOfThe : closed.thisRecordIsPartOfThe2} <link>${ownerActionsText.sourceRecord}</link>`,

  sourceRecord: "Fiche source",
  iUnderstandTheConsequences: "<tag0/> Je comprends les conséquences",
  processNow: "Traiter maintenant",
  deleteRecord: "Supprimer la fiche",
};

export const pageText: Messages<typeof en.pageText> = {
  returnExplanation: (space: string | null, derived: boolean, participants: boolean, open: boolean): string => (derived ? RETURN_PERSONAL.explainDerived(space) : RETURN_PERSONAL.explain(space)) + (participants ? ` ${RETURN_PERSONAL.participants}` : "") + (open ? ` ${RETURN_PERSONAL.agents}` : ""),
  returnParent: `<link>${RETURN_PERSONAL.parentLink}</link> ${RETURN_PERSONAL.parentHint}`,
  oldVersion: (title: boolean): string => `${OLD_VERSION.visible} <link>${title ? "{title}" : pageText.untitled2}</link>.`,
  sourceDetails: (source: string, ref: string | null): string => `${SOURCE_KIND_TITLES[source] ?? source}${ref ? ` · ${ref}` : ""}`,
  roleSuffix: (role: string): string => ` · ${SPACE_ROLE_YOU[role] ?? pageText.you(role)}`,
  eventKindSuffix: (kind: string): string => ` · ${EVENT_KIND_TITLES[kind] ?? kind}`,
  requesterStatus: "{name} — {status}.",

  closedNotice: (owner: boolean, participant: boolean): string => pageText.closedRecordEveryViewIsRecorded.replace("{value0}", owner ? pageText.youAreItsOwner : participant ? pageText.youAreAParticipantInThis : pageText.youCanSeeItThroughYour).replace("{value1}", owner ? pageText.untilYouShowItToAi : ""),
  meetingSource: (title: boolean, day: boolean): string => pageText.fromTheMeeting.replace("{value0}", title ? "{title}" : pageText.untitled2).replace("{value1}", day ? " · {day}" : ""),
  transcriptPart: (from: boolean, to: boolean): string => pageText.showingPartOfTheTranscript.replace("{value0}", from ? pageText.from.replace("{value0}", "{from}") : "").replace("{value1}", to ? pageText.to.replace("{value0}", "{to}") : ""),
  originalSize: (pages: number, duration: boolean): string => pageText.kb.replace("{value0}", "{kb}").replace("{value1}", pages ? pageText.pages(pages) : "").replace("{value2}", duration ? " · {duration}" : ""),
  checkHeader: (dated: boolean): string => `<tag0>Fermée par le contrôle automatique${dated ? " {at}" : ""}.</tag0>`,
  checkBody: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "unchecked" | "by_word">, source: string | null, origin: string | null, personal: boolean, space: string | null, offered: boolean, allowed: boolean, noText = false, panel = false): string => `${closed.checkLead(source, origin, personal, space)} : ${closed.reasonSummary(mark, false)}. La fiche est donc fermée et les agents ne peuvent pas la voir. ${mark.by_word ? closed.wordAdvice(offered) : allowed ? offered ? panel ? "" : mark.findings?.length ? closed.consentAdvice() : closed.noFindingConsentAdvice : mark.findings?.length ? closed.disabledAdvice() : closed.disabledNoFindingsAdvice : noText ? closed.noReadableTextAdvice : closed.thisCannotBeShownEvenWith}`.trimEnd(),
  keptHeader: "Fichier enregistré. Les agents ne peuvent pas encore le voir.",

  recordNumberLine: "Numéro de la fiche : <code>{id}</code>.",
  errorCode: " Code : <code>{code}</code>.",
  deleteOrKeepMeeting: "Pour supprimer la réunion, sélectionnez « Supprimer la réunion » sous « Actions de propriétaire » ; elle ira dans la corbeille. Pour la conserver, répondez à la personne qui a fait la demande ; l’équipe d’administration de la mémoire décidera ensuite.",

  peopleCount: (count: number, named: boolean): string => named ? `et ${count} ${pluralOf("fr", count, { one: "autre", other: "autres" })}` : `${count} ${pluralOf("fr", count, { one: "personne", other: "personnes" })}`,

  record: "Fiche",
  detailsForIt: "Détails pour l’équipe informatique",
  path: "Chemin",
  recordNumber: "Numéro de la fiche",
  source: "Source",
  sizeInTokens: "Taille en jetons",
  version: "Version",
  fileFormat: "Format du fichier",
  fileConversion: "Conversion du fichier",
  thisRecordSSpaceIsArchived: "L’espace de cette fiche est archivé.",
  closedByTheAutomaticCheckThe: "<tag0>Fermée par le contrôle automatique{value0}.</tag0> {value1} : {value2}. La fiche est donc fermée et les agents ne peuvent pas la voir. {value3}",
  recordUnavailable: "Fiche indisponible",
  theRecordLinkIsInvalidIt: "Le lien de la fiche n’est pas valide. Il a peut-être été copié de façon incomplète.",
  thisIsAClosedRecordOnly: "<tag0>Cette fiche est fermée.</tag0> Seules les fiches ouvertes sont visibles dans cette vue. Une personne qui y a accès peut la lire dans le portail avec son propre compte ; si c’est votre fiche, vous pouvez la montrer aux agents.",
  theRecordWasDeletedOrMoved: "La fiche a été supprimée ou déplacée, ou vous n’y avez pas accès. Pour une réunion, la personne qui l’organise a peut-être retiré votre nom des participants ; demandez-lui. Retrouvez vos fiches supprimées dans <tag0>la corbeille</tag0>.",
  theRecordWasDeletedOrMoved2: "La fiche a été supprimée ou déplacée, ou elle est fermée et seules les fiches ouvertes sont visibles ici.",
  theRecordHasNotOpenedYet: "La fiche ne s’est pas encore affichée.",
  theRecordCouldNotBeOpened: "La fiche n’a pas pu être affichée.",
  details: "Détails",
  memoryDeliberatelyGivesTheSameResponse: " La mémoire donne volontairement la même réponse pour les fiches supprimées et pour les fiches qui vous sont masquées, afin qu’un lien ne puisse pas révéler la fiche de quelqu’un d’autre.",
  ownerActions: "Actions de propriétaire",
  ifThisIsNotYourRecord: "Si ce n’est pas votre fiche, la mémoire refusera et rien ne changera. Son contenu apparaîtra ici une fois le traitement terminé.",
  closedRecord: "Fiche fermée",
  theContentsOfThisRecordAre: "Le contenu de cette fiche vous est masqué.",
  knownRecordDetails: "Détails connus de la fiche",
  recordDetailsOnlyWithoutTextThis: "Détails de la fiche uniquement, sans texte. Cette vue a le même accès qu’un agent IA muni d’une clé personnelle et ne peut pas afficher le contenu fermé. Les personnes qui y ont accès peuvent lire les fiches fermées dans le portail avec leur propre compte.",
  type: "Type",
  space: "Espace",
  owner: "Propriétaire",
  when: "Quand",
  whenItHappened: "Quand c’est arrivé",
  processing: "Traitement",
  location: "Emplacement",
  thisIsNotYourRecordOnly: "Ce n’est pas votre fiche. Seule la personne qui l’a créée peut la montrer aux agents ; elle ou la personne propriétaire de l’espace peut la supprimer.",
  untitled: "(sans titre)",
  actions: "Actions",
  untitled2: "Sans titre",
  fromTheMeeting: "<tag0/> Issue de la réunion « {value0} »{value1}",
  youAreItsOwner: "Vous en êtes propriétaire",
  youAreAParticipantInThis: "Vous participez à cette réunion",
  youCanSeeItThroughYour: "Vous la voyez grâce à votre rôle dans l’espace",
  untilYouShowItToAi: " jusqu’à ce que vous la montriez aux agents IA",
  closedRecordEveryViewIsRecorded: "<tag0>Fiche fermée.</tag0> {value0}. Chaque consultation est enregistrée dans le journal d’audit, visible dans <tag1>« Mon activité »</tag1>. La fiche n’est pas envoyée aux agents IA{value1}.",
  participantsHaveAskedToDeleteThis: "Des personnes qui participent ont demandé la suppression de cette réunion :",
  keepMeeting: (value0: string | number | null | undefined): string => `Conserver la réunion : ${value0}`,
  removeFromParticipants: (value0: string | number | null | undefined): string => `Retirer ${value0} de la liste des participants`,
  from: " de [{value0}]",
  to: " à [{value0}]",
  showingPartOfTheTranscript: "Affichage d’une partie de la transcription{value0}{value1}.",
  showingPartOfTheRecord: "Affichage d’une partie de la fiche.",
  readMore: "Lire la suite →",
  fromTheStart: "← Depuis le début",
  summary: "Compte rendu",
  theSummaryCouldNotBeOpened: "Le compte rendu n’a pas pu être affiché.",
  decisionsAndAgreements: "Décisions et accords",
  whatMemoryExtractedFromTheMeeting: "Ce que la mémoire a extrait de la réunion : décisions, tâches, risques et faits. Chacun est une fiche distincte que vous pouvez trouver avec la recherche.",
  noDecisionsOrAgreementsWereFound: "Aucune décision ni aucun accord n’a été trouvé dans la réunion.",
  decisionsCouldNotBeExtracted: "les décisions n’ont pas pu être extraites",
  theseWillAppearWithTheSummary: "Elles apparaîtront avec le compte rendu.",
  transcript: "<tag0/>Transcription",
  aboutThisRecord: "À propos de cette fiche",
  addedToMemory: "Ajoutée à la mémoire",
  visibleToMeetingParticipants: " · visible par les personnes qui participent à la réunion",
  you: (value0: string | number | null | undefined): string => `vous ${value0}`,
  origin: "Origine",
  sourceRecord: "fiche source",
  retryingWillReceiveTheSameRefusal: " · les nouvelles tentatives automatiques sont arrêtées",
  access: "Accès",
  limitedByTheSystemTheRecord: "limité par le système dont la fiche provient",
  recorded: "Enregistrée",
  people: "Personnes",
  recordsInvolvingThisPerson: "Fiches concernant cette personne",
  mentions: "Mentions",
  topics: "Sujets",
  recordsInvolving: "<tag0/>Fiches concernant : {value0}",
  findWithSearch: "<tag0/>Trouver avec la recherche",
  contents: "Contenu",
  p: " p. {value0}",
  extractedFromThisRecord: "Extraits de cette fiche",
  summariesDecisionsAndTasksThatMemory: "Comptes rendus, décisions et tâches que la mémoire a extraits de cette fiche. Chacun est une fiche distincte.",
  original: "Original",
  format: "Format",
  size: "Taille",
  pages: (value0: string | number | null | undefined): string => ` · ${value0} ${pluralOf("fr", Number(value0), { one: "page", other: "pages" })}`,
  kb: "{value0} Ko{value1}{value2}",
  downloadFile: "<tag0/> Télécharger le fichier",
  thisLinkExpiresSoon: "ce lien expire bientôt",
  fileLinkUnavailable: "Lien du fichier indisponible.",
  deleteMeeting: "Supprimer la réunion",
  deleteRecord: "Supprimer la fiche",
  findInMemory: "<tag0/>Trouver dans la mémoire",
  meetingsWithMe: "Mes réunions",
  overview: "<tag0/>Vue d’ensemble",
};

export const participantPickerText: Messages<typeof en.participantPickerText> = {
  retryAfter: (seconds: number | null): string => participantPickerText.tooManySearchesInARow(seconds ? participantPickerText.seconds(seconds) : participantPickerText.aMinute),
  optionCaption: (department: string, login: string, inMemory: boolean): string => [department, login].filter(Boolean).join(" · ") + (inMemory ? "" : participantPickerText.willSeeTheMeetingAfterFirst(people.labelWaiting)),
  insideCaption: (department: string): string => [department, people.inMeeting].filter(Boolean).join(" · "),

  willSeeTheMeetingAfterFirst: (value0: string | number | null | undefined): string => ` · ${value0} : verra la réunion après cette connexion`,
  yourSessionEndedRefreshThePage: "Votre session est terminée : actualisez la page et reconnectez-vous",
  searchDidNotRespondTryAgain: "La recherche n’a pas répondu : réessayez",
  seconds: (value0: string | number | null | undefined): string => `${value0} ${pluralOf("fr", Number(value0), { one: "seconde", other: "secondes" })}`,
  aMinute: "une minute",
  tooManySearchesInARow: (value0: string | number | null | undefined): string => `Trop de recherches consécutives. Patientez ${value0} et continuez à saisir`,
  searchDidNotRespondCheckYour: "La recherche n’a pas répondu : vérifiez votre connexion et réessayez",
  searchingPeopleWhoHaveAccessTo: "Recherche des personnes ayant accès à la mémoire…",
  noMatchesAmongPeopleWithAccess: "Aucun résultat parmi les personnes ayant accès à la mémoire. Vérifiez l’orthographe ou ajoutez votre collègue manuellement ci-dessous.",
  matchingColleagues: "Collègues correspondants",
  showingTheFirst10NarrowYour: "Affichage des 10 premiers résultats : affinez la recherche par nom de famille.",
  adding: "Ajout…",
};

export const participantsBlockText: Messages<typeof en.participantsBlockText> = {
  leftCaption: (dated: boolean): string => participantsBlockText.leftVoluntarily.replace("{value0}", dated ? " · {at}" : ""),
  deletionKept: (dated: boolean): string => participantsBlockText.youAskedToDeleteTheMeeting.replace("{value0}", dated ? " {at}" : ""),
  deletionDeclined: (dated: boolean): string => participantsBlockText.youAskedToDeleteTheMeeting2.replace("{value0}", dated ? " {at}" : ""),

  personCaption: (name: string, you: boolean, gone: boolean): string => name + (you ? participantsBlockText.you : "") + (gone ? ` — ${people.gone}` : ""),
  participantNames: (names: readonly (string | { name: string; you: boolean; gone: boolean })[], more: number): string => (names.length ? names.map(p => typeof p === "string" ? p : participantsBlockText.personCaption(p.name, p.you, p.gone)).join(", ") : people.noParticipants) + (more > 0 ? participantsBlockText.andMore(more) : ""),
  organizerCaption: (name: string, you: boolean): string => `<tag0>${people.organizer} :</tag0> ${participantsBlockText.personCaption(name, you, false)}`,
  participantHeading: "Participants :",
  unresolvedNames: (names: readonly string[]): string => `${people.unresolved} : ${names.join(", ")}.`,
  suggestedPerson: (department: string | null, why: string): string => [department, people.why[why as keyof typeof people.why] ?? null].filter(Boolean).join(" · "),

  colleagueExample: "collegue@example.com",
  you: " (vous)",
  recordsInvolvingThisPerson: "Fiches concernant cette personne",
  andMore: (value0: string | number | null | undefined): string => ` et ${value0} autres`,
  participants: "Participants",
  remove: "Retirer",
  add: "Ajouter",
  leftVoluntarily: "départ volontaire{value0}",
  youAskedToDeleteTheMeeting: "Vous avez demandé la suppression de la réunion <tag0/>. L’équipe d’administration de la mémoire a conservé la réunion{value0} ; vous ne pouvez pas demander de nouveau sa suppression.",
  youAskedToDeleteTheMeeting2: "Vous avez demandé la suppression de la réunion <tag0/>. La personne qui l’organise l’a conservée{value0} ; l’équipe d’administration de la mémoire prendra la décision finale.",
  deletionRequestedTheOrganiserAndMemory: "Suppression demandée <tag0/>. La personne qui organise la réunion et l’équipe d’administration de la mémoire peuvent voir la demande.",
  reasonOptional: "Motif (facultatif)",
  doNotSpecify: "ne pas préciser",
};

export const recheckActionsText: Messages<typeof en.recheckActionsText> = {
  failure: (message: string): string => `${recheckViewText.couldNotPrepare} : ${message}`,

  recordIdIsMissing: "Identifiant de la fiche manquant",
};

export const recheckViewText: Messages<typeof en.recheckViewText> = {
  hiddenByRecheck: "Masquée par la revérification",
  anOpenCheckRecheckHidesRecords: "La revérification des fiches ouvertes les masque aux agents lorsqu’elle détecte des informations que les agents ne doivent pas voir. Les personnes peuvent toujours voir la fiche.",
  hiddenFromAgents: "Masquée aux agents",
  keptHidden: "Maintenue masquée",
  willReturnFromTrashHidden: "Reviendra masquée de la corbeille",
  keepHidden: "Maintenir masquée",
  theRecordWillStayHiddenFrom: "La fiche restera masquée aux agents, et l’équipe d’administration ne la verra plus dans la liste d’examen. Vous pourrez la montrer aux agents plus tard avec le bouton habituel, après un contrôle complet. La maintenir masquée ?",
  youChoseToKeepItHidden: "Vous avez choisi de la maintenir masquée. Vous pouvez la montrer aux agents avec le bouton habituel, après un contrôle complet.",
  recordKeptHidden: "Fiche maintenue masquée",
  couldNotPrepare: "Échec de l’opération",
};

export const recordTrailText: Messages<typeof en.recordTrailText> = {
  backToSearchResults: "Retour aux résultats de la recherche",
  recordLocation: "Emplacement de la fiche",
};

export const showAnywayPanelText: Messages<typeof en.showAnywayPanelText> = {
  iUnderstandTheConsequences: "Je comprends les conséquences",
};

export const transcriptJumpText: Messages<typeof en.transcriptJumpText> = {
  thisPointIsBeyondThePart: "Cet endroit se situe au-delà de la partie de la transcription affichée ici. La page n’affiche que le début d’une longue réunion.",
};

export const whoSeesText: Messages<typeof en.whoSeesText> = {
  peopleWhoCanAccessTheRecord: "les personnes qui ont accès à la fiche et leurs agents IA",
  onlyPeopleWhoCanAccessThe: "uniquement les personnes qui ont accès à la fiche, ici dans le portail",
  whoCanSeeTheRecord: "Qui peut voir la fiche",
  whoCanSeeIt: "Qui peut la voir :",
  why: "Pourquoi",
};
