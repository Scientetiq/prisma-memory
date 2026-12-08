import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_CONNECTION } from "../setting-problems-model-connection.ts";

export default overlay<typeof SP_MODEL_CONNECTION>()({
  aStringIsExpected: "se espera una cadena de texto",
  anObjectOfCapabilityOverridesIs: "se espera un objeto con reemplazos de capacidades",
  presetAPresetNameInLower:
    "preset: un nombre de preajuste en letras minúsculas, dígitos y guiones (por ejemplo openai)",
  allowedOrEmptyTheLegacyGateway:
    "permitidos {list} o vacío (las claves heredadas de la puerta de enlace)",
  theRoleHasItsOwnConnection:
    "{role}: esta función tiene su propia conexión ({set}); la versión anterior solo lee las claves heredadas de la puerta de enlace, así que tras una reversión esta función usaría la puerta de enlace heredada o dejaría de funcionar",
  embeddingsTheSecondEmbeddingsConnectionIs:
    "embeddings: está definida la segunda conexión de embeddings ({setB}); la versión anterior no tiene una segunda conexión y la ignora",
  ofTheNamesInModelsT0:
    "{untrusted} de los nombres de models.t0_aliases no tienen pareja con la dirección de la puerta de enlace (models.gateway_base_url) en models.allow_closed; tras una reversión, la versión anterior les enviaría registros cerrados",
  chatAccessT1ProvidersIsNot:
    "chat: access.t1_providers no está vacío y {key} no está definido; tras una reversión, la versión anterior enviaría registros abiertos a su nombre de modelo de chat integrado, que no se puede comprobar con ninguna pareja de models.allow_open: define {key}",
  accessT1ProvidersIsNotEmpty:
    "{role}: access.t1_providers no está vacío y el nombre de modelo de {key} no tiene pareja con la dirección de la puerta de enlace en models.allow_open ni en models.allow_closed; tras una reversión, la versión anterior le enviaría registros abiertos",
  ofThePairsOfTheGateway:
    "{wider} de las parejas con la dirección de la puerta de enlace (models.gateway_base_url) en models.allow_closed no tienen nombre en models.t0_aliases; si el nombre se quitó de ahí mientras se ejecutaba la versión anterior, quita también la pareja de models.allow_closed: hasta entonces sigue recibiendo registros cerrados",
});
