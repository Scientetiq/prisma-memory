// Readiness check links and effects in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const CHECK_LINKS: Messages<typeof en.CHECK_LINKS> = {settings: {label: "Paramètres"}, origin_allowlist: {label: "Paramètres"}, t1_gate: {label: "Paramètres"}, platform: {label: "Paramètres"}, models: {label: "Paramètres"}, embedder: {label: "Paramètres"}, storage: {label: "Paramètres"}, test_hooks: {label: "Paramètres"}, ldap: {label: "Connexion et LDAP"}, oidc: {label: "Authentification unique"}, smtp: {label: "E-mail"}, oauth: {label: "Paramètres"}, group_sync: {label: "liaisons de groupes dans le rapport"}, open_check: {label: "contrôle avant ouverture"}, llm: {label: "Traitement"}, converter: {label: "Traitement"}, edge_export: {label: "Export vers le périmètre externe"}, class_consistency: {label: "changements de classe de données"}, external_channel: {label: "Paramètres"}, alert_channel: {label: "Alertes"},
  fts_index: {label: "Langue de la recherche par mots"}};

export const CHECK_EFFECTS: Messages<typeof en.CHECK_EFFECTS> = {
    platform: "les étapes de traitement qui ont besoin du modèle attendent une nouvelle tentative",
    models: "les étapes de traitement qui ont besoin d’un modèle attendent une connexion ou un quota",
    embedder: "les nouvelles fiches ne sont pas préparées pour la recherche sémantique",
    storage: "les fichiers d’origine ne sont ni enregistrés ni servis",
    llm: "les requêtes au modèle sont suspendues ou en file d’attente",
    converter: "les documents qui nécessitent le convertisseur externe peuvent être retardés",
    edge_export: "l’export vers le périmètre externe s’est arrêté de lui-même : le périmètre externe ne reçoit plus de fiches",
    ldap: "la connexion avec le compte professionnel est indisponible",
    oidc: "la connexion via le fournisseur d’identité est indisponible",
    smtp: "les e-mails ne sont pas envoyés",
    group_sync: "l’appartenance aux groupes de l’annuaire n’est pas synchronisée avec les espaces",
    test_hooks: "les points d’accroche de test d’acceptation sont activés",
    open_check: "les fiches ouvertes ne sont pas contrôlées",
    class_consistency: "des changements de classe de données restent inachevés",
    origin_allowlist: "la protection contre l’usurpation d’origine par le navigateur est affaiblie",
    t1_gate: "certains modèles ne peuvent pas être appelés",
};

export const text: Messages<typeof en.text> = {
  off: "désactivé",
  offDetail: (detail: string): string => `désactivé : ${detail}`,
  versionUnknown: "version inconnue",
  version: (value: string): string => `version ${value}`,
  banner: (parts: readonly string[]): string => {
    if (!parts.length) return "Certaines vérifications ont échoué : consultez la « Vue d’ensemble » pour le détail.";
    const text = parts.join(" ; ");
    return `${text[0]!.toUpperCase()}${text.slice(1)}. Le reste fonctionne.`;
  },
};
