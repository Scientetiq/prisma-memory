// French workspace texts (plain-language). Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { pluralOf } from "../../i18n/core";
import { dates } from "../common/fr";
import { formatCount } from "../../i18n/format";
import { productName } from "../../i18n/brand";

const capitalize = (s: string): string => s ? s[0]!.toUpperCase() + s.slice(1) : s;
const dayWords = (day: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return day;
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? dates.dayMonth(Number(m[3]), month) : `${Number(m[3])} ${m[2]}`;
};
const WEEKDAY_GEN = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"] as const;

export const SECTION_GROUPS: Messages<typeof en.SECTION_GROUPS> = { owner: "Pour les propriétaires", personal: "Pour moi", service: "Outils" };

export const SECTION_HINTS: Messages<typeof en.SECTION_HINTS> = {
    plans: "Plans de modifications proposés par vous et par les agents pour de nombreuses fiches. Rien ne change sans votre accord",
    corrections: "Vos propositions de correction de fiches et les propositions de vos collègues pour vos fiches",
    connect: "Connecter un nouvel agent IA : Claude Code, Codex, Cursor",
    connectOutside: "Connecter un agent IA : Claude Code, Codex, Cursor ou, depuis l’extérieur, Claude, ChatGPT et d’autres",
    keys: "Agents connectés et leurs clés : dates d’expiration et déconnexion",
    trash: "Fiches supprimées : restaurer ou supprimer définitivement",
    custody: "Fiches personnelles de collègues partis, qui vous sont confiées",
    profile: "Votre travail du moment et votre façon de travailler, pour vos agents et vos collègues",
    consents: "Services de l’entreprise autorisés à rechercher et à lire dans la mémoire en votre nom",
    agentView: "Ce que vos agents IA peuvent trouver dans la mémoire, et comment leur en montrer davantage",
};

export const OVERVIEW_WHAT: Messages<typeof en.OVERVIEW_WHAT> = {
    get summary(): string { return `${productName()} et agent IA : de quoi s’agit-il ?`; },
    get text(): string { return `${productName()} : toutes les connaissances de l’entreprise au même endroit, avec des documents, des notes, des réunions et des décisions. Un agent IA est un assistant comme Claude Code, Codex ou Cursor. Connectez-le pour trouver ce dont vous avez besoin et enregistrer de nouvelles fiches. Il ne voit que ce que vous voyez.`; },
};

export const PLAIN: Messages<typeof en.PLAIN> = {
    addHere: "Importer ou rédiger",
    emptySelectionText: "Rien ici pour l’instant : aucune fiche liée n’est visible pour vous.",
    newRecordsPlain: "nouvelles fiches",
    newRecordsHelp: "Voici comment sont enregistrées les nouvelles fiches de cet espace. Les fiches existantes ne changent pas. Vous pouvez masquer une de vos fiches aux agents depuis sa page.",
    findSubmit: "Trouver",
    openPlain: "visible par les membres de l’espace et leurs agents IA",
    closedPlain: "visible uniquement par les personnes, ici dans le portail ; jamais transmise aux agents IA",
};

export const RECORD_TYPE_FOLDERS: Messages<typeof en.RECORD_TYPE_FOLDERS> = {
    document: "Documents", transcript: "Réunions", event: "Décisions et tâches", summary: "Comptes rendus de réunion", profile: "Profils des collègues", note: "Notes",
};

export const EVENT_KIND_FOLDERS: Messages<typeof en.EVENT_KIND_FOLDERS> = { decision: "Décisions", action: "Tâches", question_risk: "Risques et questions", fact: "Faits" };

export const ACCESS_PLAIN: Messages<typeof en.ACCESS_PLAIN> = { open: "visible par les agents", closed: "personnes uniquement" };

export const NEW_RECORDS_TAG: Messages<typeof en.NEW_RECORDS_TAG> = { open: "Les nouvelles fiches sont aussi visibles par les agents IA", closed: "Les nouvelles fiches sont réservées aux personnes, sans agents" };

export const CLASS_CHOICE: Messages<typeof en.CLASS_CHOICE> = {
    open: { title: "Membres et leurs agents IA", hint: "Les agents lisent les fiches du projet et enregistrent des décisions." },
    closed: { title: "Personnes uniquement, sans agents", hint: "Les agents peuvent écrire ici, mais pas lire." },
};

export const CLASS_PLAIN: Messages<typeof en.CLASS_PLAIN> = { open: "ouverte = visible par les agents IA", closed: "fermée = personnes uniquement" };

export const ACCESS_PAST_PLAIN: Messages<typeof en.ACCESS_PAST_PLAIN> = { open: "visible par les agents IA avant la suppression", closed: "visible uniquement par les personnes avant la suppression" };

export const MOVING_PLAIN: Messages<typeof en.MOVING_PLAIN> = {
    lead: "Déplacement de la fiche",
    wait: "cette page s’actualisera automatiquement dans quelques secondes.",
    slow: "cela prend plus de temps que d’habitude. Actualisez la page un peu plus tard.",
    refresh: "Actualiser",
    refreshing: "Actualisation…",
};

export const NOTEBOOK_PLAIN: Messages<typeof en.NOTEBOOK_PLAIN> = {
    hide: "Masquer les nouvelles fiches des agents",
    show: "Afficher les nouvelles fiches des agents",
    hideConfirm: "Masquer les nouvelles fiches des agents dans votre espace personnel ? Les nouvelles notes et les nouveaux documents de vos agents IA seront fermés. Un agent doté d’une clé personnelle ne pourra pas les lire, pas même les siens. Les fiches existantes ne changent pas.",
};

export const ACCESS_EXPLAIN: Messages<typeof en.ACCESS_EXPLAIN> = {
    open: "Fiche ouverte : visible dans la recherche et dans les réponses pour les personnes qui y ont accès et pour leurs agents IA.",
    closed: "Fiche fermée : visible uniquement par les personnes, ici dans le portail. Elle n’est jamais transmise aux agents IA.",
};

export const CONNECT_PLAIN: Messages<typeof en.CONNECT_PLAIN> = {
    title: "Connecter un agent",
    waiting: "En attente de la première requête de l’agent…",
};

export const KEYS_PLAIN: Messages<typeof en.KEYS_PLAIN> = {
    revoke: "Révoquer",
    revokeConfirm: (label: string): string => `Révoquer la clé « ${label} » ? L’agent sur cet ordinateur perdra aussitôt l’accès à la mémoire. Cette action est irréversible ; il faudra une nouvelle clé.`,
    script: "C’est un script",
    scriptConfirm: (label: string): string => `Marquer la clé « ${label} » comme clé d’un script ou d’une application locale ? Ses nouvelles fiches dans votre espace personnel seront fermées. Cette action est irréversible ; il faudra une nouvelle clé.`,
    scriptHint: "Choisissez « C’est un script » si la clé est utilisée par un script ou une application locale plutôt que par un agent dans le cloud. Ses nouvelles fiches dans votre espace personnel seront fermées. Cette action est irréversible.",
    more: "Plus",
    noLabel: (program: string, day: string): string => `${program}, générée : ${day}`,
    connected: "connectée",
    waiting: "en attente de la première requête",
    revoked: "révoquée",
    expired: "expirée",
    connectMore: "Connecter un autre agent",
    itSection: "Pour l’équipe informatique : clé de script et commandes prêtes à l’emploi",
    lead: "Vos clés d’agents IA et vos sessions du portail. Révoquez une clé à tout moment ; vos autres agents continueront de fonctionner.",
    sessionEnd: "Fermer la session",
    sessionEndConfirm: "Fermer cette session ? Vous devrez vous reconnecter sur cet appareil.",
    lastSeen: "dernière requête",
    thisSession: "cette session",
};

