// The tab lists of the admin console in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const PEOPLE_TABS: Messages<typeof en.PEOPLE_TABS> = [{title: "Personen"},
    {title: "Abteilungen"},
    {title: "HR-Import"},
    {title: "Lokale Konten"}];

export const SERVICES_TABS: Messages<typeof en.SERVICES_TABS> = [{title: "Dienste"},
    {title: "Schlüssel"},
    {title: "Schlüssel ausstellen"}];

export const ROLES_TABS: Messages<typeof en.ROLES_TABS> = [{title: "Zuweisungen"},
    {title: "Sonderrollen"},
    {title: "Rollenkatalog"}];

export const UNPROCESSED_TABS: Messages<typeof en.UNPROCESSED_TABS> = [{title: "Einträge"},
    {title: "Klassenwechsel"},
    {title: "Fehlgeschlagene Schritte wiederholen"}];

export const SPACE_TABS: Messages<typeof en.SPACE_TABS> = [{title: "Mitglieder"},
    {title: "Einstellungen"},
    {title: "Archiv"}];

export const ADMIN_PLANE_PAGES: Messages<typeof en.ADMIN_PLANE_PAGES> = [{title: "WebAuthn-Schlüssel"},
    {title: "Gegenzeichnungen"},
    {title: "Vertrauensanker"},
    {title: "Betriebsbereitschaft"},
    {title: "Sicherheitsmodus"},
    {title: "Admin-Konten"},
    {title: "Notfallzugriff"},
    {title: "Warnmeldungen"},
    {title: "Versand des Audit-Protokolls"},
    {title: "Einwilligungen „im Auftrag von“"},
    {title: "Zweiter Faktor"}];

export const EDGE_EXPORT_TABS: Messages<typeof en.EDGE_EXPORT_TABS> = [{title: "Edge-Export"},
    {title: "Canaries und automatische Abschaltung"}];
