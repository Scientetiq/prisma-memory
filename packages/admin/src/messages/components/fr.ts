// Component texts in French. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { pluralOf } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
export const ACTION_FORM_TEXT: Messages<typeof en.ACTION_FORM_TEXT> = {
  openRecord: "Ouvrir la fiche",
  recordActions: "sur la page de la fiche : « {value1} » et « Supprimer »",
  sending: "Envoi…",
};

export const STEP_LABEL: Messages<typeof en.STEP_LABEL> = { ok: "réussie", fail: "en échec", warn: "avec avertissement", skip: "ignorée" } as const;

export const ADMIN_PLANE_STUB_TEXT: Messages<typeof en.ADMIN_PLANE_STUB_TEXT> = {
  stubText: "Cette rubrique n’est pas disponible dans cette version.",
};

export const AGENT_CARD_TEXT: Messages<typeof en.AGENT_CARD_TEXT> = {
  cloudAgent: "agent cloud",
  agent: "Agent",
  keyPrefix: (prefix: string): string => `clé ${prefix}…`,
  validThrough: (day: string): string => `valable jusqu’au ${day}`,
  noExpiry: "sans expiration",
  edgeSignIn: "accès externe · connexion sur la page de la mémoire",
  reconnectEdge: "Pour le reconnecter, connectez-le à nouveau depuis l’agent et saisissez votre mot de passe sur la page de connexion de la mémoire.",
  retiredByUpgrade: "Déconnecté par une mise à jour. Reconnectez cet agent sur la page « Connecter un agent ».",
  connectionExpiry: "{value1} · jusqu’au {value2}",
  disconnected: "connexion fermée",
  disconnect: "Déconnecter",
  disconnectConfirm: (title: string, hint: string): string => `Déconnecter ${title} ? Ses prochaines requêtes seront refusées. ${hint}`,
};

export const CONNECTION_KIND_TITLES: Messages<typeof en.CONNECTION_KIND_TITLES> = { vscode: "VS Code", claude_desktop: "Claude Desktop", chatgpt: "ChatGPT", local_other: "Autre agent local" };

export const APPROVAL_PENDING_TEXT: Messages<typeof en.APPROVAL_PENDING_TEXT> = {
  request: "Demande : {value1}",
  openRequest: "Ouvrir la demande",
};

export const CONFIRM_DIALOG_TEXT: Messages<typeof en.CONFIRM_DIALOG_TEXT> = {
  change: "Ce qui va changer",
  who: "Qui le verra",
  undo: "Possibilité d’annulation",
  cancel: "Annuler",
};

export const CONVERTER_BLOCK_TEXT: Messages<typeof en.CONVERTER_BLOCK_TEXT> = {
  title: "Convertisseur de documents",
  state: "état du convertisseur",
  holdNew: "Suspendre les nouveaux documents",
  holdNewConfirm: "Suspendre l’envoi des nouveaux documents au convertisseur ? Les documents déjà envoyés seront traités jusqu’au bout. La lecture intégrée des fichiers PDF et CSV sera suspendue elle aussi.",
  holdAll: "Tout suspendre",
  holdAllConfirm: "Suspendre toute la conversion des documents ? Les documents attendront que vous sélectionniez « Reprendre ».",
  resume: "Reprendre",
  probe: "Vérifier la connexion",
  probing: "Vérification…",
  accountChangedHint: "Cochez cette case uniquement si le compte de la mémoire sur le convertisseur a été changé volontairement. Les documents envoyés par l’ancien compte seront envoyés de nouveau.",
  accountChanged: " compte changé volontairement",
  lead: "Un convertisseur configuré de manière adaptée peut traiter les fichiers qu’il prend en charge, dont les scans et les fichiers bureautiques, ainsi que les fichiers PDF importés pendant qu’il est connecté ; sans lui, la mémoire lit elle-même la couche texte des fichiers PDF et les tableaux des fichiers CSV. Le convertisseur est partagé par tout le monde et traite les documents dans l’ordre. Lorsqu’il est occupé ou indisponible, les documents attendent et reprennent automatiquement, sans consommer de tentatives. La suspension décidée par l’équipe d’administration met aussi en attente la lecture intégrée des fichiers PDF et CSV.",
  confirmNewAccount: "Pour renvoyer les documents avec le nouveau compte, sélectionnez « compte changé volontairement » puis « Vérifier la connexion ».",
  recent: "Conversions récentes ({value1})",
  record: "Fiche",
  status: "Statut",
  atConverter: "Côté convertisseur",
  waiting: "En attente",
  retries: "Nouvelles tentatives",
  orphans: "Copies inutilisées du convertisseur (les {value1} dernières)",
  orphansHint: "Aucune fiche de la mémoire ne fait plus référence à ces copies du convertisseur. Transmettez leurs identifiants à l’équipe d’administration du convertisseur pour qu’elle les supprime de son côté.",
  when: "Quand",
  whyUnused: "Pourquoi elle est inutilisée",
  converterId: "Identifiant du convertisseur",
  document: "document {document}",
};

