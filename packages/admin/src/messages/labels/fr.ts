// The labels, titles and hints of the admin panel and the workspace in French. Same constants and keys as en.ts.
import type { DeactivationPolicy } from "../../lib/labels";
import { pluralOf } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { ClaimedKind, ClaimedSource, ClientKind, MemoryEffect, PersonalClassReason } from "../../lib/types";

const DEACTIVATION_EFFECTS_DELETE = "Les appartenances aux espaces sont retirées. Toutes les clés de la personne sont révoquées définitivement : une réactivation exige de nouvelles clés. Son espace personnel est gelé, et ses fiches sont supprimées à l’issue de la durée de conservation configurée (access.dismissed_retention_days, 90 jours par défaut). Les fiches qu’elle a déplacées vers des projets, des équipes et « Connaissances de l’entreprise » y restent. Un fichier importé à la fois dans l’espace personnel et dans un projet ou une équipe passe à l’équipe ou au projet où il a d’abord été placé. Un fichier importé uniquement dans l’espace personnel et dans « Connaissances de l’entreprise » passe à « Connaissances de l’entreprise » pour examen par les responsables des connaissances, sauf s’ils l’y ont retiré auparavant (il est alors supprimé avec l’espace personnel). Une réactivation avant la fin de la durée de conservation dégèle l’espace. Pour les comptes de test (adresses en corp.test ou dans le domaine .test), les fiches sont supprimées immédiatement de l’espace de toute l’entreprise et au bout d’une heure de leurs autres espaces (access.test_leftovers_grace_minutes) ; access.test_leftovers_scope détermine si cette suppression a lieu. Quand le profil porte l’indicateur de test (également posé par les vérifications), les fiches de l’espace de toute l’entreprise sont supprimées immédiatement, quelle que soit l’adresse.";

export const CATEGORY_TITLES: Messages<typeof en.CATEGORY_TITLES> = {
    models: "Modèles et passerelle",
    retrieval: "Recherche sémantique",
    storage: "Stockage",
    integrations: "Intégrations",
    processing: "Traitement",
    limits: "Limites",
    search: "Recherche",
    access: "Accès",
    meetings: "Réunions",
    open_check: "contrôle avant ouverture",
    observability: "Observabilité",
    ldap: "Connexion et LDAP",
    oidc: "Authentification unique (OpenID Connect)",
    oauth: "Connexion des agents (OAuth)",
    agent_auth: "Connexion des agents (intégrée)",
    smtp: "E-mail (SMTP)",
    onboarding: "Premiers pas",
    topics: "Sujets",
    approvals: "Approbation des actions",
    edge: "Accès externe",
    admin: "Équipe d’administration",
    security: "Sécurité",
    locale: "Langue",
};

export const CATEGORY_HINTS: Messages<typeof en.CATEGORY_HINTS> = {
    models: "Passerelle de la plateforme, modèle de traitement, délais et relances des modèles.",
    retrieval: "Modèle de recherche sémantique et modèle de reclassement sur la passerelle de la plateforme.",
    storage: "Stockage compatible S3 pour les fichiers d’origine : compartiments et identifiants distincts pour chaque classe de données.",
    integrations: "Connecteurs vers des systèmes externes (recherche d’entreprises et d’affaires, réception de données) et convertisseur de documents.",
    processing: "Plage nocturne, découpage en fragments, budgets des modèles, relances des tâches de fond et versions des prompts.",
    limits: "Limites de requêtes par clé et tailles d’import.",
    search: "Dictionnaire des sujets et ajustements du classement de la recherche.",
    access: "Adresses de la mémoire, fournisseurs de confiance, liens signés, rôles, serveur du portail, corbeille, examen de « Connaissances de l’entreprise », nettoyage des données de test et suppression définitive. La durée de session et le délai d’inactivité se règlent dans « Connexion et LDAP » ; l’adresse du portail, dans « E-mail (SMTP) ». Ils sont en lecture seule ici.",
    meetings: "Consentement des personnes qui participent aux réunions : le texte que l’expéditeur confirme par une case à cocher, et sa version. Une nouvelle version prend effet immédiatement ; la version précédente n’est plus acceptée.",
    oauth: "Connectez les agents MCP par le fournisseur d’identité de votre entreprise (OpenID Connect) : adresse de la ressource, applications autorisées et durée de la connexion. Aucun secret client n’est nécessaire. Une fois activée, « Connecter un agent » ouvre la connexion avec le compte professionnel ; « Vue d’ensemble » et « Clés et agents » y renvoient aussi. Une clé personnelle reste disponible dans l’onglet « Avec une clé personnelle ». En désactivant cette option, on revient aux connexions par clé uniquement.",
    agent_auth: "Connexion des agents sans fournisseur d’identité distinct : l’agent ouvre un navigateur, vous vous connectez au portail et vous approuvez la connexion. Utilisez external pour le fournisseur d’identité de l’entreprise (« Connexion des agents (OAuth) »), builtin pour la connexion propre à la mémoire, ou off pour les clés personnelles uniquement. Cette rubrique couvre aussi les applications préenregistrées, les Client ID Metadata Documents (CIMD) et la Dynamic Client Registration (DCR).",
    observability: "Collecteur OTLP, niveau de journalisation et résultats de recherche.",
    onboarding: "Premiers pas des personnes et des équipes : descriptions des espaces, vue d’ensemble, « Vous pouvez ajouter », imports de dossiers, étapes de progression et réunions passées.",
    topics: "Sujets des espaces et manière dont ils sont attribués. Vide pour l’instant.",
    approvals: "Cartes d’approbation des actions des agents. Vide pour l’instant.",
    edge: "Accéder à la mémoire par Internet : connexion externe et serveur externe (périmètre externe) qui reçoit les fiches publiées.",
    admin: "Connexion de l’équipe d’administration, clés et sessions, secondes signatures, accès d’urgence et alertes.",
    locale: "La langue que les agents voient dans les outils de la mémoire : noms et descriptions des outils, instructions de connexion, ressources et prompts MCP. Les identifiants et schémas des outils ne changent pas. Les agents reçoivent le texte mis à jour sous 5 minutes ou après le redémarrage de la session.",
};

