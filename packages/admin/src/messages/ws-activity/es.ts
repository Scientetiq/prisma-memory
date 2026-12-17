// Workspace activity messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const pageText: Messages<typeof en.pageText> = {
  myActions: "Mi actividad",
  automatic: "carga automática",
  theWorkspaceLoadedThisAutomaticallyWhen: "El portal cargó estos datos automáticamente al abrir una página, sin intervención de nadie ni de ningún agente.",
  whatYouAndYourAgentsDid: "Las acciones que realizas y las que tus agentes realizan en tu nombre. Aquí nunca se muestra el texto de las consultas ni el contenido de los registros.",
  whatToShow: "Qué mostrar",
  whoseActions: "Quién actuó",
  actionType: "Tipo de acción",
  auditLog: "historial de auditoría",
  noMoreActions: "No hay más acciones.",
  noMatchingActions: "No se han encontrado acciones que coincidan.",
  showHighlights: "Mostrar lo destacado",
  noActionsYetUploadAFile: "Aún no hay actividad. Sube un archivo o conecta un agente para ver su actividad aquí.",
  connectAnAgent: "<tag0/>Conectar un agente",
  pages: "Páginas",
  backToTheStart: "← volver al inicio",
  earlier: "anteriores →",
  records: "registros: {value0}",
  last: "{value0}, fecha más reciente: ",
  details: "Detalles",
  tool: "Herramienta",
  program: "Agente",
  sourceTheProgramSuppliesItsOwn: (value0: string | number | null | undefined): string => `Fuente: ${value0}. El agente indica su propio nombre. Esto no afecta al acceso.`,
  results: "Resultados",
  quotedTitle: (value0: string | number | null | undefined): string => `«${value0}»`,
};