export const COPY_BLOCK_TEXT: Messages<typeof en.COPY_BLOCK_TEXT> = {
  copyLabel: (label: string): string => `Copier : ${label}`,
  copied: "Copié",
  copy: "Copier",
  failed: "Copie impossible : sélectionnez le texte et copiez-le manuellement.",
};

export const ERROR_ACTIONS_TEXT: Messages<typeof en.ERROR_ACTIONS_TEXT> = {
  home: "Retour à la vue d’ensemble",
  failed: "Cette rubrique n’a pas pu être ouverte.",
  retryHint: " Réessayez. Si le problème persiste, contactez l’équipe d’administration de la mémoire.",
  retrying: "Nouvelle tentative…",
  retry: "Réessayer",
  details: "Détails pour l’assistance informatique",
};

export const EXTERNAL_NOTICES_TEXT: Messages<typeof en.EXTERNAL_NOTICES_TEXT> = {
  dismiss: "Compris",
};

export const HEALTH_BANNER_TEXT: Messages<typeof en.HEALTH_BANNER_TEXT> = {
  unreachable: "Passerelle indisponible.",
  instance: (id: string): string => `instance ${id}`,
  statusLine: "{value1}Passerelle : {value2}",
  missingSettings: "Des paramètres obligatoires sont manquants, la mémoire ne répond donc ni aux agents ni aux services (HTTP 503). La console d’administration reste disponible. Renseignez-les dans <mark1>Paramètres</mark1> : ils sont marqués « non renseigné ».",
  failClosed: "La passerelle refuse volontairement les requêtes tant que les vérifications ci-dessous ne sont pas réussies. La console d’administration reste disponible. Configurez-la dans <mark1>Paramètres</mark1>.",
};

export const STATUS_TITLES: Messages<typeof en.STATUS_TITLES> = { ok: "en bon état", degraded: "fonctionne avec des limitations", fail_closed: "refuse les requêtes (fail-closed)" } as const;

export const HEALTH_DEGRADED_TEXT: Messages<typeof en.HEALTH_DEGRADED_TEXT> = {
  genericExplain: "La lecture et la recherche en texte intégral fonctionnent. Les étapes de traitement qui ont besoin d’un modèle ou du stockage attendent de pouvoir réessayer.",
  fresh: "nouvelle",
  freshCount: ", nouvelles : {value1}",
  statusLine: "{value1}Passerelle : <mark1>fonctionne avec des limitations</mark1>{value2}{value3}",
  failedChecks: " ; vérifications en échec : {value1}.",
  details: "détails",
  overview: "Voir dans la vue d’ensemble ce qui demande votre attention",
};

export const LLM_STATE_BLOCK_TEXT: Messages<typeof en.LLM_STATE_BLOCK_TEXT> = {
  title: "Modèle",
  state: "état du modèle",
  resume: "Reprendre",
  resumeConfirm: "Reprendre les requêtes au modèle ? Les pauses de la file de test seront conservées.",
  tryNow: "Essayer maintenant",
  lead: "Un seul modèle sert toute l’entreprise et traite les requêtes une par une. Lorsqu’il est occupé ou lent à répondre, le traitement attend et réessaie automatiquement.",
  pausedBy: "Mis en pause par",
};

