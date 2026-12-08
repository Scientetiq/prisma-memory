import { overlay } from "@memory/shared/i18n-overlay";
import type { DOC_VERSION } from "../doc-versions.ts";

export default overlay<typeof DOC_VERSION>()({
  bad_id: "replaces: el identificador del documento del que este archivo es una versión nueva (un identificador de registro)",
  not_versionable:
    "Solo un documento subido puede tener una versión nueva: las reuniones, las notas, los registros derivados, las fichas de persona, los perfiles de trabajo y las guías de espacio no pueden",
  not_current:
    "Esta no es la versión actual del documento: sube la versión nueva con replaces apuntando a la actual",
  version_denied: "Solo quien creó el documento puede subir una versión nueva",
  version_denied_key:
    "Solo quien creó el documento puede subir una versión nueva con una clave; la persona titular del espacio puede sustituir el documento de otra persona desde el portal",
  version_space:
    "Una versión nueva se queda en el espacio del documento: omite space o indica el espacio del propio documento",
  version_format_org:
    "En Conocimiento de la empresa, un PDF o un archivo de oficina aún no puede ser una versión nueva: sube el texto (.md, .txt) como versión nueva o sube el archivo como un documento aparte",
  original_not_stored:
    "No se pudo guardar el archivo, por lo que no se puede procesar como versión nueva: inténtalo de nuevo más tarde",
  read_only: "Este espacio es de solo lectura para ti: aquí no se puede subir una versión nueva",
  open_check_hint:
    "El documento es visible para los agentes, así que su versión nueva debe superar la comprobación de secretos. Quita estos datos del archivo u oculta el documento a los agentes («Ocultar a los agentes») y sube después la versión nueva",
  same_bytes: "Este archivo ya es la versión actual del documento",
  older_version:
    "Este contenido es la versión {n} de este documento; la versión actual es la {m}. Para recuperarlo, sube el archivo con replaces={id}",
  older_version_workspace:
    "Este contenido es la versión {n} de este documento; la versión actual es la {m}. Para recuperarlo, sube el archivo como versión nueva del documento en el portal",
  known_older: "Este archivo ya está en la memoria: {path} · {note}",
  head_converting:
    "La versión actual de este documento aún se está procesando: inténtalo de nuevo en un minuto",
  head_not_converted:
    "No se pudo procesar la versión actual de este documento, por lo que no puede tener una versión nueva: sube el archivo como un documento aparte",
  placements_dropped:
    "La versión nueva no se muestra en {count} espacio(s) más donde estaba la versión anterior: ya no puedes escribir en ellos",
  accepted:
    "Versión {v} del documento aceptada: {path} · clase {cls} · indexación iniciada; la versión anterior se puede leer por su identificador",
  accepted_pending:
    "Versión {v} del documento aceptada: {path} · clase {cls} · sustituirá a la versión actual cuando se convierta y se compruebe; hasta entonces la búsqueda encuentra la versión actual",
  pending_same_bytes: "Este archivo ya se está procesando como versión {v} del documento",
  placements_dropped_pending:
    "Cuando se procese, la versión nueva no se mostrará en {count} espacio(s) más donde está la versión anterior: ya no puedes escribir en ellos",
  pending_conversion_failed:
    "No se pudo convertir la versión nueva, por lo que la versión anterior sigue siendo la actual",
  pending_open_check:
    "La versión nueva no superó la comprobación de secretos, por lo que la versión anterior sigue siendo la actual",
  pending_head_gone:
    "El documento se eliminó mientras este archivo se procesaba como su versión nueva: el archivo no se añadió y solo tú puedes verlo. Elimínalo o súbelo como un documento aparte",
  pending_head_moved:
    "El documento se movió a otro espacio, o se ocultó o se mostró a los agentes, mientras este archivo se procesaba como su versión nueva: el archivo no se añadió y solo tú puedes verlo. Súbelo de nuevo como versión nueva del documento donde está ahora, o elimínalo",
  pending_head_changed:
    "La persona titular o el público del documento cambió mientras este archivo se procesaba como su versión nueva: el archivo no se añadió y solo tú puedes verlo. Súbelo de nuevo como versión nueva o elimínalo",
  pending_head_newer:
    "Se añadió una versión más reciente del documento después de que este archivo fallara al procesarse, por lo que el archivo no se añadió y solo tú puedes verlo. Súbelo de nuevo como versión nueva si aún hace falta, o elimínalo",
});
