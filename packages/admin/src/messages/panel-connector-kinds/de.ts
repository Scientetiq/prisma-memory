import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const CONNECTOR_KIND_TEXT: Messages<typeof en.CONNECTOR_KIND_TEXT> = {
  webhook: {
    title: "Webhook",
    description: "Empfängt signierte Dokumente, Besprechungen, Notizen und Entitäten von n8n, Zapier, Make, Skripten oder jedem System, das eine HTTP-Anfrage senden kann.",
    fields: {
      language: { title: "Sprache der Besprechung", description: "Sprache von Besprechungselementen, die keine nennen (BCP 47, zum Beispiel en oder en-GB)." },
      human_authored: { title: "Notizen stammen von Personen", description: "Notizen dieses Connectors als von einer Person verfasst und bestätigt kennzeichnen. Ausgeschaltet lassen für Notizen, die Werkzeuge oder Agenten geschrieben haben." },
      system: { title: "Systemcode der Entitäten", description: "Code des externen Systems, aus dem die Entitäten stammen, zum Beispiel crm. Nur zum Senden von Entitäten nötig; zwei Connectors teilen sich nie denselben." },
    },
    secrets: {
    },
  },
  mcp_source: {
    title: "MCP-Quelle",
    description: "Sucht Unternehmen, Geschäftsvorfälle und andere Entitäten nach Namen in jedem MCP-Server, der ein Suchwerkzeug anbietet: Werkzeugnamen, Argumente und Ergebnisfelder sind Konfiguration.",
    fields: {
      url: { title: "Server-URL", description: "Der MCP-Endpunkt des Servers (HTTP POST, zustandsloses tools/call). Es ist die einzige Adresse, die der Connector aufruft." },
      auth: { title: "Authentifizierung", description: "" },
      system: { title: "Systemcode", description: "Code des Quellsystems in Entitätsschlüsseln (ext:<system>:<kind>:<id>)." },
      lookup: { title: "Abfragen", description: "Das Werkzeug für jede Art von Entität, die dieser Server nachschlagen kann; nicht genannte Arten werden hier nicht nachgeschlagen." },
    },
    secrets: {
      token: "Zugriffstoken",
    },
  },
  zoom: {
    title: "Zoom",
    description: "Jede Person verbindet ihr eigenes Zoom-Konto unter „Meine Quellen“. Transkripte der Cloud-Aufzeichnungen dieses Kontos kommen in ihrem persönlichen Bereich an.",
    fields: {
      language: { title: "Sprache der Besprechung", description: "Wird verwendet, wenn der Anbieter die Sprache einer Besprechung nicht angibt." },
    },
    secrets: {
    },
  },
  google_meet: {
    title: "Google Meet",
    description: "Jede Person verbindet ihr eigenes Google-Konto unter „Meine Quellen“. Transkripte der Besprechungen, die sie organisiert hat, kommen in ihrem persönlichen Bereich an.",
    fields: {
      language: { title: "Sprache der Besprechung", description: "Wird verwendet, wenn der Anbieter die Sprache einer Besprechung nicht angibt." },
    },
    secrets: {
    },
  },
};
