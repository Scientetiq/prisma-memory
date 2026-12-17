// Administrator settings form in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { AdminField, AdminFieldKind, AdminFormGroup } from "../../lib/admin-form";
const A = (key: string, kind: AdminFieldKind, hint?: string, placeholder?: string): AdminField => ({ category: "admin", key, kind, hint, placeholder });

export const ADMIN_FORM_TEXT: Messages<typeof en.ADMIN_FORM_TEXT> = {
    approvalPendingText: "Cette modification attend une seconde signature d’une autre personne de l’équipe d’administration ou d’un auditeur de sécurité",
};

export const ADMIN_FORM_GROUPS: Messages<typeof en.ADMIN_FORM_GROUPS> = [
    { title: "Connexion", hint: "Connexion de l’équipe d’administration via le fournisseur d’identité (OpenID Connect) et lieux depuis lesquels la console peut être ouverte. Les valeurs sont verrouillées par des ancres de confiance.", fields: [
            A("sso_login_enabled", "bool", "À activer après la configuration du client et la vérification de la rubrique « État de préparation ». D’ici là, la connexion se fait sans authentification unique."),
            A("oidc_client_id", "text", "En mode basic, vous pouvez utiliser le client du portail de la mémoire : l’équipe informatique ajoute une adresse de retour exacte pour la console. Le mode advanced exige un client memory-admin distinct."),
            A("oidc_client_secret", "secret", "Le secret du même client (en mode basic, celui du portail). Il est stocké chiffré ; le journal d’audit n’en consigne que l’empreinte."),
            A("oidc_redirect_uri", "text", "L’adresse exacte https://panel.example.com/admin/login/callback, identique à celle du client chez le fournisseur d’identité. En mode basic, ni port ni « * ». HTTP n’est autorisé que pour des essais sur localhost.", "https://admin.example.test/admin/login/callback"),
            A("ad_admin_group", "text", "Facultatif : le DN ou le nom d’un groupe. Seuls ses membres ayant le rôle d’administration peuvent se connecter."),
            A("oidc_username_form", "enum", "Forme sous laquelle le fournisseur d’identité envoie le nom d’utilisateur : nom court, UPN complet avec le domaine, ou l’un ou l’autre. Un nom sans domaine n’est pas comparé à un UPN."),
            A("networks", "lines", "Un réseau CIDR par ligne, pas plus large que /16 (IPv4) ou /48 (IPv6). Vide, les contrôles réseau sont désactivés.", "198.51.100.0/24"),
        ] },
    { title: "Clés WebAuthn", hint: "Clés matérielles de l’équipe d’administration : un toucher pour se connecter ou signer des actions sensibles.", fields: [
            A("webauthn_rp_id", "text", "Nom d’hôte de la console, sans schéma ni port ; localhost pour les essais.", "admin.example.test"),
            A("webauthn_origins", "lines", "Origines exactes de la console, https://host[:port], une par ligne. Pour les essais : http://localhost:18083."),
            A("webauthn_uv", "enum", "« Obligatoire » demande un code PIN ou une empreinte digitale à chaque toucher de la clé."),
            A("webauthn_required", "bool", "À activer lorsque chaque personne de l’équipe d’administration a ses clés (rubrique « État de préparation »)."),
            A("webauthn_min_keys", "number", "1 à 5 : clés exigées par personne, pour que la perte d’une clé n’empêche pas la connexion."),
            A("stepup_max_min", "number", "1 à 15 minutes : une action sensible demande de toucher la clé si le dernier toucher est plus ancien que ce délai."),
            A("webauthn_aaguids", "lines", "Mode advanced : modèles de clés liées à l’appareil (AAGUID), un par ligne. Si la liste est vide, une personne confirme la liaison à l’appareil dans la rubrique « État de préparation ».", "00000000-0000-0000-0000-000000000000"),
        ] },
    { title: "Sessions", hint: "Une session d’administration est liée à l’adresse du navigateur ; la durée et le délai d’inactivité ne sont pas prolongés.", fields: [
            A("session_max_min", "number", "15 à 480 minutes depuis la connexion ; 60 au plus en mode advanced."),
            A("session_idle_min", "number", "Déconnexion après 5 à 120 minutes d’inactivité ; 15 au plus en mode advanced."),
            A("tool_sessions", "bool", "Sessions courtes pour les scripts exécutés sur le serveur lui-même, uniquement par le socket d’écoute d’administration."),
            A("tool_session_max_min", "number", "5 à 60 minutes, sans dépasser la session qui l’a émise."),
        ] },
    { title: "Mode de sécurité", hint: "Le mode basic exécute les actions immédiatement et déclenche des alertes en cas de sécurité affaiblie. Le mode advanced exige des secondes signatures et des clés. Changez de mode avec « Activer le mode advanced » dans « État de préparation » ; le retour au mode basic exige une demande signée par deux personnes.", fields: [
            { category: "security", key: "mode", kind: "enum", hint: "Lecture seule : le mode ne peut pas être modifié dans les paramètres." },
            { category: "security", key: "downgrade_delay_hours", kind: "number", hint: "24 à 168 heures entre la signature et l’exécution d’un retour au mode basic." },
        ] },
    { title: "Seconde signature", hint: "En mode advanced, les actions sensibles attendent la signature d’une autre personne de l’équipe d’administration ou d’un auditeur de sécurité. En mode basic, les actions s’exécutent immédiatement.", fields: [
            A("second_signature", "enum", "Déterminée par le mode de sécurité : aucune en mode basic, toujours exigée en mode advanced."),
            A("second_signature_ttl_hours", "number", "1 à 72 heures : une demande non signée expire après ce délai."),
        ] },
    { title: "Accès hérité et d’urgence", hint: "Anciennes méthodes de connexion et accès d’urgence. L’activation du mode advanced applique ici des valeurs strictes.", fields: [
            A("system_key_admin", "bool", "Désactivée, la clé système n’ouvre plus l’API d’administration. Utilisez une session ou la CLI du serveur pour la maintenance."),
            A("local_login", "enum", "Vous pouvez fermer la connexion admin@local une fois que la connexion via le fournisseur d’identité et l’accès d’urgence fonctionnent."),
            A("local_totp_required", "bool", "Peut être activée lorsque chaque compte d’administration local a configuré une application d’authentification (rubrique « État de préparation » : local_admin_factor)."),
            A("auditor_key_access", "bool", "Les auditeurs de sécurité lisent le journal d’audit, le rapport et la qualité de la recherche avec une clé d’agent personnelle."),
            A("service_keys_by_fingerprint", "bool", "La console ne remet pas de secrets aux services : les clés de service n’utilisent que l’empreinte de la clé publique."),
            A("breakglass_max_hours", "number", "1 à 2 heures : la fenêtre d’accès d’urgence se ferme automatiquement."),
            A("bastion_cidrs", "lines", "Un réseau CIDR par ligne : l’accès d’urgence n’est disponible que depuis un bastion."),
        ] },
    { title: "Alertes", hint: "Alertes par e-mail sur les connexions, les clés, les ancres de confiance et l’accès d’urgence.", fields: [
            A("alert_recipients", "lines", "Adresses e-mail, une par ligne.", "ops@example.test"),
            A("alert_digest_hour", "number", "0 à 23 : les alertes de gravité moyenne arrivent dans un récapitulatif quotidien à cette heure."),
        ] },
    { title: "Visibilité pour l’équipe d’administration", fields: [
            A("audit_show_personal_titles", "bool", "Afficher dans le journal d’audit les titres des fiches personnelles."),
            A("search_quality_query_texts", "bool", "Afficher sur la page de qualité de la recherche les requêtes fréquentes sans résultat."),
        ] },
    { title: "Lecture au nom de personnes", hint: "Services autorisés à lire au nom d’une personne.", fields: [
            { category: "access", key: "obo_read_consent", kind: "enum", hint: "« Consentement requis » demande à la personne de donner son consentement dans le portail pour la durée indiquée ci-dessous." },
            { category: "access", key: "obo_read_consent_days", kind: "number", hint: "1 à 365 jours." },
            { category: "access", key: "obo_read_alert_people_day", kind: "number", hint: "Alerte lorsqu’un service lit au nom de plus de personnes que ce nombre en une journée." },
        ] },
    { title: "Envoi externe du journal d’audit", hint: "Copie du journal d’audit vers un stockage externe (SIEM).", fields: [
            { category: "observability", key: "audit_ship_mode", kind: "enum" },
            { category: "observability", key: "audit_ship_target", kind: "json", hint: "{\"file_dir\": \"/path\"} pour des fichiers (essais) ; {\"host\", \"port\", \"ca_cert\", \"tls_server_name\"} pour syslog sur TLS." },
            { category: "observability", key: "audit_ship_batch", kind: "number", hint: "50 à 5 000 événements par lot." },
            { category: "observability", key: "audit_ship_interval_sec", kind: "number", hint: "5 à 300 secondes." },
            { category: "observability", key: "audit_ship_lag_sec", kind: "number", hint: "30 à 900 secondes : alerte si l’envoi prend davantage de retard." },
        ] },
];

export const TEXT: Messages<typeof en.TEXT> = {
  openRequest: "Ouvrir la demande",
  signBy: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Signer : ${value1} (${value2})`,
  request: (value1: string | number | null | undefined): string => `Demande : ${value1}`,
};