export const CHECK_TITLES: Messages<typeof en.CHECK_TITLES> = {
    origin_allowlist: "liste des Origin autorisées",
    t1_gate: "passerelle T1 (fournisseurs T1)",
    settings: "paramètres obligatoires",
    db_open: "base de la classe ouverte",
    db_closed: "base de la classe fermée",
    audit_append_only: "journal d’audit en ajout seul",
    embedder: "service de vectorisation",
    embedder_model: "modèle de recherche sémantique",
    fts_index: "langue de la recherche par mots",
    embedding_index: "revectorisation de la recherche sémantique",
    platform: "passerelle de la plateforme",
    models: "modèles : connexions et accès aux fiches",
    storage: "stockage objet",
    storage_isolation: "séparation du stockage par classe",
    original_storage: "stockage des fichiers d’origine",
    database: "base de données principale",
    schema: "schéma de la base de données",
    ldap: "connexion par annuaire (LDAP)",
    oidc: "authentification unique (OpenID Connect)",
    oauth: "connexion des agents avec un compte professionnel (OAuth)",
    smtp: "e-mail (SMTP)",
    llm: "modèle : pause, charge et attente",
    converter: "convertisseur de documents : connexion et file d’attente",
    edge_export: "export vers le périmètre externe (accès externe)",
    test_hooks: "crochets de test de recette",
    open_check: "contrôle avant ouverture des fiches",
    class_consistency: "cohérence des classes de données entre les bases",
    group_sync: "synchronisation des groupes de l’annuaire (appartenance aux espaces)",
    external_channel: "adresse externe et adresses des agents",
    external_login: "connexion externe : service de vérification et pause",
    calls_lane: "appels venus de l’extérieur : socket de l’exécuteur",
    disk_guard: "espace disque : réception des fichiers",
    audit_outbox: "file d’envoi du journal d’audit",
    alert_channel: "e-mails d’alerte sur les connexions externes",
    tls_links: "liens sans TLS (chiffrement de la connexion)",
    secrets_source: "clés de service : sources des identifiants",
    local_admin_factor: "second facteur de l’administrateur local",
    workplace_local_factor: "code de connexion des comptes locaux à l’espace de travail",
    deploy_profile: "profil de déploiement",
    proxy_trust: "proxy non fiable : les adresses des clients sont perdues",
};

export const EFFECT_TITLES: Messages<typeof en.EFFECT_TITLES> = {
    base: "Accès de base",
    space_owner: "Propriétaire des espaces concernés",
    space_reader: "Lecture des espaces concernés",
    admin: "Administration sans lecture du contenu",
    audit: "Lecture du journal d’audit",
    none: "Aucun effet dans la mémoire",
};

export const EFFECT_HINTS: Messages<typeof en.EFFECT_HINTS> = {
    base: "Membre du personnel actif : vos fiches, « Connaissances de l’entreprise », vos équipes et l’espace de votre département.",
    space_owner: "Un responsable de département est propriétaire de l’espace de son département ; une personne désignée responsable des connaissances est propriétaire de « Connaissances de l’entreprise ».",
    space_reader: "Lecture des espaces concernés sans écriture ; exige une attribution explicite.",
    admin: "Personnes, services, clés, espaces et paramètres : le contenu des fiches est inaccessible.",
    audit: "Journal d’audit : faits des requêtes, sans le contenu des fiches.",
    none: "Rôles que définissent d’autres systèmes de votre organisation, et rôles de la mémoire dont l’effet est différé. Conservés pour référence ; ils n’étendent PAS l’accès aux données de la mémoire.",
};

export const ORIGIN_TITLES: Messages<typeof en.ORIGIN_TITLES> = { memory: "mémoire", hub: "portail de l’entreprise", service: "service", source_system: "système source" };

export const SCOPE_TITLES: Messages<typeof en.SCOPE_TITLES> = {
    own: "vos propres fiches",
    org_unit: "département",
    org_branch: "branche de départements",
    company: "entreprise",
    space: "espace",
    objects: "objets",
    catalog: "annuaire",
};

export const SCOPE_REF_HINTS: Messages<typeof en.SCOPE_REF_HINTS> = {
    org_unit: "code du département",
    org_branch: "code du département racine de la branche",
    space: "nom technique de l’espace",
    objects: "identifiants des objets",
};

export const BASIS_TITLES: Messages<typeof en.BASIS_TITLES> = {
    request: "demande",
    manual: "décision manuelle",
    org_table: "organigramme",
    directory: "annuaire (LDAP)",
    bitrix: "connecteur CRM",
    sap: "SAP",
};

/** Stored provenance codes of grants (approved_by) and keys (basis) written by the gateway itself. */
export const PROVENANCE_TITLES: Messages<typeof en.PROVENANCE_TITLES> = {
    installation_code: "code d’installation",
    self_service: "libre-service",
};

export const SERVICE_KIND_TITLES: Messages<typeof en.SERVICE_KIND_TITLES> = {
    transcriber: "service de transcription",
    chat: "agent conversationnel",
    meeting_assistant: "assistant de réunion",
    converter: "convertisseur",
    audio_agent: "agent audio",
    pipeline: "chaîne de traitement",
    other: "autre",
};

export const CLIENT_KIND_TITLES: Messages<typeof en.CLIENT_KIND_TITLES> = {
    claude_code: "Claude Code",
    codex: "Codex",
    cursor: "Cursor",
    cloud_other: "Autre agent cloud",
    script: "Script ou programme local",
};

