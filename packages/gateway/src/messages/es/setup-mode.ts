import { overlay } from "@memory/shared/i18n-overlay";
import type { SETUP_MODE } from "../setup-mode.ts";

export default overlay<typeof SETUP_MODE>()({
  advanced: "El modo de configuración inicial solo existe en el modo de seguridad basic",
  hours: "hours es un número entero de 1 a {max}",
  session:
    "Solo una persona de la administración con una sesión personal a través del proveedor de identidad puede abrir el modo de configuración inicial",
  extend:
    "El modo de configuración inicial está abierto y, durante este periodo, la clave del sistema o el aprovisionamiento cambiaron el inicio de sesión de la administración o tu rol de administración, por lo que no se prolonga. Cierra primero el modo de configuración inicial; después se podrá abrir de nuevo",
  extendUnread:
    "El modo de configuración inicial está abierto y no se pudo leer lo que la automatización cambió durante este periodo, por lo que no se prolonga. Inténtalo de nuevo o cierra primero el modo de configuración inicial",
  revoke: "revoke_system_keys es true o no se indica",
});
