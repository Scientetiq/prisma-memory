import { overlay } from "@memory/shared/i18n-overlay";
import type { OPSA } from "../ops-alerts-admin.ts";

export default overlay<typeof OPSA>()({
  signInFromOutsideIsOn:
    "El inicio de sesión desde fuera está activado, pero los correos de alerta no tienen destinatarios: {off}. Indica los destinatarios en «Alertas»",
  alertRecipients: "destinatarios de las alertas: {value}",
  levelPageHighOrMedium: "level: page, high o medium",
  theTestAlertCodeWasNot: "No se encontró el código de la alerta de prueba en contracts/edge/audit-codes.json",
  alertEMailsAreNotBeing: "No se envían los correos de alerta: {off}",
  theJobQueueIsUnavailableTry: "La cola de tareas no está disponible. Inténtalo de nuevo más tarde",
  cursorTheOpaqueStringFromThe: "cursor: el texto opaco de la respuesta anterior (next_cursor)",
  noProfile: "sin perfil",
});