export const LOGIN_STATUS_CARD_TEXT: Messages<typeof en.LOGIN_STATUS_CARD_TEXT> = {
  unavailable: "Synthèse indisponible ({value1}) : {value2}",
  lastCheck: "Dernière vérification",
  notInNinetyDays: "aucune au cours des 90 derniers jours",
  passed: "réussie",
  failed: "en échec{value1}",
  lastSignIn: "Dernière connexion réussie",
  lastDay: "Dernières 24 heures",
  counts: "connexions : {value1}, refusées : {value2} · <mark1>Connexions dans le journal d’audit</mark1>",
};

export const MEETING_ROW_TEXT: Messages<typeof en.MEETING_ROW_TEXT> = {
  ready: "Prête",
  failed: "Traitement impossible",
  processing: "Traitement en cours",
  untitled: "Sans titre",
  projectMeeting: "Réunion de projet",
  noProjectMeetings: "Aucune réunion de projet pour l’instant. Une réunion apparaît ici lorsqu’une de ses décisions est transmise au projet ou que la personne qui l’organise la marque comme réunion de projet.",
};

export const MISSING_PLAIN: Messages<typeof en.MISSING_PLAIN> = {
  title: "Page introuvable",
  lead: "Le lien est peut-être périmé ou l’adresse contient une faute de frappe. La fiche a pu être supprimée ou déplacée : essayez la recherche.",
  home: "Retour à la vue d’ensemble",
  search: "Rechercher",
} as const;

export const PAGER_TEXT: Messages<typeof en.PAGER_TEXT> = {
  first: "‹‹ Première page",
  back: "‹ Précédente",
  next: "Suivante ›",
  last: "c’est la dernière page",
  total: "Total",
};

export const PEOPLE_PICKER_TEXT: Messages<typeof en.PEOPLE_PICKER_TEXT> = {
  get waitingPlain(): string { return `n’a pas encore utilisé ${productName()} : invitation possible après la première connexion`; },
  get invitePlain(): string { return `n’a pas encore utilisé ${productName()} : rejoindra le projet à la première connexion`; },
  sessionEnded: "Votre session est terminée : actualisez la page et connectez-vous à nouveau",
  searchFailed: "La recherche n’a pas répondu : réessayez",
  seconds: (seconds: number): string => `${seconds} s`,
  oneMinute: "une minute",
  rateLimited: (wait: string): string => `Trop de recherches à la suite : attendez ${wait}, puis continuez à saisir`,
  networkFailed: "La recherche n’a pas répondu : vérifiez votre connexion et réessayez",
  searching: "Recherche parmi les personnes ayant accès à la mémoire…",
  notFound: "Aucune personne ayant accès à la mémoire ne correspond à votre recherche. Vérifiez l’orthographe ou saisissez l’adresse e-mail complète de votre collègue.",
  notSelected: (query: string): string => `Aucune sélection pour « ${query} » : choisissez un collègue dans les suggestions pour l’inviter`,
  inviteColleague: "Inviter un collègue",
  newOwner: "Nouvelle personne propriétaire",
  inviteAnother: "Inviter un autre collègue",
  anotherPlaceholder: "Autre collègue : nom, prénom ou e-mail",
  placeholder: "Nom, prénom ou e-mail du collègue",
  actHint: "Commencez à saisir un nom, un prénom ou une adresse e-mail. La mémoire proposera les collègues qui ont accès. Sélectionner une personne l’invite aussitôt au projet.",
  singleHint: "Choisissez une personne déjà dans le projet ou commencez à saisir un nom, un prénom ou une adresse e-mail.",
  collectHint: "Commencez à saisir un nom, un prénom ou une adresse e-mail. La mémoire proposera les collègues qui ont accès. Chaque personne invitée a sa propre ligne. C’est facultatif : vous pourrez inviter des personnes plus tard, sur la page du projet.",
  inviteToProject: "Inviter au projet",
  emailPending: "par e-mail : la mémoire vérifiera l’adresse à la création du projet",
  removePerson: (name: string): string => `Retirer ${name}`,
  remove: "Retirer",
  chooseAnother: "Choisir une autre personne",
  limit: "Vous pouvez inviter au plus {value1} personnes à la fois. Ajoutez les autres sur la page du projet.",
  suggestions: "Collègues correspondants",
  currentMembers: "Déjà dans le projet",
  inviteByEmail: (email: string): string => `Inviter par e-mail : ${email}`,
  emailSearchFailed: "La recherche n’a pas répondu : la mémoire vérifiera l’adresse e-mail à la création du projet",
  invite: "Inviter",
  inviteShort: "Inviter",
  alreadyMember: "déjà dans le projet",
  notSignedIn: "Dans l’annuaire de l’entreprise, mais sans première connexion à la mémoire",
  firstTen: "Affichage des 10 premiers : affinez la recherche par nom.",
  role: "Autorisations de la personne invitée",
  inviting: "Invitation…",
  moreChars: (n: number): string => `Saisissez encore ${n} ${pluralOf("fr", n, { one: "caractère", other: "caractères" })}`,
};