export const RETURN_PERSONAL: Messages<typeof en.RETURN_PERSONAL> = {
    button: "Remettre dans l’espace personnel",
    confirm: "Remettre la fiche dans votre espace personnel ? Les collègues ne la verront plus",
    explain: (where: string | null) => `Les collègues perdront aussitôt l’accès à cette fiche${where ? ` dans « ${where} »` : ""}, dans la recherche comme dans les réponses de leurs agents IA. Les comptes rendus, les décisions et les versions précédentes reviendront avec elle. Ce qui a déjà été lu ne peut pas être repris.`,
    explainDerived: (where: string | null) => `Seule cette fiche reviendra. Les collègues perdront aussitôt l’accès à celle-ci${where ? ` dans « ${where} »` : ""}, dans la recherche comme dans les réponses de leurs agents IA. La fiche source dont elle est issue reste où elle est. Ce qui a déjà été lu ne peut pas être repris.`,
    parentLink: "Fiche source",
    parentHint: " : remettez-la aussi dans votre espace personnel si les collègues ne doivent plus la voir. Les comptes rendus et les décisions reviendront avec elle.",
    participants: "Les personnes qui participent à la réunion conserveront leur accès.",
    agents: "Vos agents IA peuvent toujours la voir.",
    versions: "Versions précédentes",
    versionsHint: "Une version précédente a peut-être été déplacée séparément vers « Connaissances de l’entreprise », une équipe ou un projet. Ce bouton remet toutes les versions, les comptes rendus et les décisions dans votre espace personnel. S’ils y sont déjà, rien ne change.",
    versionsConfirm: "Remettre les versions précédentes, les comptes rendus et les décisions dans votre espace personnel ?",
    done: "Fiche remise dans votre espace personnel",
    already: "La fiche est déjà dans votre espace personnel",
    parentLeft: "La fiche source est restée où elle était et reste visible par les collègues. Pour la retirer aussi, ouvrez la fiche source et choisissez « Remettre dans l’espace personnel »",
    card: "L’annuaire de l’entreprise tient à jour les profils des collègues ; ils ne peuvent pas être déplacés",
    failed: "Remise impossible",
};

export const DERIVED_PLAIN: Messages<typeof en.DERIVED_PLAIN> = {
    promoteWarning: (name: string | null): string => `Cette fiche reformule d’autres fiches. Si vous la déplacez${name ? ` dans « ${name} »` : ""}, des personnes qui ne voient pas ses sources la verront aussi. Ce qui a déjà été lu ne peut pas être repris.`,
    confirm: "Je comprends que des personnes qui ne voient pas les sources verront cette fiche",
    tick: "Pour la déplacer malgré tout, cochez « Je comprends… » et choisissez de nouveau « Déplacer ».",
    unreadable: "Seule une personne qui voit toutes les sources peut montrer cette fiche à un public plus large.",
    basisMissing: "Certaines sources ont été supprimées ou leurs liens n’ont pas été enregistrés. Ne déplacez cette fiche que si vous avez la certitude qu’elle peut être montrée aux nouvelles personnes qui la liront.",
    after: "Partagée au-delà du public des sources. C’était votre décision, consignée dans « Mon activité ».",
    openLine: "Cette fiche reformule d’autres fiches. L’ouvrir aux agents permet aux agents IA des membres de la lire.",
    activity: "partagée au-delà du public des sources, avec l’accord d’une personne",
    refused: "Cette fiche reformule d’autres fiches. Les personnes de cet espace la verraient sans avoir accès à ses sources. Enregistrez-la là où tout le monde voit les sources, ou dans votre espace personnel.",
};

export const BASED_ON_PLAIN: Messages<typeof en.BASED_ON_PLAIN> = {
    title: "Fondée sur",
    sources: "Reformulation faite par un agent, à partir de ces fiches :",
    hidden: "Reformulation faite par un agent. Vous n’avez pas accès à ses fiches sources.",
    echo: "Cela semble reformuler une fiche :",
    advice: "Reportez-vous aux fiches sources plutôt qu’à la reformulation.",
    untitled: "Sans titre",
};

export const HANDOVER_PLAIN: Messages<typeof en.HANDOVER_PLAIN> = {
    title: "Transmettre au projet",
    explain: "Crée dans le projet une fiche distincte avec cette décision. La réunion reste telle quelle : les membres du projet ne verront ni sa transcription ni ses autres décisions.",
    project: "Projet",
    choose: "Suivant",
    titleField: "Titre",
    textField: "Texte pour le projet",
    textHint: "Relisez le texte. Retirez tout ce qui doit rester dans la réunion : numéros de téléphone, montants, numéros de contrat et noms de personnes que le projet ne concerne pas.",
    wider: (name: string, open: boolean): string => `Cette décision sera visible par tous les membres du projet « ${name} », y compris les personnes qui n’étaient pas à la réunion, ${open ? "ainsi que par leurs agents IA" : "mais pas par leurs agents IA"}. Ce qui a déjà été lu ne peut pas être repris.`,
    notWider: (name: string): string => `Les membres du projet « ${name} » ont déjà accès à cette réunion. La fiche apparaîtra aussi dans le projet.`,
    already: (name: string, day: string): string => `Cette décision a déjà été transmise à « ${name} » (${day}). Vous pouvez la transmettre de nouveau ou ouvrir la fiche précédente.`,
    confirm: "J’ai lu la décision et j’accepte de la partager avec les membres du projet",
    confirmMissing: "Cochez la case pour confirmer que vous avez lu la décision et que vous acceptez de la partager avec les membres du projet",
    button: "Transmettre au projet",
    done: (name: string): string => `Décision transmise au projet « ${name} »`,
    openNew: "Ouvrir la nouvelle fiche",
    meetingKept: "La réunion est restée telle quelle, avec le même accès",
    organizerSees: "La personne qui organise la réunion le verra dans son activité",
    repeat: "Cette fiche est déjà dans le projet ; aucun doublon n’a été créé",
    cannot: "Les personnes qui participent à la réunion, celle qui l’organise et les propriétaires de son espace peuvent transmettre une décision. Demandez à une personne participante de la transmettre.",
    noProjects: "Vous n’avez aucun projet où ajouter des fiches. Créez-en un dans « Espaces et projets » → « Nouveau projet ».",
    notCurrent: "Ceci est une version précédente de la décision. Transmettez la version actuelle.",
    openCurrent: "Ouvrir la version actuelle",
    readOnly: (name: string): string => `Vous avez un accès en lecture seule au projet « ${name} » et ne pouvez pas y transmettre de décision.`,
    archived: (name: string): string => `Le projet « ${name} » est archivé et ne peut pas recevoir de fiches.`,
    openCheckTail: "Retirez cela du texte et réessayez. Seul ce texte est transmis au projet ; la réunion reste fermée.",
    doneTitle: "Déjà transmise",
    doneLine: (name: string, day: string): string => `Dans « ${name} » (${day})`,
    open: "Ouvrir",
    link: "Transmettre au projet",
    failed: "Transmission impossible",
};

