import { overlay } from "../../i18n-overlay.ts";
import type { SP_EMBEDDINGS } from "../setting-problems-embeddings.ts";

export default overlay<typeof SP_EMBEDDINGS>()({
  anObjectOfProfileFieldsIs: "se espera un objeto con los campos del perfil",
  unknownFieldsAllowed: "campos desconocidos {extra} (permitidos: {list})",
  anIntegerFromTo: "{k}: un entero de {lo} a {hi}",
  dimsAndStoreDimsOneOf: "dims y store_dims: uno de los dos",
  batchSizeAndBatchOneOf: "batch_size y batch: uno de los dos",
  dimsParamOneOfOrNull: "dims_param: uno de {dimsParams} o null",
  normalizeTrueOrFalse: "normalize: true o false",
  tokenizerOneOf: "tokenizer: uno de {tokenizerFamilies}",
  aModelNameOf1To:
    "un nombre de modelo de 1 a {modelNameMax} caracteres, sin espacios en los extremos, sin caracteres de control, sin \"?\", \"#\", \"\\\" ni un segmento de ruta \".\" o \"..\"",
  textOfAtMostCharactersWithout:
    "{field}: {value}texto de como máximo {max} caracteres sin caracteres de control",
  nullOrQueryDocumentAParameter:
    "{field}: null o {{value}, query, document}: un nombre de parámetro que no es un campo de la petición ",
  suchAsModelInputTextsContent:
    "(como model, input, texts, content, dimensions) y dos valores de 1 a {inputTypeValueMax} caracteres",
  profileAnObjectIsExpected: "profile: se espera un objeto",
  profileV1IsExpected: "profile.v: se espera 1",
  profileSpaceAnObjectIsExpected: "profile.space: se espera un objeto",
  spaceDimsAnIntegerFromTo:
    "space.dims: un entero de {embedderDimsMin} a {embedderDimsMax} (el límite del índice de vectores); un modelo más grande necesita dims_param o truncate",
  spaceNativeDimsAnIntegerOr: "space.native_dims: un entero o null",
  spaceDimsParamOneOfOr: "space.dims_param: uno de {dimsParams} o null",
  spaceTruncateTrueOrFalse: "space.truncate: true o false",
  spaceNormalizeTrueOrFalse: "space.normalize: true o false",
  spaceTruncateEitherTheProviderDims:
    "space.truncate: la dimensión la reduce el proveedor (dims_param) o el cliente (truncate), no ambos",
  spaceDimsLargerThanTheModel: "space.dims: mayor que lo que devuelve el modelo (native_dims)",
  spaceDimsSmallerThanTheModel:
    "space.dims: menor que lo que devuelve el modelo: indica dims_param (lo reduce el proveedor) o truncate (lo reduce el cliente)",
  profileSpaceUnknownFields: "profile.space: campos desconocidos {extra}",
  profileOpsAnObjectIsExpected: "profile.ops: se espera un objeto",
  opsProviderOneOf: "ops.provider: uno de {embeddingProviders}",
  opsMaxInputTokensAnInteger: "ops.max_input_tokens: un entero de 16 a 1000000",
  opsBatchSizeAnIntegerFrom: "ops.batch_size: un entero de 1 a 2048",
  opsBatchTokensNullOrAn: "ops.batch_tokens: null o un entero de 16 a 10000000",
  opsTokenizerOneOf: "ops.tokenizer: uno de {tokenizerFamilies}",
  opsTimeoutMsAnIntegerFrom: "ops.timeout_ms: un entero de 1000 a 600000",
  profileOpsUnknownFields: "profile.ops: campos desconocidos {extra}",
  profileTheIdMadeFromIt:
    "profile: el identificador que se forma a partir de él incumple la regla de identificadores",
  oneOfNoneSwitchedOffEmpty:
    "uno de {embeddingProviders}; none: desactivado; vacío: sin elegir",
  anAddressOfTheFormHttp: "una dirección con la forma http(s)://host[:port][/path]",
  anAddressWithoutSpacesAtMost:
    "una dirección sin espacios, de como máximo {baseUrlMax} caracteres",
  anAddressOfTheFormHttp2:
    "una dirección con la forma http(s)://host[:port][/path], sin nombre de usuario, contraseña, consulta ni fragmento",
  aModelName: "un nombre de modelo",
  thisConnectionServesTheCurrentSearch:
    "{key}: esta conexión sirve al modelo de búsqueda actual ({id}) y a sus vectores almacenados, por lo que su modelo, su proveedor ",
  andProfileDoNotChangeWhile:
    "y su perfil no cambian mientras existan vectores. Pon el modelo nuevo en la conexión del modelo siguiente ({next}provider, {next}base_url, ",
  apiKeyModelParamsItGets:
    "{next}api_key, {next}model, {next}params): recibe sus propios vectores antes de que la búsqueda lo use. ",
  theAddressAndTheKeyOf:
    "La dirección y la clave de esta conexión todavía se pueden cambiar.",
  theKeyOfThisConnectionCan: "La clave de esta conexión todavía se puede cambiar.",
  nullOr: "null o ",
  providerOneOf: "provider: uno de {providers}",
  truncateOneOf: "truncate: true, false, {none}, {provider} o {client}",
  presetAName: "preset: un nombre",
  spaceModelProblem: "space.model: {problem}",
  coverageNoClass:
    "la política de datos no deja que {id} vea ninguna clase de registros",
  coverageIndex:
    "el índice de vectores de {id} falta o no es válido en la base de datos de registros de {dataClass}",
  coverageMissing:
    "a {left} de {chunks} fragmentos de la base de datos de registros de {dataClass} todavía les falta el vector de {id}",
  moveBusyCandidate: "{id} se está preparando; cancélalo primero",
  moveNotInRegistry: "{id} no figura en el catálogo",
  moveIsCurrent: "{id} es el modelo de búsqueda actual",
  moveNotRetained: "{id} no está retenido ni cerrado",
  moveNoCandidate: "no se está preparando ningún modelo siguiente",
  moveKeywordOnly:
    "tras el cambio, {total} fragmentos solo se encuentran por palabra clave ({notIncluded} de clases que {id} no puede ver, {parked} en espera){newClasses}: confirma para cambiar",
  moveNewClassesToo: ", y también los registros nuevos de la clase {classes}",
  moveClassesAnd: "{first} y {next}",
  moveConfirmInstance:
    "un cambio que deja fragmentos solo con búsqueda por palabra clave se confirma con la instalación a la que pertenece (instanceId)",
  moveRetentionEnded:
    "ha terminado la retención del modelo anterior: se está purgando o ya se purgó; volver atrás es un cambio nuevo con recálculo completo de los vectores",
  moveNoPrevious: "no hay un modelo anterior al que volver",
  moveConnectionOff:
    "la conexión de {id} ya no lo sirve ({reason}): vuelve a poner su modelo en esa conexión primero",
});
