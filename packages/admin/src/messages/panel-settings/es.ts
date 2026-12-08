// Settings page in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  title: "Configuración",
  lead: "La configuración de la memoria se guarda íntegramente en la base de datos, sin usar archivos ni variables de entorno. Los cambios se aplican sin reiniciar: la memoria vuelve a leer la configuración cada minuto.",
  ranking: "Orden de resultados y diccionario de temas",
  anchors: "Anclas de confianza",
  loadWhat: "configuración",
  missingTitle: (n: number): string => `Faltan ajustes obligatorios (${n}):`,
  missingHint: ". Mientras queden campos vacíos, ni las personas de la empresa ni sus agentes podrán usar la memoria. Solo seguirá disponible este panel.",
  sections: "Apartados de configuración",
  missingBadge: "Faltan ajustes obligatorios",
  unknownSection: "El panel aún no reconoce este apartado de configuración. Las etiquetas muestran los nombres técnicos.",
  empty: "Aún no hay opciones de configuración en este apartado.",
  converter: "Conversor de documentos",
  converterHint: "Inicia sesión con la cuenta de servicio (el nombre de usuario y la contraseña del conversor que aparecen arriba) y comprueba sus roles. Se requieren <upload>admin_upload</upload> y <export>export_manager</export>. Guarda la configuración antes de hacer la comprobación.",
  checkConverter: "Comprobar conexión con el conversor",
  checking: "Comprobando…",
  converterCheckHint: "La comprobación inicia sesión, consulta la identidad de la cuenta y cierra la sesión sin cambiar nada. El historial de auditoría registra la comprobación sin incluir las credenciales.",
};