export const LABELS_TEXT: Messages<typeof en.LABELS_TEXT> = {
    clientKindNone: "non précisée (cloud)",
    clientKindHint: "Un agent cloud (Claude Code, Codex, Cursor et autres) écrit des notes et des documents dans votre espace personnel sous forme de fiches ouvertes tant que les fiches des agents dans l’espace personnel sont ouvertes (voir « Fiches des agents dans votre espace personnel » sur cette page). Vos agents peuvent les trouver ; les collègues ne les voient pas. Une fiche avec des détections du contrôle avant ouverture (numéros de téléphone, mots de passe, NDA…) est enregistrée comme fermée ; les réunions y sont toujours fermées. Un script ou un programme local importe sans le modèle : tout ce qu’il écrit dans l’espace personnel est fermé, et ce paramètre n’a pas d’effet sur lui. Vous pouvez montrer une fiche aux agents ici, dans le portail.",
    searchSliceOther: "autres",
    unknown: "inconnu",
    conversionTextPartial: "le texte extrait peut être incomplet ou non vérifié. Vérifiez l’original",
    conversionTextNotFoundPdf: "aucun texte lisible n’a été obtenu à partir du fichier : la fiche ne peut pas être retrouvée par les mots du document. Importez un PDF dont vous pouvez sélectionner et copier le texte. Si les pages du fichier sont des images, sa lecture nécessite un convertisseur de documents capable de reconnaître le texte",
    conversionOpenPartialKept: "le document n’a pas pu être vérifié en entier, le fichier lui-même n’est donc pas disponible ; le texte extrait se trouve sur cette page",
    conversionTextNotFound: "aucun texte lisible n’a été obtenu à partir du fichier : la fiche ne peut pas être retrouvée par les mots du document. Importez un fichier qui contient du texte",
    failedWhy: (why: string): string => `${why.charAt(0).toUpperCase()}${why.slice(1)}.`,
    conversionLine: (head: string, why: string): string => why ? `${head} : ${why}` : head,
    originalPartial: "Le fichier lui-même n’est pas disponible : le document n’a pas pu être vérifié en entier. Le texte extrait se trouve sur cette page.",
    originalUnavailable: "Le fichier lui-même n’est pas disponible : aucun texte lisible n’a été obtenu, et le document n’a pas pu être vérifié en entier.",
    agentFileLine: (reasons: readonly string[]): string => `Le texte est accessible aux agents. Le fichier lui-même est réservé aux personnes : ${reasons.length ? reasons.join(" ; ") : "il contient des éléments absents du texte qui n’ont pas été vérifiés"}.`,
    queueLine: (lane: string | null | undefined, hint: string, minutes: number | null): string => `${lane ? `File : ${lane}` : "File de traitement"}. ${lane ? hint : "Les étapes s’actualisent automatiquement."}${minutes !== null ? ` Attente estimée : ${formatCount(minutes)} ${pluralOf("fr", minutes, { one: "minute", other: "minutes" })}.` : ""}`.trim(),
    graceTitle: (minutes: number): string => {
      if (minutes === 60) return "une heure";
      if (minutes > 0 && minutes % 1440 === 0) { const n = minutes / 1440; return `${formatCount(n)} ${pluralOf("fr", n, { one: "jour", other: "jours" })}`; }
      if (minutes > 0 && minutes % 60 === 0) { const n = minutes / 60; return `${formatCount(n)} ${pluralOf("fr", n, { one: "heure", other: "heures" })}`; }
      return `${formatCount(minutes)} ${pluralOf("fr", minutes, { one: "minute", other: "minutes" })}`;
    },
    deactivationEffects: (p: DeactivationPolicy): string => {
      if (p.personal === "delete") return DEACTIVATION_EFFECTS_DELETE;
      const meetings = p.meetings === "wait"
        ? "Les réunions de la personne restent chez elle : les personnes qui participent peuvent les voir, mais personne ne les organise plus."
        : `${p.after_days > 0 ? `Après ${formatCount(p.after_days)} ${pluralOf("fr", p.after_days, { one: "jour", other: "jours" })}` : "Dès le départ"} (access.dismissed_custody_after_days), les réunions de la personne qui comptent d’autres participants passent à la personne dépositaire. Elle devient la personne qui organise ; les personnes qui participent voient toujours les réunions.`;
      return "Les appartenances aux espaces sont retirées. Toutes les clés de la personne sont révoquées définitivement : une réactivation exige de nouvelles clés. "
        + "L’espace personnel de la personne est gelé et conservé sans limite de durée : rien n’est supprimé, corbeille comprise. "
        + "Est dépositaire, dans cet ordre : le responsable hiérarchique de la personne dans l’organigramme, puis le responsable de département si aucun responsable hiérarchique n’est indiqué, ou la personne que vous désignez dans son profil si aucun des deux n’est disponible. "
        + "La personne dépositaire peut lire l’espace personnel dans le portail ; ses agents ne voient pas ces fiches. "
        + `${meetings} Une réactivation dégèle l’espace et rend ses réunions à la personne. `
        + "Pour les comptes de test (adresses en corp.test ou dans le domaine .test), les fiches sont supprimées immédiatement de l’espace de toute l’entreprise et au bout d’une heure de leurs autres espaces (access.test_leftovers_grace_minutes) ; access.test_leftovers_scope détermine si cette suppression a lieu. "
        + "Leur espace personnel est supprimé à l’issue de la durée de conservation configurée (access.dismissed_retention_days, 90 jours par défaut). "
        + "Quand le profil porte l’indicateur de test (également posé par les vérifications), les fiches de l’espace de toute l’entreprise sont supprimées immédiatement, quelle que soit l’adresse.";
    },

};

export const CLAIMED_KIND_TITLES: Messages<typeof en.CLAIMED_KIND_TITLES> = {
    script: "Script",
    transport: "Bibliothèque HTTP (non reconnue)",
    internal: "Vérifications et portail de la mémoire",
};

export const CLAIMED_SOURCE_TITLES: Messages<typeof en.CLAIMED_SOURCE_TITLES> = {
    meta: "clientInfo à chaque requête",
    initialize: "clientInfo à la connexion (initialize)",
    user_agent: "en-tête User-Agent",
};

export const CLIENT_MISMATCH_TITLES: Messages<typeof en.CLIENT_MISMATCH_TITLES> = { warn: "écart", info: "pour information" };

export const CLIENT_KIND_PANEL_HINTS: Messages<typeof en.CLIENT_KIND_PANEL_HINTS> = {
    personal: "client_kind : où la personne utilisera la clé. Un agent cloud écrit des notes et des documents dans son espace personnel sous forme de fiches ouvertes, jusqu’à ce qu’elle ferme les fiches des agents (« Clés et agents » → « Fiches des agents dans votre espace personnel »). Les fiches avec des détections du contrôle avant ouverture sont fermées. Un script ou un programme local écrit des fiches fermées, car il importe sans le modèle. Les réunions de l’espace personnel sont toujours fermées, quelle que soit l’application. La personne voit l’application dans « Clés et agents ».",
    extended: "client_kind : où la personne utilisera la clé. Une clé étendue peut lire les fiches fermées, ses fiches dans l’espace personnel sont donc fermées pour toutes les applications. Ici, l’application est une étiquette pour la personne et pour le journal d’audit ; elle n’a pas d’effet sur la classe de données. La personne voit l’application dans « Clés et agents ».",
};

export const PERSONAL_CLASS_REASON_TITLES: Messages<typeof en.PERSONAL_CLASS_REASON_TITLES> = {
    notebook: "les fiches des agents dans l’espace personnel sont ouvertes",
    notebook_off: "la personne a fermé les fiches des agents dans l’espace personnel",
    script: "clé de script ou de programme local",
    reads_closed: "la clé peut lire les fiches fermées",
    service: "clé de service",
};

export const KEY_KIND_TITLES: Messages<typeof en.KEY_KIND_TITLES> = {
    personal: "personnelle",
    service: "de service",
    extended: "étendue",
    system: "système",
    session: "session du portail",
};

export const SESSION_SOURCE_TITLES: Messages<typeof en.SESSION_SOURCE_TITLES> = { ldap: "compte AD", oidc: "authentification unique", test: "connexion de test de recette" };

