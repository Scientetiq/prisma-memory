import { overlay } from "@memory/shared/i18n-overlay";
import type { MAILA } from "../mail-admin.ts";

export default overlay<typeof MAILA>()({
  enterTheEMailAddressFor: "Introduce la dirección de correo electrónico del mensaje de prueba (to)",
  eMailQueuedCheckTheStatus: "correo en cola: consulta el estado en el historial de correo",
  sendingIsDisabledSmtpEnabledFalse:
    "el envío está desactivado (smtp.enabled = false). El correo seguirá en cola hasta que se active el envío",
  statusMustBeOneOf: "status debe ser uno de estos valores: {STATUSES}",
  kindMustBeOneOf: "kind debe ser uno de estos valores: {MAIL_KINDS}",
  theEMailIdMustBe: "El ID del correo debe ser un UUID",
  youCanOnlyRetryEMail:
    "Solo se pueden reintentar los correos «con error» o «cancelados». El estado de este correo es {status}",
  youCanOnlyCancelQueuedE: "Solo se pueden cancelar los correos en cola. El estado de este correo es {status}",
  waitingForSendingToBeEnabled: "; a la espera de que se active el envío: {waiting}",
  eMailSendingIsDisabledSmtp: "el envío de correo está desactivado (smtp.enabled = false){value}",
  failedInTheLastDayMail: "; con error en el último día: {failed_day} (historial de correo)",
  eMailsHaveBeenWaitingFor:
    "hay correos que esperan desde hace más de una hora: {stuck}. Revisa «Correo (SMTP)» y el worker{tail}",
  mailServerLine: "correo: {host}:{port}{queued}{tail}",
  queuedSuffix: ", en cola: {waiting}",
  smtp_test_recipient:
    "Los correos de prueba solo pueden enviarse a tu dirección de correo electrónico, a la de la administración de la memoria (smtp.admin_email) o a quienes reciben alertas (admin.alert_recipients)",
});
