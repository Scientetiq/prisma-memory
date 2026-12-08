// Texts of the embedding registry that a process stores for people: the notes of the worker's reconciliation
// (maintenance_state `embedders_reconcile`, shown by the health answer while search is keyword-only), the failures of the
// dimension probe and why a registry row has no usable connection (the stop of the re-embedding, shown by health). The
// worker renders them in the installation language where it stores them; its log lines of the same events stay English.
// Setting keys, model names, embedder ids, row states and HTTP statuses in the placeholders stay as written. Entries
// whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const EMBEDDER_NOTE = defineMessages("shared.embedder-notes", {
  /** How notes, health and the panel name the slot of the current model: by its role and its keys ({prefix} ends with "_"). */
  connection_current: {
    en: "current-model connection ({prefix}*)",
    ru: "подключение текущей модели ({prefix}*)",
  },
  /** The slot of the next model (a candidate), by its role and its keys. */
  connection_next: {
    en: "next-model connection ({prefix}*)",
    ru: "подключение следующей модели ({prefix}*)",
  },
  /** {name} — a connection name above; the slot now resolves to another space than the row {id}. */
  slot_mismatch: {
    en: "{name} names another model or profile than {id}",
    ru: "{name}: указана другая модель или профиль, чем у {id}",
  },
  /** No row is active and the current-model connection names no usable model. Alone, it means search is keyword-only. */
  no_model: {
    en: "keyword-only: no embedding model configured",
    ru: "только поиск по словам: модель поиска по смыслу не настроена",
  },
  /** {name} — a connection name; {model} — its model; {error} — a probe failure below. */
  probe_failed: {
    en: "{name}: the probe of {model} failed: {error}",
    ru: "{name}: проверка модели {model} не удалась: {error}",
  },
  /** A probe failure without any reason given. */
  no_answer: {
    en: "no answer",
    ru: "нет ответа",
  },
  /** A failed probe kept for ten minutes: {error} — the failure. */
  probe_repeat: {
    en: "{error}; the probe is repeated after ten minutes or when the connection changes",
    ru: "{error}; проверка повторится через десять минут или при смене подключения",
  },
  /** {id} — the embedder id the probed profile would have. */
  already_registered: {
    en: "{name}: {id} is already in the registry",
    ru: "{name}: {id} уже есть в реестре",
  },
  /** {state} — the row state (active, candidate, retained, closed); {back} — closed_keyword_only or nothing. */
  not_made_active_again: {
    en: "{name}: {id} is {state} and is not made active again by a settings reload{back}",
    ru: "{name}: {id} в состоянии {state}, и перечитывание настроек не делает его снова активным{back}",
  },
  /** Appended to not_made_active_again for a closed row: with no row active search is keyword-only. */
  closed_keyword_only: {
    en: "; search stays keyword-only — a closed model comes back only with another profile, such as a new space_tag in models.embeddings_params",
    ru: "; поиск остаётся только по словам: закрытая модель возвращается лишь с другим профилем, например с новым space_tag в models.embeddings_params",
  },
  /** {id} — the active row, kept while its connection is switched off. */
  switched_off: {
    en: "{name} is switched off (provider none); {id} stays the search model until the connection is chosen again or another model replaces it",
    ru: "{name}: выключено (provider none); {id} остаётся моделью поиска, пока подключение не выберут снова или его не заменит другая модель",
  },
  /** {model} names the space of row {other}, which is in {state}; {id} — the active row. */
  known_space: {
    en: "{name}: {model} is {other}, which is {state}; {id} stays the search model (a closed model comes back only with another profile, such as a new space_tag in params)",
    ru: "{name}: {model} — это пространство строки {other} в состоянии {state}; {id} остаётся моделью поиска (закрытая модель возвращается лишь с другим профилем, например с новым space_tag в params)",
  },
  /** {id} — the active row, which has vectors. */
  other_model_with_vectors: {
    en: "{name} names another model than {id}; it is not used while {id} has vectors",
    ru: "{name}: указана другая модель, чем у {id}; она не используется, пока у {id} есть векторы",
  },
  /** {id} — the candidate row, kept while the next-model connection is broken. */
  next_not_usable: {
    en: "{name} is not usable now; {id} is kept until the connection is fixed or emptied",
    ru: "{name}: сейчас непригодно; {id} сохраняется, пока подключение не исправят или не очистят",
  },
  /** Probe failures. {problems} — the problems of the profile, joined. */
  probe_connection_profile_invalid: {
    en: "the profile of the connection is not valid: {problems}",
    ru: "профиль подключения недопустим: {problems}",
  },
  probe_profile_invalid: {
    en: "the probe profile is not valid: {problems}",
    ru: "профиль проверки недопустим: {problems}",
  },
  probe_policy_denied: {
    en: "the data policy does not allow this model",
    ru: "политика данных не разрешает эту модель",
  },
  probe_unreachable: {
    en: "the embedding model is not reachable",
    ru: "модель эмбеддингов недоступна",
  },
  /** {status} — 401 or 403. */
  probe_key_refused: {
    en: "the embedding model refused the key (HTTP {status})",
    ru: "модель эмбеддингов отклонила ключ (HTTP {status})",
  },
  probe_not_found: {
    en: "the embedding model or its address is not found (HTTP 404)",
    ru: "модель эмбеддингов или её адрес не найдены (HTTP 404)",
  },
  probe_busy: {
    en: "the embedding model is busy (HTTP 429); the probe is repeated later",
    ru: "модель эмбеддингов занята (HTTP 429); проверка повторится позже",
  },
  probe_http: {
    en: "the embedding model answered HTTP {status}",
    ru: "модель эмбеддингов ответила HTTP {status}",
  },
  probe_answer_unusable: {
    en: "the answer is not usable",
    ru: "ответ непригоден",
  },
  /** {error} — what the answer lacks (the message of the vector reader). */
  probe_answer_unusable_because: {
    en: "the answer is not usable: {error}",
    ru: "ответ непригоден: {error}",
  },
  /** One good vector of another length: {got} — its length. */
  probe_answer_other_length: {
    en: "the answer is not usable: {error} — the model answered {got} numbers per vector; set dims_param (the provider reduces the dimension) or truncate (the client does) in params, or dims to {got}",
    ru: "ответ непригоден: {error} — модель вернула по {got} чисел на вектор; задайте в params dims_param (провайдер уменьшает размерность) или truncate (это делает клиент) либо dims = {got}",
  },
  /** Why the connection of registry row {id} is not usable. */
  row_switched_off: {
    en: "the embeddings connection of {id} is switched off (provider none)",
    ru: "подключение эмбеддингов для {id} выключено (provider none)",
  },
  row_not_usable: {
    en: "the embeddings connection of {id} is not usable",
    ru: "подключение эмбеддингов для {id} непригодно",
  },
  /** row_not_usable, then what is wrong: {fix} — row_set and row_refused, joined. */
  row_not_usable_because: {
    en: "the embeddings connection of {id} is not usable: {fix}",
    ru: "подключение эмбеддингов для {id} непригодно: {fix}",
  },
  /** {keys} — setting keys that are empty. */
  row_set: {
    en: "set {keys}",
    ru: "не заданы {keys}",
  },
  /** {keys} — setting keys whose values are refused. */
  row_refused: {
    en: "refused {keys}",
    ru: "отклонены значения {keys}",
  },
  row_other_model: {
    en: "the embeddings connection names another model than {id}",
    ru: "подключение эмбеддингов указывает не ту модель, что у {id}",
  },
});
