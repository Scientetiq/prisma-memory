import { overlay } from "@memory/shared/i18n-overlay";
import type { APPROVALS } from "../approvals.ts";

export default overlay<typeof APPROVALS>()({
  needsSession:
    "La acción requiere una segunda firma de otra persona de la administración o de la auditoría de seguridad. Inicia sesión en el panel de administración con tu propia sesión",
  notAPerson:
    "Firma la solicitud con tu propia sesión. La cuenta compartida admin@local no puede firmar solicitudes",
  requiresPerson:
    "Envía la solicitud de segunda firma con tu propia sesión. Inicia sesión en el panel de administración con la cuenta de la empresa. La cuenta compartida admin@local no puede enviar solicitudes",
  noRequester:
    "Una persona debe enviar la solicitud antes de que se pueda firmar. Pídele que la envíe de nuevo con su propia sesión",
  subjectSelf: "Otra persona debe firmar una solicitud para una acción que te afecta",
  approverGone:
    "La persona que firmó ya no tiene el rol necesario o está inactiva. Consigue una firma nueva",
  toolSession: "Las sesiones de herramientas no pueden firmar ni ejecutar solicitudes",
  notRequester: "Solo la persona que envió la solicitud puede ejecutarla o cancelarla",
  notExecuted: "No se pudo ejecutar la solicitud",
  stateInvalid: "state debe ser pending, approved, executed, rejected, expired o cancelled",
  subjectParam:
    "El parámetro de ruta {param} debe ser un identificador (uuid) para vincular la solicitud",
});
