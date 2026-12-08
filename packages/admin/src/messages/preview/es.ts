// Preview messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PREVIEW_TEXT: Messages<typeof en.PREVIEW_TEXT> = {
  previewDenied: "Vista previa en modo de solo lectura",
  previewDeniedHint: "En la vista previa solo se puede navegar, buscar y leer. Para hacer cambios, sal de la vista previa e inicia sesión en el portal con tu propia cuenta.",
  bar: (persona: string, role: string): string => `Estás viendo el portal como ${persona} (rol: ${role}). Es un perfil ficticio de demostración. El acceso es de solo lectura. Aquí no puedes guardar, subir ni eliminar registros, mostrarlos a los agentes, emitir claves ni cambiar la lista de integrantes.`,
};
