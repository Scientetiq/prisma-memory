// Setting problems of models/embeddings/presets.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_EMBEDDINGS = defineMessages("shared.setting-problems-embeddings", {
  anObjectOfProfileFieldsIs: {
    en: "an object of profile fields is expected",
    ru: "ожидается объект с полями профиля",
  },
  unknownFieldsAllowed: {
    en: "unknown fields {extra} (allowed: {list})",
    ru: "неизвестные поля {extra} (допустимы: {list})",
  },
  anIntegerFromTo: {
    en: "{k}: an integer from {lo} to {hi}",
    ru: "{k}: целое число от {lo} до {hi}",
  },
  dimsAndStoreDimsOneOf: {
    en: "dims and store_dims: one of them",
    ru: "dims и store_dims: одно из них",
  },
  batchSizeAndBatchOneOf: {
    en: "batch_size and batch: one of them",
    ru: "batch_size и batch: одно из них",
  },
  dimsParamOneOfOrNull: {
    en: "dims_param: one of {dimsParams} or null",
    ru: "dims_param: одно из {dimsParams} или null",
  },
  normalizeTrueOrFalse: {
    en: "normalize: true or false",
    ru: "normalize: true или false",
  },
  tokenizerOneOf: {
    en: "tokenizer: one of {tokenizerFamilies}",
    ru: "tokenizer: одно из {tokenizerFamilies}",
  },
  aModelNameOf1To: {
    en: "a model name of 1 to {modelNameMax} characters without spaces at the ends, control characters, \"?\", \"#\", \"\\\" or a \".\" or \"..\" path segment",
    ru: "имя модели от 1 до {modelNameMax} символов без пробелов по краям, управляющих символов, \"?\", \"#\", \"\\\" и сегментов пути \".\" или \"..\"",
  },
  textOfAtMostCharactersWithout: {
    en: "{field}: {value}text of at most {max} characters without control characters",
    ru: "{field}: {value}текст не длиннее {max} символов без управляющих символов",
  },
  nullOrQueryDocumentAParameter: {
    en: "{field}: null or {{value}, query, document} — a parameter name that is not a field of the request ",
    ru: "{field}: null или {{value}, query, document} — имя параметра, которого нет среди полей запроса ",
  },
  suchAsModelInputTextsContent: {
    en: "(such as model, input, texts, content, dimensions) and two values of 1 to {inputTypeValueMax} characters",
    ru: "(например, model, input, texts, content, dimensions) и два значения длиной от 1 до {inputTypeValueMax} символов",
  },
  profileAnObjectIsExpected: {
    en: "profile: an object is expected",
    ru: "profile: ожидается объект",
  },
  profileV1IsExpected: {
    en: "profile.v: 1 is expected",
    ru: "profile.v: ожидается 1",
  },
  profileSpaceAnObjectIsExpected: {
    en: "profile.space: an object is expected",
    ru: "profile.space: ожидается объект",
  },
  spaceDimsAnIntegerFromTo: {
    en: "space.dims: an integer from {embedderDimsMin} to {embedderDimsMax} (the vector index limit); a larger model needs dims_param or truncate",
    ru: "space.dims: целое число от {embedderDimsMin} до {embedderDimsMax} (предел векторного индекса); для более крупной модели нужен dims_param или truncate",
  },
  spaceNativeDimsAnIntegerOr: {
    en: "space.native_dims: an integer or null",
    ru: "space.native_dims: целое число или null",
  },
  spaceDimsParamOneOfOr: {
    en: "space.dims_param: one of {dimsParams} or null",
    ru: "space.dims_param: одно из {dimsParams} или null",
  },
  spaceTruncateTrueOrFalse: {
    en: "space.truncate: true or false",
    ru: "space.truncate: true или false",
  },
  spaceNormalizeTrueOrFalse: {
    en: "space.normalize: true or false",
    ru: "space.normalize: true или false",
  },
  spaceTruncateEitherTheProviderDims: {
    en: "space.truncate: either the provider (dims_param) or the client (truncate) reduces the dimension, not both",
    ru: "space.truncate: размерность уменьшает либо провайдер (dims_param), либо клиент (truncate), но не оба сразу",
  },
  spaceDimsLargerThanTheModel: {
    en: "space.dims: larger than the model returns (native_dims)",
    ru: "space.dims: больше, чем возвращает модель (native_dims)",
  },
  spaceDimsSmallerThanTheModel: {
    en: "space.dims: smaller than the model returns — set dims_param (the provider reduces it) or truncate (the client does)",
    ru: "space.dims: меньше, чем возвращает модель — задайте dims_param (размерность уменьшит провайдер) или truncate (клиент)",
  },
  profileSpaceUnknownFields: {
    en: "profile.space: unknown fields {extra}",
    ru: "profile.space: неизвестные поля {extra}",
  },
  profileOpsAnObjectIsExpected: {
    en: "profile.ops: an object is expected",
    ru: "profile.ops: ожидается объект",
  },
  opsProviderOneOf: {
    en: "ops.provider: one of {embeddingProviders}",
    ru: "ops.provider: одно из {embeddingProviders}",
  },
  opsMaxInputTokensAnInteger: {
    en: "ops.max_input_tokens: an integer from 16 to 1000000",
    ru: "ops.max_input_tokens: целое число от 16 до 1000000",
  },
  opsBatchSizeAnIntegerFrom: {
    en: "ops.batch_size: an integer from 1 to 2048",
    ru: "ops.batch_size: целое число от 1 до 2048",
  },
  opsBatchTokensNullOrAn: {
    en: "ops.batch_tokens: null or an integer from 16 to 10000000",
    ru: "ops.batch_tokens: null или целое число от 16 до 10000000",
  },
  opsTokenizerOneOf: {
    en: "ops.tokenizer: one of {tokenizerFamilies}",
    ru: "ops.tokenizer: одно из {tokenizerFamilies}",
  },
  opsTimeoutMsAnIntegerFrom: {
    en: "ops.timeout_ms: an integer from 1000 to 600000",
    ru: "ops.timeout_ms: целое число от 1000 до 600000",
  },
  profileOpsUnknownFields: {
    en: "profile.ops: unknown fields {extra}",
    ru: "profile.ops: неизвестные поля {extra}",
  },
  profileTheIdMadeFromIt: {
    en: "profile: the id made from it breaks the id rule",
    ru: "profile: полученный из него идентификатор нарушает правило идентификаторов",
  },
  oneOfNoneSwitchedOffEmpty: {
    en: "one of {embeddingProviders}; none — switched off; empty — not chosen",
    ru: "одно из {embeddingProviders}; none — выключено; пусто — не выбрано",
  },
  anAddressOfTheFormHttp: {
    en: "an address of the form http(s)://host[:port][/path]",
    ru: "адрес вида http(s)://host[:port][/path]",
  },
  anAddressWithoutSpacesAtMost: {
    en: "an address without spaces, at most {baseUrlMax} characters",
    ru: "адрес без пробелов, не длиннее {baseUrlMax} символов",
  },
  anAddressOfTheFormHttp2: {
    en: "an address of the form http(s)://host[:port][/path], without a user name, password, query or fragment",
    ru: "адрес вида http(s)://host[:port][/path] без имени пользователя, пароля, параметров запроса и фрагмента",
  },
  aModelName: {
    en: "a model name",
    ru: "имя модели",
  },
  thisConnectionServesTheCurrentSearch: {
    en: "{key}: this connection serves the current search model ({id}) and its stored vectors, so its model, provider ",
    ru: "{key}: это подключение обслуживает текущую модель поиска ({id}) и её сохранённые векторы, поэтому его модель, провайдер ",
  },
  andProfileDoNotChangeWhile: {
    en: "and profile do not change while vectors exist. Put the new model into the next-model connection ({next}provider, {next}base_url, ",
    ru: "и профиль не меняются, пока векторы существуют. Новую модель укажите в подключении следующей модели ({next}provider, {next}base_url, ",
  },
  apiKeyModelParamsItGets: {
    en: "{next}api_key, {next}model, {next}params): it gets vectors of its own before search uses it. ",
    ru: "{next}api_key, {next}model, {next}params): для неё векторы построятся отдельно, прежде чем поиск начнёт её использовать. ",
  },
  theAddressAndTheKeyOf: {
    en: "The address and the key of this connection can still be changed.",
    ru: "Адрес и ключ этого подключения по-прежнему можно менять.",
  },
  theKeyOfThisConnectionCan: {
    en: "The key of this connection can still be changed.",
    ru: "Ключ этого подключения по-прежнему можно менять.",
  },
  nullOr: {
    en: "null or ",
    ru: "null или ",
  },
  providerOneOf: {
    en: "provider: one of {providers}",
    ru: "provider: одно из {providers}",
  },
  truncateOneOf: {
    en: "truncate: true, false, {none}, {provider} or {client}",
    ru: "truncate: true, false, {none}, {provider} или {client}",
  },
  presetAName: {
    en: "preset: a name",
    ru: "preset: имя",
  },
  spaceModelProblem: {
    en: "space.model: {problem}",
    ru: "space.model: {problem}",
  },
  coverageNoClass: {
    en: "the data policy lets {id} see no class of records",
    ru: "политика данных не позволяет {id} видеть ни один класс записей",
  },
  coverageIndex: {
    en: "the vector index of {id} is missing or invalid in the {dataClass} records database",
    ru: "векторный индекс {id} отсутствует или недействителен в базе записей класса {dataClass}",
  },
  coverageMissing: {
    en: "{left} of {chunks} chunks of the {dataClass} records database have no vector of {id} yet",
    ru: "в базе записей класса {dataClass} у {left} из {chunks} фрагментов пока нет вектора {id}",
  },
  moveBusyCandidate: {
    en: "{id} is being prepared; cancel it first",
    ru: "{id} готовится; сначала отмените подготовку",
  },
  moveNotInRegistry: {
    en: "{id} is not in the registry",
    ru: "{id} нет в реестре",
  },
  moveIsCurrent: {
    en: "{id} is the current search model",
    ru: "{id} — текущая модель поиска",
  },
  moveNotRetained: {
    en: "{id} is neither retained nor closed",
    ru: "{id} не хранится и не закрыта",
  },
  moveNoCandidate: {
    en: "no next model is being prepared",
    ru: "следующая модель не готовится",
  },
  moveKeywordOnly: {
    en: "after the switch {total} chunks are found by keyword only ({notIncluded} of classes {id} may not see, {parked} parked){newClasses}: confirm to switch",
    ru: "после переключения {total} фрагментов будут находиться только по ключевым словам ({notIncluded} из классов, которые {id} видеть не может, {parked} отложено){newClasses}: подтвердите переключение",
  },
  moveNewClassesToo: {
    en: ", and new records of the {classes} class too",
    ru: ", а также новые записи в этих классах: {classes}",
  },
  moveClassesAnd: {
    en: "{first} and {next}",
    ru: "{first} и {next}",
  },
  moveConfirmInstance: {
    en: "a switch that leaves chunks keyword-only is confirmed with the instance it belongs to (instanceId)",
    ru: "переключение, после которого фрагменты остаются доступны только по ключевым словам, подтверждается указанием той установки, к которой оно относится (instanceId)",
  },
  moveRetentionEnded: {
    en: "the previous model's retention has ended: it is being purged or was purged; a change back is a new change with a full backfill",
    ru: "срок хранения предыдущей модели закончился: она очищается или уже очищена; возврат — это новое изменение с полным пересчётом",
  },
  moveNoPrevious: {
    en: "there is no previous model to go back to",
    ru: "нет предыдущей модели, к которой можно вернуться",
  },
  moveConnectionOff: {
    en: "the connection of {id} no longer serves it ({reason}): put its model back into that connection first",
    ru: "подключение {id} больше его не обслуживает ({reason}): сначала верните его модель в это подключение",
  },
});
