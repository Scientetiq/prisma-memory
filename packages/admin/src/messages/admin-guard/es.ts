// Administration access errors in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ADMIN_GUARD_TEXT: Messages<typeof en.ADMIN_GUARD_TEXT> = {
  AUDITOR_DENIED: "El modo de auditoría es de solo lectura. Vuelve al modo de administración para cambiar los datos.",
  AUDITOR_ROLE_DENIED: "Has iniciado sesión con el rol de auditoría de seguridad. El panel de administración es de solo lectura."
};
