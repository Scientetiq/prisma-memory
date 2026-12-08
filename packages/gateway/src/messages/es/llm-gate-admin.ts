import { overlay } from "@memory/shared/i18n-overlay";
import type { LLMG } from "../llm-gate-admin.ts";

export default overlay<typeof LLMG>()({
  modelConfigurationIsNotUsable: "la configuración del modelo no se puede usar: {modelConfigurationText}",
  noRecordWaits: "ningún registro espera",
  recordWaits: "1 registro espera",
  recordsWait: "{pending} registros esperan",
  aiIsOffForAModel: "la IA está desactivada: {value} un modelo",
  modelBudgetExhaustedUntilTheBudget:
    "presupuesto del modelo agotado: {value} hasta que se amplíe el presupuesto o empiece el período siguiente",
  recordsWait2: "{blocked} registros esperan",
  forAPermittedModel: "{detail}; {value} un modelo permitido",
  theModelIsUnavailableWithThe:
    "el modelo no está disponible con la configuración actual: revisa la dirección de la puerta de enlace, la clave y el nombre del modelo",
  respondsTooSlowly: "responde demasiado despacio",
  isBusy: "está ocupado",
  theModelCallsArePausedUntil: "el modelo {value}: las llamadas están en pausa hasta las {hhmm}",
  theModelHasAnsweredWithAn:
    "el modelo ha respondido con un error {answered_error_streak} veces seguidas: consulta la lista de registros sin procesar",
  oneDay: "un día",
  modelRequestsHaveBeenWaitingMore: "las peticiones al modelo esperan desde hace más de {value}: {forModel}",
  nightJobsHaveBeenWaitingMore:
    "las tareas nocturnas esperan desde hace más de {span} por el límite nocturno del modelo. El resto se ejecutará en las noches siguientes. Esperan al modelo: {forModel}",
  setByAnAdministrator: "por decisión de la administración",
  aCheckIsRunning: "hay una comprobación en curso",
  theModelIsReservedForDeveloper: "el modelo está reservado para las pruebas del equipo de desarrollo",
  pausedUntil: "en pausa hasta las {hhmm}: {why}",
  modelDisabledUsingCannedResponses: "modelo desactivado: se usan respuestas predefinidas",
  theModelRequiresATestLease: "el modelo requiere una reserva de pruebas: la reserva vence a las {hhmm}",
  theModelRequiresATestLease2: "el modelo requiere una reserva de pruebas: no hay ninguna reserva activa",
  waitingForTheModel: "esperan al modelo: {forModel}",
  theModelIsWorking: "el modelo funciona",
  theRequestBodyIsNotJson: "El cuerpo de la petición no es JSON",
  theRequestBodyMustBeA: "El cuerpo de la petición debe ser un objeto JSON",
  ownerMustBeToCharactersLatin:
    "owner debe tener de 1 a 80 caracteres: letras latinas, dígitos y . _ : @ -",
  pauseDurationTtlSecMustBe: "La duración de la pausa (ttl_sec) debe ser un número entero de 30 segundos a 4 horas",
  pauseReasonReasonMustBeFloor:
    "El motivo de la pausa (reason) debe ser floor (cola de pruebas), test (prueba) o admin (administración)",
  explanationNoteMustBeAString: "La explicación (note) debe ser un texto de hasta 120 caracteres",
  leaseDurationTtlSecMustBe: "La duración de la reserva (ttl_sec) debe ser un número entero de 10 segundos a 2 minutos",
  registrationDurationTtlSecMustBe:
    "La duración del registro (ttl_sec) debe ser un número entero de 15 segundos a 5 minutos",
  hoursSpan: "{hours} h",
  minutesSpan: "{minutes} min",
  recordsWaitCount: { one: "{count} registro espera", other: "{count} registros esperan" },
  theModelHasAnsweredWithAnCount: { one: "el modelo ha respondido con un error {count} vez seguida: consulta la lista de registros sin procesar", other: "el modelo ha respondido con un error {count} veces seguidas: consulta la lista de registros sin procesar" },
});
