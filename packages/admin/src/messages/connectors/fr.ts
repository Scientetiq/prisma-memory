// Connector page messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const connectors: Messages<typeof en.connectors> = {
  "personalDestination": "Espace personnel de la personne d’exécution",
  "entityDestination": "Registre d’entités ; aucune destination de fiches",
  "openRecords": "Les fiches sont ouvertes aux agents",
  "choiceHint": "Recherchez des personnes et des espaces avant de remplir la configuration. Les suggestions indiquent leurs noms et leurs ID.",
  "peopleSearch": "Trouver une personne par son nom ou son identifiant",
  "spaceSearch": "Trouver un espace par son nom ou son nom technique",
  "searchChoices": "Trouver des choix",
  "moreChoices": "Il existe d’autres résultats. Affinez la recherche pour trouver votre personne ou votre espace.",

  "page": "Connecteurs",
  "lead": "Connectez des sources et voyez où vont les fiches, qui les écrit et ce qui demande de l’attention.",
  "add": "Ajouter un connecteur",
  "choose": "1. Choisir un type de connecteur",
  "configure": "2. Configurer la source",
  "secrets": "3. Définir les secrets",
  "target": "4. Choisir la destination",
  "activateHint": "5. Créez un brouillon, lancez un test, puis activez-le depuis sa page de détail.",
  "kind": "Type",
  "name": "Nom",
  "scope": "Périmètre",
  "instance": "Installation",
  "person": "Personnel",
  "owner": "ID de la personne d’exécution",
  "ownerHint": "Les réunions et les sources personnelles utilisent votre propre profil lié. Les sources d’équipe exigent une personne active disposant du droit d’écriture.",
  "space": "ID de l’espace cible",
  "personalSpace": "Laissez vide pour utiliser votre espace personnel. Les sources d’entités seules n’ont pas de destination.",
  "closed": "Les fiches sont fermées",
  "spaceClass": "Les fiches suivent la classe de l’espace cible ; un espace ouvert les rend ouvertes aux agents.",
  "create": "Créer un brouillon",
  "created": "Brouillon créé. Réussissez son test de connexion avant de l’activer.",
  "partial": "Brouillon créé, mais un secret n’a pas pu être enregistré. Ouvrez le connecteur et définissez de nouveau le secret.",
  "open": "Ouvrir le connecteur",
  "back": "Retour aux connecteurs",
  "save": "Enregistrer la configuration",
  "saved": "Enregistré. Le changement de cible, de classe de données ou de personne d’exécution met le connecteur en pause.",
  "working": "Enregistrement…",
  "done": "Action effectuée. Actualisez pour voir l’état le plus récent.",
  "queued": "Exécution mise en file d’attente. Actualisez pour voir son résultat ; un test en file d’attente n’est pas un test réussi.",
  "once": "Secret de signature du webhook",
  "onceWarning": "Enregistrez ce secret maintenant. Il n’apparaît que dans ce résultat. Ne le placez jamais dans des champs de configuration ni dans des adresses.",
  "hideSecret": "Masquer le secret",
  "webhook": "Adresse du webhook",
  "publicBase": "Adresse publique de la passerelle",
  "publicHint": "Saisissez l’adresse publique de la passerelle utilisée par les expéditeurs. Elle peut différer de l’adresse de la console. Cet aperçu n’est pas enregistré.",
  "notVerified": "non vérifié sur un compte réel",
  "status": "État",
  "destination": "Destination et classe de données",
  "runAs": "Les fiches sont écrites au nom de",
  "sharedBudget": "Le budget quotidien d’import de cette personne est partagé avec ses propres imports et avec les autres connecteurs.",
  "noOwner": "Registre d’entités : pas de personne d’exécution ni de budget d’import.",
  "lastRun": "Dernière synchronisation",
  "nextRun": "Prochaine synchronisation",
  "lastOk": "Dernière synchronisation réussie",
  "lastError": "Dernière erreur",
  "empty": "Aucun connecteur pour l’instant. Ajoutez une source pour commencer.",
  "runs": "Exécutions",
  "items": "Éléments",
  "reason": "Cause et prochaine action",
  "seen": "Vus",
  "staged": "Préparés",
  "counts": "Compteurs de synchronisation, dernières 24 heures",
  "partialCounts": "Les compteurs sont incomplets : la limite de pagination des exécutions récentes a été atteinte.",
  "webhookCounts": "Les livraisons de webhook apparaissent dans « Éléments » ; les compteurs de synchronisation ne comptent que les exécutions de collecte.",
  "filter": "Filtrer les éléments",
  "all": "Tous les états",
  "next": "Page suivante",
  "previous": "Page la plus récente",
  "refresh": "Actualiser",
  "type": "Type",
  "externalId": "ID de l’élément source",
  "version": "Version",
  "record": "ID de la fiche",
  "none": "Aucun",
  "error": "Impossible de charger cette rubrique.",
  "unknown": "Une erreur de connecteur non reconnue s’est produite.",
  "unknownAction": "Vérifiez la configuration du connecteur et les journaux du service ; signalez le code si le problème persiste.",
  "fieldError": "Vérifiez les champs de configuration :",
  "invalid": "Vérifiez les champs envoyés. Les identifiants doivent être des UUID en minuscules.",
  "readOnly": "Cette vue est en lecture seule.",
  "confirmDelete": "Je comprends que la suppression du connecteur efface sa configuration et ses éléments préparés. Les fiches importées restent.",
  "consent": "Consentement pour les réunions",
  "ackConsent": "J’ai lu ce consentement et je le confirme en tant que personne d’exécution.",
  "consentUnavailable": "Le consentement actuel pour les réunions n’a pas pu être chargé. La confirmation est indisponible.",
  "consentAction": "Lisez le consentement pour les réunions ci-dessous et confirmez-le en tant que personne d’exécution.",
  "noSecret": "Ce type n’exige aucun secret de fournisseur.",
  "secretSet": "Défini ; les valeurs stockées ne sont jamais renvoyées.",
  "secretUnset": "Non défini",
  "fingerprint": "Empreinte",
  "secretPlaceholder": "Saisissez une nouvelle valeur de secret",
  "rotation": "L’ancien secret de signature reste valide pendant 24 heures. Mettez à jour l’expéditeur avant la fin de ce délai.",
  "rotationConfirm": "Je suis prêt à enregistrer le nouveau secret de signature et à mettre à jour l’expéditeur.",
  "schedule": "Intervalle de synchronisation (secondes)",
  "dailyItems": "Limite quotidienne d’éléments",
  "dailyMb": "Volume quotidien (Mio)",
  "participants": "Personnes qui participent aux réunions",
  "ownerOnly": "Propriétaire uniquement",
  "attended": "Propriétaire et adresses e-mail correspondantes des personnes présentes",
  "onChange": "Quand le contenu de la source change",
  "newVersion": "Conserver les versions du document",
  "newRecord": "Créer une nouvelle fiche",
  "onDelete": "Quand la source supprime un élément",
  "keep": "Conserver la fiche importée",
  "trash": "Placer dans la corbeille les fiches importées éligibles",
  "optional": "Utiliser la valeur par défaut du manifeste / omettre",
  "trueValue": "Oui",
  "falseValue": "Non",
  "actions": {
    "test": "Tester la connexion",
    "run": "Synchroniser maintenant",
    "pause": "Mettre en pause",
    "resume": "Activer / reprendre",
    "reconfirm": "Confirmer le consentement pour les réunions",
    "rotate": "Renouveler le secret du webhook",
    "delete": "Supprimer le connecteur",
    "secret": "Enregistrer le secret"
  },
  "states": {
    "draft": "Brouillon",
    "active": "Actif",
    "paused": "En pause",
    "error": "À surveiller",
    "needs_reconfirm": "Consentement requis",
    "revoked": "Révoqué",
    "pending": "En file d’attente",
    "queued": "En file d’attente",
    "webhook": "Nouvelle lecture par webhook",
    "running": "En cours",
    "ok": "Réussie",
    "failed": "Échec",
    "aborted": "Interrompue",
    "staged": "Préparé",
    "delivering": "Livraison en cours",
    "delivered": "Livré",
    "unchanged": "Inchangé",
    "held": "Retenu",
    "skipped": "Ignoré",
    "deleted_at_source": "Supprimé à la source",
    "test": "Test de connexion",
    "sync": "Synchronisation",
    "pull": "Synchronisation",
    "backfill": "Rattrapage"
  },
  "jsonHint": "Saisissez du JSON pour les valeurs structurées. La configuration ne contient aucun secret."
};

