// Spanish texts of ../storage-check.ts. Each text reads after the name of its check and a dash; placeholders ({bucket}, {at}, {fix}, {what}, {probes}, {list}, {answers}, {reason}, {earlier}, {why}, {sec}), bucket names, addresses, setting keys (storage.access_key_open, storage.access_key_closed), the probe prefix isolation-probe/ and error codes stay as in the table; "bucket" is the word of the storage settings page.
import { overlay } from "@memory/shared/i18n-overlay";
import type { STORAGE_CHECK } from "../storage-check.ts";

export default overlay<typeof STORAGE_CHECK>()({
  open_not_configured: "el almacenamiento de los registros abiertos no está configurado",
  closed_not_configured: "el almacenamiento de los registros cerrados no está configurado",
  open_unavailable: "el bucket de los registros abiertos no está disponible ({at})",
  closed_unavailable: "el bucket de los registros cerrados no está disponible ({at})",
  one_bucket: "el aislamiento del almacenamiento está roto: ambas clases guardan sus originales en un mismo bucket «{bucket}» en {at}; asigna a la clase cerrada su propio bucket y su propio par de claves. Las peticiones a la memoria se rechazan hasta que se corrija.",
  one_key_pair: "el aislamiento del almacenamiento está roto: ambas clases usan un mismo par de claves en {at}; {fix}",
  fix: "cada clase necesita su propio par de claves, que solo dé acceso a su propio bucket (storage.access_key_open, storage.access_key_closed). Las peticiones a la memoria se rechazan hasta que se corrija.",
  broken: "el aislamiento del almacenamiento está roto: {what}; {fix}",
  reaches_closed: "la clave de los registros abiertos da acceso al bucket cerrado «{bucket}» en {at} ({probes})",
  reaches_open: "la clave de los registros cerrados da acceso al bucket abierto «{bucket}» en {at} ({probes})",
  unclear: "no se pudo comprobar el aislamiento del almacenamiento: {list}. Se vuelve a comprobar con la siguiente comprobación de estado.",
  unclear_closed: "la clave de los registros abiertos en el bucket cerrado «{bucket}» ({at}) — {answers}",
  unclear_open: "la clave de los registros cerrados en el bucket abierto «{bucket}» ({at}) — {answers}",
  unclear_failed: "no se pudo comprobar el aislamiento del almacenamiento: {reason}",
  violation_stands: "{earlier} La última comprobación no obtuvo una respuesta clara; la infracción comprobada antes sigue vigente hasta que una comprobación demuestre el aislamiento o cambie la configuración del almacenamiento.",
  ok: "el bucket abierto rechaza la clave de los registros cerrados y el bucket cerrado rechaza la clave de los registros abiertos (comprobación del bucket, listado, lectura, escritura y borrado de claves de prueba bajo isolation-probe/; estas pruebas no detectan un permiso que una política del bucket limite a otros prefijos de clave)",
  probe_bucket_check: "comprobación del bucket",
  probe_listing: "listado",
  probe_read: "lectura",
  probe_write: "escritura",
  probe_delete: "borrado",
  reason_no_answer: "sin respuesta en {sec} s",
  reason_unrecognised_code: "un código de error no reconocido",
  reason_no_code: "un error sin código",
  reason_probe_object: "no se pudo confirmar ni escribir el objeto de prueba con la clave propia del bucket ({why})",
  address_unparsed: "una dirección que no se puede interpretar",
});
