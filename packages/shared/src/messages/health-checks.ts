// Texts of shared producers that the health and readiness answers of the gateway show to the administrator: why alert
// mail is not sent, the reranker's state, a check that got no answer in time, the advice for a model address on 0.0.0.0
// and the legacy model gateway's answer. Rendered when the answer is built, in the reader's language. Setting keys,
// labels of checks and numbers stay as written. Entries whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const HEALTH_CHECK = defineMessages("shared.health-checks", {
  /** alertMailOff: both reasons at once (smtp.enabled is off and admin.alert_recipients is empty). */
  alert_mail_off_both: {
    en: "e-mail is disabled (smtp.enabled) and no recipients are set (admin.alert_recipients)",
    ru: "почта выключена (smtp.enabled) и получатели не заданы (admin.alert_recipients)",
  },
  alert_mail_off_mail: {
    en: "mail is disabled (smtp.enabled)",
    ru: "почта выключена (smtp.enabled)",
  },
  alert_mail_off_recipients: {
    en: "no recipients set (admin.alert_recipients)",
    ru: "получатели не заданы (admin.alert_recipients)",
  },
  /** The reranker's line in the models check when its connection is off. */
  reranker_off: {
    en: "reranker is off",
    ru: "реранкер выключен",
  },
  /** {failed} of {calls} reranker calls failed in the last hour; {tpm} — calls refused by the shared token limit. */
  reranker_calls: {
    en: "reranker: {failed}/{calls} calls failed in the last hour; shared token limit: {tpm} (this process)",
    ru: "реранкер: неудачных вызовов за последний час — {failed} из {calls}; общий лимит токенов: {tpm} (в этом процессе)",
  },
  /** The same while the reranker is paused after repeated failures; RRF is the name of the merged order. */
  reranker_calls_paused: {
    en: "reranker: {failed}/{calls} calls failed in the last hour; shared token limit: {tpm}; paused, search uses RRF (this process)",
    ru: "реранкер: неудачных вызовов за последний час — {failed} из {calls}; общий лимит токенов: {tpm}; на паузе, поиск использует RRF (в этом процессе)",
  },
  /** A check that got no answer in time: {label} — the name of the check (already in the reader's language), {ms} — milliseconds. */
  no_response_within: {
    en: "{label}: no response within {ms} ms",
    ru: "{label}: нет ответа за {ms} мс",
  },
  /** Advice for a model address on 0.0.0.0 (all interfaces). */
  this_host_hint: {
    en: "0.0.0.0 is a listening address (all interfaces), not a destination: it is used as 127.0.0.1 here; write 127.0.0.1 or the service name",
    ru: "0.0.0.0 — адрес для приёма соединений (все интерфейсы), а не адрес назначения: здесь он используется как 127.0.0.1; укажите 127.0.0.1 или имя службы",
  },
  /** The legacy model gateway answered its model list with an HTTP error {status}. */
  gateway_responded: {
    en: "gateway responded with {status}",
    ru: "шлюз моделей ответил кодом {status}",
  },
});
