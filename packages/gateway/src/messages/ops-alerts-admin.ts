// Texts of ops-alerts-admin.ts that people read in the admin panel or the workplace: check details, states and refusals. Rendered in the
// reader's language when shown (stored texts: in the installation language). Setting keys, codes and commands stay as
// written. Entries whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const OPSA = defineMessages("gateway.ops-alerts-admin", {
  signInFromOutsideIsOn: {
    en: "Sign-in from outside is on, but alert e-mails have no recipients: {off}. Set recipients under “Alerts”",
    ru: "Вход извне включён, но у писем-оповещений нет получателей: {off}. Задайте получателей в разделе «Оповещения»",
  },
  alertRecipients: {
    en: "alert recipients: {value}",
    ru: "получатели оповещений: {value}",
  },
  levelPageHighOrMedium: {
    en: "level: page, high or medium",
    ru: "level: page, high или medium",
  },
  theTestAlertCodeWasNot: {
    en: "The test alert code was not found in contracts/edge/audit-codes.json",
    ru: "Код тестового оповещения не найден в contracts/edge/audit-codes.json",
  },
  alertEMailsAreNotBeing: {
    en: "Alert e-mails are not being sent: {off}",
    ru: "Письма-оповещения не отправляются: {off}",
  },
  theJobQueueIsUnavailableTry: {
    en: "The job queue is unavailable. Try again later",
    ru: "Очередь заданий недоступна. Попробуйте позже",
  },
  cursorTheOpaqueStringFromThe: {
    en: "cursor: the opaque string from the previous response (next_cursor)",
    ru: "cursor: непрозрачная строка из предыдущего ответа (next_cursor)",
  },
  noProfile: {
    en: "no profile",
    ru: "без профиля",
  },
});
