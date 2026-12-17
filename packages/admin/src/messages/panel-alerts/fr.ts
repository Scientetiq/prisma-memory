// The alerts page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LEVEL_FILTERS: Messages<typeof en.LEVEL_FILTERS> = [
    { value: "all", title: "Toutes" },
    { value: "page", title: "Urgentes" },
    { value: "high", title: "Élevées" },
    { value: "medium", title: "Moyennes" },
    { value: "metric", title: "Compteurs" },
];

export const STATUS_FILTERS: Messages<typeof en.STATUS_FILTERS> = [
    { value: "all", title: "Toutes" },
    { value: "open", title: "Ouvertes" },
    { value: "acked", title: "Prises en compte" },
    { value: "closed", title: "Clôturées" },
];

export const LEVEL_BADGES: Messages<typeof en.LEVEL_BADGES> = {
    page: { title: "urgente", tone: "danger", hint: "Envoie aussitôt un e-mail à la personne d’astreinte, de jour comme de nuit : le périmètre externe est peut-être compromis ou une protection contournée" },
    high: { title: "élevée", tone: "danger", hint: "Envoie aussitôt un e-mail aux destinataires des alertes (les alertes réservées à la journée attendent les heures ouvrées)" },
    medium: { title: "moyenne", tone: "warn", hint: "Incluse dans le récapitulatif quotidien" },
    metric: { title: "compteur", tone: "info", hint: "Affiché ici uniquement, sans e-mail" },
};

export const STATUS_BADGES: Messages<typeof en.STATUS_BADGES> = {
    open: { title: "ouverte", tone: "danger" },
    acked: { title: "prise en compte", tone: "ok" },
    closed: { title: "clôturée", tone: "muted" },
};

export const SUBJECT_TITLES: Messages<typeof en.SUBJECT_TITLES> = {
    person_id: "personne", connection_id: "connexion", service: "service", client_id: "agent", ip_prefix: "réseau", change: "changement", test: "test",
};

export const HOST_FACT_TITLES: Messages<typeof en.HOST_FACT_TITLES> = {
    docker_members: "Membres du groupe docker",
    sudo_members: "Membres du groupe sudo",
    sudo_nopasswd: "sudo sans mot de passe",
    runner: "Runner de déploiement sur le serveur",
    docker_user_rules: "Règles personnalisées dans la chaîne DOCKER-USER",
    signer_owner: "Propriétaire du fichier de la racine de confiance",
    relay_local: "Le pont s’exécute sur ce serveur",
    relay_egress_rule: "La règle de sortie du pont correspond au réseau et à l’adresse du périmètre externe",
    relay_egress_drops: "Paquets du pont rejetés par la règle de sortie",
    relay_credentials: "Identifiants du pont présents",
    relay_stopped: "Pont arrêté par l’interrupteur d’urgence",
    host_addrs: "Adresses de ce serveur",
    edge_tls_not_after: "Dates d’expiration des certificats du périmètre externe (certificats présentés)",
    edge_tls_checked_at: "Date de vérification des expirations du périmètre externe",
    pki_leaves_not_after: "Dates d’expiration des certificats clients du pont et du proxy",
    pki_roots_not_after: "Dates d’expiration des certificats racines",
    pki_bridge_clients_not_after: "Première expiration d’un certificat client du pont",
    pki_bridge_clients_missing: "Clients du pont dont le certificat est illisible",
};

