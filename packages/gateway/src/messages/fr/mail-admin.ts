// French (fr) texts of ../mail-admin.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { MAILA } from "../mail-admin.ts";

export default overlay<typeof MAILA>()({
  enterTheEMailAddressFor: "Saisissez l’adresse e-mail du message de test (to)",
  eMailQueuedCheckTheStatus: "e-mail mis en file d’attente : consultez son statut dans le « Journal des e-mails »",
  sendingIsDisabledSmtpEnabledFalse: "l’envoi est désactivé (smtp.enabled = false). L’e-mail restera en file d’attente jusqu’à l’activation de l’envoi",
  statusMustBeOneOf: "status doit être l’une des valeurs suivantes : {STATUSES}",
  kindMustBeOneOf: "kind doit être l’une des valeurs suivantes : {MAIL_KINDS}",
  theEMailIdMustBe: "L’identifiant de l’e-mail doit être un UUID",
  youCanOnlyRetryEMail: "Seuls les e-mails au statut « Échec » ou « Annulé » peuvent être relancés. Le statut de cet e-mail est {status}",
  youCanOnlyCancelQueuedE: "Seuls les e-mails en file d’attente peuvent être annulés. Le statut de cet e-mail est {status}",
  waitingForSendingToBeEnabled: " ; en attente de l’activation de l’envoi : {waiting}",
  eMailSendingIsDisabledSmtp: "l’envoi des e-mails est désactivé (smtp.enabled = false){value}",
  failedInTheLastDayMail: " ; en échec depuis hier : {failed_day} (« Journal des e-mails »)",
  eMailsHaveBeenWaitingFor: "des e-mails attendent depuis plus d’une heure : {stuck}. Vérifiez « E-mail (SMTP) » et le worker{tail}",
  mailServerLine: "e-mail : {host}:{port}{queued}{tail}",
  queuedSuffix: ", en file d’attente : {waiting}",
  smtp_test_recipient: "Les e-mails de test ne peuvent être envoyés qu’à votre adresse e-mail, à celle de l’administrateur de la mémoire (smtp.admin_email) ou aux destinataires des alertes (admin.alert_recipients)",
});
