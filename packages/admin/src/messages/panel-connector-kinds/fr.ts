// The names and descriptions of the built-in connector kinds, in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const CONNECTOR_KIND_TEXT: Messages<typeof en.CONNECTOR_KIND_TEXT> = {
  webhook: {
    title: "Webhook",
    description: "Reçoit des documents, des réunions, des notes et des entités signés depuis n8n, Zapier, Make, des scripts ou tout système capable d’envoyer une requête HTTP.",
    fields: {
      language: { title: "Langue des réunions", description: "Langue des éléments de réunion qui n’en indiquent aucune (BCP 47, par exemple en ou en-GB)." },
      human_authored: { title: "Notes rédigées par des personnes", description: "Marque les notes de ce connecteur comme énoncées par une personne et confirmées. À laisser désactivé pour les notes rédigées par des outils ou des agents." },
      system: { title: "Code système des entités", description: "Code du système externe d’où viennent les entités, par exemple crm. Nécessaire uniquement pour envoyer des entités ; deux connecteurs n’en partagent jamais un." },
    },
    secrets: {
    },
  },
  mcp_source: {
    title: "Source MCP",
    description: "Recherche des entreprises, des affaires et d’autres entités par nom dans tout serveur MCP qui propose un outil de recherche : les noms d’outils, les arguments et les champs de résultat relèvent de la configuration.",
    fields: {
      url: { title: "URL du serveur", description: "Le point d’accès MCP du serveur (HTTP POST, tools/call sans état). C’est la seule adresse que le connecteur appelle." },
      auth: { title: "Authentification", description: "" },
      system: { title: "Code du système", description: "Code du système source dans les clés d’entité (ext:<system>:<kind>:<id>)." },
      lookup: { title: "Recherches", description: "L’outil de chaque type d’entité que ce serveur sait rechercher ; les types omis ne sont pas recherchés ici." },
    },
    secrets: {
      token: "Jeton d’accès",
    },
  },
  zoom: {
    title: "Zoom",
    description: "Chaque personne connecte son propre compte Zoom dans Mes sources. Les transcriptions des enregistrements cloud de ce compte arrivent dans son espace personnel.",
    fields: {
      language: { title: "Langue des réunions", description: "Utilisée lorsque le fournisseur n’indique pas la langue d’une réunion." },
    },
    secrets: {
    },
  },
  google_meet: {
    title: "Google Meet",
    description: "Chaque personne connecte son propre compte Google dans Mes sources. Les transcriptions des réunions qu’elle a organisées arrivent dans son espace personnel.",
    fields: {
      language: { title: "Langue des réunions", description: "Utilisée lorsque le fournisseur n’indique pas la langue d’une réunion." },
    },
    secrets: {
    },
  },
};