export const EXTENDED_OPEN_PLAIN: Messages<typeof en.EXTENDED_OPEN_PLAIN> = {
    badge: "rédigée par un agent avec accès étendu",
    badgeHint: "Un agent IA ayant accès aux fiches ouvertes et fermées d’une personne a créé cette fiche. Un tel agent a besoin de l’autorisation de l’équipe d’administration de la mémoire pour créer des fiches ouvertes. Chaque action est consignée dans le journal d’audit.",
    activity: "avec accès étendu",
    keyDenied: "Cette clé ne peut pas créer de fiches ouvertes, car l’agent peut aussi lire vos fiches fermées. Seule l’équipe d’administration de la mémoire peut l’autoriser.",
    keyMarked: "Les fiches ouvertes sont marquées comme créées avec un accès étendu, avec l’autorisation de l’équipe d’administration de la mémoire. Chaque action est consignée dans le journal d’audit.",
    offButton: "Interdire les fiches ouvertes",
    offConfirm: "Interdire à cette clé de créer des fiches ouvertes ? L’agent cessera aussitôt d’écrire là où les collègues et leurs agents IA voient ses fiches, et enregistrera dans votre espace personnel. Seule l’équipe d’administration de la mémoire pourra l’autoriser de nouveau.",
    offDone: "Cette clé ne peut plus créer de fiches ouvertes",
    offDoneLine: "Les nouvelles fiches de l’agent qui utilise cette clé seront fermées et enregistrées uniquement dans votre espace personnel. Seule l’équipe d’administration de la mémoire pourra autoriser de nouveau les fiches ouvertes.",
};

export const PERSON_ACCESS_PLAIN: Messages<typeof en.PERSON_ACCESS_PLAIN> = {
    hint: "Ce que cette personne peut voir et faire, avec la raison de chaque autorisation. Dans le portail, elle peut aussi voir des fiches fermées grâce aux rôles dans les espaces et à sa participation aux réunions. Une clé personnelle d’agent IA ne lit que les fiches ouvertes. Les fiches fermées exigent une clé étendue attribuée par l’équipe d’administration, ou un service interne de la mémoire agissant au nom de la personne.",
    selfLabel: "Dans le portail, elle peut voir",
    agentsLabel: "Ses agents IA peuvent lire",
    viaLabel: "Comment les agents peuvent accéder aux fiches fermées",
    inactive: "rien ; ce compte est inactif",
    self: "les fiches ouvertes et fermées de ses espaces, selon son rôle, et les réunions qu’elle organise ou auxquelles elle participe",
    agentsOpen: "les fiches ouvertes uniquement",
    agentsClosed: "les fiches ouvertes et ses propres fiches fermées, avec une clé étendue",
    viaNone: "aucun accès aux fiches fermées par les clés d’agents",
};

export const MEETING_PROMOTE: Messages<typeof en.MEETING_PROMOTE> = {
    more: "Plus",
    button: "Déplacer toute la réunion vers un projet…",
    warning: (cls: "open" | "closed"): string => `Les membres de l’espace choisi verront la transcription, le compte rendu et toutes les décisions. ${cls === "open"
        ? "La réunion est ouverte aux agents IA, donc les agents IA des membres la recevront aussi."
        : "La réunion restera fermée ; les agents IA ne la recevront pas."} Pour ne partager qu’une décision, utilisez « Transmettre au projet » sur cette décision.`,
};

export const PROMOTE_PLAIN: Messages<typeof en.PROMOTE_PLAIN> = {
    field: "Déplacer vers l’espace",
    choose: "Choisir une destination…",
    button: "Déplacer",
    more: "Plus : déplacer la fiche elle-même",
    moreHint: "Déplace la fiche d’origine. La réunion et les personnes qui y participent restent telles quelles.",
    moreHandover: "Pour partager une décision sous forme de fiche distincte dans le projet, utilisez « Transmettre au projet » ci-dessus.",
    undo: "Vous pouvez utiliser « Remettre dans l’espace personnel » pour la récupérer. Ce que des collègues ou leurs agents IA ont déjà lu ne peut pas être repris.",
    orgAck: "Je comprends que tous les collègues de l’entreprise verront cette fiche",
    done: (name: string | null): string => (name ? `Fiche déplacée vers « ${name} »` : "Fiche déplacée vers l’espace choisi"),
};

export const MEMBER_UNDO_PLAIN: Messages<typeof en.MEMBER_UNDO_PLAIN> = {
    reader: "Cette personne avait un accès en lecture seule. Seule l’équipe d’administration de la mémoire peut rétablir ce rôle. « Ajouter un membre » en fait un membre qui peut aussi écrire.",
};

export const MEETING_PEOPLE_PLAIN: Messages<typeof en.MEETING_PEOPLE_PLAIN> = {
    organizer: "Qui organise",
    participants: "Participants",
    noParticipants: "personne d’autre",
    change: "Modifier",
    show: "Participants",
    hintEdit: "La personne qui organise la réunion et les personnes qui y participent peuvent voir la réunion, son compte rendu et ses décisions. Retirer une personne révoque aussitôt son accès ; en ajouter une lui accorde l’accès.",
    hintView: "La personne qui organise la réunion et les personnes qui y participent peuvent voir la réunion, son compte rendu et ses décisions. La personne qui organise gère la liste des participants.",
    labelOrganizer: "organise",
    labelParticipant: "participe",
    labelWaiting: "attend sa première connexion",
    gone: "a quitté l’entreprise",
    waitingTitle: "Cette personne figure dans l’annuaire de l’entreprise, mais ne s’est pas encore connectée à la mémoire. L’accès sera disponible dès sa première connexion",
    addLabel: "Ajouter une personne",
    addPlaceholder: "Nom ou e-mail de la personne",
    addHint: "Commencez à saisir pour trouver les collègues qui ont accès à la mémoire. Une confirmation vous sera demandée avant l’ajout.",
    inMeeting: "participe déjà",
    manualSummary: "Vous ne la trouvez pas ?",
    manualHint: "Saisissez son nom complet ou son e-mail. La mémoire la recherchera comme lors de la réception d’une réunion.",
    manualLabel: "E-mail ou nom complet",
    manualSubmit: "Ajouter",
    unresolved: "Introuvable à la réception",
    notInvitedTitle: "Personnes qui ont pris la parole à la réunion mais ne peuvent pas la voir",
    notInvitedHint: "Ces personnes ont pris la parole à la réunion ou se sont vu attribuer des tâches dans ses décisions, mais ne participent pas à la réunion. Ajoutez-les si elles ont besoin d’y accéder.",
    why: { speaker: "a pris la parole à la réunion", actor: "tâches attribuées dans les décisions" } as Record<string, string>,
    leftTitle: "Personnes qui se sont retirées de la réunion",
    leftHint: "Ces personnes se sont elles-mêmes retirées de la liste des participants. Le service de transcription ne les ajoutera pas de nouveau ; seule la personne qui organise la réunion peut le faire.",
    returnLabel: "Rétablir",
    mistakeTitle: "Ajout par erreur ?",
    mistakeHint: "Si vous n’étiez pas à cette réunion, retirez-vous de la liste des participants. Si la réunion n’a rien à faire dans la mémoire, demandez sa suppression.",
    leave: "Me retirer des participants",
    askDelete: "Demander la suppression de la réunion",
};