export const connectorSkipReasons: Messages<typeof en.connectorSkipReasons> = {
  "no_transcript": {
    "text": "La réunion n’avait pas de transcription terminée lorsque le connecteur a clos sa journée.",
    "action": "Activez les transcriptions chez le fournisseur."
  },
  "transcript_unreadable": {
    "text": "La transcription de la réunion n’a pas pu être utilisée\u202f: elle n’avait pas de texte utilisable, ou la réponse du fournisseur à son sujet n’avait pas la forme attendue.",
    "action": "Rien à faire. Signalez-le si cela arrive souvent."
  },
  "transcript_too_large": {
    "text": "La réunion dépasse une limite d’une réunion, par la taille de sa transcription, le nombre de ses transcriptions ou segments, ou les requêtes nécessaires pour la lire.",
    "action": "Rien à faire."
  },
  "download_host_unlisted": {
    "text": "Une adresse de téléchargement de la réunion, ou une redirection depuis celle-ci, ne faisait pas partie de celles que le connecteur peut suivre.",
    "action": "Signalez-le à l’auteur du connecteur."
  },
  "download_refused": {
    "text": "Le fournisseur a refusé la requête portant sur les données de cette réunion.",
    "action": "Vérifiez chez le fournisseur qui peut télécharger les données de cette réunion."
  },
  "provider_gone": {
    "text": "Le fournisseur a répondu que les données de cette réunion ne sont pas disponibles.",
    "action": "Rien à faire."
  },
  "provider_unavailable": {
    "text": "Cette réunion n’a pas pu être lue avant que le connecteur ait clos sa journée\u202f: une requête la concernant a échoué, ou sa lecture a pris plus que le temps accordé à une réunion.",
    "action": "Reconnectez le compte dans Mes sources pour la relire, si la réunion se trouve encore dans les jours que couvre une première lecture. Si la réunion est ignorée de la même façon après une reconnexion, sa lecture prend peut-être plus que le temps accordé à une réunion, ou une requête la concernant a peut-être de nouveau échoué."
  },
  "field_invalid": {
    "text": "L’identifiant, le début ou l’élément de la réunion n’a pas pu être utilisé.",
    "action": "Signalez-le à l’auteur du connecteur."
  }
};

