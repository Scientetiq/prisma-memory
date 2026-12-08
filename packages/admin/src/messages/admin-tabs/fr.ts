// The admin tab titles in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const PEOPLE_TABS: Messages<typeof en.PEOPLE_TABS> = [{title: "Personnes"},
    {title: "Départements"},
    {title: "Import RH"},
    {title: "Comptes locaux"}];

export const SERVICES_TABS: Messages<typeof en.SERVICES_TABS> = [{title: "Services"},
    {title: "Clés"},
    {title: "Générer une clé"}];

export const ROLES_TABS: Messages<typeof en.ROLES_TABS> = [{title: "Attributions"},
    {title: "Rôles spéciaux"},
    {title: "Catalogue des rôles"}];

export const UNPROCESSED_TABS: Messages<typeof en.UNPROCESSED_TABS> = [{title: "Fiches"},
    {title: "Changements de classe de données"},
    {title: "Relancer les étapes en échec"}];

export const SPACE_TABS: Messages<typeof en.SPACE_TABS> = [{title: "Membres"},
    {title: "Paramètres"},
    {title: "Archives"}];

export const ADMIN_PLANE_PAGES: Messages<typeof en.ADMIN_PLANE_PAGES> = [{title: "Clés WebAuthn"},
    {title: "Secondes signatures"},
    {title: "Ancres de confiance"},
    {title: "État de préparation"},
    {title: "Mode de sécurité"},
    {title: "Équipe d’administration"},
    {title: "Accès d’urgence"},
    {title: "Alertes"},
    {title: "Envoi du journal d’audit"},
    {title: "Consentements pour agir au nom d’autrui"},
    {title: "Second facteur"}];

export const EDGE_EXPORT_TABS: Messages<typeof en.EDGE_EXPORT_TABS> = [{title: "Export vers le périmètre externe"},
    {title: "Canaris et arrêt automatique"}];