export const PERSON_SUGGEST_TEXT: Messages<typeof en.PERSON_SUGGEST_TEXT> = {
  linkedPerson: "personne indiquée dans le lien",
  selected: "sélectionnée : {value1}{value2}",
  unavailable: "Suggestions indisponibles : vous pouvez saisir l’identifiant complet",
  searching: "Recherche…",
  notFound: "Aucune personne active ne correspond à votre recherche",
};

export const SLUG_PREVIEW: Messages<typeof en.SLUG_PREVIEW> = {
  label: "Adresse",
  empty: "L’adresse sera construite à partir du nom",
  edit: "modifier",
  note: "Un numéro sera ajouté si l’adresse est déjà prise.",
} as const;

export const RECORD_ROW_TEXT: Messages<typeof en.RECORD_ROW_TEXT> = {
  untitled: "Sans titre",
};

export const REPORT_DESPITE_TEXT: Messages<typeof en.REPORT_DESPITE_TEXT> = {
  summary: "Rendues accessibles par la personne qui les a créées malgré des détections sur les dernières {value1} h : {value2} ; dont texte seul : {value3}. Refusées par le worker : {value4}.",
  record: "Fiche",
  space: "Espace",
  author: "Créée par",
  when: "Quand",
  accepted: "Détections acceptées",
  authorOnly: "visible uniquement par la personne qui l’a créée",
  shared: "visible par les autres",
  textOnly: "texte seul (non vérifié en entier)",
};

