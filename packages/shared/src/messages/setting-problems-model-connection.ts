// Setting problems of models/connection.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_MODEL_CONNECTION = defineMessages("shared.setting-problems-model-connection", {
  aStringIsExpected: {
    en: "a string is expected",
    ru: "ожидается строка",
  },
  anObjectOfCapabilityOverridesIs: {
    en: "an object of capability overrides is expected",
    ru: "ожидается объект с переопределениями возможностей",
  },
  presetAPresetNameInLower: {
    en: "preset — a preset name in lower-case letters, digits and dashes (for example openai)",
    ru: "preset — имя пресета строчными буквами, цифрами и дефисами (например, openai)",
  },
  allowedOrEmptyTheLegacyGateway: {
    en: "allowed {list} or empty (the legacy gateway keys)",
    ru: "допустимо: {list} или пусто (устаревшие ключи шлюза)",
  },
  theRoleHasItsOwnConnection: {
    en: "{role}: the role has its own connection ({set}); the previous version reads only the legacy gateway keys, so after a rollback this role would use the legacy gateway or stop working",
    ru: "{role}: у роли своё подключение ({set}); предыдущая версия читает только устаревшие ключи шлюза, поэтому после отката эта роль стала бы работать через устаревший шлюз или перестала бы работать",
  },
  embeddingsTheSecondEmbeddingsConnectionIs: {
    en: "embeddings: the second embeddings connection is set ({setB}); the previous version has no second connection and ignores it",
    ru: "embeddings: задано второе подключение embeddings ({setB}); в предыдущей версии второго подключения нет, и она его игнорирует",
  },
  ofTheNamesInModelsT0: {
    en: "{untrusted} of the names in models.t0_aliases have no pair of the gateway address (models.gateway_base_url) in models.allow_closed; after a rollback the previous version would send closed records to them",
    ru: "{untrusted} из имён в models.t0_aliases не имеют пары с адресом шлюза (models.gateway_base_url) в models.allow_closed; после отката предыдущая версия отправляла бы им закрытые записи",
  },
  chatAccessT1ProvidersIsNot: {
    en: "chat: access.t1_providers is not empty and {key} is not set; after a rollback the previous version would send open records to its built-in chat model name, which no pair in models.allow_open can be checked against — set {key}",
    ru: "chat: access.t1_providers не пуст, а {key} не задан; после отката предыдущая версия отправляла бы открытые записи на встроенное имя чат-модели, для которого нельзя проверить ни одну пару в models.allow_open — задайте {key}",
  },
  accessT1ProvidersIsNotEmpty: {
    en: "{role}: access.t1_providers is not empty and the model name in {key} has no pair of the gateway address in models.allow_open or models.allow_closed; after a rollback the previous version would send open records to it",
    ru: "{role}: access.t1_providers не пуст, а у имени модели в {key} нет пары с адресом шлюза в models.allow_open или models.allow_closed; после отката предыдущая версия отправляла бы ей открытые записи",
  },
  ofThePairsOfTheGateway: {
    en: "{wider} of the pairs of the gateway address (models.gateway_base_url) in models.allow_closed have no name in models.t0_aliases; if the name was removed there while the previous version ran, remove the pair from models.allow_closed too: until then it keeps receiving closed records",
    ru: "{wider} из пар с адресом шлюза (models.gateway_base_url) в models.allow_closed не имеют имени в models.t0_aliases; если имя убрали оттуда, пока работала предыдущая версия, уберите пару и из models.allow_closed: до тех пор она продолжает получать закрытые записи",
  },
});
