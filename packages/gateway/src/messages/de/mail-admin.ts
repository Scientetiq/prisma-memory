// German texts of the mail log and queue in the admin panel (table ../mail-admin.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { MAILA } from "../mail-admin.ts";

export default overlay<typeof MAILA>()({
  enterTheEMailAddressFor: "Geben Sie die E-Mail-Adresse für die Testnachricht an (to)",
  eMailQueuedCheckTheStatus: "E-Mail eingereiht: Den Status sehen Sie im Protokoll unter „E-Mail“",
  sendingIsDisabledSmtpEnabledFalse:
    "Der Versand ist ausgeschaltet (smtp.enabled = false). Die E-Mail bleibt in der Warteschlange, bis der Versand eingeschaltet wird",
  statusMustBeOneOf: "status muss einer der Werte {STATUSES} sein",
  kindMustBeOneOf: "kind muss einer der Werte {MAIL_KINDS} sein",
  theEMailIdMustBe: "Die ID der E-Mail muss eine UUID sein",
  youCanOnlyRetryEMail:
    "Nur E-Mails mit dem Status „Fehlgeschlagen“ oder „Abgebrochen“ können erneut gesendet werden. Der Status dieser E-Mail ist {status}",
  youCanOnlyCancelQueuedE:
    "Nur E-Mails in der Warteschlange können abgebrochen werden. Der Status dieser E-Mail ist {status}",
  waitingForSendingToBeEnabled: "; warten auf das Einschalten des Versands: {waiting}",
  eMailSendingIsDisabledSmtp: "der E-Mail-Versand ist ausgeschaltet (smtp.enabled = false){value}",
  failedInTheLastDayMail: "; fehlgeschlagen in den letzten 24 Stunden: {failed_day} (Protokoll „E-Mail“)",
  eMailsHaveBeenWaitingFor:
    "E-Mails warten seit über einer Stunde: {stuck}. Prüfen Sie „E-Mail (SMTP)“ und den Worker{tail}",
  mailServerLine: "E-Mail: {host}:{port}{queued}{tail}",
  queuedSuffix: ", in der Warteschlange: {waiting}",
  smtp_test_recipient: "Test-E-Mails können nur an Ihre eigene E-Mail-Adresse, die Adresse der Memory-Administration (smtp.admin_email) oder an Alarm-Empfänger (admin.alert_recipients) gehen",
});
