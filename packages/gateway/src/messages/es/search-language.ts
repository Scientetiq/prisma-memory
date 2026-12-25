// Spanish (es) texts of ../search-language.ts. Placeholders, setting keys and commands stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { SEARCH_LANGUAGE } from "../search-language.ts";

export default overlay<typeof SEARCH_LANGUAGE>()({
  languageDiffers: "{cls}: la búsqueda por palabras clave usa {applied}; al idioma de la instalación le correspondería "
    + "{expected}. Para cambiar el idioma de búsqueda, abra Configuración, sección Búsqueda, en el panel de "
    + "administración o, en el modo de seguridad basic, ejecute en el servidor memory-admin search-language set "
    + "{names}. Para conservar {applied} y dejar de ver este aviso, guarde esa lista en search.fts_configs",
  accepted: "se aceptó una reconstrucción hacia {target}; espera al worker",
  recovering: "se está retomando una reconstrucción interrumpida; vuelve a mirar dentro de un minuto",
  changing: "el estado está cambiando; vuelve a leerlo",
  busy: "No se ha podido hacer en este momento. Inténtalo de nuevo",
  usePanel: "Aquí solo puedes comprobar; inícialo en el panel de administración",
  stopped: "detenida: {text}. El trabajo continúa por sí solo cuando desaparece la causa",
  stoppedForGood: "detenida: {text}",
  notRecorded: "No se pudo registrar el inicio, así que no se cambió nada. Inténtalo de nuevo",
  defect: "los ajustes guardados del idioma de búsqueda no concuerdan: {text}. No puede empezar ningún cambio nuevo "
    + "hasta que se repare",
  defectRestore: "{text}. Restaura la instalación desde una copia de seguridad; no escribas la fila de configuración a "
    + "mano",
  preferenceChanged: "la instalación pide {wish} como idioma de búsqueda, pero la reconstrucción abierta va hacia "
    + "{target}; vuelve a mirar cuando termine",
});