export const SPACE_KIND_TITLES: Messages<typeof en.SPACE_KIND_TITLES> = { personal: "espace personnel", team: "espace d’équipe", org: "Connaissances de l’entreprise", project: "projet" };

export const CREATED_VIA_TITLES: Messages<typeof en.CREATED_VIA_TITLES> = { workplace: "portail", mcp: "agent (MCP)", admin: "console d’administration", org_table: "organigramme", unknown: "non consigné" };

export const GROUP_STATUS_TITLES: Messages<typeof en.GROUP_STATUS_TITLES> = {
    pending: "pas encore synchronisé", ok: "synchronisé", missing: "absent de l’annuaire : appartenance inchangée", too_large: "au-dessus de la limite : appartenance gelée", error: "erreur d’annuaire",
};

export const CLASS_TITLES: Messages<typeof en.CLASS_TITLES> = { open: "ouverte", closed: "fermée" };

export const AUDIT_EVENT_TITLES: Messages<typeof en.AUDIT_EVENT_TITLES> = {
    read: "lecture",
    search: "recherche",
    list: "liste",
    write: "écriture",
    promote: "déplacement entre espaces",
    open: "montrer aux agents",
    forget: "suppression et corbeille",
    extended_key_use: "clé étendue",
    t1_fallback: "repli T1",
    confirmation: "confirmation",
    admin: "administration",
    processing: "traitement",
    auth_failure: "connexion refusée",
    rate_limited: "limite de requêtes dépassée",
    class_move: "changement d’accès (ouvert/fermé)",
    purge: "purge",
    directory: "recherche dans l’annuaire",
    external: "accès externe",
};

export const RECORD_TYPE_TITLES: Messages<typeof en.RECORD_TYPE_TITLES> = { document: "document", transcript: "réunion", event: "décision ou tâche", summary: "compte rendu de réunion", profile: "profil", note: "note" };

export const SPACE_ROLE_TITLES: Messages<typeof en.SPACE_ROLE_TITLES> = { owner: "propriétaire", member: "membre", reader: "lecture seule" };

export const SPACE_ROLE_YOU: Messages<typeof en.SPACE_ROLE_YOU> = { owner: "vous êtes propriétaire", member: "vous êtes membre", reader: "vous avez un accès en lecture seule" };

export const SPACE_ROLE_HINTS: Messages<typeof en.SPACE_ROLE_HINTS> = {
    owner: "lit tout dans l’espace, y écrit des fiches, déplace ses propres fiches, supprime les fiches de l’espace et gère les membres ajoutés manuellement",
    member: "lit tout dans l’espace et y écrit ; peut déplacer et supprimer ses propres fiches",
    reader: "lit uniquement les fiches de l’espace",
};

export const VIA_TITLES: Messages<typeof en.VIA_TITLES> = { personal: "espace personnel", org_unit: "organigramme : département", grant: "attribution de rôle", manual: "ajouté manuellement", org: "tout le personnel de l’entreprise", group: "groupe AD" };

export const EVENT_KIND_TITLES: Messages<typeof en.EVENT_KIND_TITLES> = { decision: "décision", action: "tâche", question_risk: "risque ou question", fact: "fait", note: "note" };

export const ORIGIN_RECORD_TITLES: Messages<typeof en.ORIGIN_RECORD_TITLES> = { document: "issue d’un document", human: "dite par une personne", model: "créée automatiquement", agent: "fiche d’agent" };

export const SOURCE_KIND_TITLES: Messages<typeof en.SOURCE_KIND_TITLES> = {
    upload: "import de fichier", agent: "via MCP : agent ou portail", ingest: "reçue d’un système source",
    transcript: "transcription de réunion", email: "e-mail", promote: "déplacée depuis un autre espace",
    correction: "correction fournie par une personne",
};

export const SEARCH_MODE_TITLES: Messages<typeof en.SEARCH_MODE_TITLES> = { hybrid: "standard", keyword: "mots exacts", semantic: "par le sens", recent: "récent" };

export const SEARCH_MODE_HINTS: Messages<typeof en.SEARCH_MODE_HINTS> = { hybrid: "posez votre question avec vos mots : recherche par les mots et par le sens", keyword: "codes, abréviations et noms exacts", semantic: "sens proche, même avec d’autres mots", recent: "nouvelles fiches correspondant aux filtres, sans requête" };

export const CONVERSION_STATUS_TITLES: Messages<typeof en.CONVERSION_STATUS_TITLES> = { pending: "conversion en cours", done: "conversion terminée", failed: "conversion en échec" };

export const CONVERSION_ERROR_TITLES: Messages<typeof en.CONVERSION_ERROR_TITLES> = {
    converter_too_large: "le document n’a pas pu être traité avec les ressources disponibles",
    converter_unsupported: "le convertisseur ne prend pas en charge ce format",
    converter_auth: "le convertisseur a refusé les identifiants : contactez l’équipe d’administration",
    converter_timeout: "le convertisseur n’a pas répondu à temps",
    converter_rejected: "le convertisseur a refusé de traiter le fichier",
    converter_no_text: "aucun texte trouvé dans le fichier : importez un fichier qui contient du texte",
    converter_run_gone: "l’exécution de la conversion a été perdue : importez de nouveau le fichier sous un autre nom. Il devient un nouveau document et cette fiche est conservée",
    converter_http: "échec de la conversion : une erreur s’est produite pendant le traitement. L’équipe d’administration peut relancer",
    converter_network: "le convertisseur n’a pas répondu. L’équipe d’administration peut relancer",
    converter_fail_retryable: "le convertisseur n’a pas pu traiter le fichier : vous pouvez cliquer sur « Traiter maintenant »",
    converter_cancelled: "le traitement a été arrêté par le convertisseur : vous pouvez cliquer sur « Traiter maintenant »",
    converter_stuck: "le convertisseur n’a jamais commencé à traiter le document : vous pouvez cliquer sur « Traiter maintenant »",
    converter_deadline: "le convertisseur a dépassé le délai : vous pouvez cliquer sur « Traiter maintenant »",
    converter_result_missing: "le convertisseur n’a pas renvoyé le résultat terminé. L’équipe d’administration enquêtera",
    converter_copies_limit: "le convertisseur a perdu l’import à plusieurs reprises. L’équipe d’administration peut relancer",
    converter_doc_error: "le convertisseur ne renvoie pas le résultat de ce document. L’équipe d’administration enquêtera",
    converter_encrypted: "le fichier est protégé par un mot de passe : retirez le mot de passe et importez-le de nouveau",
    converter_malformed: "le fichier est endommagé : corrigez-le, puis importez le fichier corrigé",
    converter_gave_up: "le document n’a pas pu être traité",
    converter_unexpected: "échec du traitement. L’équipe d’administration enquêtera",
    converter_patience: "le convertisseur n’a pas répondu pendant longtemps. L’équipe d’administration peut relancer",
    converter_assurance_conflict: "le convertisseur n’a pas fourni de texte pour cette exécution. L’équipe d’administration enquêtera",
    original_changed: "le fichier dans le stockage a changé. Importez de nouveau le fichier sous un autre nom\u00a0: il devient un nouveau document et cette fiche est conservée",
    original_missing: "cette fiche ne contient pas de fichier. Importez de nouveau le fichier sous un autre nom\u00a0: il devient un nouveau document et cette fiche est conservée",
    open_check: "le document n’a pas passé le contrôle pour les données ouvertes aux agents",
    open_check_later: "le contrôle pour les données ouvertes aux agents n’a pas pu être effectué. Importez de nouveau le document plus tard",
    open_check_partial: "le document n’a pas pu être vérifié en entier. Importez-le dans un espace fermé dont les membres peuvent le lire",
    open_check_finding: "le document n’a pas passé le contrôle pour les données ouvertes aux agents : importez-le dans un espace fermé dont les membres peuvent le lire",
    open_check_fallback_failed: "le passage en accès fermé après une détection a échoué à plusieurs reprises : le document est masqué et personne ne peut télécharger le fichier (l’original est conservé dans une équipe ou un projet). « Réessayer » sous « Changements de classe de données » le passera en accès fermé, où la conversion reprendra automatiquement",
    version_refused: "la nouvelle version n’a pas été ajoutée au document",
};

