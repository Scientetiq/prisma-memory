// Texts of mail-admin.ts that people read in the admin panel or the workplace: check details, states and refusals. Rendered in the
// reader's language when shown (stored texts: in the installation language). Setting keys, codes and commands stay as
// written. Entries whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const MAILA = defineMessages("gateway.mail-admin", {
  enterTheEMailAddressFor: {
    en: "Enter the e-mail address for the test message (to)",
    ru: "Введите адрес почты для тестового письма (to)",
  },
  eMailQueuedCheckTheStatus: {
    en: "e-mail queued: check the status in the “Mail” log",
    ru: "письмо поставлено в очередь: статус смотрите в журнале «Почта»",
  },
  sendingIsDisabledSmtpEnabledFalse: {
    en: "sending is disabled (smtp.enabled = false). The e-mail will stay queued until sending is enabled",
    ru: "отправка выключена (smtp.enabled = false). Письмо останется в очереди, пока отправку не включат",
  },
  statusMustBeOneOf: {
    en: "status must be one of {STATUSES}",
    ru: "status — одно из: {STATUSES}",
  },
  kindMustBeOneOf: {
    en: "kind must be one of {MAIL_KINDS}",
    ru: "kind — одно из: {MAIL_KINDS}",
  },
  theEMailIdMustBe: {
    en: "The e-mail id must be a UUID",
    ru: "Идентификатор письма должен быть UUID",
  },
  youCanOnlyRetryEMail: {
    en: "You can only retry e-mail marked “Failed” or “Canceled”. This e-mail’s status is {status}",
    ru: "Повторить можно только письмо со статусом «ошибка» или «отменено». Статус этого письма — {status}",
  },
  youCanOnlyCancelQueuedE: {
    en: "You can only cancel queued e-mail. This e-mail’s status is {status}",
    ru: "Отменить можно только письмо в очереди. Статус этого письма — {status}",
  },
  waitingForSendingToBeEnabled: {
    en: "; waiting for sending to be enabled: {waiting}",
    ru: "; ждут включения отправки: {waiting}",
  },
  eMailSendingIsDisabledSmtp: {
    en: "e-mail sending is disabled (smtp.enabled = false){value}",
    ru: "отправка писем выключена (smtp.enabled = false){value}",
  },
  failedInTheLastDayMail: {
    en: "; failed in the last day: {failed_day} (“Mail” log)",
    ru: "; не отправлено за последние сутки: {failed_day} (журнал «Почта»)",
  },
  eMailsHaveBeenWaitingFor: {
    en: "e-mails have been waiting for over an hour: {stuck}. Check “Mail (SMTP)” and the worker{tail}",
    ru: "письма ждут больше часа: {stuck}. Проверьте «Почта (SMTP)» и обработчик очереди{tail}",
  },
  mailServerLine: {
    en: "e-mail: {host}:{port}{queued}{tail}",
    ru: "почта: {host}:{port}{queued}{tail}",
  },
  queuedSuffix: {
    en: ", queued: {waiting}",
    ru: ", в очереди: {waiting}",
  },
  smtp_test_recipient: {
    en: "Test e-mails can only go to your e-mail address, the memory administrator’s address (smtp.admin_email) or alert recipients (admin.alert_recipients)",
    ru: "Тестовые письма можно отправлять только на ваш адрес, адрес администратора памяти (smtp.admin_email) или получателям оповещений (admin.alert_recipients)",
  },
});