export const MEETINGS_PLAIN: Messages<typeof en.MEETINGS_PLAIN> = {
    lead: "Réunions que vous organisez ou auxquelles vous participez. Seules les personnes qui participent à une réunion peuvent la voir ; elle n’est jamais transmise aux agents IA.",
    more: "En savoir plus",
    moreLines: [
        "Une réunion apparaît ici lorsque la personne qui l’organise l’envoie à la mémoire par un service de transcription ou par son agent. Un document que vous avez déposé peut aussi devenir une réunion si la mémoire y reconnaît la transcription ou le procès-verbal d’une réunion : sa page propose alors « En faire une réunion ».",
        "Les comptes rendus et les décisions sont en général prêts en quelques minutes, ou plus tard en cas de forte charge. La mémoire termine le traitement automatiquement.",
        "Chaque ouverture d’une réunion est consignée dans le journal d’audit, visible dans « Mon activité ».",
        "Une personne qui ne s’est pas encore connectée à la mémoire verra la réunion à sa première connexion.",
    ],
    previewNote: "Les réunions sont masquées dans l’aperçu, car elles sont fermées. L’aperçu, comme un agent IA doté d’une clé personnelle, ne voit que les fiches ouvertes.",
    searchLabel: "Trouver une réunion",
    searchPlaceholder: "Titre, nom ou e-mail",
    searchSubmit: "Trouver",
    searchShort: "Saisissez au moins 2 caractères pour lancer la recherche.",
    filters: { all: "Toutes", fresh: "Nouvelles", owner: "J’organise", participant: "Je participe" },
    empty: "Aucune réunion vous concernant pour l’instant. Elles apparaîtront lorsque la personne qui organise une réunion l’enverra à la mémoire ou en fera une à partir d’une transcription ou d’un procès-verbal déposé.",
    emptyFiltered: "Aucune réunion correspondante. Vérifiez l’orthographe ou effacez le filtre.",
    emptyFresh: "Aucune nouvelle réunion ; vous les avez déjà toutes ouvertes.",
    emptyPage: "Aucune réunion sur cette page.",
    newUnavailable: "Les repères de nouvelles réunions sont indisponibles pour l’instant. Affichez toutes les réunions.",
    reset: "Effacer",
    you: "vous organisez",
    organizer: (name: string) => `organisée par ${name}`,
    noOthers: "personne d’autre",
    more_n: (n: number) => pluralOf("fr", n, { one: `et ${n} autre`, other: `et ${n} autres` }),
    fresh: "nouvelle",
    overviewTitle: "Nouvelles réunions",
    overviewAll: "Toutes les réunions",
    overviewAllNew: (n: number) => `Toutes les nouvelles : ${n}`,
    navNew: (n: number) => `Nouvelles réunions : ${n}`,
    navAsked: (n: number) => `Demandes de suppression de vos réunions : ${n}`,
    pagerNoun: "réunions",
    hiddenMeeting: "Vous n’avez plus accès à cette réunion",
    left: "Vous ne participez plus à cette réunion et ne pouvez plus la voir à ce titre. Si elle se trouve dans votre projet ou dans « Connaissances de l’entreprise », vous pouvez toujours l’y voir. La personne qui l’organise voit que vous avez quitté la réunion et peut vous y ajouter de nouveau.",
    handoverToYou: (day: string | null, from: string) => `Cette réunion vous a été confiée${day ? ` (${day})` : ""}. ${from}, qui l’organisait auparavant, a quitté l’entreprise. C’est vous qui l’organisez désormais.`,
    handoverToOthers: (day: string | null, from: string, to: string) => `La personne qui organise la réunion a changé${day ? ` (${day})` : ""} : ${from} a quitté l’entreprise. La réunion est désormais organisée par ${to}.`,
    handoverBusy: "L’organisation de la réunion est en cours de transfert à une autre personne. Réessayez dans une minute.",
};

export const CUSTODY_PLAIN: Messages<typeof en.CUSTODY_PLAIN> = {
    lead: "Ces fiches personnelles de collègues partis de l’entreprise vous ont été confiées, car vous étiez leur responsable hiérarchique ou parce que l’équipe d’administration de la mémoire en a décidé ainsi. Vous êtes la seule personne à pouvoir les lire, ici dans le portail ; vos agents ne peuvent pas les voir. Pour travailler sur une fiche, copiez-la dans votre espace personnel : elle y devient votre propre fiche fermée. Les originaux restent où ils sont.",
    personLine: (name: string, day: string) => `${name} (dernier jour dans l’entreprise : ${day})`,
    basis: { manager: "Responsable hiérarchique selon l’organigramme", department_head: "Responsable de son département", admin: "Attribution décidée par l’équipe d’administration de la mémoire", manual: "Attribution décidée par l’équipe d’administration de la mémoire" } as Record<string, string>,
    countLine: (n: number, k: number) => `${n} ${counts.records(n)}, dont ${k} ${pluralOf("fr", k, { one: "fermée", other: "fermées" })}`,
    empty: "Rien ne vous a encore été confié.",
    open: "Ouvrir",
    colTitle: "Titre",
    colType: "Type",
    colDate: "Date",
    closedMark: "Fermée",
    searchLabel: "Trouver par titre",
    searchSubmit: "Trouver",
    showDeleted: "Afficher les fiches supprimées par la personne",
    showLive: "Afficher les fiches",
    deletedMark: (day: string) => `supprimée : ${day}`,
    closedHidden: (k: number) => `${pluralOf("fr", k, { one: `${k} autre fiche fermée`, other: `${k} autres fiches fermées` })}. Vous ne pouvez pas les lire, selon la configuration de l’équipe d’administration de la mémoire.`,
    closedHiddenSearch: (k: number) => `Fiches fermées : ${k}. Elles sont exclues de la recherche, car l’équipe d’administration de la mémoire a désactivé l’accès.`,
    emptyList: "Aucune fiche.",
    emptyDeleted: "Aucune fiche supprimée par la personne.",
    emptyFound: "Rien trouvé. Vérifiez l’orthographe.",
    pagerNoun: "fiches",
    back: "Toutes les fiches confiées",
    backPerson: (name: string) => `Fiches : ${name}`,
    closedTitle: "Il s’agit d’une fiche fermée",
    sessionEnded: "Votre session est fermée. Reconnectez-vous avec le lien (il s’ouvre dans un nouvel onglet), puis choisissez de nouveau « Ouvrir »",
    closedNote: "C’était une fiche personnelle d’une personne de l’entreprise. Le texte s’ouvrira après confirmation.",
    confirmClosed: {
        question: "Il s’agit d’une fiche personnelle fermée d’un collègue. L’ouvrir ?",
        change: "L’ouverture de cette fiche sera consignée. L’équipe d’administration de la mémoire verra que vous l’avez lue.",
        verb: "Ouvrir",
        cancel: "Ne pas ouvrir",
    },
    download: "Télécharger le fichier",
    truncated: (withFile: boolean) => withFile
        ? "Seul le début du document est affiché. Téléchargez le fichier pour obtenir le document complet."
        : "Seul le début de cette fiche est affiché, car elle est trop longue pour être affichée en entier.",
    derivedTitle: "Créées à partir de cette fiche",
    copy: "Copier dans mon espace",
    confirmCopy: {
        question: "Copier cette fiche dans votre espace personnel ?",
        change: "Une copie fermée apparaîtra dans votre espace personnel comme votre propre fiche. Vous pourrez la montrer aux agents, la déplacer vers un projet ou la supprimer. La fiche d’origine du collègue reste où elle est.",
        verb: "Copier",
    },
    copied: (title: string) => `Copiée dans votre espace : ${title}.`,
    notCopyable: "Vous pouvez copier une note ou une décision. Pour un document, téléchargez le fichier ; pour une réunion, lisez-la ici.",
    tooBig: "Cette fiche est trop volumineuse pour être copiée. Téléchargez le fichier ou enregistrez les parties dont vous avez besoin.",
    emptyText: "Cette fiche ne contient aucun texte à copier.",
    activeAgain: (name: string) => `${name} est de retour dans l’entreprise. Ces fiches lui appartiennent de nouveau.`,
    gone: "Ces fiches ne vous sont plus confiées.",
    off: "Personne ne peut actuellement lire les fiches personnelles des collègues partis, selon la configuration de l’équipe d’administration de la mémoire. Les fiches sont conservées.",
    copiedFrom: (name: string, day: string | null) => `Copiée depuis les fiches de la personne ${name}, qui a quitté l’entreprise${day ? ` (${day})` : ""}.`,
    untitled: "Sans titre",
};