export const CONVERSION_PDF_TITLES: Messages<typeof en.CONVERSION_PDF_TITLES> = {
    converter_no_text: "aucun texte trouvé dans le fichier\u00a0: il semble contenir des scans ou des photos de pages. Importez un PDF dont vous pouvez sélectionner et copier le texte. Si les pages du fichier sont des images, sa lecture nécessite un convertisseur de documents capable de reconnaître le texte",
};

export const CONVERSION_OFFICE_TITLES: Messages<typeof en.CONVERSION_OFFICE_TITLES> = {
    converter_too_large: "le tableau est trop volumineux pour être lu en entier. Le texte préparé peut occuper environ 1\u00a0Mo, et chaque valeur y porte le nom de sa colonne\u00a0: un fichier de quelques centaines de kilo-octets peut donc déjà atteindre cette limite. Un CSV peut en outre contenir au plus 4\u00a0Mo, 100\u202f000 lignes, 256 colonnes et 65\u202f536 caractères par cellule (certains, comme beaucoup d’émojis, comptent pour plus d’un). Découpez le fichier ou raccourcissez les longues cellules, puis importez-le de nouveau",
    converter_no_text: "aucun texte trouvé dans le fichier : le tableau est vide. Importez un fichier corrigé dont les cellules contiennent du texte",
};

export const CONVERSION_VERSION_TITLES: Messages<typeof en.CONVERSION_VERSION_TITLES> = {
    original_changed: "le fichier dans le stockage a changé : importez de nouveau le fichier comme nouvelle version du document",
    original_missing: "cette fiche ne contient pas de fichier\u00a0: importez de nouveau le fichier comme nouvelle version du document",
    converter_run_gone: "l’exécution de la conversion a été perdue\u00a0: importez de nouveau le fichier comme nouvelle version du document",
    open_check_later: "le contrôle pour les données ouvertes aux agents n’a pas pu être effectué. Importez de nouveau le fichier plus tard comme nouvelle version du document",
};

export const AGENT_FILE_WHY_TEXT: Messages<typeof en.AGENT_FILE_WHY_TEXT> = {
    images: "il contient des images qui n’ont pas été vérifiées",
    pictures_skipped: "il contient des images qui n’ont pas été vérifiées",
    pdf_hidden_parts: "il contient des commentaires, des pièces jointes ou des champs de formulaire absents du texte",
    office: "le fichier peut contenir des éléments absents du texte : images, commentaires ou diapositives masquées",
    table_truncated: "le tableau est tronqué dans le texte",
    active_content: "il contient des macros ou d’autres contenus qui n’ont pas été vérifiés",
    other_format: "les fichiers de ce format ne sont pas fournis aux agents",
};

export const QUEUE_LANE_TITLES: Messages<typeof en.QUEUE_LANE_TITLES> = { now: "maintenant", day: "file de jour", night: "file de nuit" };

export const QUEUE_LANE_HINTS: Messages<typeof en.QUEUE_LANE_HINTS> = {
    now: "traité en premier, en général en quelques minutes.",
    day: "traité pendant la journée.",
    night: "le traitement a lieu la nuit : les fiches seront consultables par la recherche au matin. Besoin de les avoir plus tôt ? « Traiter maintenant » augmente leur priorité.",
};

export const MY_AUDIT_TITLES: Messages<typeof en.MY_AUDIT_TITLES> = { admin: "gestion" };

export const KEY_STATUS_TITLES: Messages<typeof en.KEY_STATUS_TITLES> = { current: "cette session", active: "active", revoked: "révoquée", expired: "expirée" } as const;

export const SOURCE_TITLES: Messages<typeof en.SOURCE_TITLES> = { org_table: "organigramme", directory: "annuaire", manual: "manuel", grant: "attribution", org: "structure de l’entreprise", group: "groupe AD" };

export const RELATION_TITLES: Messages<typeof en.RELATION_TITLES> = { head: "responsable de département", deputy: "adjoint", member: "membre du personnel" };

export const SPACE_STATUS_TITLES: Messages<typeof en.SPACE_STATUS_TITLES> = { active: "actifs", archived: "archivés", all: "tous" } as const;

export const PEOPLE_STATUS_TITLES: Messages<typeof en.PEOPLE_STATUS_TITLES> = { true: "actives", false: "désactivées (archivées)", all: "toutes" } as const;

export const LEFTOVERS_SCOPE_TITLES: Messages<typeof en.LEFTOVERS_SCOPE_TITLES> = { off: "désactivé", org: "espace de toute l’entreprise uniquement", all: "tous leurs espaces" };

export const LEFTOVERS_SKIPPED_TITLES: Messages<typeof en.LEFTOVERS_SKIPPED_TITLES> = {
    read_by_staff: "des membres du personnel ont lu la fiche",
    placed_by_staff: "un membre du personnel a placé le document",
    staff_participants: "une personne qui participe à la réunion est membre du personnel",
    pending_participants: "la réunion attend la première connexion des personnes qui y participent",
    unresolved_participants: "les personnes qui participent à la réunion n’ont pas été trouvées dans l’annuaire",
    foreign_owner: "des contenus d’une autre personne sont liés à la fiche",
};

