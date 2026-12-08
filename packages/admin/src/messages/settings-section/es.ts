// Settings section messages in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTINGS_SECTION_TEXT: Messages<typeof en.SETTINGS_SECTION_TEXT> = {
  unknownSection: (category: string): string => `La puerta de enlace no reconoce la sección ${category}. Actualiza el esquema (contracts/schema) y reinicia la puerta de enlace`,
  stale: "No se guardó nada. Parte de la configuración cambió en otra ventana. Actualiza la página e inténtalo de nuevo",
  staleFields: (labels: string): string => `Campos modificados en otra ventana: ${labels}`,
  fixFields: "Corrige los campos resaltados. No se guardó nada",
  noChanges: "No hay cambios que guardar",
  notSavedFields: "No se guardaron los cambios. Corrige los campos resaltados",
  notSaved: (message: string): string => `No se guardaron los cambios: ${message}`,
  changed: (labels: string): string => `Campos modificados: ${labels}`,
  sessionsEnded: (label: string, n: number): string => `${label}: ${n}. La configuración del inicio de sesión cambió y habrá que iniciar sesión de nuevo`,
  saved: (n: number): string => `Cambios guardados: ${n}`,
};
