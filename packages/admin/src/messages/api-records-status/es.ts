// Record status messages in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const STATUS_TEXT: Messages<typeof en.STATUS_TEXT> = {
  expired: "Tu sesión ha terminado",
  idsRequired: "No se han indicado los ID de los registros",
  tooMany: (max: number): string => `Se pueden solicitar hasta ${max} registros por petición`,
};
