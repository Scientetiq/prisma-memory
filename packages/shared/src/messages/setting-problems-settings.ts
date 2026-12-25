// Why Settings.validate refuses a value (the SettingsTypeError texts of settings.ts) and the refusal of a batch that does
// not pass its cross checks, in the reader's language. {path} is a setting key, {values} a list of allowed values the
// code quotes and joins (with ", " or with `orBetween`), {expected} and {got} are JSON type names (string, number,
// boolean, object, array, null) — data, not words to translate.
import { defineMessages } from "./define.ts";

export const SP_SETTINGS = defineMessages("shared.setting-problems-settings", {
  orBetween: {
    en: " or ",
    ru: " или ",
  },
  supportContactLong: {
    en: "up to {max} characters",
    ru: "не более {max} символов",
  },
  supportContactLine: {
    en: "one line with no line breaks or control characters",
    ru: "одна строка без переводов строки и управляющих символов",
  },
  expectedAnObject: {
    en: "{path}: expected an object",
    ru: "{path}: ожидается объект",
  },
  expectedABooleanOrNull: {
    en: "{path}.{key}: expected a boolean or null",
    ru: "{path}.{key}: ожидается логическое значение или null",
  },
  expectedAnIntegerFrom0To: {
    en: "{path}.{key}: expected an integer from 0 to 100",
    ru: "{path}.{key}: ожидается целое число от 0 до 100",
  },
  unknownKey: {
    en: "{path}.{key}: unknown key",
    ru: "{path}.{key}: неизвестный ключ",
  },
  runModeConflict: {
    en: "Settings were not saved: {path} enables a service that is running in user mode or has been unresponsive for a long time",
    ru: "Настройки не сохранены: {path} включает службу, которая работает в пользовательском режиме или долго не отвечает",
  },
  embeddingsModelChange: {
    en: "retrieval.embeddings_model: the admin panel cannot change the semantic search model while records prepared by the “{allowed}” model remain (embedder {embedder}). A different model would find those records less reliably. You can save only “{allowed}”. The semantic search model changes only with a new embedder and recalculated vectors: configure the new model in another embedder connection ({nextKeys}). Its vectors are computed separately, and search switches to it under the switch rule: by itself only if the backfill run started with retrieval.reembed.auto_switch enabled and the worker's coverage checks show no loss of coverage",
    ru: "retrieval.embeddings_model: панель администратора не может сменить модель семантического поиска, пока остаются записи, подготовленные моделью «{allowed}» (embedder {embedder}). Другая модель находила бы эти записи менее надёжно. Сохранить можно только «{allowed}». Модель семантического поиска меняется только вместе с новым embedder и пересчитанными векторами: настройте новую модель в другом подключении embedder ({nextKeys}). Её векторы считаются отдельно, а поиск переключается на неё по правилу переключения: сам — только если проход повторного эмбеддирования начался при включённом retrieval.reembed.auto_switch и проверки покрытия воркера не показывают потери покрытия",
  },
  retrievalEmbeddingsModelRemoveLeadingAnd: {
    en: "retrieval.embeddings_model: remove leading and trailing spaces from the model name",
    ru: "retrieval.embeddings_model: уберите пробелы в начале и в конце имени модели",
  },
  thisSettingDoesNotExist: {
    en: "{category}.{key}: this setting does not exist",
    ru: "{category}.{key}: такой настройки нет",
  },
  approvalidMustBeARequestId: {
    en: "approvalId must be a request ID (uuid)",
    ru: "approvalId должен быть идентификатором запроса (uuid)",
  },
  notSaved: {
    en: "Settings were not saved: {problems}",
    ru: "Настройки не сохранены: {problems}",
  },
  cannotBeChangedThroughTheApi: {
    en: "{path} cannot be changed through the API",
    ru: "{path} нельзя изменить через API",
  },
  retired: {
    en: "This setting is retired: agents connect through the external part. Its stored value is kept and cannot be changed.",
    ru: "Эта настройка выведена из работы: агенты подключаются через внешнюю часть. Сохранённое значение остаётся, изменить его нельзя.",
  },
  expectedGot: {
    en: "{path}: expected {expected}, got {got}",
    ru: "{path}: ожидалось {expected}, получено {got}",
  },
  theSecretMustBeAString: {
    en: "{path}: the secret must be a string",
    ru: "{path}: секрет должен быть строкой",
  },
  thisIsAMaskForThe: {
    en: "{path}: this is a mask for the secret on file. Enter the actual value or leave the field unchanged",
    ru: "{path}: это маска сохранённого секрета. Введите настоящее значение или оставьте поле без изменений",
  },
  theSecretExceedsCharactersCheckThe: {
    en: "{path}: the secret exceeds {max} characters. Check the pasted value",
    ru: "{path}: секрет длиннее {max} символов. Проверьте вставленное значение",
  },
  kwargsNotObject: {
    en: "chat_template_kwargs (expected an object)",
    ru: "chat_template_kwargs (ожидается объект)",
  },
  onlySamplingParameters: {
    en: "{path}: only sampling parameters are allowed ({allowed}; in chat_template_kwargs — {kwargs}); unexpected: {extra}",
    ru: "{path}: допустимы только параметры выборки ({allowed}; в chat_template_kwargs — {kwargs}); лишние: {extra}",
  },
  unknownField: {
    en: "{path}: unknown field {key}",
    ru: "{path}: неизвестное поле {key}",
  },
  sizeMustBeANonNegative: {
    en: "{path}: size must be a non-negative integer",
    ru: "{path}: size должно быть неотрицательным целым числом",
  },
  ttlSecMustBeAPositive: {
    en: "{path}: ttl_sec must be a positive integer",
    ru: "{path}: ttl_sec должно быть положительным целым числом",
  },
  theGlobalAmazonS3NameIs: {
    en: "{path}: the global Amazon S3 name is not supported as a storage address — use the regional name of the bucket's region (s3.<region>.amazonaws.com) and set storage.s3_region to the same region",
    ru: "{path}: глобальное имя Amazon S3 не поддерживается как адрес хранилища — используйте региональное имя для региона бакета (s3.<region>.amazonaws.com) и задайте storage.s3_region для того же региона",
  },
  expectedAnIntegerFromTo: {
    en: "{path}: expected an integer from {min} to {max}",
    ru: "{path}: ожидалось целое число от {min} до {max}",
  },
  expectedAProportionFrom0To: {
    en: "{path}: expected a proportion from 0 to 1 (0.2 is one fifth of active employees)",
    ru: "{path}: ожидалась доля от 0 до 1 (0.2 — это одна пятая активных сотрудников)",
  },
  suppressCorrectedMustBeTrueOr: {
    en: "{path}: suppress_corrected must be true or false (exclude model-generated events that a person corrected)",
    ru: "{path}: suppress_corrected должно быть true или false (исключать события, созданные моделью, которые человек исправил)",
  },
  allowedValuesAre: {
    en: "{path}: allowed values are {values}",
    ru: "{path}: допустимые значения: {values}",
  },
  allowed: {
    en: "{path}: allowed {values}",
    ru: "{path}: допустимо: {values}",
  },
  anIanaTimeZoneIsExpected: {
    en: "{path}: an IANA time zone is expected, such as \"UTC\", \"Europe/Berlin\" or \"America/New_York\"",
    ru: "{path}: ожидается часовой пояс IANA, например \"UTC\", \"Europe/Berlin\" или \"America/New_York\"",
  },
  legacyCharset: {
    en: "{path} must be a supported Windows code page: {values}",
    ru: "{path} должно быть поддерживаемой кодовой страницей Windows: {values}",
  },
  useOffOrgOrAll: {
    en: "{path}: use “off”, “org” or “all”",
    ru: "{path}: используйте «off», «org» или «all»",
  },
  useOffOrAuto: {
    en: "{path}: use “off” or “auto”",
    ru: "{path}: используйте «off» или «auto»",
  },
  useNewToPauseNewDocuments: {
    en: "{path}: use “new” to pause new documents, “all” to pause everything or leave blank to keep processing",
    ru: "{path}: «new» — приостановить новые документы, «all» — приостановить всё, пусто — продолжать обработку",
  },
  useDocumentToLookForAn: {
    en: "{path}: use “document” to look for an uploaded document with the same content, or “off” to upload again",
    ru: "{path}: «document» — искать загруженный документ с тем же содержимым, «off» — загружать заново",
  },
  allowedNowRightAfterUploadOr: {
    en: "{path}: allowed \"now\" (right after upload) or \"night\" (in the night window)",
    ru: "{path}: допустимо \"now\" (сразу после загрузки) или \"night\" (в ночное окно)",
  },
  theRerunCurrentlyMinMustHappen: {
    en: "{path}: the rerun (currently {rerun} min) must happen after the run is flagged as stalled (currently {suspect} min)",
    ru: "{path}: повторный запуск (сейчас {rerun} мин) должен наступать после того, как запуск помечен зависшим (сейчас {suspect} мин)",
  },
  onlyFastModeIsAllowedThe: {
    en: "{path}: only fast mode “{profile}” is allowed. The memory does not use the converter’s full mode",
    ru: "{path}: допустим только быстрый режим «{profile}». Память не использует полный режим конвертера",
  },
});