export const REPORT_QUALITY_TEXT: Messages<typeof en.REPORT_QUALITY_TEXT> = {
  details: "Plus de détails sur la page « Qualité de la recherche »",
  title: "Qualité de la recherche cette semaine",
  week: (span: string): string => `Pour la semaine ${span}.`,
  searches: "Recherches",
  nothingFound: "Rien trouvé",
  firstThree: "Lecture dans les trois premiers résultats",
  nothingOpened: "Aucun résultat ouvert",
  largestChange: "Plus forte variation depuis la semaine dernière : {value1}.",
  periodSearches: "Recherches sur cette période",
  rollout: "Adoption",
  rolloutHint: (span: string, counted: string): string => `Comment les collègues commencent à utiliser la mémoire. Pour la semaine ${span} ; comptages uniquement, sans noms ni contenu des fiches.${counted}`,
  conversations: "Conversations d’agents IA avec la mémoire",
  notCalculated: "Cette semaine n’a pas encore été calculée : revenez plus tard.",
  conversationCount: "Conversations d’agents IA avec la mémoire : {value1}",
  queryCount: "avec une question à la mémoire : {value1}",
  pastNotesFound: "ont retrouvé des notes enregistrées auparavant : {value1}",
  pastNotesOpened: "ont ouvert l’une de ces notes : {value1}",
  colleagueNotes: "ont retrouvé des notes de collègues : {value1}",
  overviewPastNotes: "l’aperçu des nouveautés au démarrage a retrouvé des notes antérieures : {value1}",
  conversationHint: "Une conversation est une période d’activité d’un agent sans interruption de plus de 30 minutes. L’agent consulte l’aperçu des nouveautés au début de chaque conversation ; cet aperçu est donc compté séparément.",
  openCheck: "Contrôle avant ouverture",
  agentNotes: "Nouvelles notes d’agents IA : {value1}, dont {value2} enregistrées comme fermées ; {value3} autres ont été bloquées par le contrôle avant ouverture et n’ont pas été enregistrées.",
  other: "autre",
  otherChecks: "Autres déclencheurs du contrôle : {value1}.",
  notesBySpace: "Notes par espace",
  space: "Espace",
  kind: "Type",
  notes: "Notes",
  newThisWeek: "Nouvelles cette semaine",
  personalSpaces: "Espaces personnels ({value1})",
  archived: "en archive",
  spaceFallback: "espace",
  totalNotes: "Total des notes",
  individualSpaces: "Espaces pris séparément",
  privacyHint: "Comptages uniquement. Les espaces personnels et les petits espaces sont regroupés en une seule ligne afin que les notes d’une personne ne puissent pas être identifiées.",
  adoptionHeading: "Comment les collègues adoptent la mémoire",
  catalogCount: "Personnes dans l’annuaire : {value1}",
  step: "Étape",
  people: "Collègues",
  insufficientData: "données insuffisantes",
  usualDays: (days: string): string => `en général ${days} jours`,
  firstRead: "De la première connexion à la première fiche ouverte par un agent : {value1}",
  funnelHint: "Les étapes reflètent l’état actuel : la révocation d’une clé rend l’étape 2 de nouveau incomplète. Les étapes 3–4 couvrent les 12 derniers mois, depuis le début du comptage.",
};

export const RETRY_LATER_TEXT: Messages<typeof en.RETRY_LATER_TEXT> = {
  get limited(): string { return `${productName()} : veuillez patienter, cette page s’actualisera automatiquement.`; },
  refreshSoon: "Cette page s’actualisera automatiquement dans un instant.",
  retry: "Réessayer",
  retryNow: "Réessayer maintenant",
};

export const ROW_MENU_TEXT: Messages<typeof en.ROW_MENU_TEXT> = {
  more: "Plus d’actions",
};

export const SECRET_BOX_TEXT: Messages<typeof en.SECRET_BOX_TEXT> = {
  copy: "Copier",
  copied: "Copié",
  failed: "Copie impossible : sélectionnez la valeur et copiez-la manuellement",
};

