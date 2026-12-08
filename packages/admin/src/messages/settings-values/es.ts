// Settings validation in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SETTINGS_VALUES_TEXT: Messages<typeof en.SETTINGS_VALUES_TEXT> = {
  numberRequired: "Introduce un número",
  booleanRequired: "Elige «on» u «off»",
  invalidJson: (message: string): string => `JSON no válido: ${message}`,
  arrayRequired: "Se esperaba una lista JSON: [ … ]",
  objectRequired: "Se esperaba un objeto JSON: { … }",
  secretEdgeSpaceHint: "La contraseña empieza o termina con un espacio. Se guardará tal como se introdujo.",
  changedInOtherWindow: "Este ajuste cambió en otra ventana. Actualiza la página",
  clearKeyQuestion: (key: string, dirty: boolean): string => `¿Borrar la clave «${key}»? La memoria dejará de funcionar para todas las personas de la empresa y sus agentes hasta que se introduzca una nueva clave. El panel oculta las claves. Necesitarás la clave para restablecer el servicio.${dirty ? " Se perderán los cambios sin guardar en otros campos de esta categoría." : ""}`,
  emptiedQuestion: (keys: string[]): string => `${keys.length === 1 ? `El ajuste obligatorio «${keys[0]}» está vacío.` : `Hay ajustes obligatorios vacíos: ${keys.map((k) => `«${k}»`).join(", ")}.`} Si guardas ahora, la memoria dejará de funcionar para todas las personas de la empresa y sus agentes hasta que se vuelvan a introducir los valores. ¿Guardar con algún valor vacío?`,
  requiredEmptyError: "Este ajuste es obligatorio. Si se deja vacío, la memoria dejará de funcionar para todas las personas. Introduce un valor. Para borrarlo, se requiere confirmación.",
  changedElsewhere: "el ajuste cambió en otra pestaña. Actualiza la página e inténtalo de nuevo",
};