export const connectorErrors: Messages<typeof en.connectorErrors> = {
  "egress_request_invalid": {
    "text": "Le connecteur a construit une requête que la politique de sortie réseau refuse (méthode, en-têtes, taille ou adresse qui contient le jeton d’accès de l’exécution).",
    "action": "Signalez-le à l’auteur du connecteur ; l’exécution se relance d’elle-même."
  },
  "egress_dns": {
    "text": "Le nom d’hôte du fournisseur n’a pas pu être résolu.",
    "action": "Vérifiez l’adresse et le DNS des workers ; l’exécution se relance d’elle-même."
  },
  "egress_tls": {
    "text": "La connexion TLS au fournisseur a échoué (certificat ou négociation).",
    "action": "Vérifiez le certificat du fournisseur ; l’exécution se relance d’elle-même."
  },
  "egress_unreachable": {
    "text": "Le fournisseur est injoignable.",
    "action": "Rien à faire si c’est bref ; l’exécution se relance d’elle-même."
  },
  "egress_timeout": {
    "text": "Le fournisseur n’a pas répondu à temps.",
    "action": "Rien à faire si c’est bref ; l’exécution se relance d’elle-même."
  },
  "egress_too_large": {
    "text": "La réponse du fournisseur était plus grande que ce que le connecteur peut lire.",
    "action": "Réduisez la taille de page du connecteur ; l’exécution se relance d’elle-même."
  },
  "egress_aborted": {
    "text": "La requête a été arrêtée (l’exécution s’est terminée ou les workers se sont arrêtés).",
    "action": "Rien à faire : la prochaine exécution continue."
  },
  "egress_bad_json": {
    "text": "La réponse du fournisseur n’était pas le JSON attendu par le connecteur.",
    "action": "Vérifiez l’adresse du connecteur ; l’exécution se relance d’elle-même."
  },
  "auth_failed": {
    "text": "Le fournisseur a refusé les identifiants du connecteur.",
    "action": "Définissez une clé ou un jeton valide dans les secrets du connecteur, puis reprenez."
  },
  "rate_limited": {
    "text": "Le service a demandé de ralentir.",
    "action": "Patientez : le traitement reprend automatiquement après le délai demandé."
  },
  "vendor_unavailable": {
    "text": "Le service du fournisseur a répondu par une erreur qui lui est propre.",
    "action": "Rien à faire si c’est bref ; l’exécution se relance d’elle-même."
  },
  "vendor_not_found": {
    "text": "Le fournisseur a répondu que la ressource demandée n’existe pas.",
    "action": "Vérifiez l’adresse et la configuration du connecteur."
  },
  "vendor_refused": {
    "text": "Le fournisseur a refusé la requête.",
    "action": "Vérifiez la configuration du connecteur."
  },
  "secret_unreadable": {
    "text": "Un secret du connecteur ne peut pas être déchiffré (la clé des paramètres a changé ou la valeur est endommagée).",
    "action": "Définissez de nouveau le secret, puis reprenez."
  },
  "secret_missing": {
    "text": "Un secret obligatoire du connecteur n’est pas défini.",
    "action": "Définissez le secret, puis reprenez."
  },
  "config_invalid": {
    "text": "La configuration du connecteur ne correspond pas à son type.",
    "action": "Corrigez la configuration, puis reprenez."
  },
  "kind_unknown": {
    "text": "Cette version ne contient aucun connecteur de ce type (ou son pack n’est pas activé).",
    "action": "Activez le pack dans integrations.connectors_packs, ou supprimez le connecteur."
  },
  "pull_unsupported": {
    "text": "Ce type de connecteur ne collecte pas de lui-même ; il reçoit uniquement des webhooks.",
    "action": "Rien à faire : envoyez les éléments à son adresse de webhook."
  },
  "folder_root_denied": {
    "text": "Le dossier du connecteur ne se trouve pas sous une racine autorisée (integrations.connectors_folder_roots).",
    "action": "Montez le dossier sous une racine autorisée, ou ajoutez la racine, puis reprenez."
  },
  "entity_system:missing": {
    "text": "Le connecteur écrit des entités mais n’a pas de code de système.",
    "action": "Définissez le code de système du connecteur, puis reprenez."
  },
  "entity_system:invalid": {
    "text": "Le code de système du connecteur n’est pas un code valide.",
    "action": "Corrigez le code de système, puis reprenez."
  },
  "entity_system:reserved": {
    "text": "Le code de système du connecteur est réservé par la mémoire ou par un pack.",
    "action": "Choisissez un autre code de système, puis reprenez."
  },
  "entity_system:taken": {
    "text": "Un autre connecteur écrit déjà des entités sous ce code de système.",
    "action": "Choisissez un autre code de système, puis reprenez."
  },
  "state_too_large": {
    "text": "Le connecteur a tenté de conserver plus de 16 Kio d’état.",
    "action": "Signalez-le à l’auteur du connecteur."
  },
  "state_readonly": {
    "text": "Le connecteur a tenté de modifier son état pendant un test, qui n’écrit rien.",
    "action": "Signalez-le à l’auteur du connecteur."
  },
  "state_not_json": {
    "text": "Le connecteur a tenté de conserver un état qui n’est pas du JSON simple.",
    "action": "Signalez-le à l’auteur du connecteur."
  },
  "storage_unavailable": {
    "text": "Le stockage d’objets est indisponible.",
    "action": "Vérifiez le stockage d’objets ; le traitement se relance automatiquement."
  },
  "oauth_refused": {
    "text": "L’autorisation de ce connecteur chez le fournisseur ne peut plus être utilisée.",
    "action": "Ouvrez Mes sources et reconnectez le compte, ou mettez le connecteur en pause puis reprenez-le. Si le problème revient, un administrateur vérifie l’application chez le fournisseur\u202f: l’API est activée et l’autorisation est permise."
  },
  "oauth_app_missing": {
    "text": "La connexion à ce fournisseur n’est pas configurée ici, ou le fournisseur refuse l’application.",
    "action": "Un administrateur vérifie que les connecteurs sont activés, que l’adresse du portail est définie et que l’identifiant client et le secret de l’application figurent dans les paramètres."
  },
  "oauth_scope_missing": {
    "text": "Le fournisseur n’a pas accordé une autorisation dont ce connecteur a besoin.",
    "action": "Reconnectez le compte et accordez-la."
  },
  "listing_too_large": {
    "text": "La liste des réunions d’une journée chez le fournisseur est plus longue qu’un connecteur ne peut suivre.",
    "action": "Mettez le connecteur en pause puis reprenez-le pour réessayer cette journée. Une reconnexion lance une nouvelle lecture, qui ne commence après cette journée que lorsqu’elle date de plus de 30 jours."
  },
  "oauth_attempt_pending": {
    "text": "Le compte était en cours de connexion, cette exécution n’a donc pas commencé la collecte.",
    "action": "Rien à faire\u202f: la collecte a été volontairement omise."
  },
  "oauth_owner_inactive": {
    "text": "La personne au nom de laquelle le connecteur écrit n’est pas active. Le connecteur a été fermé et ses jetons ont été supprimés.",
    "action": "Rien à faire sur ce connecteur."
  },
  "connector_not_active": {
    "text": "Le connecteur n’est pas actif, donc l’exécution demandée n’a pas démarré.",
    "action": "Reprenez le connecteur, puis relancez l’exécution."
  },
  "connector_revoked": {
    "text": "Le connecteur a été révoqué ou supprimé pendant l’attente de l’exécution.",
    "action": "Rien à faire."
  },
  "lease_lost": {
    "text": "Un autre processus worker a repris l’exécution après que celui-ci a cessé de répondre.",
    "action": "Rien à faire : une seule exécution continue."
  },
  "interrupted": {
    "text": "Le processus worker qui exécutait ceci s’est arrêté avant la fin de l’exécution.",
    "action": "Rien à faire : la prochaine exécution continue."
  },
  "aborted": {
    "text": "Les workers ont été arrêtés pendant l’exécution ; le curseur de la dernière page terminée est conservé.",
    "action": "Rien à faire : la prochaine exécution continue."
  },
  "deadline": {
    "text": "L’exécution a duré plus longtemps que ce qu’une exécution peut durer ; le curseur de la dernière page terminée est conservé.",
    "action": "Rien à faire : la prochaine exécution reprend là où celle-ci s’est arrêtée."
  },
  "internal": {
    "text": "Une erreur inattendue a interrompu le traitement.",
    "action": "Le traitement se relance automatiquement ; consultez les journaux du service si le problème persiste."
  },
  "egress_blocked:url": {
    "text": "L’adresse configurée n’est pas une URL valide pour un connecteur (les noms d’utilisateur, les mots de passe et le port 0 sont refusés).",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:scheme": {
    "text": "Le connecteur ne peut utiliser que https (http simple seulement dans les réseaux privés autorisés).",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:host": {
    "text": "Le connecteur a demandé un hôte qu’il n’a pas le droit de joindre (son manifeste ou son adresse configurée désigne le seul hôte autorisé).",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:private": {
    "text": "L’adresse se trouve dans un réseau privé absent de integrations.connectors_private_networks.",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:loopback": {
    "text": "L’adresse est une adresse de boucle locale de ce serveur ; les connecteurs ne l’atteignent jamais.",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:link_local": {
    "text": "L’adresse est de type lien local ; les connecteurs ne l’atteignent jamais.",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:metadata": {
    "text": "L’adresse est celle d’un service de métadonnées cloud ; les connecteurs ne l’atteignent jamais.",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:reserved": {
    "text": "L’adresse se trouve dans une plage réservée ou à usage spécial ; les connecteurs ne l’atteignent jamais.",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "egress_blocked:redirect": {
    "text": "Le fournisseur a répondu par une redirection que le connecteur n’a pas le droit de suivre.",
    "action": "Corrigez l’adresse ou les réseaux privés autorisés dans « Intégrations », puis reprenez."
  },
  "owner_inactive": {
    "text": "La personne au nom de laquelle le connecteur écrit est introuvable, désactivée ou est un profil de démonstration.",
    "action": "Choisissez une personne d’exécution active, puis reprenez le connecteur."
  },
  "run_as_denied": {
    "text": "Le connecteur écrit des réunions ou dans un espace personnel, et la personne d’exécution ne l’a pas créé ou n’a pas confirmé elle-même son consentement pour les réunions.",
    "action": "Supprimez le connecteur ; chaque personne connecte ses propres réunions et sources personnelles."
  },
  "space_denied": {
    "text": "L’espace cible est archivé, a disparu, ou la personne d’exécution ne peut plus y écrire.",
    "action": "Rétablissez l’appartenance de la personne ou choisissez une autre cible, puis reprenez."
  },
  "space_unsupported": {
    "text": "Dans cette version, les connecteurs n’écrivent pas dans l’espace commun à toute l’organisation.",
    "action": "Choisissez un espace cible d’équipe, de projet ou personnel."
  },
  "class_gate": {
    "text": "Le connecteur ne livre que des fiches fermées, et l’espace cible rendrait cette fiche ouverte.",
    "action": "Visez un espace fermé, ou configurez la classe de données du connecteur pour qu’elle suive l’espace."
  },
  "consent_outdated": {
    "text": "Le texte du consentement pour les réunions a changé depuis que la personne d’exécution l’a confirmé.",
    "action": "La personne d’exécution confirme le texte actuel. Les réunions retenues dont le contenu est encore conservé retournent alors à la livraison, qui applique ses contrôles habituels et exige un connecteur actif."
  },
  "open_check": {
    "text": "La fiche serait ouverte aux agents, et le contrôle avant ouverture a détecté un contenu qui doit rester fermé.",
    "action": "Corrigez le contenu à la source, ou livrez-le dans un espace fermé."
  },
  "class_denied": {
    "text": "La mémoire a refusé d’écrire cette fiche avec cette classe de données.",
    "action": "Vérifiez l’espace cible et sa classe."
  },
  "never_open": {
    "text": "Une règle de cette installation exclut ce contenu de la classe ouverte.",
    "action": "Livrez-le dans un espace fermé."
  },
  "placement_unavailable": {
    "text": "Le même fichier existe déjà dans un autre espace de la personne d’exécution, et la mémoire ne peut pas le placer dans l’espace cible du connecteur.",
    "action": "Déplacez ou supprimez la copie existante, puis relancez l’élément retenu."
  },
  "over_daily_budget": {
    "text": "Cet élément à lui seul dépasse le budget quotidien d’import de la personne d’exécution, il attendrait donc indéfiniment.",
    "action": "Augmentez limits.upload_daily, puis relancez l’élément retenu ; ou envoyez un élément plus petit depuis la source."
  },
  "versions_unavailable": {
    "text": "Le document a changé à la source, et cette installation ne sait pas encore conserver les versions de documents.",
    "action": "Attendez la prise en charge des versions, ou configurez le connecteur pour créer une nouvelle fiche à chaque changement."
  },
  "version_denied": {
    "text": "Le document a changé à la source, et la personne d’exécution n’a pas le droit d’y ajouter une version (quelqu’un d’autre est à l’origine de la version actuelle).",
    "action": "Faites de la personne d’exécution l’auteur, ou configurez le connecteur pour créer une nouvelle fiche à chaque changement ; puis relancez l’élément retenu."
  },
  "record_moved": {
    "text": "Le document a changé à la source, et la fiche qui en est issue a été déplacée hors de l’espace cible du connecteur ; le connecteur ne la suit pas.",
    "action": "Remettez la fiche en place, ou supprimez-la pour obtenir une nouvelle fiche, puis relancez l’élément retenu."
  },
  "over_connector_daily": {
    "text": "Cet élément à lui seul dépasse le volume quotidien du connecteur, il attendrait donc indéfiniment.",
    "action": "Augmentez le volume quotidien du connecteur (politique daily_mb ou integrations.connectors_daily_mb), puis relancez l’élément retenu."
  },
  "connector_daily": {
    "text": "Le quota quotidien propre au connecteur (éléments ou volume) est épuisé.",
    "action": "Rien à faire : les éléments en attente sont livrés d’eux-mêmes le lendemain. Un quota quotidien augmenté s’applique aussitôt aux nouveaux éléments ; ceux qui attendent déjà attendent jusqu’au lendemain."
  },
  "upload_daily": {
    "text": "Le budget quotidien d’import de la personne d’exécution est épuisé (il est partagé avec ses propres imports).",
    "action": "Rien à faire : la livraison reprend d’elle-même le lendemain."
  },
  "in_progress": {
    "text": "La fiche cible était en cours de déplacement ; la livraison se relance d’elle-même.",
    "action": "Rien à faire."
  },
  "invalid_argument": {
    "text": "La mémoire a refusé l’élément comme non valide.",
    "action": "Corrigez l’élément à la source et renvoyez-le."
  },
  "too_large": {
    "text": "L’élément est plus grand que ce que cette installation accepte.",
    "action": "Envoyez un élément plus petit, ou augmentez la limite d’import."
  },
  "staged_missing": {
    "text": "Le contenu préparé de l’élément a disparu (supprimé après 7 jours sans livraison).",
    "action": "Renvoyez l’élément depuis la source."
  },
  "staged_invalid": {
    "text": "Le contenu préparé de l’élément n’a pas pu être lu.",
    "action": "Renvoyez l’élément depuis la source."
  },
  "format_not_accepted": {
    "text": "La mémoire n’accepte pas ce format de fichier pour le moment.",
    "action": "Activez le format (convertisseur de documents) et renvoyez le fichier."
  },
  "entities_unresolved": {
    "text": "Livré ; certaines références d’entités de l’élément sont introuvables et n’ont pas été liées.",
    "action": "Rien à faire : la liaison par nom se fait dans la chaîne de traitement."
  },
  "delete_kept": {
    "text": "Supprimé à la source ; la fiche reste dans la mémoire (le connecteur conserve les fiches lorsque la source les supprime).",
    "action": "Rien à faire ; supprimez la fiche à la main si elle doit disparaître, ou configurez le connecteur pour placer ces fiches dans la corbeille."
  },
  "delete_trashed": {
    "text": "Supprimé à la source ; la fiche a été placée dans la corbeille de la personne d’exécution. Seule sa dernière forme part : les versions antérieures d’une réunion modifiée à la source, et les fiches antérieures d’une note ou d’un document modifié, restent dans la mémoire.",
    "action": "Rien à faire ; la personne peut la restaurer depuis la corbeille tant que celle-ci la conserve, et supprimer à la main les versions antérieures si elles doivent disparaître."
  },
  "delete_skipped_shared": {
    "text": "Supprimé à la source ; la fiche reste, car le connecteur n’en est pas le seul créateur : elle existait avant le connecteur, un autre élément de connecteur y renvoie, quelqu’un a placé le même fichier dans un autre espace, ou elle a désormais un autre propriétaire.",
    "action": "Rien à faire ; supprimez la fiche à la main si elle doit disparaître."
  },
  "delete_skipped_moved": {
    "text": "Supprimé à la source ; la fiche reste, car elle n’est plus dans l’espace cible du connecteur (déplacée, ou cible inutilisable, par exemple archivée). La suppression n’est pas retentée.",
    "action": "Rien à faire ; supprimez la fiche à la main si elle doit disparaître."
  },
  "delete_skipped_owner": {
    "text": "Supprimé à la source ; la fiche reste, car la personne d’exécution ne pouvait pas agir lors du traitement de la suppression (introuvable, désactivée, ou différente de la personne au nom de laquelle le connecteur écrit). La suppression n’est pas retentée.",
    "action": "Rien à faire ; supprimez la fiche à la main si elle doit disparaître."
  },
  "delete_no_record": {
    "text": "Supprimé à la source avant de devenir une fiche, ou sa fiche a déjà disparu.",
    "action": "Rien à faire."
  },
  "delete_failed": {
    "text": "Supprimé à la source ; le placement de la fiche dans la corbeille a échoué plusieurs fois, la fiche reste.",
    "action": "Consultez le journal de la passerelle ; supprimez la fiche à la main si elle doit disparaître."
  },
  "operator_unlinked": {
    "text": "Votre compte d’administration n’a pas de profil de personne actif.",
    "action": "Liez votre compte à une personne avant de connecter des sources personnelles ou des réunions."
  },
  "connector_untested": {
    "text": "Ce brouillon n’a aucun test de connexion réussi.",
    "action": "Lancez un test, actualisez pour voir son résultat, puis activez."
  },
  "connector_config": {
    "text": "La configuration ne correspond pas à ce type de connecteur.",
    "action": "Corrigez les champs en surbrillance et enregistrez de nouveau."
  },
  "connector_request": {
    "text": "La requête du connecteur contient un champ non valide.",
    "action": "Vérifiez le nom, les identifiants, la cible et les formats des champs."
  },
  "connector_policy": {
    "text": "La politique de synchronisation n’est pas valide.",
    "action": "Vérifiez l’intervalle et les limites quotidiennes par rapport au manifeste."
  },
  "connector_kind": {
    "text": "Ce type de connecteur est indisponible.",
    "action": "Choisissez un type activé dans cette installation."
  },
  "connector_kind_personal": {
    "text": "Chaque personne connecte ce type elle-même dans Mes sources.",
    "action": "Demandez à la personne de connecter son propre compte dans Mes sources. Ici, vous ne changez que le nom, la planification et les limites quotidiennes."
  },
  "connector_owner": {
    "text": "Ce connecteur a besoin d’une personne d’exécution.",
    "action": "Choisissez une personne active qui peut écrire dans la cible."
  },
  "connector_scope": {
    "text": "Ce périmètre n’est pas pris en charge par ce type de connecteur.",
    "action": "Choisissez un périmètre proposé."
  },
  "connector_preset": {
    "text": "Ce préréglage de connecteur est indisponible.",
    "action": "Activez le pack ou créez le connecteur sans préréglage."
  },
  "connector_secret": {
    "text": "Le secret n’a pas pu être stocké.",
    "action": "Saisissez une valeur de 1 à 8 192 caractères et réessayez."
  },
  "connector_secret_name": {
    "text": "Ce secret n’est pas déclaré par ce type de connecteur.",
    "action": "Utilisez les champs de secret nommés ; renouvelez plutôt le secret de signature du webhook."
  },
  "connector_consent": {
    "text": "Le consentement pour les réunions n’a pas été confirmé.",
    "action": "Lisez le consentement actuel pour les réunions et confirmez-le en tant que personne d’exécution."
  },
  "connector_no_meetings": {
    "text": "Ce connecteur ne livre pas de réunions.",
    "action": "Aucun consentement pour les réunions n’est nécessaire."
  },
  "connector_no_pull": {
    "text": "Ce connecteur reçoit des éléments au lieu de les collecter.",
    "action": "Envoyez une requête de webhook signée."
  },
  "connector_no_webhook": {
    "text": "Ce connecteur n’a pas de point d’entrée de webhook.",
    "action": "Utilisez la synchronisation pour ce type de connecteur."
  },
  "connector_busy": {
    "text": "Une exécution est déjà en file d’attente ou en cours.",
    "action": "Attendez son résultat et actualisez cette page."
  },
  "run_as_fixed": {
    "text": "La personne d’exécution ne peut pas être modifiée pour ce connecteur.",
    "action": "Supprimez-le et faites créer son propre connecteur par la nouvelle personne."
  },
  "personal_target": {
    "text": "Un espace personnel ne peut pas être désigné comme cible d’équipe.",
    "action": "Laissez la cible vide pour utiliser votre propre espace personnel."
  },
  "entity_scope": {
    "text": "Les registres d’entités exigent le périmètre « installation ».",
    "action": "Choisissez le périmètre « installation », sans personne d’exécution."
  },
  "role_forbidden": {
    "text": "Votre rôle d’administration ne permet pas cette action.",
    "action": "Demandez à l’équipe d’administration de la mémoire d’effectuer ce changement."
  },
  "breakglass_only": {
    "text": "L’accès d’urgence n’autorise que les actions qui restreignent.",
    "action": "Mettez le connecteur en pause ou supprimez-le ; utilisez l’accès d’administration ordinaire pour les autres changements."
  },
  "forbidden": {
    "text": "Votre compte ne permet pas cette action.",
    "action": "Vérifiez votre rôle et la personne d’exécution."
  },
  "not_found": {
    "text": "Le connecteur est introuvable.",
    "action": "Revenez à la liste et actualisez."
  },
  "gateway_unreachable": {
    "text": "La passerelle est indisponible.",
    "action": "Vérifiez le service de la passerelle et réessayez."
  },
  "response_lost": {
    "text": "La réponse a été perdue ; le résultat est inconnu.",
    "action": "Actualisez et vérifiez le connecteur avant de répéter une action."
  },
  "tool_error": {
    "text": "L’outil de recherche externe a échoué.",
    "action": "Vérifiez l’outil configuré et ses arguments ; la recherche se relance."
  },
  "pack_disabled": {
    "text": "Le pack de connecteurs facultatif est désactivé.",
    "action": "Activez le pack dans « Intégrations »."
  },
  "headers_missing": {
    "text": "Les en-têtes de signature du webhook sont absents.",
    "action": "Configurez l’expéditeur pour signer le corps brut selon Standard Webhooks."
  },
  "headers_invalid": {
    "text": "Les en-têtes de signature du webhook ne sont pas valides.",
    "action": "Vérifiez le format de la signature chez l’expéditeur."
  },
  "timestamp_out_of_window": {
    "text": "L’horodatage du webhook signé est hors de la fenêtre acceptée.",
    "action": "Synchronisez l’horloge de l’expéditeur et envoyez une requête nouvellement signée."
  },
  "secret_invalid": {
    "text": "Le secret de signature du webhook n’est pas valide.",
    "action": "Renouvelez le secret et mettez à jour l’expéditeur."
  },
  "signature_mismatch": {
    "text": "La signature du webhook ne correspond pas à son corps brut.",
    "action": "Utilisez le secret de signature actuel et signez exactement les octets envoyés."
  },
  "push_token": {
    "text": "L’identifiant d’envoi n’est pas valide.",
    "action": "Utilisez un identifiant actuel autorisé pour ce connecteur."
  },
  "push_disabled": {
    "text": "La réception de webhooks est désactivée pour cette installation.",
    "action": "Activez la réception de webhooks dans « Intégrations » après avoir examiné sa portée."
  }
};
