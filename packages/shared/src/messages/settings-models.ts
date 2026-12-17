// Descriptions of the models.* settings (the model gateway and the processing model), as the settings listing shows them: the key of an entry is
// the settings key. Read through settingDescription (../setting-description.ts). The texts are literal: braces in
// them are examples of values, never parameters.
import { defineMessages } from "./define.ts";

export const M = defineMessages("shared.settings-models", {
  gateway_base_url: {
    en: "Address of the model gateway (an OpenAI-compatible endpoint such as LiteLLM), for example http://<gateway>:8080/v1",
    ru: "Адрес шлюза моделей (адрес, совместимый с OpenAI, например LiteLLM), например http://<шлюз>:8080/v1",
  },
  gateway_api_key: {
    en: "Service key of the memory on the model gateway (stored encrypted)",
    ru: "Сервисный ключ памяти на шлюзе моделей (хранится зашифрованным)",
  },
  llm_model: {
    en: "Name of the model that processes records, as the model gateway knows it",
    ru: "Название модели обработки записей на шлюзе моделей",
  },
  wire_fragment: {
    en: "Fixed parameters added to every model request (temperature, sampling, thinking mode); task prompts do not change them",
    ru: "Постоянные параметры, которые добавляются к каждому запросу к модели (температура, выборка, режим размышлений); тексты заданий их не меняют",
  },
  timeout_sec: {
    en: "How long to wait for a model answer, seconds",
    ru: "Сколько ждать ответа модели, секунд",
  },
  repair_retries: {
    en: "How many times to ask the model again when its answer does not match the required form",
    ru: "Сколько раз переспросить модель, если ответ пришёл не по заданной форме",
  },
  schema_unsupported_keywords: {
    en: "JSON Schema keywords the model gateway does not understand: they are removed from the schema sent to the model, while the answer is still validated against the full schema",
    ru: "Правила формы ответа (слова JSON Schema), которых не понимает шлюз моделей: их убирают из формы, уходящей модели, а сам ответ всё равно проверяется по полной форме",
  },
  t0_aliases: {
    en: "Names of the models that run inside the company (on the model gateway). A model outside the list is allowed only when trusted external providers are admitted (access.t1_providers), and only for open records; otherwise the call is refused and the audit log gets a t1_fallback event",
    ru: "Названия моделей, которые работают внутри компании (на шлюзе моделей). Модель не из списка допускается, только если открыт допуск внешних провайдеров (настройка «Доверенные внешние провайдеры»), и только для открытых записей; иначе вызов отклоняется, а в журнал аудита пишется событие t1_fallback",
  },
  allow_closed: {
    en: "Model endpoints that may receive closed records (and open ones): a list of pairs {\"base_url\": \"https://…/v1\", \"model\": \"name\"}; the model \"*\" stands for every model of that address. A model call goes out only when the address and the model of its connection are listed here or, for open records, in models.allow_open; otherwise it is refused and the record waits. A changed address or model is a new pair: it needs its own entry",
    ru: "Адреса моделей, которым можно передавать закрытые записи (и открытые): список пар {\"base_url\": \"https://…/v1\", \"model\": \"name\"}; модель \"*\" означает любую модель по этому адресу. Вызов модели уходит, только если адрес и модель его подключения перечислены здесь или, для открытых записей, в models.allow_open; иначе он отклоняется, и запись ждёт. Изменённый адрес или модель — новая пара: для неё нужна своя запись",
  },
  allow_open: {
    en: "Model endpoints that may receive open records only: pairs {\"base_url\": …, \"model\": …} as in models.allow_closed. Closed records are never sent to them; a pair listed in models.allow_closed too may receive both",
    ru: "Адреса моделей, которым можно передавать только открытые записи: пары {\"base_url\": …, \"model\": …}, как в models.allow_closed. Закрытые записи им не отправляются никогда; пара, указанная и в models.allow_closed, может получать и те и другие",
  },
  audit_calls: {
    en: "How calls to a model endpoint outside models.allow_closed are written to the audit log: each — one event per call; hourly — one event per endpoint, model, data class and hour with the number of calls. Refused calls are always written one by one",
    ru: "Как вызовы адреса модели, не входящего в models.allow_closed, записываются в журнал аудита: each — одно событие на вызов; hourly — одно событие на адрес, модель, класс данных и час с числом вызовов. Отклонённые вызовы всегда записываются по одному",
  },
  budget: {
    en: "Money budget of the model calls, one object: \"daily\" — the limit per UTC day, \"monthly\" — per UTC month, in the currency of models.prices (\"currency\", a three-letter code); null — no limit, 0 — nothing may be spent. When the money spent reaches a limit, no new model call starts: processing stages, the indexing of new records included, wait without spending their retries and go on in the next period or once the limit is raised (at most 30 minutes later; Retry in the panel wakes the waiting model stages at once, Process now — every stage of one record, its indexing included); a record that arrives meanwhile is found by full-text search at once and gets its vectors, summary, events and entities when the stages go on; search goes on without the models (\"search\": \"degrade\") or keeps paying (\"allow\"). \"warn_ratio\" — the share of a limit from which a warning is logged and shown in health. The limit is soft: calls already running when it is reached finish and are counted, so the spending can exceed it by their cost. Only priced calls count (models.prices, or the cost a provider reports). The test of a model connection is never stopped. The nightly token cap stays in force",
    ru: "Денежный бюджет вызовов моделей, один объект: \"daily\" — предел на сутки UTC, \"monthly\" — на месяц UTC, в валюте models.prices (\"currency\", трёхбуквенный код); null — без предела, 0 — тратить нельзя ничего. Когда потраченные деньги достигают предела, новые вызовы моделей не начинаются: стадии обработки, включая индексацию новых записей, ждут, не расходуя повторы, и продолжаются в следующем периоде или после повышения предела (не позже чем через 30 минут; «Повторить» в панели будит ожидающие стадии моделей сразу, «Обработать сейчас» — все стадии одной записи, включая индексацию); запись, поступившая за это время, сразу находится полнотекстовым поиском, а векторы, краткое содержание, события и сущности получает, когда стадии продолжатся; поиск продолжает работать без моделей (\"search\": \"degrade\") или продолжает платить (\"allow\"). \"warn_ratio\" — доля предела, начиная с которой предупреждение записывается в лог и показывается в health. Предел мягкий: вызовы, уже идущие при его достижении, завершаются и учитываются, поэтому расход может превысить его на их стоимость. Считаются только вызовы с известной ценой (models.prices или стоимость, которую сообщает провайдер). Проверка подключения модели не останавливается никогда. Ночной предел токенов остаётся в силе",
  },
  chat_api_key: {
    en: "API key of the chat model (stored encrypted). It is sent only to the chat address. Empty: no key, or the gateway key when the chat address has the scheme, host and port of the gateway address",
    ru: "Ключ API модели чата (хранится в зашифрованном виде). Отправляется только на адрес чата. Пусто — ключа нет, либо ключ шлюза, если у адреса чата та же схема, хост и порт, что у адреса шлюза",
  },
  chat_base_url: {
    en: "Base address of the chat model API, for example https://api.example.com/v1 (http:// or https://, no user name, query or fragment). Empty: the gateway address, and only while the provider is empty",
    ru: "Базовый адрес API модели чата, например https://api.example.com/v1 (http:// или https://, без имени пользователя, запроса и фрагмента). Пусто — адрес шлюза, и только пока провайдер не задан",
  },
  chat_model: {
    en: "Name of the chat model at its address. Empty: the name in models.llm_model",
    ru: "Имя модели чата по её адресу. Пусто — имя из models.llm_model",
  },
  chat_params: {
    en: "Preset and capability overrides of the chat connection, one object, for example {\"preset\": \"openai\"}. Stored whole: a field you remove does not come back",
    ru: "Пресет и переопределения возможностей подключения чата, один объект, например {\"preset\": \"openai\"}. Хранится целиком: удалённое поле не возвращается",
  },
  chat_provider: {
    en: "Chat model connection: the kind of API — openai-compatible, anthropic or gemini; none switches the chat model off. Empty: the platform gateway of models.gateway_base_url, models.gateway_api_key and models.llm_model",
    ru: "Подключение модели чата: вид API — openai-compatible, anthropic или gemini; none выключает модель чата. Пусто — шлюз моделей платформы из models.gateway_base_url, models.gateway_api_key и models.llm_model",
  },
  embeddings_api_key: {
    en: "First connection of the embedding model: key (stored encrypted); empty — the key of the model gateway for the address of the gateway, otherwise a server without a key",
    ru: "Первое подключение модели эмбеддингов: ключ (хранится в зашифрованном виде); пусто — ключ шлюза моделей для адреса шлюза, иначе сервер без ключа",
  },
  embeddings_b_api_key: {
    en: "Second connection of the embedding model: key (stored encrypted); empty — the key of the first connection, only for the same address",
    ru: "Второе подключение модели эмбеддингов: ключ (хранится в зашифрованном виде); пусто — ключ первого подключения, только для того же адреса",
  },
  embeddings_b_base_url: {
    en: "Second connection of the embedding model: base address, for example https://api.example.com/v1 or http://embedder:8080/v1",
    ru: "Второе подключение модели эмбеддингов: базовый адрес, например https://api.example.com/v1 или http://embedder:8080/v1",
  },
  embeddings_b_model: {
    en: "Second connection of the embedding model: model name",
    ru: "Второе подключение модели эмбеддингов: имя модели",
  },
  embeddings_b_params: {
    en: "Second connection of the embedding model: overrides of the embedder profile (preset, dimensions, prefixes, input type, batch size), read whole",
    ru: "Второе подключение модели эмбеддингов: переопределения профиля эмбеддера (пресет, размерность, префиксы, тип ввода, размер пачки), читаются целиком",
  },
  embeddings_b_provider: {
    en: "Second connection of the embedding model (prepares the next model while the first serves search; after a switch it serves search and the first prepares the next one): kind of API — openai-compatible, voyage, cohere or gemini; none — switched off; empty — not chosen",
    ru: "Второе подключение модели эмбеддингов (готовит следующую модель, пока первое обслуживает поиск; после переключения оно обслуживает поиск, а первое готовит следующую): вид API — openai-compatible, voyage, cohere или gemini; none — выключено; пусто — не выбрано",
  },
  embeddings_base_url: {
    en: "First connection of the embedding model: base address, for example https://api.example.com/v1 or http://embedder:8080/v1",
    ru: "Первое подключение модели эмбеддингов: базовый адрес, например https://api.example.com/v1 или http://embedder:8080/v1",
  },
  embeddings_model: {
    en: "First connection of the embedding model: model name",
    ru: "Первое подключение модели эмбеддингов: имя модели",
  },
  embeddings_params: {
    en: "First connection of the embedding model: overrides of the embedder profile (preset, dimensions, prefixes, input type, batch size), read whole",
    ru: "Первое подключение модели эмбеддингов: переопределения профиля эмбеддера (пресет, размерность, префиксы, тип ввода, размер пачки), читаются целиком",
  },
  embeddings_provider: {
    en: "First connection of the embedding model (the only one at install; either connection may hold the search model, the other prepares the next one): kind of API — openai-compatible, voyage, cohere or gemini; none — switched off; empty — not chosen (the address and key of the model gateway are used)",
    ru: "Первое подключение модели эмбеддингов (при установке единственное; любое из двух подключений может держать модель поиска, другое готовит следующую): вид API — openai-compatible, voyage, cohere или gemini; none — выключено; пусто — не выбрано (используются адрес и ключ шлюза моделей)",
  },
  health_strict: {
    en: "Strict health check of the models: true — health is fail_closed when the chat or embeddings model has neither a provider of its own nor a platform gateway address, when the chat or embeddings role has no provider of its own, is not usable, and a value of the platform gateway is empty (models.gateway_base_url, models.gateway_api_key, or the model of the role, models.llm_model or retrieval.embeddings_model), or when the platform gateway does not serve the configured model; any other model problem (a refused or incomplete own connection, a provider without an adapter, an unreachable gateway, a pair in neither models.allow_closed nor models.allow_open, a value not pinned by the anchors) only marks the service degraded; false — any model problem only marks the service degraded, and with no model at all search works by text",
    ru: "Строгая проверка здоровья моделей: true — health переходит в fail_closed, если у модели чата или эмбеддингов нет ни своего провайдера, ни адреса шлюза платформы, если у роли чата или эмбеддингов нет своего провайдера, она непригодна к работе и пусто одно из значений шлюза платформы (models.gateway_base_url, models.gateway_api_key или модель роли: models.llm_model или retrieval.embeddings_model) или если шлюз платформы не обслуживает заданную модель; любая другая проблема модели (отклонённое или неполное своё подключение, провайдер без адаптера, недоступный шлюз, пара ни в models.allow_closed, ни в models.allow_open, значение, не закреплённое якорями) лишь помечает сервис как degraded; false — любая проблема модели лишь помечает сервис как degraded, а если моделей нет совсем, поиск работает по тексту",
  },
  prices: {
    en: "Prices of the models, typed by the administrator: a list of entries {\"model\": \"name\", \"input_per_mtok\": 0.15, \"output_per_mtok\": 0.6} with optional \"endpoint\" (host and port of the base URL; without it — the model at any address), \"cached_input_per_mtok\" and \"per_search_unit\"; prices per million tokens and per search unit, all in one currency. A cost the provider reports with the answer (OpenRouter reports it in its credits) is used instead. Empty: usage is counted in tokens only, money is not",
    ru: "Цены моделей, которые вводит администратор: список записей {\"model\": \"name\", \"input_per_mtok\": 0.15, \"output_per_mtok\": 0.6} с необязательными \"endpoint\" (хост и порт базового адреса; без него — модель по любому адресу), \"cached_input_per_mtok\" и \"per_search_unit\"; цены за миллион токенов и за единицу поиска, все в одной валюте. Стоимость, которую провайдер сообщает вместе с ответом (OpenRouter сообщает её в своих кредитах), используется вместо этих цен. Пусто — расход считается только в токенах, деньги не считаются",
  },
  rerank_api_key: {
    en: "API key of the reranker (stored encrypted). It is sent only to the reranker address. Empty: no key, or the gateway key when the reranker address has the scheme, host and port of the gateway address",
    ru: "Ключ API реранкера (хранится в зашифрованном виде). Отправляется только на адрес реранкера. Пусто — ключа нет, либо ключ шлюза, если у адреса реранкера та же схема, хост и порт, что у адреса шлюза",
  },
  rerank_base_url: {
    en: "Base address of the reranker API, for example https://api.example.com (http:// or https://, no user name, query or fragment). Empty: the gateway address, and only while the provider is empty",
    ru: "Базовый адрес API реранкера, например https://api.example.com (http:// или https://, без имени пользователя, запроса и фрагмента). Пусто — адрес шлюза, и только пока провайдер не задан",
  },
  rerank_model: {
    en: "Name of the reranker model at its address. Empty: the name in retrieval.rerank_model; no name — no reranking",
    ru: "Имя модели реранкера по её адресу. Пусто — имя из retrieval.rerank_model; без имени переранжирования нет",
  },
  rerank_params: {
    en: "Preset and capability overrides of the reranker connection, one object. Stored whole: a field you remove does not come back",
    ru: "Пресет и переопределения возможностей подключения реранкера, один объект. Хранится целиком: удалённое поле не возвращается",
  },
  rerank_provider: {
    en: "Reranker connection: the kind of API — cohere, voyage, jina, tei or openrouter; none switches reranking off (search keeps its merged order). Empty: the platform gateway of models.gateway_base_url, models.gateway_api_key and retrieval.rerank_model",
    ru: "Подключение реранкера: вид API — cohere, voyage, jina, tei или openrouter; none выключает переранжирование (поиск сохраняет объединённый порядок). Пусто — шлюз моделей платформы из models.gateway_base_url, models.gateway_api_key и retrieval.rerank_model",
  },
  usage_retention_days: {
    en: "How many days the daily usage of the models is kept (1 to 3650); older days are deleted once a day",
    ru: "Сколько дней хранится суточный учёт использования моделей (от 1 до 3650); более старые дни удаляются раз в сутки",
  },
});
