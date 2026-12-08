import { overlay } from "@memory/shared/i18n-overlay";
import type { UPLOAD_DEFAULT } from "../upload-default.ts";

export default overlay<typeof UPLOAD_DEFAULT>()({
  saved_open:
    "Guardado y visible para tus agentes: {path}. Tus colegas no lo ven. Puedes volver a ocultarlo en la página del registro.",
  saved_open_pending_conversion:
    "Aceptado: {path}. Tras la conversión se comprueba que el texto no contenga contraseñas, claves ni datos personales; hasta entonces los agentes no ven el archivo. Si la comprobación detecta algo, el documento queda oculto para los agentes.",
  saved_hidden_by_check:
    "Guardado, pero oculto para los agentes: {path}. La comprobación de secretos detectó algo que los agentes no deben ver; la página del registro muestra lo que encontró.",
  human_only: "Solo tú, con la sesión iniciada en el portal, puedes ver esta página y cambiar esta opción.",
  human_only_hint: "Abrir el portal",
  choice_disabled:
    "La administración ha fijado un valor predeterminado para todas las personas; no se puede elegir uno personal.",
  value_invalid: "value: \"closed\", \"open\" o null (el valor predeterminado de la administración).",
  unknown_fields: "Campos desconocidos: {fields}; solo se admite value.",
});
