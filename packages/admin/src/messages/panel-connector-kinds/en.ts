// The names and descriptions of the built-in connector kinds as the panel shows them (the add form and the connector
// page): kind → title, description, the top-level configuration fields and the secrets. The manifest of each kind
// (packages/connectors/src/builtin) keeps the same English; the panel takes a text from here only while the manifest's
// English equals it, so a kind or field this catalogue does not know shows the manifest's own text.

export interface KindText {
  title: string;
  description: string;
  fields: Readonly<Record<string, { title: string; description: string }>>;
  secrets: Readonly<Record<string, string>>;
}

export const CONNECTOR_KIND_TEXT = {
  webhook: {
    title: "Webhook",
    description: "Receives signed documents, meetings, notes and entities from n8n, Zapier, Make, scripts or any system that can send an HTTP request.",
    fields: {
      language: { title: "Meeting language", description: "Language of meeting items that do not name one (BCP 47, for example en or en-GB)." },
      human_authored: { title: "Notes are written by people", description: "Mark notes from this connector as stated by a person and confirmed. Leave off for notes written by tools or agents." },
      system: { title: "Entity system code", description: "Code of the external system the entities come from, for example crm. Needed only to send entities; two connectors never share one." },
    },
    secrets: {
    },
  },
  mcp_source: {
    title: "MCP source",
    description: "Looks up companies, deals and other entities by name in any MCP server that offers a search tool: tool names, arguments and result fields are configuration.",
    fields: {
      url: { title: "Server URL", description: "The MCP endpoint of the server (HTTP POST, stateless tools/call). It is the only address the connector calls." },
      auth: { title: "Authentication", description: "" },
      system: { title: "System code", description: "Code of the source system in entity keys (ext:<system>:<kind>:<id>)." },
      lookup: { title: "Lookups", description: "The tool of each entity kind this server can look up; kinds left out are not looked up here." },
    },
    secrets: {
      token: "Access token",
    },
  },
  zoom: {
    title: "Zoom",
    description: "Each person connects their own Zoom account on My sources. Transcripts of the cloud recordings in that account arrive in their personal space.",
    fields: {
      language: { title: "Meeting language", description: "Used when the provider does not state a meeting's language." },
    },
    secrets: {
    },
  },
  google_meet: {
    title: "Google Meet",
    description: "Each person connects their own Google account on My sources. Transcripts of the meetings they organised arrive in their personal space.",
    fields: {
      language: { title: "Meeting language", description: "Used when the provider does not state a meeting's language." },
    },
    secrets: {
    },
  },
} satisfies Record<string, KindText>;
