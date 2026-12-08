// Descriptions of the observability.* settings (logs, search outcomes and audit shipping), as the settings listing shows them: the key of an entry is
// the settings key. Read through settingDescription (../setting-description.ts). The texts are literal: braces in
// them are examples of values, never parameters.
import { defineMessages } from "./define.ts";

export const M = defineMessages("shared.settings-observability", {
  otlp_endpoint: {
    en: "Address of an OTLP collector. Reserved: this version does not read it and exports nothing over OTLP",
    ru: "Коллектор OTLP; пусто — метрики только в логах",
  },
  log_level: {
    en: "Log level of the gateway and the workers (debug, info, warn, error); read at process start",
    ru: "Уровень журнала шлюза и воркеров (debug, info, warn, error); читается при старте процесса",
  },
  outcomes: {
    en: "Search outcomes from the audit log — without record texts and without per-person numbers. Every 15 minutes the memory links each search with what was opened and written after it. read_window_min — for how many minutes after a search a read or a note by the same key counts as “from these results” (1–60); reformulate_window_sec — a new query within these seconds without reads counts as a rephrasing (10–600); session_gap_min — the pause after which a new session starts (5–240); min_group — numbers and texts are shown only when at least this many different people stand behind them (2–50). Changes apply to new searches. enabled = false — new outcomes are not computed, earlier ones stay",
    ru: "Исходы поиска из журнала — без текстов записей и без чисел по людям. Раз в 15 минут память связывает каждый поиск с тем, что после него открыли и записали. read_window_min — сколько минут после поиска чтение и заметка того же ключа считаются «по этой выдаче» (1–60); reformulate_window_sec — новый вопрос за эти секунды без чтений считается переспросом (10–600); session_gap_min — пауза, после которой начинается новая сессия (5–240); min_group — числа и тексты показываются, только если за ними не меньше стольких разных людей (2–50). Изменения действуют на новые поиски. enabled = false — новые исходы не считаются, прежние остаются",
  },
  audit_ship_mode: {
    en: "Shipping of the audit log to an external receiver: off — not shipped; file — JSONL files (test installations); syslog_tls — syslog over TLS (RFC 5425). Only service fields of events leave, without the texts of records and queries",
    ru: "Отправка журнала во внешний приёмник: off — не отправляется; file — файлы JSONL (стенд); syslog_tls — syslog по TLS (RFC 5425). Уходят только служебные поля событий, без текстов записей и запросов",
  },
  audit_ship_target: {
    en: "Where to ship the audit log: {\"file_dir\": \"…\"} for file, or {\"host\", \"port\", \"ca_cert\", \"tls_server_name\"} for syslog_tls",
    ru: "Куда отправлять журнал: {\"file_dir\": \"…\"} для file или {\"host\", \"port\", \"ca_cert\", \"tls_server_name\"} для syslog_tls",
  },
  audit_ship_batch: {
    en: "How many audit events are shipped at once (50–5000)",
    ru: "Сколько событий журнала отправлять за раз (50–5000)",
  },
  audit_ship_interval_sec: {
    en: "How often the audit log is shipped, seconds (5–300)",
    ru: "Как часто отправлять журнал, секунд (5–300)",
  },
  audit_ship_lag_sec: {
    en: "Reading delay of the audit log, seconds (30–900): younger events are not shipped, so that late transactions have time to commit",
    ru: "Задержка чтения журнала, секунд (30–900): события моложе не отправляются, чтобы поздние транзакции успели записаться",
  },
  audit_archive_keep_months: {
    en: "How many months the audit archive keeps a month after the month was dropped from the audit log (0–240; 0 — keep the archive forever). When that time has passed, the parts and the manifest of the month are removed from the storage; its row in audit_archive_runs stays (status expired), so the hash chain over months still checks. Months the log still keeps are never removed from the archive, and nothing is removed while observability.audit_archive_mode is off",
    ru: "Сколько месяцев архив аудита хранит месяц после того, как он удалён из журнала аудита (0–240; 0 — хранить архив вечно). Когда это время проходит, части и манифест месяца удаляются из хранилища; его строка в audit_archive_runs остаётся (статус expired), поэтому цепочка хэшей по месяцам по-прежнему проверяется. Месяцы, которые журнал ещё хранит, из архива не удаляются никогда, и ничего не удаляется, пока observability.audit_archive_mode выключен",
  },
  audit_archive_mode: {
    en: "Audit log archive: off — nothing is archived and the log keeps every month; export — every month older than the retention is exported to the storage of closed data (gzip NDJSON parts and a manifest under audit-archive/, with a hash chain over months) and verified by downloading it again, the log keeps the month; export_and_drop — after a verified export the month is detached and dropped from the log, only inside the night window and only after audit shipping has passed it. Without storage for closed data nothing is exported or dropped",
    ru: "Архив журнала аудита: off — ничего не архивируется, журнал хранит каждый месяц; export — каждый месяц старше срока хранения экспортируется в хранилище закрытых данных (части NDJSON с gzip и манифест в audit-archive/, с цепочкой хэшей по месяцам) и проверяется повторным скачиванием, журнал месяц сохраняет; export_and_drop — после проверенного экспорта месяц отсоединяется и удаляется из журнала, только в ночное окно и только после того, как отправка аудита его прошла. Без хранилища закрытых данных ничего не экспортируется и не удаляется",
  },
  audit_open_reads: {
    en: "What happens to a read, search or list of data open to agents when the audit log does not take its event: spool — the event waits in the audit outbox of the control database and the worker moves it to the log once the log is back (marked spooled, with the original time); the request is served. strict — the request is also served while the event is in the outbox, but refused when neither the log nor the outbox took it. Reads of closed data are always refused without an event",
    ru: "Что происходит с чтением, поиском или списком данных, открытых агентам, когда журнал аудита не принимает их событие: spool — событие ждёт в исходящей очереди аудита управляющей базы, а воркер переносит его в журнал, когда журнал снова доступен (с пометкой spooled и исходным временем); запрос обслуживается. strict — запрос обслуживается и пока событие в очереди, но отклоняется, если его не приняли ни журнал, ни очередь. Чтение закрытых данных без события отклоняется всегда",
  },
  audit_retention_months: {
    en: "How many full months the audit log keeps before a month is archived (3–120). Months older than that are exported and, in the mode export_and_drop, removed from the log",
    ru: "Сколько полных месяцев журнал аудита хранит, прежде чем месяц архивируется (3–120). Более старые месяцы экспортируются и в режиме export_and_drop удаляются из журнала",
  },
});
