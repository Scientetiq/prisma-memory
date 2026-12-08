// Gateway messages in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const GATEWAY_TEXT: Messages<typeof en.GATEWAY_TEXT> = {
  unreachable: "La puerta de enlace no responde. Comprueba que el servicio esté en ejecución y que se pueda acceder a él desde el panel de administración",
  responseLost: "Se interrumpió la respuesta de la memoria. No se sabe si la acción se completó",
  httpError: (status: number): string => `La puerta de enlace devolvió el error HTTP ${status}`,
  healthUnexpected: "La puerta de enlace devolvió una respuesta inesperada a /api/v1/health",
  healthUnreachable: "La puerta de enlace no responde",
};