export const SECTION_SETTINGS_FORM_TEXT: Messages<typeof en.SECTION_SETTINGS_FORM_TEXT> = {
  ldapInsecure: "Sans chiffrement, les mots de passe des personnes circulent en clair sur le réseau. Toute personne qui peut observer le trafic entre le serveur de la mémoire et le contrôleur d’annuaire peut les lire. En mode basic, ce fonctionnement est pris en charge lorsque les contrôleurs n’offrent pas LDAPS ; les mots de passe des collègues qui se connectent depuis l’extérieur empruntent le même canal. En mode advanced, la connexion externe exige le chiffrement. Passez à LDAPS ou à StartTLS dès que vos contrôleurs le permettent.",
  smtpInsecure: "Sans chiffrement, l’identifiant, le mot de passe de l’expéditeur et les e-mails circulent en clair sur le réseau. Toute personne qui peut observer le trafic entre le serveur de la mémoire et le serveur de messagerie peut les lire. Utilisez STARTTLS ou TLS en fonctionnement normal.",
  checkSavedFirst: "Vous avez des modifications non enregistrées, mais les vérifications portent sur la configuration enregistrée. Continuer avec la configuration enregistrée ? Sélectionnez d’abord « Enregistrer » pour vérifier vos modifications.",
  ldapPasswordHint: "Mot de passe du compte de service de l’annuaire.",
  clearPassword: "effacer le mot de passe",
  saveLogin: "Enregistrer les paramètres de connexion",
  dirtyLogin: "Vous avez des paramètres de connexion non enregistrés. Quitter et les perdre ?",
  oidcSecretHint: "Retrouvez le secret dans les paramètres du client chez le fournisseur d’identité (dans Keycloak : onglet « Credentials » du client).",
  clearSecret: "effacer le secret",
  saveSso: "Enregistrer les paramètres d’authentification unique",
  dirtySso: "Vous avez des paramètres d’authentification unique non enregistrés. Quitter et les perdre ?",
  smtpPasswordHint: "Mot de passe du compte de l’expéditeur des e-mails.",
  saveMail: "Enregistrer les paramètres de messagerie",
  dirtyMail: "Vous avez des paramètres de messagerie non enregistrés. Quitter et les perdre ?",
  setKeep: "renseigné, à conserver",
  notSet: "non renseigné",
  workspaceValue: "Pour ce portail : {value1}",
  pemFormat: "Format : un bloc de {value1} à {value2}",
  example: "Par exemple : {value1}",
  set: "renseigné",
  missing: "non renseigné",
  requiredHint: "Cette rubrique ne peut pas être activée sans ce champ",
  saving: "Enregistrement…",
  invalidFields: "Certaines règles ne sont pas respectées : voir les remarques sous les champs.",
  checksUseSaved: "Vous avez des modifications non enregistrées : les vérifications ci-dessous utilisent les paramètres enregistrés.",
  mailSavesFirst: "Vous avez des modifications non enregistrées : l’e-mail de test ci-dessous les enregistrera d’abord.",
};

export const SETTINGS_SEARCH_TEXT: Messages<typeof en.SETTINGS_SEARCH_TEXT> = {
  label: "Trouver un paramètre",
  hint: "Par exemple « corbeille », « modèle » ou le nom d’un paramètre. La recherche porte sur le libellé ou la clé, dans toutes les rubriques.",
  empty: "Aucun résultat. Essayez un autre mot ou un autre nom de paramètre.",
};

export const SHELL_TEXT: Messages<typeof en.SHELL_TEXT> = {
  logout: "Se déconnecter",
  skip: "Aller au contenu",
  closeMenu: "Fermer le menu",
  openMenu: "Ouvrir le menu",
  navigation: "Navigation",
  sections: "Rubriques",
};

export const SPACE_CARD_TEXT: Messages<typeof en.SPACE_CARD_TEXT> = {
  noData: "aucune donnée",
  archived: "{value1}en archive",
  newProject: "Nouveau projet",
  newProjectHint: "Mémoire partagée de l’équipe du projet",
  recordNoun: (n: number): string => pluralOf("fr", n, { one: "fiche", other: "fiches" }),
  processingCount: (n: number): string => `${formatCount(n)} en cours de traitement`,
};

export const SPACE_SEARCH_TEXT: Messages<typeof en.SPACE_SEARCH_TEXT> = {
  searchIn: (name: string): string => `Rechercher dans « ${name} »`,
};

export const TABLE_WRAP_TEXT: Messages<typeof en.TABLE_WRAP_TEXT> = {
  moreColumns: "autres colonnes →",
  start: "← retour au début",
};

export const TEST_AFTER_SAVE_TEXT: Messages<typeof en.TEST_AFTER_SAVE_TEXT> = {
  saveFailedText: "Les paramètres n’ont pas été enregistrés : corrigez les champs marqués ci-dessus. Aucun e-mail n’a été envoyé.",
  sending: "Envoi…",
  saving: "Enregistrement…",
  hint: "Les paramètres ci-dessus seront enregistrés avant l’envoi de l’e-mail, afin qu’il reflète vos modifications.",
};

