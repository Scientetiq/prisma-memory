// Descriptions of the retrieval.* settings (embeddings and reranking), as the settings listing shows them: the key of an entry is
// the settings key. Read through settingDescription (../setting-description.ts). The texts are literal: braces in
// them are examples of values, never parameters.
import { defineMessages } from "./define.ts";

export const M = defineMessages("shared.settings-retrieval", {
  embeddings_model: {
    en: "Name of the semantic search (embeddings) model on the model gateway. While records prepared for semantic search exist, only the model that prepared them can be saved: another model would find the old records worse. Changing the model requires recomputing the vectors, which is a maintenance procedure and not a panel action; the “semantic search model” check on the overview shows a mismatch",
    ru: "Название модели поиска по смыслу на шлюзе моделей. Пока есть записи, подготовленные для поиска по смыслу, сохраняется только модель, которой они подготовлены: с другой моделью старые записи находились бы хуже. Смена модели требует пересчёта векторов — это работа по обслуживанию, а не действие в панели; расхождение показывает проверка «модель поиска по смыслу» на обзоре",
  },
  rerank_model: {
    en: "Name of the reranking model on the model gateway; empty — no reranking: results are merged from keyword and semantic search",
    ru: "Название модели уточнения выдачи (реранкера) на шлюзе моделей; пусто — без уточнения: выдача сводится из поиска по словам и по смыслу",
  },
  batch: {
    en: "How many chunks are sent to the semantic search model in one request",
    ru: "Сколько фрагментов отправлять модели поиска по смыслу одним запросом",
  },
  max_tokens: {
    en: "Longest chunk for the semantic search model, tokens. Reserved: this version does not read it (chunk sizes come from processing.chunk)",
    ru: "Наибольшая длина фрагмента для модели поиска по смыслу, токенов",
  },
  rerank_top: {
    en: "How many top candidates of the merged results are passed to the reranker",
    ru: "Сколько лучших кандидатов сводной выдачи передавать реранкеру на уточнение",
  },
  retry_429_sec: {
    en: "Pause before a retry, seconds, when the semantic search model answers “busy, try later” (each further retry waits longer)",
    ru: "Пауза перед повтором, секунд, когда модель поиска по смыслу отвечает «занято, повторите позже» (каждый следующий повтор ждёт дольше)",
  },
  query_cache: {
    en: "In-memory query vector cache: maximum entries (size; 0 disables), lifetime in seconds (ttl_sec). Stores only query hashes and vectors; the data policy is checked before every lookup",
    ru: "Кэш векторов запросов в памяти: наибольшее число записей (size; 0 отключает), время жизни в секундах (ttl_sec). Хранит только хэши запросов и векторы; политика данных проверяется перед каждым обращением",
  },
  reembed: {
    en: "Re-embedding: chunks per request to the embedding model (batch), chunks per run at most (a run with work left starts again at once), pause between requests in milliseconds, how often the sweep looks for chunks without vectors (minutes), whether the next model becomes the search model by itself once every chunk it may see has its vector (auto_switch; never when it would leave chunks keyword-only), how many days the previous model is kept for a rollback (retain_days), and whether vectors made by an earlier address, model or space of a connection (and vectors stored before this version) are computed again (recompute_stale; off: they are not searched and wait for this word, which costs a request per chunk; once: it recomputes the vectors that are stale when it is set and turns itself off when none is left), and whether an administrator has seen the health line about vectors stored before this version that were taken as made by the current connection (adoption_seen; true hides it)",
    ru: "Повторное эмбеддирование: фрагментов в одном запросе к модели эмбеддингов (batch), наибольшее число фрагментов за один запуск (запуск, в котором осталась работа, начинается снова сразу), пауза между запросами в миллисекундах, как часто обход ищет фрагменты без векторов (минуты), становится ли следующая модель моделью поиска сама, когда у каждого фрагмента, который она может видеть, есть вектор (auto_switch; никогда, если после этого часть фрагментов останется только с поиском по словам), сколько дней предыдущая модель хранится для отката (retain_days), пересчитываются ли векторы, созданные прежним адресом, моделью или пространством подключения (и векторы, сохранённые до этой версии) (recompute_stale; off: они не участвуют в поиске и ждут этого слова, что стоит запроса на каждый фрагмент; once: пересчитывает векторы, устаревшие на момент установки значения, и сам выключается, когда таких не остаётся), и видел ли администратор строку health о векторах, сохранённых до этой версии, которые приняты за созданные текущим подключением (adoption_seen; true скрывает её)",
  },
  tuning: {
    en: "Search tuning: how many chunks are taken from the keyword and the vector list (candidates) and how many records from the title list (title_candidates; 0 turns the title list off), the fusion constant and the weight of each list (rrf_k, w_keyword, w_vector, w_title), how widely the vector index is searched (ef_search; ef_search_no_iterative for pgvector without the iterative scan; max_scan_tuples, not sent at 20000, the pgvector default, so a value set on the database or role still applies), and how long the vector query may run in milliseconds (vector_timeout_ms) before the search answers by keyword alone. A field that is left out keeps its default",
    ru: "Настройка поиска: сколько фрагментов берётся из списка по словам и из векторного списка (candidates) и сколько записей из списка по заголовкам (title_candidates; 0 выключает список заголовков), константа слияния и вес каждого списка (rrf_k, w_keyword, w_vector, w_title), насколько широко просматривается векторный индекс (ef_search; ef_search_no_iterative для pgvector без итеративного сканирования; max_scan_tuples, не отправляется при 20000 — значении pgvector по умолчанию, поэтому значение, заданное на базе данных или роли, продолжает действовать), и сколько миллисекунд может идти векторный запрос (vector_timeout_ms), прежде чем поиск ответит только по словам. Пропущенное поле сохраняет значение по умолчанию",
  },
});
