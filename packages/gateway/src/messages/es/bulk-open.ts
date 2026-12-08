import { overlay } from "@memory/shared/i18n-overlay";
import type { BULK_OPEN } from "../bulk-open.ts";

export default overlay<typeof BULK_OPEN>()({
  label: "Mostrar a los agentes",
  effect: "Mostrar a los agentes tras la comprobación de contraseñas, claves y datos personales",
  effect_derived:
    "Mostrar a los agentes junto con sus partes ({n}) tras la comprobación de contraseñas, claves y datos personales",
  human_only: "Solo tú, con la sesión iniciada en el portal, puedes mostrar tus registros a los agentes de forma masiva.",
  disabled:
    "La administración ha desactivado mostrar registros a los agentes de forma masiva; aún puedes mostrarlos uno por uno en la página del registro.",
  check_disabled:
    "La comprobación de contraseñas, claves y datos personales está desactivada, así que ahora no se pueden mostrar registros a los agentes de forma masiva.",
  types_invalid: "types: una lista no vacía de \"document\" y \"note\", sin repeticiones.",
  space_invalid: "space: el nombre corto de uno de tus espacios.",
  body_invalid: "La solicitud debe ser un objeto JSON con los campos opcionales space y types.",
  unknown_fields: "Campos desconocidos: {fields}; solo se admiten space y types.",
  space_org:
    "Los registros de Conocimiento de la empresa se muestran a los agentes uno por uno, en la página del registro.",
  ids_only: "Un plan que muestra registros a los agentes admite solo una lista de identificadores de registros.",
});
