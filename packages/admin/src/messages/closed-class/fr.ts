// The closed-class texts (open check, show to agents, ownership) in French. Same constants and keys as en.ts.
import type { OpenCheckMark } from "../../lib/types";
import { OPEN_CHECK_FIELD_TITLES, OPEN_CHECK_KIND_TITLES } from "../labels/fr";
import type { Messages } from "../../i18n/core";
import * as en from "./en";
export const text: Messages<typeof en.text> = {
  findingLine: (f: { kind: string; reason: string; field: string; at?: number }, position: boolean): string =>
    f.kind === "never_open" ? text.neverOpenRule(f.reason) : text.looksLikeField(f.reason, OPEN_CHECK_FIELD_TITLES[f.field] ?? f.field, position && typeof f.at === "number" ? text.position(f.at) : ""),
  reasonSummary: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "unchecked">, position: boolean): string => {
    const parts = (mark.findings ?? []).slice(0, 3).map(f => text.findingLine(f, position));
    const more = (mark.findings?.length ?? 0) - parts.length;
    // Keep the remainder with the last finding, before any scan warning.
    if (more > 0) parts[parts.length - 1] += text.andMore(more);
    if (mark.unchecked === "empty_text") parts.push(text.noTextCouldBeExtractedFrom);
    else if (mark.unchecked === "partial_text") parts.push(text.somePagesAreScansAndCould);
    if (!parts.length) parts.push(!mark.unchecked && (mark.kinds ?? []).includes("unchecked") ? text.theCheckCouldNotBeCompleted : (mark.kinds ?? []).map(k => OPEN_CHECK_KIND_TITLES[k] ?? k).join(", ") || text.aCheckFinding);
    return parts.join("; ");
  },
  checkLead: (source: string | null, origin: string | null, personal: boolean, space: string | null): string => {
    const where = personal ? text.toYourPersonalSpace : space ? text.toTheSpace(space) : text.toThisSpace;
    return source === "upload" ? text.youUploadedThisFileButThe(where) : source === "agent"
      ? origin === "human" ? text.youSavedThisRecordButThe(where) : text.yourAiAgentSavedThisRecord(where)
      : text.thisRecordWasSavedButThe(where);
  },
  wordAdvice: (offered: boolean): string => offered ? text.ifAgentsNeedThisTellYour(text.makeAvailableToAgents, text.allFindingsOfTheseKindsIn) : text.ifAgentsNeedThisTellYour2(text.allFindingsOfTheseKindsIn),
  consentAdvice: (): string => text.ifAgentsNeedThisSelectMemory(text.makeAvailableToAgents),
  openConfirmation: (): string => text.showTheRecordToAgents(CLOSED_CLASS_TEXT.openClassWarning),
  hideUndo: (): string => text.youCanShowItAgainHere(ACCESS_ACTION.show),
  disabledAdvice: (): string => text.theAdministratorHasDisabledMakeAvailable(text.asANewNoteOrUpload),
  reopenAdvice: (): string => text.thisRecordWasPreviouslyShownTo(text.makeAvailableToAgents),
  neverAdvice: (reasons: string): string => text.thisRecordCannotBeShownTo(reasons, text.asANewNoteOrUpload),
  sensitiveAdvice: (): string => text.passportDetailsSnilsAndBankCard(text.asANewNoteOrUpload),
  noWriteAdvice: (space: string | null): string => text.youCanNoLongerChangeRecords(space ? text.inTheSpace(space) : text.inThisSpace),
  orgAdvice: (): string => text.recordsWithThisFindingCannotBe,
  disabledGateAdvice: (projects: boolean): string => projects ? text.theAdministratorHasDisabledMakeAvailable3 : text.theAdministratorHasDisabledMakeAvailable2,
  ownerChange: (previous: string | null, department: boolean): string => [text.theNewOwnerManagesMembershipAnd, previous ? text.thePreviousOwnerWillRemainA(previous) : "", department ? text.theOrgTableAlsoSetsThe : ""].filter(Boolean).join(" "),
  keptReasons: (reasons: readonly string[]): string => !reasons.length ? text.informationThatIsUsuallyHiddenFrom : reasons.length === 1 ? reasons[0]! : text.and(reasons.slice(0, -1).join(", "), reasons[reasons.length - 1]),
  keptWhy: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">): string => {
    const found = (mark.findings ?? []).filter(f => f.kind !== "never_open"), reasons = [...new Set(found.map(f => f.reason))];
    const inText = mark.via === "convert" && mark.unchecked !== "empty_text" && found.length > 0 && found.every(f => f.field === "text");
    const unread = mark.unchecked === "empty_text" ? text.noTextCouldBeExtractedFrom : mark.unchecked || mark.kinds?.includes("unchecked") ? text.somePagesAreScansAndCould : null;
    const parts = reasons.length || !unread ? [`le contrôle a détecté ${text.keptReasons(reasons)}${inText ? " dans le texte" : ""}`] : [];
    if (unread) parts.push(unread);
    return parts.join("; ");
  },
  keptUpload: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">, kind: string | null, name: string | null): string => text.fileSavedButAgentsCannotSee(text.keptWhy(mark), text.peopleIn(kind, name)),
  keptNotice: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">, kind: string | null, name: string | null): string => {
    const why = text.keptWhy(mark);
    return text.peopleCanSeeItAsUsual(why.charAt(0).toUpperCase() + why.slice(1), text.peopleIn(kind, name));
  },

  peopleIn: (kind: string | null, name: string | null): string => `${kind === "team" ? "dans l’équipe" : kind === "project" ? "dans le projet" : "dans l’espace"}${name ? ` « ${name} »` : ""}`,

  ifARecordIsClosedAn: "Si une fiche est fermée, un agent IA muni d’une clé personnelle n’y a pas accès et elle n’apparaît pas ici. Une personne qui y a accès peut la lire dans le portail avec son propre compte ; la personne propriétaire de la fiche peut la montrer aux agents.",
  showTheRecordToAgents: (value0: string | number | null | undefined): string => `Montrer la fiche aux agents ? ${value0}`,
  thisRecordIsPartOfThe: "Cette fiche fait partie de la fiche source et ne peut être masquée aux agents qu’avec elle.",
  thisRecordIsPartOfThe2: "Cette fiche fait partie de la fiche source et ne peut être montrée aux agents qu’avec elle.",
  neverOpenRule: (value0: string | number | null | undefined): string => `règle « ne jamais ouvrir » : ${value0}`,
  position: (value0: string | number | null | undefined): string => `, position ${value0}`,
  looksLikeField: (value0: string | number | null | undefined, value1: string | number | null | undefined, value2: string | number | null | undefined): string => `ressemble à : ${value0} (champ « ${value1} »${value2})`,
  toTheSpace: (value0: string | number | null | undefined): string => `dans l’espace « ${value0} »`,
  toThisSpace: "dans cet espace",
  toYourPersonalSpace: "dans votre espace personnel",
  youUploadedThisFileButThe: (value0: string | number | null | undefined): string => `Vous avez importé ce fichier ${value0}, mais le contrôle a détecté`,
  youSavedThisRecordButThe: (value0: string | number | null | undefined): string => `Vous avez enregistré cette fiche ${value0}, mais le contrôle a détecté`,
  yourAiAgentSavedThisRecord: (value0: string | number | null | undefined): string => `Votre agent IA a enregistré cette fiche ${value0}, mais le contrôle a détecté`,
  thisRecordWasSavedButThe: (value0: string | number | null | undefined): string => `Cette fiche a été enregistrée ${value0}, mais le contrôle a détecté`,
  andMore: (value0: string | number | null | undefined): string => ` et ${value0} autres`,
  noTextCouldBeExtractedFrom: "aucun texte n’a pu être extrait du fichier : il n’y a rien à contrôler",
  somePagesAreScansAndCould: "le document n’a pas pu être contrôlé en entier",
  aCheckFinding: "une détection du contrôle",
  theCheckCouldNotBeCompleted: "le contrôle n’a pas pu être mené à terme",
  disabledNoFindingsAdvice: "L’équipe d’administration a désactivé « Rendre accessible aux agents ». Si les agents en ont besoin, enregistrez ce dont ils ont besoin dans une nouvelle note.",
  noFindingConsentAdvice: "Si les agents en ont besoin, sélectionnez « Rendre accessible aux agents ».",
  noFindingOpenAdvice: "Sélectionnez « Rendre accessible aux agents » pour voir ce qui peut être fait.",
  noFindingScope: "Uniquement cette fiche dans son état actuel : le texte extrait que la mémoire a contrôlé. La mémoire redemandera votre consentement si cette fiche ou les fiches qui en sont extraites changent, si un collègue ajoute une annotation, si la fiche est déplacée ou placée dans un autre espace, ou si quelqu’un reçoit un accès distinct. Les éléments détectés plus tard ne seront pas montrés aux agents.",
  noFindingAck: "J’ai créé la fiche et je comprends que les agents verront le texte extrait contrôlé par la mémoire",
  ifAgentsNeedThisTellYour: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Si les agents en ont besoin, dites à votre agent « montrer la fiche aux agents » ou sélectionnez « ${value0} » ici. Votre consentement couvrira ${value1}.`,
  ifAgentsNeedThisTellYour2: (value0: string | number | null | undefined): string => `Si les agents en ont besoin, dites à votre agent « montrer la fiche aux agents ». Votre consentement couvrira ${value0}.`,
  ifAgentsNeedThisSelectMemory: (value0: string | number | null | undefined): string => `Si les agents en ont besoin, sélectionnez « ${value0} ».`,
  thisCannotBeShownEvenWith: "Cela ne peut pas être montré, même avec votre consentement. Retirez-le et enregistrez une nouvelle fiche.",
  noReadableTextAdvice: "Vous pouvez importer à la place un PDF dont le texte peut être sélectionné et copié ; si les pages sont des images, leur lecture nécessite un convertisseur de documents qui reconnaît le texte.",
  asANewNoteOrUpload: "créez une nouvelle note, ou importez de nouveau un fichier corrigé (modifier cette fiche n’y changera rien : la mémoire contrôle aussi ses versions antérieures)",
  theAdministratorHasDisabledMakeAvailable: (value0: string | number | null | undefined): string => `L’équipe d’administration a désactivé « Rendre accessible aux agents ». Si les agents en ont besoin, enregistrez ce dont ils ont besoin sans les éléments détectés : ${value0}.`,
  allFindingsOfTheseKindsIn: "tous les éléments détectés de ces types dans la fiche et dans les fiches qui en sont extraites, dans leur état actuel",
  theUsualShowToAgentsAction: "Sélectionnez « Rendre accessible aux agents ».",
  showToAgentsWillCheckThe: "« Montrer aux agents » contrôlera de nouveau la fiche et refusera si le contrôle détecte encore quelque chose ou ne peut pas la contrôler en entier.",
  makeAvailableToAgents: "Rendre accessible aux agents",
  thisRecordWasPreviouslyShownTo: (value0: string | number | null | undefined): string => `Cette fiche a déjà été montrée aux agents, puis masquée. Pour la montrer de nouveau, sélectionnez « ${value0} ».`,
  showTheRecordToAgents2: "Montrer la fiche aux agents ?",
  aiAgentsOfEveryoneWhoCan2: "Les agents IA de toutes les personnes qui peuvent voir cette fiche, comme Claude Code ou Codex, pourront la lire. Ces agents utilisent des modèles cloud externes : le texte de la fiche sera donc envoyé hors de votre entreprise.",
  youCanHideTheRecordFrom: "Vous pourrez masquer de nouveau la fiche aux agents, mais ils conserveront ce qu’ils ont déjà lu.",
  iUnderstandTheConsequences: "Je comprends les conséquences",
  assignANewSpaceOwner: "Désigner une nouvelle personne propriétaire de l’espace ?",
  theyWillBeAbleToDelete: "Cette personne pourra supprimer et déplacer les fiches de l’espace et modifier ses membres. L’ancienne personne propriétaire restera membre.",
  youCanChangeTheOwnerAgain: "Vous pourrez de nouveau changer la personne propriétaire ici.",
  assign: "Désigner",
  makeTheOwnerOf: (value0: string | number | null | undefined): string => `Désigner {} comme propriétaire de « ${value0} » ?`,
  theNewOwnerManagesMembershipAnd: "La nouvelle personne propriétaire gère les membres et peut déplacer et supprimer les fiches de l’espace.",
  thePreviousOwnerWillRemainA: (value0: string | number | null | undefined): string => `L’ancienne personne propriétaire, ${value0}, restera membre avec accès en lecture et en écriture.`,
  theOrgTableAlsoSetsThe: "L’organigramme définit aussi la personne propriétaire d’un espace de département et peut la changer lors du prochain import.",
  applyMembershipChanges: "Appliquer les modifications des membres ?",
  addedMembersWillImmediatelySeeSpace: "Les membres ajoutés verront aussitôt les fiches de l’espace ; les membres retirés perdront l’accès.",
  youCanChangeMembershipAgainHere: "Vous pourrez modifier de nouveau les membres ici, mais vous ne pourrez pas reprendre ce que les membres ajoutés ont déjà lu.",
  apply: "Appliquer",
  agentsWillImmediatelyStopFindingAnd2: "Les agents cesseront aussitôt de trouver et de lire la fiche. Ils conserveront ce qu’ils ont déjà lu.",
  hideTheRecordFromAgents2: "Masquer la fiche aux agents ?",
  youCanShowItAgainHere: (value0: string | number | null | undefined): string => `Vous pourrez la montrer de nouveau ici en sélectionnant « ${value0} ».`,
  makeAvailableToAgents2: "Rendre la fiche accessible aux agents ?",
  theCheckFoundInformationInThe: "Le contrôle a détecté dans la fiche des informations normalement masquées aux agents IA.",
  inTheRecordItself: "dans la fiche elle-même",
  inRecordsExtractedFromIt: "dans les fiches qui en sont extraites",
  agentsWillAlsoSeeColleaguesAnnotations: (value0: string | number | null | undefined): string => `Les agents verront aussi les annotations des collègues sur cette fiche : ${value0}.`,
  yourAiAgentsSuchAsClaude: "Vos agents IA, comme Claude Code ou Codex, connectés avec votre clé.",
  agentsUseExternalCloudModelsSo: "Les agents utilisent des modèles cloud externes : le texte de la fiche sera donc envoyé hors de votre entreprise.",
  onlyThisRecordAsItIs: "Uniquement cette fiche dans son état actuel, et uniquement les types d’informations listés ci-dessus, où qu’ils apparaissent dans la fiche. La mémoire redemandera votre consentement si cette fiche ou les fiches qui en sont extraites changent, si un collègue ajoute une annotation, si la fiche est déplacée ou placée dans un autre espace, ou si quelqu’un reçoit un accès distinct. Les éléments détectés plus tard ne seront pas montrés aux agents.",
  theCountShowsHowManyPlaces: "Le nombre indique dans combien d’endroits de la fiche (titre, résumé, texte, fichier et fiches extraites) l’élément a été détecté. Le résumé est un endroit à part, même s’il reprend le début du texte : les agents le voient dans les résultats de recherche. Un endroit peut contenir plusieurs occurrences de cette information, et les agents les verront toutes.",
  theFileContainsScannedPagesAgents: "Le document n’a pas pu être contrôlé en entier. Les agents ne recevront que le texte extrait et contrôlé par la mémoire. Le fichier lui-même restera visible uniquement par les personnes.",
  iAmTheRecordAuthorAnd: "J’ai créé la fiche et je comprends que les agents verront les informations détectées par le contrôle",
  keepHidden: "Garder masquée",
  ifThisPageHasBeenOpen: "Si cette page est ouverte depuis plus de 15 minutes, actualisez-la pour que la mémoire puisse contrôler de nouveau la fiche.",
  thisRecordCannotBeShownTo: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Cette fiche ne peut pas être montrée aux agents, même avec votre consentement, car elle contient ${value0}. Si les agents en ont besoin, enregistrez ce dont ils ont besoin sans cela : ${value1}.`,
  passportDetailsSnilsAndBankCard: (value0: string | number | null | undefined): string => `Les données de passeport, les numéros d’identification nationaux et les numéros de carte bancaire ne peuvent être montrés aux agents que dans votre espace personnel, quand personne d’autre ne le voit. Les autres informations peuvent l’être : enregistrez-les sans ces données : ${value0}.`,
  noTextWasFoundInThe: "Ce document ne peut pas être montré aux agents : aucun texte lisible n’a été obtenu à partir de lui ou d’une version antérieure.",
  theRecordAndItsEditHistory: "La fiche et son historique de modifications sont trop volumineux pour être contrôlés en entier. Enregistrez ce dont les agents ont besoin dans une nouvelle note.",
  theAdministratorHasDisabledShowingScans: "Ce document ne peut pas être montré aux agents : une version antérieure n’a pas pu être contrôlée en entier, ou l’équipe d’administration a désactivé l’affichage sous forme de texte des documents qui n’ont pas pu être contrôlés en entier.",
  inTheSpace: (value0: string | number | null | undefined): string => `dans l’espace « ${value0} »`,
  inThisSpace: "dans cet espace",
  youCanNoLongerChangeRecords: (value0: string | number | null | undefined): string => `Vous ne pouvez plus modifier de fiches ${value0} : cette fiche ne peut donc pas être montrée aux agents.`,
  recordsWithThisFindingCannotBe: "Une fiche de « Connaissances de l’entreprise » ne peut pas être montrée aux agents de cette façon. Enregistrez ce dont les agents ont besoin dans une nouvelle note.",
  thisRecordIsPlacedInCompany: "Cette fiche est placée dans « Connaissances de l’entreprise » : elle ne peut pas être montrée aux agents de cette façon.",
  someRecordsExtractedFromThisRecord: "Certaines fiches extraites de cette fiche sont dans un autre espace : elles ne peuvent donc pas toutes être montrées ensemble.",
  meetingsAndRecordsDerivedFromThem: "Les réunions et les fiches qui en dérivent ne peuvent pas être montrées ainsi. C’est aussi le cas des fiches dont la source a été supprimée ou dont le lien vers la source est incomplet : la mémoire ne peut pas vérifier si elles viennent d’une réunion.",
  theAdministratorHasDisabledMakeAvailable2: "L’équipe d’administration a désactivé « Rendre accessible aux agents ». Enregistrez ce dont les agents ont besoin dans une nouvelle note. Vous pouvez aussi contacter l’équipe d’administration.",
  theAdministratorHasDisabledMakeAvailable3: "L’équipe d’administration a désactivé « Rendre accessible aux agents » dans les équipes et les projets. Enregistrez ce dont les agents ont besoin dans une nouvelle note. Vous pouvez aussi contacter l’équipe d’administration.",
  theRecordCouldNotBeChecked: "La fiche n’a pas pu être contrôlée pour le moment. Réessayez dans une minute.",
  theFileIsStillBeingProcessed: "Le fichier est encore en cours de traitement. Rouvrez cette page quand le traitement sera terminé.",
  theRecordCouldNotBeChecked2: "La fiche n’a pas pu être contrôlée. Actualisez la page dans une minute.",
  onlyTheRecordAuthorCanMake: "Seule la personne qui a créé la fiche peut la rendre accessible aux agents.",
  agentsSeeOnlyRecognisedTextThey: "Les agents ne voient que le texte extrait ; ils ne reçoivent pas le fichier lui-même.",
  saveAsANewNote: "Enregistrer comme nouvelle note",
  uploadAgain: "Importer de nouveau",
  informationThatIsUsuallyHiddenFrom: "des informations normalement masquées aux agents IA",
  and: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} et ${value1}`,
  inTheText: " dans le texte",
  theCheckFound: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `le contrôle a détecté${value0} ${value1}`,
  fileSavedButAgentsCannotSee: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Fichier enregistré, mais les agents ne peuvent pas encore le voir : ${value0}. Les personnes ${value1} peuvent le voir comme d’habitude.`,
  fileSavedAgentsCannotSeeIt: "Fichier enregistré. Les agents ne peuvent pas encore le voir",
  peopleCanSeeItAsUsual: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0}. Les personnes ${value1} peuvent le voir comme d’habitude.`,
};
export const CLOSED_CLASS_TEXT: Messages<typeof en.CLOSED_CLASS_TEXT> = {
  "closedClassLine": "Cette fiche est fermée : seules les personnes peuvent la lire ici, dans le portail, et chaque ouverture est consignée. Votre agent IA ne peut pas la lire tant que vous ne l’avez pas montrée aux agents.",
  "closedSessionLine": "Vous pouvez lire ici, dans le portail, les fiches fermées grâce à votre rôle dans l’espace ou en tant que personne qui participe à la réunion. Chaque ouverture d’une fiche fermée est enregistrée dans le journal d’audit, visible dans « Mon activité ». Les fiches fermées ne sont jamais envoyées aux agents IA. Pour que les agents puissent lire votre fiche, montrez-la aux agents.",
  "closedSpaceNotice": "Seules les fiches ouvertes apparaissent ici : c’est ce que voit un agent IA muni d’une clé personnelle. Les personnes peuvent lire les fiches fermées dans le portail en se connectant avec leur propre compte.",
  "closedHiddenLabel": "fiches fermées masquées",
  "closedHiddenHint": "Seules les fiches ouvertes apparaissent ici, comme pour un agent IA muni d’une clé personnelle. Les fiches fermées n’affichent que leur date et leur numéro, sans titre ni texte.",
  "closedHiddenActions": "Vous pouvez montrer votre fiche masquée aux agents ou la mettre dans la corbeille sans la lire : les deux actions utilisent le numéro de la fiche. Vous ne pouvez la montrer aux agents qu’ici, dans le portail, et vous ne pouvez pas reprendre ce que les agents ont déjà lu.",
  "openClassWarning": "Les agents IA de toutes les personnes qui peuvent voir cet espace, comme Claude Code ou Codex, pourront lire la fiche. Ces agents utilisent des modèles cloud externes : le texte de la fiche sera donc envoyé hors de votre entreprise. Vous pourrez masquer de nouveau la fiche aux agents, mais ils conserveront ce qu’ils ont déjà lu.",
  "openClassLead": "Vous ne pouvez pas reprendre ce que les agents ont déjà lu.",
  "openSpaceWarning": "Les agents IA de tous les membres, comme Claude Code ou Codex, peuvent lire les fiches d’un espace ouvert. Ces agents utilisent des modèles cloud externes : le texte des fiches quitte donc votre entreprise. Les agents voient aussi le nom, la description et l’adresse de l’espace ; l’adresse apparaît dans les fichiers du dépôt (CLAUDE.md, AGENTS.md). Les trois sont donc contrôlés comme les fiches ouvertes. Si des fiches ne doivent pas être envoyées à des modèles cloud, choisissez un espace fermé.",
  "repoClosedWarning": "Les agents IA des membres peuvent écrire ici, mais ne peuvent relire aucune fiche, pas même les leurs. Les agents qui travaillent dans le dépôt ont besoin d’un espace ouvert pour utiliser la mémoire du projet.",
  "repoReaderWarning": "Vous avez ici un accès en lecture seule. Votre agent IA peut lire cet espace, mais pas y écrire.",
  "closeClassWarning": "Les agents cesseront aussitôt de trouver et de lire la fiche. La fiche et son fichier d’origine passeront ensuite dans le stockage fermé. Les agents qui ont déjà lu la fiche en ont peut-être gardé une copie : masquer n’agit que sur les accès futurs.",
  "closeClassConfirm": "Masquer la fiche aux agents ? Les agents cesseront aussitôt de trouver et de lire la fiche. La fiche et son fichier d’origine passeront ensuite dans le stockage fermé. Les agents qui ont déjà lu la fiche en ont peut-être gardé une copie : masquer n’agit que sur les accès futurs.",
  "closedExplainTitle": "Pourquoi certaines fiches sont masquées",
  "showAnywayOpen": "La fiche est déjà visible par les agents.",
  "showAnywayInProgress": "La fiche est en cours de masquage ou de mise à disposition des agents. Actualisez la page dans une minute.",
  "showAnywayClosing": "La fiche est en cours de masquage. Attendez une minute et réessayez.",
  "showAnywayDone": "Terminé : la fiche est en cours de mise à disposition des agents. Ils pourront la lire dans quelques secondes. Vous pouvez la masquer de nouveau ici.",
  "showAnywayBecoming": "La fiche devient visible par les agents. Cela prendra quelques secondes.",
  "showAnywayRefused": "La fiche n’a pas été montrée aux agents, car quelque chose a changé pendant l’opération. Ouvrez-la et vérifiez de nouveau. Voir « Mon activité » pour les détails.",
  "showAnywayLook": "Voir ce que le contrôle a détecté",
  "uploadKeptAgain": "Ce fichier est déjà importé ici et masqué aux agents.",
  "uploadKeptLink": "Examiner et montrer aux agents"
} as const;
export const ACCESS_ACTION: Messages<typeof en.ACCESS_ACTION> = {
  "show": "Montrer aux agents",
  "hide": "Masquer aux agents",
  "title": "Accès des agents IA",
  "more": "Détails"
} as const;
export const SHOW_AGENTS_LINES: Messages<typeof en.SHOW_AGENTS_LINES> = [
  [
    "Pourquoi",
    "Les agents IA trouveront la fiche et s’en serviront pour répondre à vos questions et à celles des collègues qui peuvent la voir."
  ],
  [
    "Qui la verra",
    "Les agents IA de toutes les personnes qui peuvent voir la fiche, comme Claude Code ou Codex."
  ],
  [
    "Ce qui quitte votre entreprise",
    "Les agents utilisent des modèles cloud externes : le texte de la fiche sera envoyé hors de votre entreprise, et vous ne pourrez pas reprendre ce qu’ils auront déjà lu."
  ]
] as const;
export const SHOW_ANYWAY_LINES: Messages<typeof en.SHOW_ANYWAY_LINES> = {
  "found": "Ce que le contrôle a détecté",
  "who": "Qui la verra",
  "undo": "Peut-on l’annuler ?",
  "scope": "Ce que couvre votre consentement"
} as const;
export const SHOW_ANYWAY_STALE: Messages<typeof en.SHOW_ANYWAY_STALE> = {
  "changed": "La fiche a changé pendant que cette page était ouverte. Examinez de nouveau les éléments détectés.",
  "more_found": "Le contrôle a détecté du nouveau dans la fiche. Examinez de nouveau les éléments détectés.",
  "audience": "Le public de la fiche a changé. Examinez de nouveau qui la verra.",
  "expired": "Cette page est restée ouverte trop longtemps. La mémoire a contrôlé de nouveau la fiche ; examinez-la de nouveau.",
  "consent_required": "Cette page n’est plus à jour. Actualisez-la et confirmez de nouveau.",
  "consent_invalid": "Cette page n’est plus à jour. Actualisez-la et confirmez de nouveau."
};