export const LEFTOVERS_KEPT_TITLES: Messages<typeof en.LEFTOVERS_KEPT_TITLES> = {
    staff_records: "contient des fiches de membres du personnel",
    staff_members: "compte des membres du personnel",
    skipped_records: "contient des fiches qui ne peuvent pas être supprimées",
    service_space: "un service y écrit",
    unit_active: "le département est actif",
};

export const TEST_PURGE_MODE_TITLES: Messages<typeof en.TEST_PURGE_MODE_TITLES> = { off: "désactivé", auto: "automatiquement, toutes les heures" };

export const TEST_PURGE_STOP_TITLES: Messages<typeof en.TEST_PURGE_STOP_TITLES> = {
    S1: "le plan contient des données qui ne doivent jamais être supprimées",
    S2: "des fiches n’ont pas passé la vérification des règles",
    S3: "la limite par exécution a été dépassée",
    S4: "des fiches sont encore en cours de traitement",
    S5: "aucune sauvegarde vérifiée",
    S6: "la vérification indépendante du plan ne correspond pas",
    S7: "le plan est périmé ou endommagé",
    S8: "le nombre de membres du personnel ou d’espaces actifs ne correspond pas aux attentes",
    S9: "le journal d’audit a refusé l’événement",
    S10: "désactivé : mode de purge ou nettoyage des données de test",
    S11: "le nettoyage des fiches n’avance pas",
    S12: "la liste des réunions ne correspond pas à la liste approuvée",
    S13: "la base de données a refusé des données que le plan avait marquées pour suppression",
    S14: "des données hors test ont été touchées",
    S15: "une réunion approuvée semble réelle",
    S16: "d’autres connexions sont actives pendant la plage de maintenance",
    S17: "l’approbation du département est requise",
    S18: "le nettoyage des fiches est occupé depuis plus de 5 minutes",
};

export const TEST_PURGE_BACKLOG_TITLES: Messages<typeof en.TEST_PURGE_BACKLOG_TITLES> = {
    people: "comptes", spaces: "espaces", keys: "clés", sessions: "sessions", org_units: "départements", services: "services", entities: "entités",
};

export const LEFTOVERS_KIND_TITLES: Messages<typeof en.LEFTOVERS_KIND_TITLES> = { org: "toute l’entreprise", personal: "personnels", team: "équipes", project: "projets", dep: "départements" };

export const OBO_DENIAL_TITLES: Messages<typeof en.OBO_DENIAL_TITLES> = {
    obo_not_allowed: "le service n’est pas autorisé à agir au nom des personnes",
    obo_unknown_person: "la personne est inconnue ou inactive",
    obo_demo_person: "profil de démonstration de la vitrine des rôles",
    obo_key_paused: "la clé est suspendue",
};

export const OPEN_CHECK_KIND_TITLES: Messages<typeof en.OPEN_CHECK_KIND_TITLES> = { secret: "secrets", pii: "données personnelles", money: "montants", contract: "contrats", nda: "NDA", custom: "personnalisé", unchecked: "non vérifié", never_open: "« ne jamais ouvrir »" };

export const MOVE_VIA_TITLES: Messages<typeof en.MOVE_VIA_TITLES> = {
    person: "personne ou équipe d’administration", open_check_fallback: "mémoire : détection du contrôle avant ouverture (espace personnel ou fichier dans une équipe ou un projet)",
    agent_relayed: "agent sur instruction de la personne", human_workplace: "personne : rendre accessible aux agents",
    despite_rollback: "équipe d’administration : annulation du partage dans les équipes et les projets",
    resume_refused: "mémoire : remise en accès fermé, le partage a échoué à la seconde vérification",
    nda_recheck: "mémoire : nouvelle vérification avec la liste NDA",
};

export const MOVE_CONFIRMATION_TITLES: Messages<typeof en.MOVE_CONFIRMATION_TITLES> = { agent_relayed: "instruction de la personne via un agent", human_workplace: "personne dans le portail" };

export const OPEN_CHECK_VIA_TITLES: Messages<typeof en.OPEN_CHECK_VIA_TITLES> = {
    remember: "mémorisation", upload: "import", promote: "déplacement", open: "montrer aux agents", convert: "contrôle après extraction du texte", move: "changement de classe de données", derive: "généré par le modèle",
    space: "nom de l’espace",
    open_word: "ouvert sur instruction d’une personne",
    link: "lien de la fiche",
    correct: "correction",
    handover: "transmission d’une décision de réunion à un projet",
    nda_recheck: "nouvelle vérification avec la liste NDA",
};

export const OPEN_CHECK_FIELD_TITLES: Messages<typeof en.OPEN_CHECK_FIELD_TITLES> = {
    text: "texte", title: "titre", filename: "nom du fichier", source: "source", summary: "résumé", entities: "entités", original: "original", derived: "fiche dérivée",
    participants: "personnes qui participent à la réunion",
    name: "nom de l’espace", description: "description de l’espace", readme: "« En savoir plus sur cet espace »", slug: "nom technique de l’espace",
    quote: "citation", rationale: "justification",
};

export const OPEN_CHECK_UNCHECKED_TITLES: Messages<typeof en.OPEN_CHECK_UNCHECKED_TITLES> = {
    timeout: "délai dépassé", conversion_pending: "conversion en cours", conversion_failed: "conversion en échec", empty_text: "aucun texte",
    partial_text: "non vérifié en entier",
    original_unavailable: "original non lu", original_too_large: "original trop volumineux", check_failed: "échec de la vérification",
    busy: "serveur de contrôle occupé",
    tree_too_large: "historique des modifications trop long",
};

export const OPEN_REFUSED_TITLES: Messages<typeof en.OPEN_REFUSED_TITLES> = {
    changed: "non montrée aux agents : la fiche a changé après votre consentement. Ouvrez-la et examinez-la de nouveau",
    audience: "non montrée aux agents : le public de la fiche a changé. Ouvrez-la et examinez-la de nouveau",
    no_write: "non montrée aux agents : vous ne pouvez plus modifier les fiches de cet espace",
    disabled: "non montrée aux agents : l’équipe d’administration a désactivé le partage",
    found: "non montrée aux agents : le contrôle a détecté un nouvel élément. Ouvrez la fiche et examinez-la de nouveau",
    never_open: "non montrée aux agents : l’équipe d’administration interdit de partager ces fiches avec les agents",
    unchecked: "non montrée aux agents : la mémoire n’a pas pu contrôler la fiche à temps. Essayez de la montrer de nouveau dans quelques minutes",
    consent_needed: "non montrée aux agents : votre consentement date d’avant une mise à jour de la mémoire. Ouvrez la fiche et confirmez de nouveau le partage",
};