export const SPACE_README: Messages<typeof en.SPACE_README> = {
    label: "À propos de cet espace",
    fieldLabel: "Texte de description",
    hint: "Les agents des membres le lisent en premier quand ils travaillent avec l’espace. N’y mettez ni mots de passe, ni données personnelles, ni montants.",
    newHint: "Facultatif. Les agents des membres le lisent en premier. Remplacez les consignes sous chaque intertitre par vos propres mots ; un modèle inchangé n’est pas enregistré. N’y mettez ni mots de passe, ni données personnelles, ni montants.",
    nudge: "Cet espace n’a pas de description, les agents ne savent donc pas ce qui y a sa place. Remplissez « À propos de cet espace ».",
    fill: "Remplir",
    save: "Enregistrer la description",
    saving: "Enregistrement…",
    saved: "Description enregistrée",
    savedLine: "Les agents IA des membres la liront à la prochaine ouverture de cet espace.",
    cleared: "Description effacée",
    templateOnly: "La description est vide : seul le modèle a été saisi",
    templateOnlyLine: "Remplacez les consignes sous chaque intertitre par vos propres mots, puis enregistrez de nouveau. La mémoire n’enregistre pas un modèle inchangé.",
    clearHint: "Pour supprimer la description, videz le champ et enregistrez.",
    orgTitle: "À propos de « Connaissances de l’entreprise »",
    orgEdit: "Modifier la description",
    orgHint: "Les agents IA de tous les collègues la lisent. Les responsables des connaissances la tiennent à jour ; l’équipe d’administration de la mémoire définit le nom et la courte description.",
    tooLong: (max: number) => `« À propos de cet espace » accepte jusqu’à ${max} caractères`,
};

export const ADDABLE_PLAIN: Messages<typeof en.ADDABLE_PLAIN> = {
    title: "Disponibles à ajouter",
    hint: (kind: "project" | "team", days: number) => `Vos réunions des ${days} derniers ${counts.days(days)} dont plus de la moitié des personnes participantes sont ${kind === "project" ? "membres de ce projet" : "membres de cette équipe"}. ` +
        `Sélectionnez les réunions à déplacer. Tous les membres ${kind === "project" ? "du projet" : "de l’équipe"} les verront.`,
    share: (inSpace: number, people: number, kind: "project" | "team") => `${inSpace} ${pluralOf("fr", inSpace, { one: "personne", other: "personnes" })} sur ${people} ${kind === "project" ? "dans le projet" : "dans l’équipe"}`,
    move: "Déplacer vers l’espace",
    moving: "Préparation de la liste…",
    note: "Vous verrez d’abord la liste exacte. Utilisez « Appliquer » sur la page suivante pour déplacer les réunions. Les réunions fermées restent fermées et les personnes qui y participent gardent leur accès.",
    empty: "Aucune réunion correspondante",
    open: "Ouvrir",
    pick: (title: string) => `Sélectionner la réunion « ${title} »`,
    pickNone: "Sélectionnez au moins une réunion.",
    tooMany: (max: number) => `Sélectionnez au plus ${max} réunions à la fois.`,
    nothing: "Rien n’a été déplacé : les réunions sélectionnées ne remplissent plus les conditions.",
    failed: "Impossible de charger la liste des réunions",
    noun: "réunions",
};

