import { overlay } from "@memory/shared/i18n-overlay";
import type { ORIGINAL_STORAGE } from "../original-storage.ts";

export default overlay<typeof ORIGINAL_STORAGE>()({
  storage_not_configured: "El texto se guardó sin el archivo original: el almacenamiento de objetos de esta clase no está configurado.",
  storage_unavailable: "El texto se guardó sin el archivo original: el almacenamiento de objetos no está disponible.",
  storage_refused: "El texto se guardó sin el archivo original: el almacenamiento de objetos rechazó el archivo.",
  conversion_not_configured:
    "Se rechazó el documento porque no se pudo guardar el archivo original: el almacenamiento de objetos de esta clase no está configurado.",
  conversion_unavailable:
    "Se rechazó el documento porque no se pudo guardar el archivo original: el almacenamiento de objetos no está disponible.",
  conversion_refused: "Se rechazó el documento: el almacenamiento de objetos rechazó el archivo original.",
  health_not_configured:
    "El almacenamiento de archivos originales para la clase {cls} no está configurado. En la última subida no se guardó el archivo original.",
  health_unavailable: "El almacenamiento de archivos originales para la clase {cls} no estaba disponible durante la última subida.",
  health_refused: "El almacenamiento de archivos originales para la clase {cls} rechazó la última subida.",
  state_unavailable: "No se pudo consultar el resultado de la subida del archivo original.",
});