export const QUOTA_KIND_TITLES: Messages<typeof en.QUOTA_KIND_TITLES> = {
    search: "recherches", read: "lectures", list: "consultations de listes", text_tokens: "volume de texte", originals: "fichiers d’origine (nombre)",
    originals_mib: "fichiers d’origine (Mio)", c2_items: "fiches fermées (nombre)", c2_mib: "fiches fermées (Mio)",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noAlertID: "Identifiant de l’alerte manquant",
  markedAsAcknowledged: "Marquée comme prise en compte",
  alertNotFoundItMayHaveExpired: "Alerte introuvable : elle a peut-être expiré",
  notAcknowledgedResponseValue1: (value1: string | number): string => `Non prise en compte : réponse ${value1}`,
  alertsWillAppearInAMinuteRefreshThePage: "Les alertes apparaîtront dans une minute : actualisez la page",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  alerts: "Alertes",
  alerts2: "Alertes",
  alertsBySeverity: "Alertes par gravité",
  alertsByStatus: "Alertes par statut",
  alerts3: "Alertes",
  all: "toutes",
  value1Value2: (value1: string | number, value2: string | number): string => `${value1} · ${value2}`,
  alerts4: "alertes",
  noAlerts: "Aucune alerte.",
  when: "Quand",
  severity: "Gravité",
  whatHappened: "Ce qui s’est passé",
  acknowledged: "Prise en compte",
  when2: "Quand",
  firstSeenValue1: "première occurrence : {value1}",
  severity2: "Gravité",
  whatHappened2: "Ce qui s’est passé",
  eventCode: "Code d’événement",
  groupingSubjectIdentifierNotAName: "Sujet de regroupement : identifiant, pas un nom",
  tag1Value2Tag1: " · <tag1>{value2}</tag1>",
  tag1Value2Tag1Value3Value4: "<tag1>{value2}</tag1>{value3}{value4}",
  acknowledged2: "Prise en compte",
  acknowledge: "Prendre en compte",
  pending: "en attente",
  alerts5: "alertes",
  deliveryTest: "Test d’envoi",
  sendTestAlerts: "Envoyer des alertes de test",
  queuing: "Mise en file…",
  prepareDigestNow: "Préparer le récapitulatif maintenant",
  queuing2: "Mise en file…",
  aMemoryAdministratorCanSendTestAlertsAndPrepare: "L’équipe d’administration de la mémoire peut envoyer des alertes de test et préparer un récapitulatif hors calendrier.",
  hostFacts: "Faits sur l’hôte",
  hostFacts2: "faits sur l’hôte",
  theHostCheckHasNotReportedAnyFactsYet: "Aucun rapport sur l’hôte n’est disponible dans le journal d’audit. Ce n’est pas un résultat de contrôle.",
  hostFactsStale: "Le dernier rapport date de plus de 24 heures ou son horodatage est invalide.",
  hostFactsNoneKnown: "Le dernier rapport ne contient aucune donnée affichable.",
  lastCheckValue1: "Dernier rapport : {value1}",
  edgeQuotasRequestsThatWouldBeRefused: "Quotas du périmètre externe : requêtes qui seraient refusées",
  quotaReport: "rapport de quotas",
  noRequestsWouldHaveBeenRefusedInTheLast: "Aucune requête n’aurait été refusée au cours des 14 derniers jours.",
  who: "Qui",
  quota: "Quota",
  daysWithRequestsThatWouldBeRefused: "Jours avec des requêtes qui seraient refusées",
  daysWithRefusedRequests: "Jours avec des requêtes refusées",
  who2: "Qui",
  quota2: "Quota",
  daysWithRequestsThatWouldBeRefused2: "Jours avec des requêtes qui seraient refusées",
  daysWithRefusedRequests2: "Jours avec des requêtes refusées",
  rows: "lignes",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  alertsLead: "Les alertes couvrent les connexions de l’équipe d’administration, les changements de rôles, de clés et de protection, la remise du journal d’audit et la lecture au nom de personnes, ainsi que les événements du périmètre externe et des connexions externes : services silencieux, certificats, nouvelles connexions et nouveaux réseaux, tentatives d’accès au réseau du périmètre externe. Les alertes urgentes et élevées sont envoyées aussitôt par e-mail ; les alertes moyennes vont dans un récapitulatif quotidien (admin.alert_digest_hour). Les alertes répétées sont regroupées sur une seule ligne avec un compteur de répétitions. L’e-mail part lorsque l’envoi d’e-mails est activé et que des destinataires sont définis dans admin.alert_recipients ; sinon, les alertes n’apparaissent qu’ici. Les alertes élevées non remises sont envoyées dans un seul e-mail à la reprise de l’envoi. Les alertes ne contiennent aucun texte de fiche, aucune requête et aucun mot de passe.",
  testHint: "Trois alertes de test (urgente, élevée et moyenne) suivent le même chemin que les vraies alertes : les alertes urgente et élevée arrivent par e-mail en moins d’une minute ; l’alerte moyenne va dans le récapitulatif (« Préparer le récapitulatif maintenant »). Cela vérifie que les alertes parviennent à la personne d’astreinte.",
  hostFactsHint: "Les rapports sur l’hôte sont facultatifs. « État de préparation » utilise certaines informations sur le pont provenant de rapports datant de 24 heures au plus.",
  quotaHint: "Sur 14 jours : les personnes dont les requêtes externes auraient été refusées en mode observation (edge.quota_mode) ou l’ont été par les limites quotidiennes, et sur combien de jours. Avant de passer de l’observation à l’application, vérifiez que le travail légitime ne sera pas touché.",
  administratorWithoutAProfile: "membre de l’équipe d’administration sans profil",
  repeatedValue1Times: (value1: string | number): string => `répétée ${value1} fois`,
  fromTheEdgeValue1: (value1: string | number): string => `du périmètre externe · ${value1}`,
  fromTheEdge: "du périmètre externe",
  mailIsDisabledSmtpEnabled: "l’envoi d’e-mails est désactivé (smtp.enabled)",
  noRecipientsSetAdminAlertRecipients: "aucun destinataire défini (admin.alert_recipients)",
  alertEmailsAreNotBeingSentValue1AlertsAppear: (value1: string | number): string => `Les e-mails d’alerte ne sont pas envoyés : ${value1}. Les alertes n’apparaissent qu’ici ; les alertes élevées arriveront dans un seul e-mail à la reprise de l’envoi.`,
  testAlertsQueuedUrgentAndHighAlertsWillArrive: "Alertes de test mises en file : les alertes urgente et élevée arriveront par e-mail en moins d’une minute ; l’alerte moyenne va dans le récapitulatif",
  value1ResponseValue2: (value1: string | number, value2: string | number): string => `${value1} (réponse ${value2})`,
  notQueuedValue1: (value1: string | number): string => `Non mis en file : ${value1}`,
  digestQueuedEmailsValue1: (value1: string | number): string => `Récapitulatif mis en file ; e-mails : ${value1}`,
  nothingToIncludeNoNewMediumAlertsOrUnreviewed: "Rien à inclure : aucune nouvelle alerte moyenne ni alerte de sécurité non examinée",
  alertEmailsAreNotBeingSentEnableMailAnd: "Les e-mails d’alerte ne sont pas envoyés : activez l’envoi d’e-mails et définissez des destinataires",
  notQueuedResponseValue1: (value1: string | number): string => `Non mis en file : réponse ${value1}`,
  yes: "oui",
  no: "non",
};