export const PROFILE_PLAIN: Messages<typeof en.PROFILE_PLAIN> = {
    title: "Mon profil",
    sectionsTitle: "Sections du profil",
    lead: "Quelques lignes pour vos agents IA sur votre travail du moment et sur la façon de travailler avec vous. Un agent lit votre profil quand il se met au travail. Les collègues ne voient que les sections que vous marquez « Montrer aux collègues ».",
    sectionHints: {
        role: "Ce dont vous êtes responsable et les décisions que vous prenez.",
        focus: "Projets, sujets et tâches des prochaines semaines.",
        expertise: "Les questions pour lesquelles on peut s’adresser à vous.",
        work_with_me: "Quand et comment vous contacter, et ce qu’il faut envoyer à l’avance.",
        agent: "Comment votre agent IA doit répondre : par exemple « brièvement, sous forme de liste », et les termes que vous employez.",
    },
    rules: "Écrivez sur le travail. La santé, la famille, le salaire et les jugements sur les collègues ne sont pas admis et ne seront pas enregistrés. N’indiquez ni numéros de téléphone, ni e-mails, ni numéros de contrat : vos agents IA lisent le profil dans le cloud.",
    agentOnly: "Visible uniquement par vous et vos agents",
    showColleagues: "Montrer aux collègues",
    sourcePerson: "vous",
    sourceAgent: "votre agent, en votre nom",
    updated: (day: string, who: string | null) => `Mis à jour : ${day}${who ? ` · ${who}` : ""}`,
    stale: (day: string) => `Mis à jour : ${day} ; vérifiez que c’est toujours d’actualité`,
    extended: "Un agent IA avec accès étendu a fait la dernière modification. Cette section reste masquée aux collègues jusqu’à ce que vous cochiez de nouveau « Montrer aux collègues ».",
    extendedPlain: "Un agent IA avec accès étendu a fait la dernière modification.",
    publicEmpty: "Les collègues verront cette section dès que vous l’aurez remplie.",
    empty: "Pas encore remplie",
    limit: (chars: number) => `Jusqu’à ${formatCount(chars)} ${pluralOf("fr", chars, { one: "caractère", other: "caractères" })}`,
    save: "Enregistrer le profil",
    saving: "Enregistrement…",
    saved: "Profil enregistré",
    savedLine: "Vos agents IA verront les modifications au prochain démarrage de leur travail.",
    savedHidden: "Votre profil est masqué aux agents. Ils ne peuvent pas le voir tant que vous n’avez pas choisi « Montrer aux agents » sur la page de la fiche du profil.",
    clash: "Profil non enregistré : il a changé pendant que cette page était ouverte",
    clashLine: (items: readonly string[]) => `Pendant votre modification, ${items.length === 1 ? "la section suivante a changé :" : "les sections suivantes ont changé :"} ${items.join(", ")}.`,
    clashWho: (src: "person" | "agent_on_behalf" | null) => (src === "agent_on_behalf" ? "enregistrée par votre agent IA" : src === "person" ? "modifiée par vous dans un autre onglet" : "section effacée"),
    clashItem: (title: string, who: string) => `« ${title} » (${who})`,
    clashHint: "Pour voir le nouveau texte, copiez ce que vous avez saisi et actualisez la page. Pour conserver votre texte, choisissez « Remplacer par mon texte » et enregistrez de nouveau.",
    overwrite: "Remplacer par mon texte",
    savedPublic: (titles: readonly string[]) => (titles.length ? `Les collègues voient : ${titles.map((t) => `« ${t} »`).join(", ")}.` : "Les collègues ne voient pas votre profil."),
    unchanged: "Aucune modification ; votre profil est resté tel quel",
    notSaved: "Profil non enregistré",
    hidden: "Votre profil est masqué aux agents. Ils ne peuvent ni le voir ni le modifier. Vous pouvez le modifier ici. Choisissez « Montrer aux agents » sur la page de la fiche du profil pour leur rendre l’accès.",
    hiddenLink: "Ouvrir la fiche du profil",
    hiddenFlags: "Tant que votre profil est masqué aux agents, les collègues ne peuvent pas le voir",
    noProfile: "Votre profil est vide. Remplissez au moins une section et enregistrez-le pour que vos agents puissent le lire quand ils se mettent au travail.",
    previewTitle: "Ce que voient les collègues",
    previewHint: "Voici ce que les collègues voient de vous dans « Connaissances de l’entreprise », sur votre profil de collègue et par leurs agents IA.",
    previewEmpty: "Les collègues ne voient encore rien. Cochez « Montrer aux collègues » pour des sections et enregistrez votre profil.",
    previewPending: "Les sections choisies sont encore masquées aux collègues. Enregistrez votre profil pour les montrer.",
    previewUnfilled: "Les sections choisies sont vides. Remplissez-les et enregistrez votre profil pour les montrer aux collègues.",
    historyTitle: "Historique des modifications",
    historyHint: "Chaque modification est enregistrée comme une nouvelle version. L’historique n’est visible que de vous. Utilisez « Ouvrir » pour lire une version précédente.",
    historyEmpty: "Aucune modification pour l’instant",
    historyVersion: (n: number) => `Version ${n}`,
    historyChanged: (titles: readonly string[]) => (titles.length ? `sections modifiées : ${titles.map((t) => `« ${t} »`).join(", ")}` : null),
    historyPublic: "visibilité pour les collègues modifiée",
    historyOpen: "Ouvrir",
    historyFailed: "Impossible de charger l’historique",
    historyNoun: "versions",
    failed: "Impossible de charger le profil",
    homeStale: (day: string) => `Dernière mise à jour de la section « Travail en cours » de votre profil : ${day}. Mettez-la à jour si quelque chose a changé : vos agents IA s’en servent pour comprendre sur quoi vous travaillez.`,
    homeStaleAction: "Mettre à jour",
    aboutTitle: "À propos de moi",
    aboutHint: (day: string) => `Ce texte a été rédigé par la personne elle-même. Mis à jour : ${day}.`,
    ownRecord: "Ceci est votre profil professionnel. Utilisez « Mon profil » pour modifier les sections et choisir ce que les collègues peuvent voir.",
    copyRecord: "Voici ce que les collègues voient de votre profil professionnel. La copie se met à jour automatiquement quand vous modifiez « Mon profil », où vous pouvez aussi décocher « Montrer aux collègues ».",
    copyOther: "Ce texte a été rédigé par la personne elle-même. La copie se met à jour quand elle modifie son profil.",
    toProfile: "Ouvrir « Mon profil »",
    peopleCopyLine: "Profil professionnel : ce que cette personne a partagé sur elle-même",
};

export const OVERVIEW_PLAIN: Messages<typeof en.OVERVIEW_PLAIN> = {
    lead: "Cette vue d’ensemble est faite pour vous. Elle ne contient que les fiches que vous pouvez ouvrir, et des totaux fondés sur ces fiches. Chaque ligne mène à une fiche.",
    decisions: "Dernières décisions",
    risks: "Questions ouvertes et risques",
    risksHint: "Des 30 derniers jours.",
    due: "Échéances de la semaine",
    dueHint: "Tâches à échéance cette semaine et en retard depuis la semaine dernière. La mémoire a déduit l’échéance des mots de la fiche, par exemple « d’ici vendredi ». Ouvrez la fiche pour vérifier.",
    counts: "Domaines d’activité et affaires",
    countsHint: (from: string | null) => `${from ? `D’après les fiches depuis le ${dayWords(from)}` : "D’après les fiches des derniers mois"}. Choisissez une ligne pour rechercher dans ces fiches.`,
    directions: "Domaines d’activité",
    entities: "Affaires, sociétés, projets",
    week: "Cette semaine",
    weekHint: "Ce qui a été enregistré dans la mémoire ces 7 derniers jours.",
    empty: {
        decisions: "Aucune décision pour l’instant",
        risks: "Aucune question ni aucun risque ce mois-ci",
        due_this_week: "Aucune échéance cette semaine",
        counts: "Aucun domaine d’activité ni aucune affaire pour l’instant",
        week: "Rien de nouveau cette semaine",
    },
    allEmptyTitle: (kind: "project" | "team") => (kind === "project" ? "Vue d’ensemble du projet" : "Vue d’ensemble de l’équipe"),
    allEmpty: (kind: "project" | "team") => `Aucune décision, question, échéance ni nouvelle fiche cette semaine ${kind === "project" ? "dans le projet" : "dans l’équipe"} pour l’instant. Elles apparaîtront à mesure que des réunions, des documents et des notes seront ajoutés.`,
    failed: "Impossible de charger la vue d’ensemble",
    noun: { decisions: "décisions", risks: "questions et risques", due_this_week: "échéances" },
    dueText: (due: string, overdue: boolean): string => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due);
        if (!m)
            return due;
        if (overdue)
            return `en retard : échéance le ${dayWords(due)}`;
        return `d’ici ${WEEKDAY_GEN[new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay()]} ${dayWords(due)}`;
    },
    dueFrom: "fiche du",
    countLine: (title: string, count: number, kind: "deal" | "company" | "project" | null = null): string => {
        const what = kind ? `${ENTITY_KIND_WORD[kind]} « ${title} »` : capitalize(title);
        return `${what} : ${formatCount(count)} ${counts.records(count)}`;
    },
    weekGroup: { meetings: "Réunions", documents: "Documents", notes: "Notes" },
    weekAll: { meetings: "Toutes les réunions", documents: "Tous les documents", notes: "Toutes les notes" },
    weekMore: (n: number) => pluralOf("fr", n, { one: `et ${formatCount(n)} autre`, other: `et ${formatCount(n)} autres` }),
    guideTab: "Notre façon de travailler",
    pick: (p: {
        domain: string;
        entity: string;
        what: string;
    }, kind: "deal" | "company" | "project" | null): string => {
        const parts: string[] = [];
        if (p.domain)
            parts.push(`domaine d’activité « ${capitalize(p.domain)} »`);
        if (p.entity) {
            const word = kind ? ENTITY_KIND_WORD[kind].toLowerCase() : "affaire, société ou projet";
            parts.push(p.what ? `${word} « ${p.what} »` : `${word} de la vue d’ensemble`);
        }
        return parts.join(" et ");
    },
    pickLead: "Filtre issu de la vue d’ensemble :",
    pickDrop: "Retirer le filtre",
};

export const ENTITY_KIND_WORD: Messages<typeof en.ENTITY_KIND_WORD> = { deal: "Affaire", company: "Société", project: "Projet" };