export const TOASTS_TEXT: Messages<typeof en.TOASTS_TEXT> = {
  failed: "Action impossible : actualisez la page et réessayez",
  close: "Fermer la notification",
};

export const UI_TEXT: Messages<typeof en.UI_TEXT> = {
  details: "Détails pour l’assistance informatique",
  responseLost: "La connexion à la mémoire a été perdue avant la fin de la réponse.",
  directoryUnavailable: "L’annuaire de l’entreprise ne répond pas : réessayez plus tard.",
  failed: "La mémoire a renvoyé une erreur.",
  loadFailed: "Chargement impossible : {value1}.",
  externalUnavailable: "La connexion depuis l’extérieur n’est pas configurée sur ce serveur : prévenez l’administrateur de la mémoire.",
  externalUnavailableAdmin: "La connexion depuis l’extérieur n’est pas configurée sur ce serveur : la passerelle ne peut pas lire les ancres de confiance signées du périmètre externe (pas d’adresse MCP). Vérifiez le lien avec le serveur externe (setup edge-link) et la ligne edge_document_unavailable du journal de la passerelle.",
  confirmationNotShown: "Rien n’a été fait\u00a0: la confirmation de cette action n’a pas pu s’afficher. Elle a besoin des scripts du navigateur. Autorisez les scripts pour ce site, rechargez la page et réessayez.",
};

export const VIEW_AS_TEXT: Messages<typeof en.VIEW_AS_TEXT> = {
  auditorBarText: "Vous consultez la console d’administration en tant qu’auditeur de sécurité. Le « Journal d’audit », le « Rapport » et la « Qualité de la recherche » sont accessibles ; les modifications sont désactivées.",
  returnAdmin: "Revenir au mode administration",
};

export const GROUP_VALIDITY_TEXT: Messages<typeof en.GROUP_VALIDITY_TEXT> = {
  stale: "Non vérifiés à temps : membres retirés jusqu’à la réponse de l’annuaire",
  validUntil: "appartenance valable jusqu’au {until}",
};

export const PAGER_NOUNS: Messages<typeof en.PAGER_NOUNS> = {
  rows: "lignes", records: "fiches", meetings: "réunions", colleagues: "collègues", clients: "clients", consents: "consentements",
  proposals: "propositions", versions: "versions", alerts: "alertes", decisions: "décisions", risks: "questions et risques", deadlines: "échéances",
};

export const PAGER_COUNTS: Messages<typeof en.PAGER_COUNTS> = {
  rows: (n: number): string => `Lignes affichées : ${n}`,
  records: (n: number): string => `Fiches affichées : ${n}`,
  meetings: (n: number): string => `Réunions affichées : ${n}`,
  colleagues: (n: number): string => `Collègues affichés : ${n}`,
  clients: (n: number): string => `Clients affichés : ${n}`,
  consents: (n: number): string => `Consentements affichés : ${n}`,
  proposals: (n: number): string => `Propositions affichées : ${n}`,
  versions: (n: number): string => `Versions affichées : ${n}`,
  alerts: (n: number): string => `Alertes affichées : ${n}`,
  decisions: (n: number): string => `Décisions affichées : ${n}`,
  risks: (n: number): string => `Questions et risques affichés : ${n}`,
  deadlines: (n: number): string => `Échéances affichées : ${n}`,
  custom: (noun: string, n: number): string => `${noun} : ${n} à l’écran`,
  local: (label: string, total: number, shown: number, page: number, pages: number): string => `${label} : ${total}${total > shown ? ` · ${shown} à l’écran` : ""}${pages > 1 ? ` · page ${page} sur ${pages}` : ""}`,
};

export const STATUS_LINE_TEXT: Messages<typeof en.STATUS_LINE_TEXT> = {
  setupOpenUntil: "mode de configuration ouvert jusqu’au",
  securityBasic: "mode de sécurité : basic",
  securityAdvanced: "mode de sécurité : advanced",
  returnRequested: " (retour à basic demandé)",
  details: "détails",
};
