// Gateway transport messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TRANSPORT_TEXT: Messages<typeof en.TRANSPORT_TEXT> = {
  absoluteSocket: "La dirección unix:/absolute/path de la puerta de enlace requiere una ruta absoluta",
  addressScheme: "La dirección de la puerta de enlace debe tener el formato http(s)://… o unix:/absolute/path",
  panelOnly: "El panel de administración (MEMORY_WEB_ROLE=panel) no puede acceder a la puerta de enlace del portal",
  workplaceOnly: "El portal (MEMORY_WEB_ROLE=workplace) no puede acceder a la API de administración de la puerta de enlace",
  adminAddressRequired: "Falta GATEWAY_ADMIN_URL. El panel de administración (MEMORY_WEB_ROLE=panel) requiere la dirección del punto de escucha de administración de la puerta de enlace",
};
