// Spanish texts of ../personal-admins.ts.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PERSONAL_ADMIN } from "../personal-admins.ts";

export default overlay<typeof PERSONAL_ADMIN>()({
  confirmed: "Administrador personal confirmado: {login} ({how})",
  ended: "Administrador personal retirado: {login} ({how})",
  viaCli: "en la línea de comandos del servidor",
  viaPanel: "en el panel, por {by}",
  directoryOff:
    "Se desactivó el directorio{who}: a partir de ahora un administrador personal se confirma en el servidor (memory-admin personal-admin confirm)",
  outsideFactorReset:
    "El segundo factor para el inicio de sesión desde fuera de {login} se restableció en la línea de comandos del servidor; sesiones de la persona desde fuera terminadas: {revoked}",
});
