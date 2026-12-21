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
  kind_invalid: "kind: un tipo de cuenta que las personas conectan por sí mismas en esta instalación",
  language_invalid: "language: un código de idioma como en o en-US",
  oauth_body: "state y code: cadenas de 1 a 2048 caracteres",
  source_limit:
    "No se añadió ninguna fuente: has alcanzado el límite de fuentes de reuniones, incluidas las que aún no están conectadas",
  oauth_app_missing: "La conexión de este tipo de cuenta no está configurada aquí, o el proveedor rechaza la aplicación",
  oauth_scope_missing: "El proveedor no concedió un permiso que esta fuente necesita. Vuelve a conectar la cuenta y permítelo",
  oauth_refused: "La cuenta no está conectada. Vuelve a conectarla",
  oauth_attempt_invalid: "Este inicio de sesión ya no es válido. Empieza de nuevo",
  oauth_exchange_refused: "El proveedor no completó el inicio de sesión. Empieza de nuevo",
  oauth_provider_unavailable: "El proveedor no dio una respuesta utilizable. Inténtalo más tarde",
});