export const AUDIT_ACTION_TITLES: Messages<typeof en.AUDIT_ACTION_TITLES> = {
    plan: "plan d’actions groupées créé",
    plan_apply: "plan de modifications appliqué",
    plan_cancel: "plan de modifications annulé",
    plan_view: "plan de modifications consulté",
    // space export in the workplace: the download started and ended — the archive itself is not kept
    export: "export de l’espace démarré",
    export_done: "export de l’espace terminé",
    correct: "corrigée dans la mémoire",
    correct_proposed: "correction proposée",
    correct_confirm: "correction confirmée",
    correct_reject: "correction refusée",
    correct_withdraw: "correction retirée",
    link_confirm: "confirmé : remplacé ou corrigé",
    corrections_view: "corrections consultées",
    suppressed_by_correction: "événement non rétabli par la nouvelle extraction : une personne l’a corrigé",
    move_space: "déplacée entre espaces",
    return: "renvoyée dans l’espace personnel",
    delete: "placée dans la corbeille",
    restore: "restaurée depuis la corbeille",
    trash_purge: "supprimée définitivement de la corbeille",
    purge_now: "supprimée définitivement",
    close: "masquée aux agents",
    close_failed: "non masquée : le changement a échoué, les agents peuvent de nouveau trouver la fiche. Cliquez de nouveau sur « Masquer aux agents »",
    open: "montrée aux agents",
    key_issue_self: "clé personnelle générée",
    key_revoke_self: "clé personnelle révoquée",
    key_client_kind_set: "clé personnelle marquée comme clé de script",
    session_end: "session du portail fermée",
    sessions_end_all: "toutes les sessions du portail fermées",
    login: "connexion au portail",
    person_created: "profil créé à la première connexion",
    person_login_changed: "identifiant modifié (adresse e-mail dans l’annuaire)",
    person_name_changed: "nom ou service repris de l’annuaire",
    oidc_check: "vérification du fournisseur d’identité",
    smtp_test: "e-mail de test",
    operator_linked: "compte administrateur lié à une personne",
    mail_retry: "e-mail relancé",
    mail_cancel: "e-mail annulé",
    hidden_locator: "repère d’une fiche fermée",
    section_candidates: "titres de sections montrés à un agent : plusieurs sections correspondent, aucun texte fourni",
    placement: "placement",
    open_check_refused: "refusée par le contrôle avant ouverture",
    open_check_fallback: "enregistrée comme fermée par le contrôle avant ouverture",
    open_check_fallback_failed: "échec du passage en accès fermé après le contrôle avant ouverture",
    open_relayed: "montrée aux agents sur votre instruction via un agent",
    open_despite: "montrée par vous aux agents malgré une détection",
    open_refused: "non montrée aux agents : la fiche ou ses lecteurs ont changé, le partage a été désactivé ou le contrôle a détecté un nouvel élément. Ouvrez la fiche et examinez-la de nouveau",
    open_failed: "non montrée aux agents : le changement a échoué. Demandez de nouveau le partage",
    open_done: "montrée aux agents sur votre instruction : la mémoire a contrôlé de nouveau et passé la fiche en accès ouvert",
    open_word_denied: "un agent a demandé à partager une fiche avec les agents : seule une personne peut le faire dans le portail",
    close_rollback: "masquée aux agents par l’équipe d’administration : le partage malgré des détections dans les équipes et les projets a été annulé",
    convert_refused: "fichier non retraité : les agents n’en voient que le texte. Masquez d’abord la fiche",
    space_archive: "espace archivé",
    space_unarchive: "espace restauré depuis les archives",
    extended_open_denied: "un agent disposant d’un accès étendu n’a pas été autorisé à créer une fiche ouverte",
    derived_refused: "l’agent n’a pas enregistré la reformulation : elle serait visible par des personnes qui ne voient pas la source",
    handover: "décision de réunion transmise à un projet",
    handover_form: "formulaire « Transmettre à un projet » ouvert",
    meeting_participant_left: "personne retirée de la réunion à sa propre demande",
    obo_consent_grant: "vous avez autorisé le service à chercher et à lire dans la mémoire en votre nom",
    obo_consent_revoke: "l’autorisation de lecture en votre nom donnée au service a pris fin",
    obo_read_no_consent: "un service a demandé un accès en votre nom sans consentement : la lecture a été refusée",
    key_open_write_on: "l’équipe d’administration a autorisé la clé à créer des fiches ouvertes",
    key_open_write_off: "la clé ne peut pas créer de fiches ouvertes",
    key_issue: "clé générée par l’équipe d’administration",
    key_update: "clé modifiée par l’équipe d’administration",
    org_useful: "mention « Utile » ajoutée dans « Connaissances de l’entreprise »",
    org_unuseful: "mention « Utile » retirée",
    org_wrong: "mention « Inexact / Pas pour tout le monde » ajoutée : les agents ne trouvent plus la fiche tant que les responsables des connaissances n’ont pas décidé",
    org_unwrong: "mention « Inexact / Pas pour tout le monde » retirée",
    org_confirm: "confirmée par une personne responsable des connaissances de l’entreprise",
    org_return: "renvoyée depuis « Connaissances de l’entreprise »",
    org_return_auto: "renvoyée automatiquement depuis « Connaissances de l’entreprise » : aucune confirmation des responsables des connaissances dans le délai",
    org_delete: "supprimée par une personne responsable des connaissances de l’entreprise (renvoyée, puis placée dans la corbeille)",
    org_digest: "e-mail aux responsables des connaissances de l’entreprise",
    org_review_now: "tâche d’examen de « Connaissances de l’entreprise » démarrée",
    org_review_expire: "délai d’examen de la fiche modifié (crochet de test)",
    my_meetings: "liste « Mes réunions » affichée",
    trash: "corbeille affichée",
    deletion_requests: "demandes de suppression affichées",
    participants: "personnes qui participent à la réunion affichées",
    status_derived: "informations extraites de la fiche affichées",
    derivation_sources: "sources de la reformulation affichées",
    deletion_requested: "une personne qui participe a demandé la suppression de la réunion",
    deletion_declined: "la personne propriétaire a conservé la réunion",
    deletion_kept: "l’équipe d’administration a conservé la réunion",
    deletion_request_keep: "l’équipe d’administration a conservé la réunion après une demande de suppression",
    deletion_request_delete: "l’équipe d’administration a supprimé la réunion à la demande",
    organizer_transfer: "réunion qui vous est confiée : la personne qui l’organisait a quitté l’entreprise",
    organizer_return: "réunion rendue à la personne qui l’organisait précédemment",
    organizer_return_reactivated: "réunion rendue à la personne qui l’organisait précédemment : elle a réintégré l’entreprise",
    organizer_return_wait: "réunion rendue à la personne qui l’organisait précédemment : paramétré par l’équipe d’administration",
    close_organizer_transfer: "masquée aux agents : la réunion a une nouvelle personne qui l’organise",
    organizer_return_trashed: "réunion de la corbeille rendue à la personne qui l’organisait précédemment : placée dans sa corbeille avec une nouvelle durée de conservation",
    close_nda_recheck: "masquée aux agents : un nom de client de la liste NDA mise à jour a été trouvé",
    open_nda_recheck: "de nouveau accessible aux agents : la nouvelle vérification n’a rien détecté",
    open_recheck_held: "masquée aux agents par une nouvelle vérification : un nom de client de la liste NDA a été trouvé",
    open_recheck_on_restore: "la fiche est dans la corbeille : sa restauration la laissera masquée aux agents",
    close_nda_recheck_rules: "masquée aux agents : la nouvelle vérification a trouvé un contenu qui ne peut pas être ouvert",
    close_nda_recheck_unchecked: "masquée aux agents : la nouvelle vérification a échoué trois fois",
    open_recheck_held_rules: "masquée aux agents par une nouvelle vérification : un contenu qui ne peut pas être ouvert a été trouvé",
    open_recheck_held_unchecked: "masquée aux agents : la nouvelle vérification a échoué trois fois",
    open_recheck_on_restore_rules: "la fiche est dans la corbeille : la nouvelle vérification a trouvé un contenu qui ne peut pas être ouvert, et sa restauration la laissera masquée aux agents",
    open_recheck_on_restore_unchecked: "la fiche est dans la corbeille : la nouvelle vérification a échoué, et sa restauration la laissera masquée aux agents",
    open_recheck_kept: "laissée masquée aux agents",
    open_recheck_start: "nouvelle vérification des fiches ouvertes avec la liste NDA démarrée",
    open_recheck_done: "nouvelle vérification des fiches ouvertes avec la liste NDA terminée",
    custody_assign: "personne dépositaire désignée pour l’espace personnel d’une personne qui a quitté l’entreprise",
    custody_change: "personne dépositaire de l’espace personnel d’une personne qui a quitté l’entreprise modifiée",
    custody_end: "fin de la garde de l’espace personnel",
    custody_set: "personne dépositaire désignée par l’équipe d’administration",
    custody_manager_detached: "lien avec le responsable hiérarchique d’une personne qui a quitté l’entreprise ignoré : son adresse e-mail appartient désormais à une autre personne",
    custody_read: "fiche d’une personne qui a quitté l’entreprise lue",
    custody_read_closed: "fiche fermée d’une personne qui a quitté l’entreprise lue",
    custody: "liste des fiches d’une personne qui a quitté l’entreprise affichée",
    custody_copy: "fiche d’une personne qui a quitté l’entreprise copiée dans votre espace personnel",
    profile: "profil professionnel modifié",
    profile_refused: "profil professionnel non enregistré : des informations de vie privée ont été trouvées dans le texte",
    profile_view: "profil professionnel masqué aux agents consulté",
    profile_public: "ce que les collègues voient dans le profil modifié",
    profile_public_off: "profil retiré de « Connaissances de l’entreprise »",
    space_guide: "guide « Notre façon de travailler » modifié",
    space_guide_view: "guide « Notre façon de travailler » ouvert",
    optin_enabled: "accès externe activé",
    optin_disabled: "accès externe désactivé",
    revoke_all: "toutes les connexions externes désactivées",
    optin_confirm_requested: "demande envoyée à l’assistance informatique pour activer l’accès externe une première fois"
};

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = {
    employee: "Membre du personnel", unit_head: "Responsable de département", unit_deputy: "Adjoint", company_management: "Direction de l’entreprise",
    branch_reader: "Lecture d’une branche de départements", memory_admin: "Administrateur de la mémoire", security_auditor: "Auditeur de sécurité", org_curator: "Responsable des connaissances de l’entreprise",
    domain_owner: "Propriétaire de domaine",
};

