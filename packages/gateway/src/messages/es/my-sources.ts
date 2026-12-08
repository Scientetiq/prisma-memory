import { overlay } from "@memory/shared/i18n-overlay";
import type { MY_SOURCES } from "../my-sources.ts";

export default overlay<typeof MY_SOURCES>()({
  consent_outdated: "El texto del consentimiento ha cambiado. Lee el texto actual y confírmalo",
  status_conflict: "La fuente no puede hacer esto en su estado actual",
  create_conflict:
    "No se añadió ninguna fuente: has alcanzado el límite de fuentes o tu cuenta no puede añadir una",
  name_invalid:
    "name: de 1 a 200 caracteres, no solo espacios y sin caracteres de control",
  body: "El cuerpo de la solicitud debe ser un objeto JSON",
  accepted:
    "accepted: true, después de que la persona confirme el texto del consentimiento que se le mostró",
  consent_version: "consent_version: la versión del texto del consentimiento que se mostró a la persona",
  receiving_off: "La recepción desde fuentes está desactivada en esta instalación",
});
