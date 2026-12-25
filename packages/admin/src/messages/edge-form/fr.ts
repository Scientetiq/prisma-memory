// The external perimeter (edge) settings form in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { EdgeGroup } from "../../lib/edge-form";
type Stage = "P0" | "1a" | "1b" | "1c" | "1d" | "1e" | "1f" | "S2-3" | "4" | "E2" | "5";

export const GROUPS_BY_STAGE: Messages<typeof en.GROUPS_BY_STAGE> = {

  P0: [],

  "1a": [],

  "1b": [
    { title: "Export vers le périmètre externe", hint: "Le périmètre externe est une copie externe en lecture seule des fiches ouvertes. Activez-le depuis la session personnelle d’une personne de l’équipe d’administration (avec une seconde signature en mode advanced), uniquement si l’exportateur fonctionne et si les verrous réseau sont réussis.", fields: [
      { key: "export_enabled", kind: "bool", label: "Envoyer les fiches ouvertes au périmètre externe", category: "edge" },
      { key: "bridge_url", kind: "text", label: "URL du pont du périmètre externe", placeholder: "https://bridge.example.test",
        hint: "Le pont reçoit la copie et les révocations ; son adresse est épinglée dans les ancres réseau internes. En mode basic, utilisez https://memory-relay:8445 (un service de ce serveur, défini par le déploiement) ; en mode advanced, utilisez l’adresse du serveur du pont.", category: "edge" },
      { key: "originals_max_mib", kind: "number", label: "Taille maximale d’un fichier d’origine dans le périmètre externe, en Mio", hint: "1–20 : les fichiers plus volumineux ne sont disponibles qu’en interne. La liaison mise en place par deploy/compose/setup edge-link n’exporte aucun original.", category: "edge" },
    ] },
    { title: "Fraîcheur et révocation", hint: "Le périmètre externe cesse de servir les données si le contact avec la mémoire est perdu trop longtemps ; les révocations de fiches doivent arriver en quelques secondes.", fields: [
      { key: "deadman_theta_sec", kind: "number", label: "Secondes sans contact avant que le périmètre externe cesse de servir les données", hint: "60–600, dans les limites des ancres.", category: "edge" },
      { key: "revoke_lag_warn_sec", kind: "number", label: "Avertir si la révocation dépasse, en s", hint: "5–300.", category: "edge" },
      { key: "revoke_lag_alarm_sec", kind: "number", label: "Alarme si la révocation dépasse, en s", hint: "30–900.", category: "edge" },
    ] },
    { title: "Réconciliation et autorisations", fields: [
      { key: "reconcile_light_min", kind: "number", label: "Intervalle de réconciliation du périmètre externe, en minutes", hint: "5–60.", category: "edge" },
      { key: "reconcile_full_hour", kind: "number", label: "Heure de la réconciliation complète nocturne", hint: "0–23, heure du serveur.", category: "edge" },
      { key: "projection_refresh_sec", kind: "number", label: "Intervalle d’actualisation complète des autorisations du périmètre externe, en s", hint: "60–3600 ; les réductions d’autorisations sont envoyées immédiatement.", category: "edge" },
    ] },
    { title: "Connexions des agents", fields: [
      { key: "max_concurrent_per_connection", kind: "number", label: "Requêtes simultanées par connexion", hint: "1–8.", category: "edge" },
      { key: "connection_expiry_warn_days", kind: "number", label: "Jours avant l’expiration d’une connexion pour avertir", hint: "1–14.", category: "edge" },
    ] },
  ],

  "1c": [
    { title: "Canal d’annuaire pour la connexion externe", hint: "Le service d’authentification envoie les mots de passe de connexion externe à l’annuaire par le canal configuré dans « Connexion et LDAP ». Le mode basic autorise le trafic non chiffré (avec reconnaissance du risque) ou StartTLS, avec un avertissement de contrôle. Le mode advanced exige LDAPS.", fields: [
      { category: "edge", key: "ldap_require_ldaps", kind: "bool", label: "Vérifier les mots de passe de connexion externe uniquement via LDAPS", hint: "Refuser StartTLS et la connexion non chiffrée. Désactivé par défaut en mode basic ; obligatoire en mode advanced, où le désactiver exige une seconde signature. Tant que la connexion externe est ouverte, les modifications exigent la session personnelle d’une personne de l’équipe d’administration." },
    ] },
  ],

  "1d": [
    { title: "Quotas quotidiens", hint: "Ce qu’une personne peut faire depuis l’extérieur chaque jour, toutes connexions et agents confondus. Une nouvelle installation les applique : les appels au-delà du quota sont refusés avec un message qui indique quand le quota se renouvelle. Pour observer d’abord, choisissez l’observation : les appels au-delà du quota sont consignés mais autorisés. Le rapport de quotas dans « Alertes » et le résumé du matin montrent qui aurait été refusé. En mode advanced, l’écriture depuis l’extérieur ne s’ouvre qu’avec l’application des quotas ; en mode basic, l’observation ne ferme rien, et l’enregistrement indique que les quotas ne font que compter. Revenir à l’observation ou modifier les quotas exige une seconde signature en mode advanced ; en mode basic, c’est immédiat et déclenche une alerte de niveau élevé.", fields: [
      { category: "edge", key: "quota_mode", kind: "text", label: "Mode de quota", hint: "observe : consigner seulement ; enforce : refuser les appels au-delà du quota avec un message qui explique quand le quota est réinitialisé et qui contacter." },
      { category: "edge", key: "quota_daily", kind: "json", label: "Quotas quotidiens par personne",
        hint: "search, read, list : appels ; text_tokens : texte remis ; originals et originals_mib : fichiers et Mio ; c2_items et c2_mib : requêtes d’écriture et Mio ; tz : fuseau horaire quotidien." },
    ] },
    { title: "Alertes de connexion", hint: "La connexion continue. Les alertes apparaissent sur la page « Alertes » et figurent dans le récapitulatif quotidien si l’e-mail d’alerte est configuré.", fields: [
      { category: "edge", key: "max_new_connections_alert_day", kind: "number", label: "Alerte si les nouvelles connexions par personne et par jour dépassent", hint: "1–100." },
      { category: "edge", key: "geo_alert_enabled", kind: "bool", label: "Alerte en cas de nouveau préfixe réseau pour une connexion externe" },
      { category: "edge", key: "geoip_db_path", kind: "text", label: "Fichier de la base des pays et des réseaux (réservé)", hint: "Réservé. Cette version lit le réglage sans ouvrir la base. Les alertes réseau utilisent les préfixes IPv4 /16 et IPv6 /32." },
    ] },
    { title: "E-mails d’alerte", fields: [
      { category: "admin", key: "alert_work_hours", kind: "json", label: "Heures de travail pour les alertes diurnes uniquement", hint: "weekdays : « 09:00-19:00 » les jours ouvrés ; tz : fuseau horaire." },
      { category: "admin", key: "alert_cooldown_min", kind: "number", label: "Délai entre deux répétitions de la même alerte, en minutes", hint: "5–1440." },
    ] },
    { title: "Sonde et connexion synthétique", hint: "Vérifications externes que le périmètre externe répond et que la connexion fonctionne. À activer uniquement lorsque la sonde tourne comme service système ou comme conteneur.", fields: [
      { category: "edge", key: "probe_base_url", kind: "text", label: "URL de la sonde externe", placeholder: "https://memory-edge.example.test", hint: "HTTPS uniquement, avec l’hôte du périmètre externe défini dans les ancres : le mot de passe et le code de la connexion synthétique y sont envoyés. Les modifications exigent une seconde signature en mode advanced ; en mode basic, elles sont immédiates et déclenchent une alerte de niveau élevé. Vide : les requêtes de la sonde sont désactivées." },
      { category: "edge", key: "probe_connect_addr", kind: "text", label: "Écouteur externe du proxy partagé", placeholder: "203.0.113.10:443",
        hint: "Adresse et port de l’écouteur externe du proxy partagé. Le nom d’hôte du périmètre externe est envoyé dans SNI et Host et sert à vérifier le certificat. N’utilisez ni adresse interne ni adresse de proxy de confiance. Sans adresse configurée, ni la sonde ni la connexion synthétique ne s’exécutent." },
      { category: "edge", key: "probe_inner_hosts", kind: "lines", label: "Noms d’hôte internes à vérifier à l’adresse externe", placeholder: "memory.example.test",
        hint: "Un par ligne, 20 au plus : memory, panel, connexion du personnel et autres services. Chacun doit recevoir un 404 du proxy ou un refus TLS à l’adresse externe. La sonde ajoute elle-même un nom d’hôte aléatoire dans le domaine du périmètre externe." },
      { category: "edge", key: "probe_interval_min", kind: "number", label: "Intervalle de la sonde, en minutes", hint: "1–60." },
      { category: "edge", key: "synthetic_login_account", kind: "text", label: "Compte de connexion synthétique", placeholder: "probe-login@example.test", hint: "Adresse e-mail ou identifiant du compte de service ; son mot de passe et son secret de code se trouvent dans le répertoire des clés de service. Les modifications exigent une seconde signature en mode advanced ; en mode basic, elles sont immédiates et déclenchent une alerte de niveau élevé." },
      { category: "edge", key: "synthetic_login_interval_min", kind: "number", label: "Intervalle de la connexion synthétique, en minutes", hint: "15–1440." },
      { category: "edge", key: "probe_enabled", kind: "bool", label: "La sonde de l’adresse externe est activée" },
      { category: "edge", key: "synthetic_login_enabled", kind: "bool", label: "La connexion synthétique est activée" },
    ] },
  ],

  "1e": [
    { title: "Qui peut activer l’accès externe", hint: "Chaque personne l’active elle-même dans le portail, depuis le réseau de l’entreprise. Une liste de groupes vide n’autorise personne.", fields: [
      { category: "edge", key: "login_groups", kind: "lines", label: "Groupes AD autorisés à activer l’accès", placeholder: "CN=memory-external,OU=Groups,DC=example,DC=test",
        hint: "Un DN ou un nom de groupe par ligne, 50 au plus." },
      { category: "edge", key: "deny_groups", kind: "lines", label: "Groupes dont la connexion externe est refusée", hint: "Le refus l’emporte sur l’autorisation." },
      { category: "edge", key: "deny_admin_count", kind: "bool", label: "Refuser les comptes portant l’indicateur adminCount" },
      { category: "edge", key: "optin_first_confirm", kind: "text", label: "Première activation", hint: "office_or_support : depuis le réseau du bureau ou avec la confirmation de l’assistance ; none : aucune confirmation." },
      { category: "edge", key: "office_networks", kind: "lines", label: "Réseaux du bureau (hors VPN)", placeholder: "192.0.2.0/24", hint: "Pas plus larges que /16 en IPv4 ou /48 en IPv6. Vide : la première activation exige l’assistance." },
    ] },
    { title: "Annuaire et mots de passe", hint: "Les mots de passe externes ne sont pas vérifiés du tout tant que le seuil de verrouillage AD est inconnu (−1).", fields: [
      { category: "edge", key: "ad_lockout_threshold", kind: "number", label: "Seuil de verrouillage AD", hint: "−1 : inconnu ; 0 : aucun verrouillage ; 1–999." },
      { category: "edge", key: "ad_lockout_window_min", kind: "number", label: "Fenêtre du compteur de mots de passe erronés AD, en minutes", hint: "−1 : inconnu ; 1–1440." },
      { category: "edge", key: "ad_pdc", kind: "text", label: "Contrôleur de domaine principal (émulateur PDC)", placeholder: "pdc.example.test", hint: "Son compteur de mots de passe erronés est lu. Utilisez le même nom d’hôte ou la même adresse IP qu’un contrôleur de « Connexion et LDAP » : le service ne contactera aucune autre adresse et les mots de passe externes ne seront pas vérifiés. Vide : pas de vérification non plus. La découverte de l’annuaire utilise les contrôleurs de « Connexion et LDAP »." },
      { category: "edge", key: "login_domain", kind: "text", label: "Domaine e-mail pour les identifiants courts", placeholder: "example.test", hint: "Vide : l’adresse e-mail complète est exigée." },
      { category: "edge", key: "badpwd_reserve_min", kind: "number", label: "Tentatives réservées à la connexion interne", hint: "2–10." },
      { category: "edge", key: "password_failures_per_window", kind: "number", label: "Mots de passe externes erronés par fenêtre", hint: "1–3." },
      { category: "edge", key: "password_window_min", kind: "number", label: "Fenêtre du budget, en minutes", hint: "15–1440." },
      { category: "edge", key: "password_failures_per_day", kind: "number", label: "Échecs externes par compte et par jour", hint: "1–20." },
      { category: "edge", key: "team_link_failures_per_hour", kind: "number", label: "Connexions refusées par lien d’équipe et par heure", hint: "0 — calculé d’après le nombre de collègues ayant l’accès externe\u00a0; 3–1000 — ce nombre." },
      { category: "edge", key: "team_link_failures_per_day", kind: "number", label: "Connexions refusées par lien d’équipe et par jour", hint: "0 — calculé d’après le nombre de collègues ayant l’accès externe\u00a0; 3–10000 — ce nombre." },
      { category: "edge", key: "link_failures_before_freeze", kind: "number", label: "Mots de passe erronés par lien personnel avant le gel", hint: "5–100." },
      { category: "edge", key: "team_link_pause_min", kind: "number", label: "Suspension automatique d’un lien d’équipe, minutes", hint: "5–1440." },
      { category: "edge", key: "global_binds_per_min", kind: "number", label: "Vérifications de mots de passe auprès de l’annuaire par minute", hint: "5–600." },
      { category: "edge", key: "ad_sweep_min", kind: "number", label: "Intervalle de découverte de l’annuaire, en minutes", hint: "1–60." },
      { category: "edge", key: "ad_state_max_age_hours", kind: "number", label: "Ancienneté maximale des informations AD, en heures", hint: "1–72." },
      { category: "edge", key: "ad_pso_visible", kind: "bool", label: "Confirmé par l’équipe informatique : les politiques de mot de passe (PSO) sont visibles", hint: "Sans cette confirmation, les PSO invisibles restent un risque. L’activer affaiblit la protection contre le verrouillage de l’annuaire ; les règles de signature sont celles du seuil de verrouillage AD." },
      { category: "edge", key: "decoy_guids", kind: "lines", label: "Comptes leurres (objectGUID)", hint: "10 au plus ; une connexion avec l’un d’eux déclenche une alerte." },
    ] },
    { title: "Essais de mots de passe et limites", fields: [
      { category: "edge", key: "spray_alert_accounts_10min", kind: "number", label: "Alerte : échecs répartis sur plusieurs personnes en 10 minutes" },
      { category: "edge", key: "spray_pause_accounts_10min", kind: "number", label: "Pause automatique : échecs répartis sur plusieurs personnes en 10 minutes", hint: "Au moins le seuil d’alerte." },
      { category: "edge", key: "spray_alert_group_percent", kind: "number", label: "Alerte : part du groupe d’accès, %", hint: "S’applique s’il est inférieur au nombre ci-dessus ; au moins 3 comptes." },
      { category: "edge", key: "spray_pause_group_percent", kind: "number", label: "Pause automatique : part du groupe d’accès, %", hint: "Au moins la part de l’alerte ; au moins 5 comptes." },
      { category: "edge", key: "spray_auto_pause", kind: "bool", label: "Pause automatique de 15 minutes" },
      { category: "edge", key: "login_ip_limits", kind: "json", label: "Limites par adresse et par identifiant" },
      { category: "edge", key: "nat_cidrs", kind: "lines", label: "Adresses NAT partagées de l’entreprise", placeholder: "198.51.100.0/24", hint: "50 réseaux au plus, pas plus larges que /16 en IPv4 ou /48 en IPv6 ; des limites plus élevées par adresse s’appliquent à ces réseaux." },
      { category: "edge", key: "login_step_floor_ms", kind: "number", label: "Temps de réponse minimal d’une étape de connexion, en ms", hint: "500–10000." },
      { category: "edge", key: "login_check_timeout_sec", kind: "number", label: "Délai de la vérification du mot de passe, en secondes", hint: "2–20." },
      { category: "edge", key: "check_unhealthy_queue", kind: "number", label: "Longueur de la file de vérification avant l’état défaillant", hint: "10–200." },
    ] },
    { title: "Connexions des agents", fields: [
      { category: "edge", key: "mfa_mode", kind: "text", label: "Second facteur", hint: "off : désactivé, optional : au choix, required : obligatoire ; jamais en dessous de la limite de l’ancre du périmètre externe. L’affaiblissement est immédiat en mode basic (session personnelle seulement tant que la connexion externe est ouverte) et exige une seconde signature en mode advanced. Avant de le rendre obligatoire, vérifiez la couverture sur la page « Second facteur »." },
      { category: "edge", key: "access_token_min", kind: "number", label: "Durée de vie du jeton d’accès, en minutes", hint: "5–60." },
      { category: "edge", key: "connection_idle_days", kind: "number", label: "Délai d’inactivité d’une connexion, en jours", hint: "1–90." },
      { category: "edge", key: "connection_max_days", kind: "number", label: "Durée de vie maximale d’une connexion, en jours", hint: "1–90." },
      { category: "edge", key: "max_active_connections", kind: "number", label: "Connexions par personne", hint: "1–20." },
      { category: "edge", key: "login_session_hours", kind: "number", label: "Session de connexion avec second facteur, en heures", hint: "1–24." },
      { category: "edge", key: "login_session_hours_no_mfa", kind: "number", label: "Session de connexion sans second facteur, en heures", hint: "1–12." },
      { category: "edge", key: "grant_ttl_min", kind: "number", label: "Durée de validité de l’autorisation avant l’échange du code, en minutes", hint: "1–30." },
      { category: "edge", key: "refresh_reuse_grace_sec", kind: "number", label: "Fenêtre de réutilisation de l’actualisation, en secondes", hint: "0–60." },
      { category: "edge", key: "refresh_reuse_action", kind: "text", label: "En cas de réutilisation du jeton d’actualisation", hint: "revoke_connection : révoquer la connexion ; reject_only : refuser seulement." },
      { category: "edge", key: "account_page_enabled", kind: "bool", label: "Page « Mes connexions » hors du réseau de l’entreprise" },
      { category: "edge", key: "disabled_clients", kind: "lines", label: "Applications désactivées (client_id)" },
    ] },
    { title: "Connexion externe", hint: "Nouvelles connexions externes. Les connexions existantes continuent de fonctionner même lorsque la connexion externe est désactivée, jusqu’à leur expiration ou leur révocation.", fields: [
      { category: "edge", key: "login_enabled", kind: "bool", label: "La connexion externe est activée" },
    ] },
  ],

  "1f": [
    { title: "Second facteur", hint: "Le mode lui-même (« Second facteur » sous « Connexions des agents ») est désactivé par défaut. Affaiblir le mode ou les protections exige une seconde signature en mode advanced ; en mode basic, c’est immédiat et déclenche une alerte de niveau élevé.", fields: [
      { category: "edge", key: "mfa_provider", kind: "text", label: "Type de second facteur", hint: "totp : application de codes sur un téléphone." },
      { category: "edge", key: "mfa_required_grace_days", kind: "number", label: "Délai de grâce, en jours, pour les connexions sans facteur une fois celui-ci rendu obligatoire", hint: "0–60." },
      { category: "edge", key: "mfa_issuer_label", kind: "text", label: "Nom affiché dans l’application de codes", hint: "1–40 caractères, sans deux-points. Vide : le nom du système." },
      { category: "edge", key: "mfa_fresh_login_min", kind: "number", label: "Ancienneté maximale de la connexion pour configurer le facteur, en minutes", hint: "2–60. L’augmenter exige une seconde signature en mode advanced ; en mode basic, c’est immédiat et déclenche une alerte de niveau élevé." },
      { category: "edge", key: "mfa_pending_ttl_min", kind: "number", label: "Délai du code de première configuration, en minutes", hint: "5–60. L’augmenter exige une seconde signature en mode advanced ; en mode basic, c’est immédiat et déclenche une alerte de niveau élevé." },
      { category: "edge", key: "recovery_low_threshold", kind: "number", label: "Rappeler quand il reste au plus ce nombre de codes de secours", hint: "0–5 ; 0 désactive les rappels." },
    ] },
    { title: "Codes incorrects", hint: "Au-delà de la limite, la connexion par code est verrouillée et la personne reçoit un e-mail. Autoriser davantage de codes incorrects ou raccourcir la fenêtre ou le verrouillage exige une seconde signature en mode advanced ; en mode basic, c’est immédiat et déclenche une alerte de niveau élevé.", fields: [
      { category: "edge", key: "code_failures_per_window", kind: "number", label: "Nombre maximal de codes incorrects par fenêtre", hint: "1–20." },
      { category: "edge", key: "code_failures_window_min", kind: "number", label: "Fenêtre des codes incorrects, en minutes", hint: "5–120." },
      { category: "edge", key: "code_failures_per_day", kind: "number", label: "Nombre maximal de codes incorrects par jour", hint: "5–100." },
      { category: "edge", key: "code_lock_min", kind: "number", label: "Durée du verrouillage de la connexion par code, en minutes", hint: "15–1440." },
    ] },
  ],

  "S2-3": [],

  "4": [],

  E2: [],

  "5": [],
};
