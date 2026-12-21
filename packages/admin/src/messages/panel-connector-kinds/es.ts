// The built-in connector kinds as the panel shows them, in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const CONNECTOR_KIND_TEXT: Messages<typeof en.CONNECTOR_KIND_TEXT> = {
  webhook: {
    title: "Webhook",
    description: "Recibe documentos, reuniones, notas y entidades firmados desde n8n, Zapier, Make, scripts o cualquier sistema que pueda enviar una petición HTTP.",
    fields: {
      language: { title: "Idioma de las reuniones", description: "Idioma de los elementos de reunión que no indican ninguno (BCP 47, por ejemplo en o en-GB)." },
      human_authored: { title: "Las notas las escriben personas", description: "Marcar las notas de este conector como dichas y confirmadas por una persona. Dejar desactivado para las notas escritas por herramientas o agentes." },
      system: { title: "Código del sistema de entidades", description: "Código del sistema externo del que proceden las entidades, por ejemplo crm. Solo hace falta para enviar entidades; dos conectores nunca comparten uno." },
    },
    secrets: {
    },
  },
  mcp_source: {
    title: "Fuente MCP",
    description: "Busca empresas, negocios y otras entidades por nombre en cualquier servidor MCP que ofrezca una herramienta de búsqueda: los nombres de las herramientas, los argumentos y los campos del resultado son configuración.",
    fields: {
      url: { title: "URL del servidor", description: "El punto de acceso MCP del servidor (HTTP POST, tools/call sin estado). Es la única dirección a la que llama el conector." },
      auth: { title: "Autenticación", description: "" },
      system: { title: "Código del sistema", description: "Código del sistema de origen en las claves de entidad (ext:<system>:<kind>:<id>)." },
      lookup: { title: "Búsquedas", description: "La herramienta de cada tipo de entidad que este servidor puede buscar; los tipos omitidos no se buscan aquí." },
    },
    secrets: {
      token: "Token de acceso",
    },
  },
  zoom: {
    title: "Zoom",
    description: "Cada persona conecta su propia cuenta de Zoom en Mis fuentes. Las transcripciones de las grabaciones en la nube de esa cuenta llegan a su espacio personal.",
    fields: {
      language: { title: "Idioma de las reuniones", description: "Se usa cuando el proveedor no indica el idioma de una reunión." },
    },
    secrets: {
    },
  },
  google_meet: {
    title: "Google Meet",
    description: "Cada persona conecta su propia cuenta de Google en Mis fuentes. Las transcripciones de las reuniones que ha organizado llegan a su espacio personal.",
    fields: {
      language: { title: "Idioma de las reuniones", description: "Se usa cuando el proveedor no indica el idioma de una reunión." },
    },
    secrets: {
    },
  },
};
