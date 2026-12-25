import { overlay } from "../../i18n-overlay.ts";
import type { SP_SETTINGS } from "../setting-problems-settings.ts";

export default overlay<typeof SP_SETTINGS>()({
  orBetween: " o ",
  supportContactLong: "hasta {max} caracteres",
  supportContactLine: "una sola línea, sin saltos de línea ni caracteres de control",
  expectedAnObject: "{path}: se esperaba un objeto",
  expectedABooleanOrNull: "{path}.{key}: se esperaba un valor booleano o null",
  expectedAnIntegerFrom0To: "{path}.{key}: se esperaba un entero de 0 a 100",
  unknownKey: "{path}.{key}: clave desconocida",
  runModeConflict:
    "Los ajustes no se guardaron: {path} activa un servicio que se ejecuta en modo de usuario o lleva mucho tiempo sin responder",
  embeddingsModelChange:
    "retrieval.embeddings_model: el panel de administración no puede cambiar el modelo de búsqueda semántica mientras queden registros preparados con el modelo «{allowed}» (generador de vectores {embedder}). Un modelo distinto encontraría esos registros con menos fiabilidad. Solo se puede guardar «{allowed}». El modelo de búsqueda semántica cambia únicamente con un generador de vectores nuevo y con los vectores recalculados: configura el modelo nuevo en otra conexión del generador de vectores ({nextKeys}). Sus vectores se calculan aparte, y la búsqueda pasa a él según la regla de cambio: por sí sola solo si la ejecución del nuevo cálculo de vectores empezó con retrieval.reembed.auto_switch activado y las comprobaciones de cobertura del worker no muestran pérdida de cobertura",
  retrievalEmbeddingsModelRemoveLeadingAnd:
    "retrieval.embeddings_model: quita los espacios iniciales y finales del nombre del modelo",
  thisSettingDoesNotExist: "{category}.{key}: este ajuste no existe",
  approvalidMustBeARequestId: "approvalId debe ser un identificador de solicitud (uuid)",
  notSaved: "Los ajustes no se guardaron: {problems}",
  cannotBeChangedThroughTheApi: "{path} no se puede cambiar mediante la API",
  retired: "Este ajuste está retirado: los agentes se conectan a través de la parte externa. Su valor guardado se conserva y no se puede cambiar.",
  expectedGot: "{path}: se esperaba {expected}, se recibió {got}",
  theSecretMustBeAString: "{path}: el secreto debe ser una cadena de texto",
  thisIsAMaskForThe:
    "{path}: es una máscara del secreto guardado. Introduce el valor real o deja el campo sin cambios",
  theSecretExceedsCharactersCheckThe:
    "{path}: el secreto supera los {max} caracteres. Revisa el valor pegado",
  kwargsNotObject: "chat_template_kwargs (se esperaba un objeto)",
  onlySamplingParameters:
    "{path}: solo se permiten parámetros de muestreo ({allowed}; en chat_template_kwargs: {kwargs}); no esperados: {extra}",
  unknownField: "{path}: campo desconocido {key}",
  sizeMustBeANonNegative: "{path}: size debe ser un entero no negativo",
  ttlSecMustBeAPositive: "{path}: ttl_sec debe ser un entero positivo",
  theGlobalAmazonS3NameIs:
    "{path}: el nombre global de Amazon S3 no se admite como dirección de almacenamiento: usa el nombre regional de la región del bucket (s3.<region>.amazonaws.com) y define storage.s3_region con la misma región",
  expectedAnIntegerFromTo: "{path}: se esperaba un entero de {min} a {max}",
  expectedAProportionFrom0To:
    "{path}: se esperaba una proporción de 0 a 1 (0.2 es una quinta parte de las personas activas)",
  suppressCorrectedMustBeTrueOr:
    "{path}: suppress_corrected debe ser true o false (excluir los eventos generados por el modelo que una persona corrigió)",
  allowedValuesAre: "{path}: los valores permitidos son {values}",
  allowed: "{path}: permitidos {values}",
  anIanaTimeZoneIsExpected:
    "{path}: se esperaba una zona horaria IANA, como \"UTC\", \"Europe/Berlin\" o \"America/New_York\"",
  legacyCharset: "{path} debe ser una página de códigos de Windows admitida: {values}",
  useOffOrgOrAll: "{path}: usa «off», «org» o «all»",
  useOffOrAuto: "{path}: usa «off» o «auto»",
  useNewToPauseNewDocuments:
    "{path}: usa «new» para pausar los documentos nuevos, «all» para pausarlo todo o deja el valor en blanco para seguir procesando",
  useDocumentToLookForAn:
    "{path}: usa «document» para buscar un documento subido con el mismo contenido, u «off» para subirlo otra vez",
  allowedNowRightAfterUploadOr:
    "{path}: permitidos \"now\" (justo después de la subida) o \"night\" (en la franja nocturna)",
  theRerunCurrentlyMinMustHappen:
    "{path}: el reintento (ahora {rerun} min) debe ocurrir después de que la ejecución se marque como detenida (ahora {suspect} min)",
  onlyFastModeIsAllowedThe:
    "{path}: solo se admite el modo rápido «{profile}». La memoria no usa el modo completo del conversor",
});
