// Spanish texts of ../rebuild-stops.ts. Placeholders ({what}, {id}, {cls}, {code}, {max}, {was}, {now}, {runs}, {minutes}, {free}, {need}, {ratio}, {total}, {configs}) stay as in the table; embedder ids, data classes, setting keys, sizes and codes stay as written.
import { overlay } from "../../i18n-overlay.ts";
import type { REBUILD_STOP } from "../rebuild-stops.ts";

export default overlay<typeof REBUILD_STOP>()({
  provider_failed: "el modelo de búsqueda semántica de {what} falló; la próxima pasada lo intentará de nuevo",
  aborted: "la petición de {what} se interrumpió",
  connection_not_usable: "la conexión de búsqueda semántica de {what} no se puede usar: comprueba su dirección, su clave y su modelo",
  unknown_failure: "fallo desconocido",
  source_check_failed: "falló la comprobación del origen de {id} en {cls} ({code}): revisa las bases de datos de registros y de control",
  no_code: "sin código",
  id_not_index_rule: "el id de búsqueda semántica {id} no cumple la regla de los índices de vectores",
  index_missing: "falta el índice de vectores de {id} en {cls}: aplica el esquema",
  index_not_made: "no se puede crear el índice de vectores de {id} en {cls}{code}: aplica el esquema o revisa el modelo de búsqueda semántica",
  stalled: "el modelo de búsqueda semántica de {id} rechaza más de {max} fragmentos",
  other_embedder: "la fachada respondió por un modelo de búsqueda semántica distinto de {id}",
  legacy_model_moved: "{id} conserva vectores de {was}, pero su conexión ahora nombra {now}: vuelve a poner {was} en retrieval.embeddings_model",
  lock_waits: "un lote esperó más de 5 s un bloqueo en {runs} ejecuciones seguidas",
  disk_skip: "no se comprobó el espacio libre (processing.rebuild_disk = skip)",
  disk_no_report: "aún no hay informe de espacio libre del volumen de la base de datos (¿está en marcha la puerta de enlace?); processing.rebuild_disk = skip funciona sin él",
  disk_report_old: "el informe de espacio libre del volumen de la base de datos tiene más de {minutes} minutos (¿está en marcha la puerta de enlace?)",
  disk_unguarded: "no se comprobó el espacio libre: la puerta de enlace no vigila ninguna ruta de disco (MEMORY_DISK_GUARD_PATHS está vacío)",
  disk_require_unguarded: "processing.rebuild_disk = require, pero la puerta de enlace no vigila ninguna ruta de disco: define MEMORY_DISK_GUARD_PATHS para la puerta de enlace o pon processing.rebuild_disk en auto",
  disk_not_enough: "no hay espacio libre suficiente: {free} libres, la reconstrucción necesita unos {need} y debe quedar libre el {ratio} % de {total}",
  disk_enough: "{free} libres, se necesitan unos {need}",
  fts_unknown_config: "configuración de búsqueda de texto desconocida: {configs}",
  fts_needs_rebuild: "la base de datos tiene pasajes: para cambiar el idioma hay que reconstruir el índice de texto completo",
  fts_held: "no se aplicó: la base de datos de registros {cls} aún no puede asumirlo; las dos bases de datos de registros cambian de idioma a la vez",
});
