// Texts the background jobs store for people about a rebuild: why the re-embedding stopped (the `stop` of the
// progress of rebuild:embed), what the disk gate of a rebuild found, and why the full-text language of a records
// database was not applied (maintenance_state `fts_config_reconcile`), with the stops and defects of a change of that
// language (their ids name these entries). The health answer shows them as stored, so the worker renders them in the
// installation language (trInstance); its log lines stay English. Embedder ids, data
// classes, setting keys, sizes and codes in the placeholders stay as written. Entries whose ru equals en are not
// translated yet.
import { defineMessages } from "./define.ts";

export const REBUILD_STOP = defineMessages("shared.rebuild-stops", {
  /** {what} — the embedder id with the failure kind and status, as "e1: http 500". */
  provider_failed: {
    en: "the embeddings model of {what} failed; the next sweep tries again",
    ru: "сбой модели эмбеддингов ({what}); следующий проход повторит попытку",
  },
  aborted: {
    en: "the request of {what} was aborted",
    ru: "запрос прерван ({what})",
  },
  connection_not_usable: {
    en: "the embeddings connection of {what} is not usable: check its address, key and model",
    ru: "подключение эмбеддингов ({what}) непригодно: проверьте его адрес, ключ и модель",
  },
  /** A failure of no known kind without a message of its own. */
  unknown_failure: {
    en: "unknown failure",
    ru: "неизвестный сбой",
  },
  /** {id} — the embedder; {cls} — the data class (open, closed); {code} — the database code or no_code. */
  source_check_failed: {
    en: "the source check of {id} in {cls} failed ({code}): check the records and control databases",
    ru: "проверка источника {id} в классе {cls} не удалась ({code}): проверьте базы записей и управления",
  },
  no_code: {
    en: "no code",
    ru: "без кода",
  },
  id_not_index_rule: {
    en: "embedder id {id} does not match the rule of vector indexes",
    ru: "идентификатор эмбеддера {id} не соответствует правилу векторных индексов",
  },
  index_missing: {
    en: "vector index of {id} missing in {cls}: apply the schema",
    ru: "векторного индекса {id} нет в классе {cls}: примените схему",
  },
  /** {code} — " (SQLSTATE)" or nothing. */
  index_not_made: {
    en: "the vector index of {id} cannot be made in {cls}{code}: apply the schema or check the embedder",
    ru: "векторный индекс {id} не удаётся создать в классе {cls}{code}: примените схему или проверьте эмбеддер",
  },
  /** {max} — the limit of parked chunks. */
  stalled: {
    en: "more than {max} chunks had an input rejected (counted for all models together); the last one by the embeddings model of {id}",
    ru: "больше {max} фрагментов с отклонённым входным текстом (счёт общий для всех моделей); последний отклонила модель эмбеддингов {id}",
  },
  other_embedder: {
    en: "the facade answered for another embedder than {id}",
    ru: "фасад ответил за другой эмбеддер, чем {id}",
  },
  /** {was} — the model that computed the row's vectors; {now} — the model its connection names. */
  legacy_model_moved: {
    en: "{id} keeps vectors of {was}, but its connection now names {now}: put {was} back into retrieval.embeddings_model",
    ru: "у {id} векторы модели {was}, но его подключение теперь указывает {now}: верните {was} в retrieval.embeddings_model",
  },
  /** {runs} — how many runs in a row. */
  lock_waits: {
    en: "a batch waited longer than 5 s for a lock in {runs} runs in a row",
    ru: "пачка ждала блокировку дольше 5 с в {runs} запусках подряд",
  },
  /** The disk gate of a rebuild. */
  disk_skip: {
    en: "free space not checked (processing.rebuild_disk = skip)",
    ru: "свободное место не проверяется (processing.rebuild_disk = skip)",
  },
  disk_no_report: {
    en: "no free-space report of the database volume yet (is the gateway running?); processing.rebuild_disk = skip runs without one",
    ru: "отчёта о свободном месте тома базы данных пока нет (работает ли шлюз?); с processing.rebuild_disk = skip пересчёт идёт без него",
  },
  /** {minutes} — the age limit of the report. */
  disk_report_old: {
    en: "the free-space report of the database volume is older than {minutes} minutes (is the gateway running?)",
    ru: "отчёт о свободном месте тома базы данных старше {minutes} мин (работает ли шлюз?)",
  },
  disk_unguarded: {
    en: "free space not checked: the gateway guards no disk path (MEMORY_DISK_GUARD_PATHS is empty)",
    ru: "свободное место не проверяется: шлюз не охраняет ни одного пути диска (MEMORY_DISK_GUARD_PATHS пуст)",
  },
  disk_require_unguarded: {
    en: "processing.rebuild_disk = require, but the gateway guards no disk path: set MEMORY_DISK_GUARD_PATHS for the gateway, or set processing.rebuild_disk to auto",
    ru: "processing.rebuild_disk = require, но шлюз не охраняет ни одного пути диска: задайте MEMORY_DISK_GUARD_PATHS для шлюза или поставьте processing.rebuild_disk = auto",
  },
  /** Sizes as "12.3 GiB"; {ratio} — the share of the volume that stays free, in percent. */
  disk_not_enough: {
    en: "not enough free space: {free} free, the rebuild needs about {need} and {ratio} % of {total} must stay free",
    ru: "свободного места не хватает: свободно {free}, пересчёту нужно около {need}, и {ratio} % от {total} должно остаться свободным",
  },
  disk_enough: {
    en: "{free} free, about {need} needed",
    ru: "свободно {free}, нужно около {need}",
  },
  /** The full-text language of a records database. {configs} — the unknown names, joined. */
  fts_unknown_config: {
    en: "unknown text search configuration: {configs}",
    ru: "неизвестная конфигурация текстового поиска: {configs}",
  },
  fts_needs_rebuild: {
    en: "the database has passages: the change of the language needs a rebuild of the full-text index",
    ru: "в базе есть фрагменты: смена языка требует перестроить полнотекстовый индекс",
  },
  /** {cls} — the records database (open, closed) that cannot take the change; only one can hold the other. */
  fts_held: {
    en: "not applied: the {cls} records database cannot take it yet; both records databases change their language together",
    ru: "не применено: база записей класса {cls} пока не может принять смену языка; языки обеих баз записей меняются вместе",
  },
  /**
   * The stops and defects of a change of the language of a filled installation (fts-rebuild.ts). {cls} — the records
   * database (open, closed); {sec} — the statement limit of a page in seconds.
   */
  fts_passage_limit: {
    en: "one passage in the {cls} database could not be rewritten within {sec} s in five attempts. Look at the load and the disk of the database; the worker tries again about once a minute",
    ru: "один фрагмент в базе записей класса {cls} не удалось переписать за {sec} с в пяти попытках. Проверьте нагрузку и диск базы данных; воркер повторяет попытку примерно раз в минуту",
  },
  fts_lock_waits: {
    en: "other work holds the {cls} database; the worker tries again about once a minute",
    ru: "базу записей класса {cls} занимает другая работа; воркер повторяет попытку примерно раз в минуту",
  },
  fts_vector_unstable: {
    en: "a passage in the {cls} database still differs from its new keyword index after it was rewritten; the worker tries again about once a minute",
    ru: "фрагмент в базе записей класса {cls} после перезаписи всё ещё расходится со своим новым индексом поиска по словам; воркер повторяет попытку примерно раз в минуту",
  },
  /** The copy of the setting that the change keeps, to put it back at an unchanged end, cannot be read. */
  fts_preference_damaged: {
    en: "the copy of search.fts_configs kept with the change cannot be read, so the change cannot end; restore the installation from a backup",
    ru: "копия search.fts_configs, сохранённая вместе со сменой языка, не читается, поэтому смену нельзя завершить; восстановите установку из резервной копии",
  },
  /** {config} — the text search configuration whose title index was to be built. */
  fts_cancel_count_damaged: {
    en: "the recorded count of cancelled title index builds of {config} in the {cls} database cannot be read, so the change cannot go on; restore the installation from a backup",
    ru: "записанное число отменённых построений индекса заголовков {config} в базе записей класса {cls} не читается, поэтому смену языка нельзя продолжить; восстановите установку из резервной копии",
  },
  fts_lists_conflict: {
    en: "the language lists stored for the {cls} database do not agree with the change under way",
    ru: "списки языков, сохранённые для базы записей класса {cls}, не согласуются с идущей сменой языка",
  },
  fts_lists_invalid: {
    en: "a language list stored for the {cls} database is not valid, or names a language the database does not know",
    ru: "сохранённый для базы записей класса {cls} список языков недопустим или называет язык, которого база не знает",
  },
  fts_step_mismatch: {
    en: "the {cls} database is not at the step the change has recorded",
    ru: "база записей класса {cls} находится не на том шаге, который записан для смены языка",
  },
  fts_progress_mismatch: {
    en: "the progress of an earlier change stands in the place of the current one, so the change cannot go on; restore the installation from a backup",
    ru: "на месте прогресса текущей смены языка стоит прогресс более ранней, поэтому смену языка нельзя продолжить; восстановите установку из резервной копии",
  },
  /** Without an operation under way; the texts that depend on the state of a change are rendered where read. */
  fts_row_missing: {
    en: "the settings row of the {cls} database is missing; see “A missing settings row” in docs/configuration.md",
    ru: "строки настроек базы записей класса {cls} нет; см. «A missing settings row» в docs/configuration.md",
  },
});
