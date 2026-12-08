// Texts of the storage checks of the health answer (gateway storage.ts: the bucket check `storage` and the isolation
// check `storage_isolation`), as the overview of the admin panel shows them. Rendered when the state is computed, in the
// reader's language (the health cache keeps one state per language); a proven violation is kept as a function that
// renders again. Bucket names, addresses, setting keys and error codes stay as written. Entries whose ru equals en are
// not translated yet.
import { defineMessages } from "./define.ts";

export const STORAGE_CHECK = defineMessages("gateway.storage-check", {
  /** The bucket check, the open class has no complete storage settings. */
  open_not_configured: {
    en: "the storage of class open is not configured",
    ru: "хранилище открытого класса не настроено",
  },
  /** The same for the closed class. */
  closed_not_configured: {
    en: "the storage of class closed is not configured",
    ru: "хранилище закрытого класса не настроено",
  },
  /** The open class's bucket does not answer: {at} — the address (scheme, host, port). */
  open_unavailable: {
    en: "the bucket of class open is unavailable ({at})",
    ru: "бакет открытого класса недоступен ({at})",
  },
  /** The same for the closed class. */
  closed_unavailable: {
    en: "the bucket of class closed is unavailable ({at})",
    ru: "бакет закрытого класса недоступен ({at})",
  },
  /** A proven violation: {bucket} — the bucket name, {at} — its address. */
  one_bucket: {
    en: "storage isolation is broken: both classes store their originals in one bucket \"{bucket}\" at {at}; give the closed class its own bucket and key pair. Memory requests are refused until this is fixed.",
    ru: "разделение хранилища нарушено: оба класса хранят оригиналы в одном бакете «{bucket}» по адресу {at}; задайте закрытому классу собственный бакет и пару ключей. Запросы к памяти отклоняются, пока это не исправлено.",
  },
  /** A proven violation: {at} — the address; {fix} — the entry fix. */
  one_key_pair: {
    en: "storage isolation is broken: both classes use one key pair at {at}; {fix}",
    ru: "разделение хранилища нарушено: оба класса используют одну пару ключей по адресу {at}; {fix}",
  },
  /** What to do about a violation; the setting keys stay as written. */
  fix: {
    en: "each class needs its own key pair that reaches only its own bucket (storage.access_key_open, storage.access_key_closed). Memory requests are refused until this is fixed.",
    ru: "каждому классу нужна своя пара ключей, которая открывает только его бакет (storage.access_key_open, storage.access_key_closed). Запросы к памяти отклоняются, пока это не исправлено.",
  },
  /** A proven violation by the probes: {what} — reaches_open or reaches_closed, joined by “; ”; {fix} — the entry fix. */
  broken: {
    en: "storage isolation is broken: {what}; {fix}",
    ru: "разделение хранилища нарушено: {what}; {fix}",
  },
  /** The open class's key was accepted on the closed bucket {bucket} at {at}; {probes} — the accepted probes, joined by “, ”. */
  reaches_closed: {
    en: "the open class's key reaches the closed bucket \"{bucket}\" at {at} ({probes})",
    ru: "ключ открытого класса принимается закрытым бакетом «{bucket}» по адресу {at} ({probes})",
  },
  /** The closed class's key was accepted on the open bucket. */
  reaches_open: {
    en: "the closed class's key reaches the open bucket \"{bucket}\" at {at} ({probes})",
    ru: "ключ закрытого класса принимается открытым бакетом «{bucket}» по адресу {at} ({probes})",
  },
  /** No clear answer: {list} — unclear_closed or unclear_open, joined by “; ”. */
  unclear: {
    en: "storage isolation could not be checked: {list}. It is checked again with the next health check.",
    ru: "разделение хранилища не удалось проверить: {list}. Оно проверится снова при следующей проверке состояния.",
  },
  /** The open class's key at the closed bucket: {answers} — “probe: reason”, joined by “, ”. */
  unclear_closed: {
    en: "the open class's key at the closed bucket \"{bucket}\" ({at}) — {answers}",
    ru: "ключ открытого класса на закрытом бакете «{bucket}» ({at}) — {answers}",
  },
  /** The closed class's key at the open bucket. */
  unclear_open: {
    en: "the closed class's key at the open bucket \"{bucket}\" ({at}) — {answers}",
    ru: "ключ закрытого класса на открытом бакете «{bucket}» ({at}) — {answers}",
  },
  /** The check itself failed: {reason} — an error code or one of the reasons below. */
  unclear_failed: {
    en: "storage isolation could not be checked: {reason}",
    ru: "разделение хранилища не удалось проверить: {reason}",
  },
  /** An earlier proven violation stays: {earlier} — its text. */
  violation_stands: {
    en: "{earlier} The last check got no clear answer; the violation proven earlier stands until a check proves isolation or the storage settings change.",
    ru: "{earlier} Последняя проверка не дала ясного ответа; ранее доказанное нарушение остаётся в силе, пока проверка не докажет разделение или не изменятся настройки хранилища.",
  },
  /** Isolation proven: every probe of both directions was refused; the probe names and the prefix stay as written. */
  ok: {
    en: "the open bucket refuses the closed class's key and the closed bucket refuses the open class's key (bucket check, listing, read, write, delete of probe keys under isolation-probe/; a grant a bucket policy limits to other key prefixes is not seen by these probes)",
    ru: "открытый бакет отклоняет ключ закрытого класса, а закрытый бакет — ключ открытого (проверка бакета, просмотр списка, чтение, запись и удаление пробных ключей под isolation-probe/; доступ, который политика бакета ограничивает другими префиксами ключей, этими пробами не виден)",
  },
  /** The probe names, as the list of accepted or unclear probes shows them. */
  probe_bucket_check: {
    en: "bucket check",
    ru: "проверка бакета",
  },
  probe_listing: {
    en: "listing",
    ru: "просмотр списка",
  },
  probe_read: {
    en: "read",
    ru: "чтение",
  },
  probe_write: {
    en: "write",
    ru: "запись",
  },
  probe_delete: {
    en: "delete",
    ru: "удаление",
  },
  /** A probe without an answer: {sec} — seconds. */
  reason_no_answer: {
    en: "no answer within {sec} s",
    ru: "нет ответа за {sec} с",
  },
  /** The server's error code is not of the usual form. */
  reason_unrecognised_code: {
    en: "an unrecognised error code",
    ru: "нераспознанный код ошибки",
  },
  /** An error without a code. */
  reason_no_code: {
    en: "an error without a code",
    ru: "ошибка без кода",
  },
  /** The probe object of the bucket could not be confirmed or written: {why} — a reason or a code. */
  reason_probe_object: {
    en: "the probe object could not be confirmed or written with the bucket's own key ({why})",
    ru: "пробный объект не удалось подтвердить или записать собственным ключом бакета ({why})",
  },
  /** An address in the storage settings that does not parse. */
  address_unparsed: {
    en: "an address that does not parse",
    ru: "адрес, который не разбирается",
  },
});
