import { overlay } from "@memory/shared/i18n-overlay";
import type { FACTOR_TEXT } from "../factor.ts";

export default overlay<typeof FACTOR_TEXT>()({
  adminPlaneRequired:
    "Restablecer un segundo factor requiere el plano de administración, que no está configurado",
  notFound: "Ninguna persona tiene ese identificador",
  securityModeChanged:
    "El modo de seguridad cambió a advanced durante el restablecimiento. El segundo factor no se restableció. Inténtalo de nuevo con una segunda firma",
  profileMissing: "El perfil de la persona no existe o está inactivo",
});