export const GUIDE_PLAIN: Messages<typeof en.GUIDE_PLAIN> = {
    title: "Notre façon de travailler",
    lead: "Un court guide pour les agents IA des membres : où se trouvent les tâches et les documents, quelles sources croire et qui est responsable de quoi. Les agents le lisent en premier quand ils travaillent avec cet espace.",
    sections: {
        tasks: { title: "Où se trouvent les tâches", hint: "Par exemple : un outil de suivi des tâches, le projet « Migration CRM » ; les sujets urgents dans la discussion du projet" },
        docs: { title: "Où se trouvent les documents", hint: "Par exemple : les contrats dans le dossier du projet sur le disque partagé, les comptes rendus dans la base de connaissances" },
        sources: { title: "Sources fiables", hint: "Par exemple : les prix dans le système comptable, plutôt que dans des tableurs reçus par e-mail" },
        glossary: { title: "Glossaire", hint: "Par exemple : portail désigne l’espace client" },
        people: { title: "Qui fait quoi", hint: "Par exemple : la logistique s’occupe de l’entrepôt, le juridique des contrats. N’indiquez ni numéros de téléphone ni e-mails" },
        rhythm: { title: "Routine", hint: "Point d’équipe le mardi ; décisions consignées dans les comptes rendus" },
    },
    limit: (max: number) => `Le guide dépasse ${max} jetons. Gardez ici des lignes courtes et des liens, et enregistrez les connaissances sous forme de notes`,
    keepShort: "Gardez ici des lignes courtes et des liens, et enregistrez les connaissances sous forme de notes",
    sectionTooLong: (title: string) => `La section « ${title} » est trop longue`,
    size: (tokens: number, max: number) => `Taille : environ ${tokens} jetons sur ${max}.`,
    formTitle: "Sections du guide",
    formHint: "Les sections vides sont masquées. N’y mettez ni mots de passe, ni données personnelles, ni montants : les agents IA des membres lisent ce guide.",
    save: "Enregistrer le guide",
    saving: "Enregistrement…",
    saved: (version: number) => `Guide enregistré : version ${version}`,
    savedLine: "Les agents IA des membres liront la nouvelle version à la prochaine ouverture de cet espace.",
    savedClosedLine: "Le guide est réservé aux personnes, car les nouvelles fiches de cet espace sont réservées aux personnes.",
    same: "Aucune modification ; le guide est déjà identique",
    applied: (version: number) => `Proposition appliquée : guide mis à jour, version ${version}`,
    appliedSame: "Le guide est déjà identique ; la proposition a été marquée comme appliquée",
    notSaved: "Guide non enregistré",
    empty: "Pas encore de guide.",
    emptyOwner: "Remplissez les sections ci-dessous. Les agents des membres liront le guide en premier et iront directement au bon système.",
    emptyReader: "Les propriétaires de l’espace le tiennent à jour. Votre agent peut proposer un texte de guide, que les propriétaires verront ici.",
    readOnly: "Les propriétaires de l’espace modifient le guide. Votre agent peut proposer une modification, que les propriétaires verront sur cette page.",
    readOnlyOrg: "Les responsables des connaissances de l’entreprise tiennent ce guide à jour. Votre agent peut proposer une modification, que les responsables verront sur cette page.",
    disabled: "L’équipe d’administration a désactivé le guide « Notre façon de travailler ».",
    personal: "Les espaces personnels n’ont pas de guide. Il aide les agents des collègues à s’y retrouver dans un projet partagé.",
    archived: "Cet espace est archivé. Le guide est en lecture seule.",
    closed: "Ce guide est réservé aux personnes ; les agents IA ne peuvent pas le lire.",
    proposalsTitle: "Propositions des agents",
    proposalsHint: "L’agent d’un membre propose le texte complet d’un nouveau guide. Le guide ne change qu’après que vous avez ouvert la proposition, l’avez relue et enregistrée.",
    proposalsMineHint: "Ce sont les propositions de votre agent. Les propriétaires de l’espace décident de les appliquer ou non.",
    proposalsEmpty: "Aucune nouvelle proposition.",
    proposalTitle: "Un agent a proposé une modification du guide",
    fromAgent: "déduction de l’agent",
    fromHuman: "au nom d’une personne",
    mine: "la vôtre",
    by: (name: string) => `par ${name}`,
    changes: (titles: string) => `Modifications : ${titles}`,
    noChanges: "Les sections sont identiques à celles d’aujourd’hui",
    stale: "Proposée pour une version précédente du guide. Elle ne tient pas compte des modifications ultérieures.",
    showText: "Afficher le texte de la proposition",
    apply: "Appliquer",
    reject: "Refuser",
    withdraw: "Retirer",
    fromProposal: "Voici le texte proposé. Relisez-le et enregistrez-le pour modifier le guide",
    cancelProposal: "Ne pas appliquer",
    proposalGone: "Cette proposition n’est plus en attente : elle a été appliquée, refusée ou retirée. Le guide actuel est affiché.",
    unplacedTitle: "Non rattaché à une section",
    unplacedText: "Cette partie de la proposition n’a été rattachée à aucune section. Déplacez ce dont vous avez besoin dans une section ; ce qui reste ici ne sera pas enregistré",
    historyTitle: "Historique des versions",
    historyHint: "Chaque enregistrement crée une nouvelle version. Ouvrez la page d’une version pour lire son texte précédent.",
    historyEmpty: "Aucune version pour l’instant.",
    version: (n: number) => `Version ${n}`,
    current: "actuelle",
    changed: (titles: string) => `Modifié : ${titles}`,
    fromAgentProposal: "à partir d’une proposition d’agent",
    fromHumanProposal: "à partir d’une proposition faite au nom d’une personne",
    historyMore: "Les 50 dernières versions sont affichées.",
    open: "Ouvrir",
    correctionWhat: "Nouveau texte du guide « Notre façon de travailler » ; relisez-le et appliquez-le sur la page du guide",
    correctionKind: "Modification du guide « Notre façon de travailler »",
    openGuide: "Ouvrir le guide",
    appliedLine: (day: string) => `Modification du guide appliquée${day ? ` (${day})` : ""}`.trim(),
    newVersion: "nouvelle version du guide",
    back: "Retour à l’espace",
    failed: "Impossible de charger le guide",
};

export const counts: Messages<typeof en.counts> = {
  records: (n: number): string => pluralOf("fr", n, { one: "fiche", other: "fiches" }),
  days: (n: number): string => pluralOf("fr", n, { one: "jour", other: "jours" }),
};

export const spaceWords: Messages<typeof en.spaceWords> = {
    personal: { kind: "Espace personnel", audience: "Visible uniquement par vous" },
    project: { kind: "Projet", audience: "Visible par les membres du projet" },
    org: { kind: "Connaissances de l’entreprise", audience: "Visible par tous les collègues de l’entreprise" },
    department: { kind: "Département", audience: "Visible par toutes les personnes du département" },
    team: { kind: "Équipe", audience: "Visible par les membres de l’équipe" },
};

