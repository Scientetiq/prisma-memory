// File upload messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const UPLOAD_TEXT: Messages<typeof en.UPLOAD_TEXT> = {
  tooLarge: (max: number): string => `El archivo supera los ${max} MB`,
  origin: "Solo se pueden subir archivos desde las páginas del portal",
  expired: "Tu sesión ha terminado. Inicia sesión de nuevo",
  formRequired: "Se esperaba un formulario que incluyera un archivo",
  fileRequired: "No se ha incluido ningún archivo",
  invalidSpace: "Espacio no válido",
  cannotWrite: "No puedes escribir en este espacio. Elige tu espacio personal o uno del que seas titular o integrante",
};
