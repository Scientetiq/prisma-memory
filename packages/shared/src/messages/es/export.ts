import { overlay } from "../../i18n-overlay.ts";
import type { EXPORT_TEXT } from "../export.ts";

export default overlay<typeof EXPORT_TEXT>()({
  readme:
    "# Exportación de la memoria\n\nEste archivo es una exportación de la memoria de la empresa en formatos abiertos (formato `prisma-memory-export/1`).\n\n- `spaces/<slug>/space.json` describe un espacio: nombre, tipo, clase predeterminada, descripción, persona titular y lo que se exportó.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.md` es un registro: un encabezado YAML y, después, el texto en Markdown.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.json` contiene los metadatos completos del mismo registro.\n- `spaces/<slug>/originals/<id>/<file name>` es el archivo original, byte a byte tal como se guardó.\n- `index.jsonl` enumera todos los registros con su ruta y el SHA-256 de su archivo Markdown y de su original.\n- `manifest.json` es la última entrada: qué se exportó, quién lo exportó, cuándo, los recuentos y lo que se omitió.\n\nLa ruta de un registro en este archivo es la ruta que citan los agentes (`/spaces/<slug>/<type>/<yyyy>/<mm>/<id>`), así que\ncada cita se resuelve en un archivo de aquí. Las versiones anteriores de un registro se incluyen con `is_current: false`; la papelera\nno. Los índices de búsqueda, la búsqueda semántica y los detalles internos del control de acceso no forman parte de la exportación.\n\n**Un archivo sin `manifest.json` está incompleto**: la exportación se detuvo antes de tiempo y `EXPORT-INCOMPLETE.txt` explica el motivo.\n\nEl archivo contiene datos sin cifrar: quien lo tenga puede leer todos sus registros, incluidos los que estaban ocultos\npara los agentes de IA. Guárdalo con el mismo cuidado que la propia base de datos.\n",
  incomplete:
    "Esta exportación está INCOMPLETA: se detuvo antes del final y no se escribió manifest.json.\nMotivo: {reason}\nÚltimo registro escrito: {last}\nRegistros escritos: {records}\nVuelve a ejecutar la exportación para obtener un archivo completo.\n",
  disabled: "La administración ha desactivado la exportación de espacios",
  humanOnly: "Solo una persona con la sesión iniciada en el portal puede exportar un espacio",
  roleOwner: "Solo la persona titular de este espacio puede exportarlo",
  roleMember: "Solo la persona titular o una persona integrante de este espacio puede exportarlo",
  personalOwner: "Solo la persona titular de un espacio personal puede exportarlo",
  dailyLimit: "Has alcanzado el número de exportaciones permitidas por día ({limit}); inténtalo de nuevo más tarde",
  busyPerson: "Ya hay una exportación tuya en curso; espera a que termine",
  busyTotal: "Hay demasiadas exportaciones en curso ahora mismo; inténtalo de nuevo en un minuto",
  auditUnavailable:
    "El historial de auditoría no está disponible, así que la exportación no puede empezar; inténtalo de nuevo más tarde",
});