export const roles: Messages<typeof en.roles> = {
    personal: { label: "uniquement à vous", hint: "Vous ajoutez et supprimez vos propres fiches. Les collègues ne peuvent pas les voir." },
    curator: { label: "vous êtes responsable des connaissances", hint: "Vous ajoutez des fiches et examinez les nouvelles dans « Examen des connaissances de l’entreprise » : confirmer, renvoyer ou supprimer. Tous les collègues de l’entreprise peuvent les voir." },
    orgMember: { label: "vous êtes membre", hint: "Vous ajoutez des fiches. Tous les collègues de l’entreprise peuvent les voir." },
    orgReader: { label: "lecture seule · vous pouvez y déplacer votre propre fiche", hint: "Utilisez « Déplacer » sur la page de votre propre fiche pour la partager avec tous les collègues. Vous pouvez annuler le déplacement." },
    departmentOwner: { label: "vous êtes propriétaire", hint: "Vous ajoutez et supprimez des fiches. L’appartenance suit l’organigramme ; vous pouvez ajouter vous-même des collègues d’autres départements." },
    owner: { label: "vous êtes propriétaire", hint: "Vous ajoutez et supprimez des fiches et choisissez qui participe." },
    member: { label: "vous êtes membre", hint: "Vous lisez et ajoutez des fiches." },
    reader: { label: "lecture seule", hint: "Vous pouvez lire, mais pas ajouter de fiches. Les membres peuvent en ajouter." },
};

export const emptySpace: Messages<typeof en.emptySpace> = {
    text: (kind: string, add: boolean, open: boolean, preview: boolean): string => {
        const what = kind === "personal" ? "Ce que vous importez ou rédigez vous-même, ainsi que les notes de vos agents IA, apparaît ici. Les collègues ne peuvent pas les voir."
            : kind === "org" ? (add ? `Ce que vous importez ici sera visible par tous les collègues de l’entreprise${open ? " et leurs agents IA" : ""}.`
                : "Les responsables des connaissances ajoutent ici des politiques, des documents de référence et d’autres connaissances de l’entreprise. Tous les collègues peuvent les voir et les trouver dans la recherche.")
                : !add ? "Les membres ajoutent des fiches ici."
                    : kind === "project" ? "Les décisions, accords et documents du projet apparaissent ici. Les membres les importent, et les agents IA connectés grâce à la ligne du dépôt les enregistrent."
                        : "Les membres importent des fiches ou les déplacent depuis leurs espaces personnels. Tous les membres peuvent voir les fiches.";
        const how = preview ? "" : add ? ` Pour ajouter une fiche, choisissez « ${PLAIN.addHere} ».`
            : kind === "org" ? " Vous pouvez aussi y déplacer votre propre fiche : ouvrez-la et choisissez « Déplacer »." : "";
        return `Rien ici pour l’instant. ${what}${how}`;
    },
};

export const returnResult: Messages<typeof en.returnResult> = {
    visible: (listed: number, file: boolean): string => {
        const who = listed > 0 ? `vous et les personnes qui participent à la réunion (${formatCount(listed)})` : "vous uniquement";
        return `Elle est désormais visible par ${who}${file ? " ; sauf dans les espaces où des collègues ont importé le même fichier, où elle reste visible" : ""}`;
    },
    noLonger: (file: boolean): string => `${file ? "Les autres collègues" : "Les collègues"} ont aussitôt perdu l’accès. Ce qui a déjà été lu ne peut pas être repris`,
    agents: "Vos agents IA peuvent toujours la voir",
    derived: (n: number): string => `Les comptes rendus, les décisions et les versions précédentes sont revenus avec elle : ${formatCount(n)}`,
    placements: (n: number): string => `Le même fichier est aussi importé dans ${formatCount(n)} ${pluralOf("fr", n, { one: "espace", other: "espaces" })} que vous pouvez voir`,
};

export const handoverText: Messages<typeof en.handoverText> = {
    defaultText: (statement: string | null, due: string | null): string => [statement?.trim() ?? "", due ? `Échéance : ${due}` : ""].filter(Boolean).join("\n\n"),
};

export const promote: Messages<typeof en.promote> = {
    empty: "Visible par : choisissez un espace pour voir qui aura accès à cette fiche.",
    audience: (kind: string, name: string, department: boolean, cls: "open" | "closed"): string => {
        const who = kind === "org" ? "tous les collègues de l’entreprise"
            : kind === "project" ? `les membres du projet « ${name} »`
                : department ? `les membres du département « ${name} »` : `les membres de « ${name} »`;
        return `${who}${cls === "open" ? " et leurs agents IA" : ". Les agents IA ne peuvent pas la voir tant que la fiche est fermée"}.`;
    },
    line: (audience: string): string => `Visible par : ${audience}`,
    question: (name: string): string => `Déplacer la fiche vers « ${name} » ?`,
    change: (meeting: boolean): string => `${meeting ? "La réunion, son compte rendu et ses décisions y seront déplacés" : "La fiche et les fiches que la mémoire en a extraites y seront déplacées"} ; l’accès des agents IA reste le même, que la fiche soit ouverte ou fermée.`,
    verb: (name: string): string => `Déplacer vers « ${name} »`,
};

export const participants: Messages<typeof en.participants> = {
    addQuestion: (who: string | null): string => `Ajouter ${who ?? "« {} »"} à la réunion ?`,
    addWho: (waiting: boolean, notify: boolean, manual: boolean): string => {
        const sees = "Cette personne verra aussitôt la réunion, son compte rendu, ses décisions et sa transcription";
        return waiting ? "Cette personne ne s’est pas encore connectée à la mémoire. Elle verra la réunion, son compte rendu, ses décisions et sa transcription à sa première connexion."
            : !notify ? `${sees}.` : manual ? `${sees}. Si elle s’est déjà connectée à la mémoire, elle recevra un e-mail au sujet de la réunion.` : `${sees} et recevra un e-mail au sujet de la réunion.`;
    },
    addUndo: "Vous pouvez la retirer à tout moment, mais ce qui a déjà été lu ne peut pas être repris.",
    addVerb: "Ajouter",
    leaveQuestion: "Vous retirer de la réunion ?",
    leaveChange: (versions: boolean): string => `Vous ne verrez plus la réunion, son compte rendu ni ses décisions au titre de votre participation${versions ? ", y compris les versions précédentes de la réunion" : ""}. Si la réunion se trouve dans votre projet ou dans « Connaissances de l’entreprise », vous pouvez toujours l’y voir.`,
    leaveWho: "La personne qui organise la réunion verra que vous l’avez quittée vous-même. Un nouvel envoi de la réunion ne vous y ajoutera pas de nouveau.",
    leaveUndo: "Seule la personne qui organise la réunion peut vous y ajouter de nouveau.",
    leaveVerb: "Me retirer",
    removeQuestion: (name: string): string => `Retirer ${name} de la réunion ?`,
    pendingChange: "Cette personne ne s’est pas encore connectée à la mémoire. Elle ne verra pas non plus la réunion à sa première connexion.",
    removeUndo: "Vous pouvez de nouveau ajouter cette personne à la réunion.",
    removeVerb: "Retirer",
    askerChange: "Cette personne ne verra plus la réunion, son compte rendu ni ses décisions. La réunion reste dans la mémoire.",
  askerQuestion: (name: string): string => `Retirer ${name} de la réunion ?`,
  askerUndo: "Vous pouvez de nouveau ajouter cette personne à la réunion.",
  askerVerb: "Retirer",
};

export const names: Messages<typeof en.names> = {
    line: (people: string[], others: number): string => {
        if (!people.length)
            return others > 0 ? `participants : ${others}` : "";
        return `${people.join(", ")}${others > 0 ? ` ${MEETINGS_PLAIN.more_n(others)}` : ""}`;
    },
};