export const KEY_OPEN_WRITE_TITLES: Messages<typeof en.KEY_OPEN_WRITE_TITLES> = {
    allowed: "comme d’habitude",
    denied: "ne peut pas créer de fiches ouvertes",
    marked: "les fiches ouvertes sont marquées",
};

export const EXTENDED_ATTEMPT_TITLES: Messages<typeof en.EXTENDED_ATTEMPT_TITLES> = {
    remember: "mémorisation", upload: "import", placement: "placement de fichier", promote: "déplacement", correct: "correction", link: "lien « remplacé »", space_meta: "description de l’espace",
};

export const ENTITY_ROLE_TITLES: Messages<typeof en.ENTITY_ROLE_TITLES> = {
    mentioned: "mention", participant: "personne qui participe", customer: "client", deal: "affaire", owner: "propriétaire", author: "personne qui a créé la fiche", space: "espace de projet",
};

export const SEARCH_SLICE_TITLES: Messages<typeof en.SEARCH_SLICE_TITLES> = {
    channel: { agent: "agents IA", workplace: "personnes dans le portail" },
    key_kind: { personal: "clé personnelle d’agent", extended: "accès étendu", connection: "connexion avec le compte professionnel", obo: "service au nom d’un membre du personnel",
        service: "service", session: "portail", unknown: "inconnu" },
    closed_seen: { open: "ouvertes uniquement", closed: "fiches fermées incluses" },
};

export const SEARCH_SLICE_DIMS: Messages<typeof en.SEARCH_SLICE_DIMS> = [{title: "Qui a cherché"},
    {title: "Mode de recherche"},
    {title: "Mode de connexion"},
    {title: "Application"},
    {title: "Résultats affichés"}];

export const ROLLOUT_STEP_TITLES: Messages<typeof en.ROLLOUT_STEP_TITLES> = {
    1: "Visite du portail", 2: "Agent IA connecté", 3: "L’agent a trouvé quelque chose dans la mémoire", 4: "L’agent a ouvert un résultat",
    5: "Une note personnelle existe", 6: "Une réunion existe dans la mémoire", 7: "Membres d’un espace de projet",
};
