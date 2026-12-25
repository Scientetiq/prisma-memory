import { overlay } from "../../i18n-overlay.ts";
import type { SP_LLM } from "../setting-problems-llm.ts";

export default overlay<typeof SP_LLM>()({
  noMoreThanOneRequestTo:
    "no más de una petición al modelo a la vez; no se guarda un valor con otro número u otro campo",
  expectedASetOfValues: "se esperaba un conjunto de valores",
  theSettingContainsUnexpectedFieldsRemove:
    "el ajuste contiene campos no esperados. Quítalos",
  pauseWhenTheModelIsBusy:
    "pausa cuando el modelo está ocupado: un número entero de segundos, de 10 segundos a una hora",
  maximumPauseWhenTheModelIs:
    "pausa máxima cuando el modelo está ocupado: al menos igual que la pausa inicial y hasta 6 horas",
  consecutiveSlowResponsesBeforePausing1:
    "respuestas lentas consecutivas antes de hacer una pausa: de 1 a 20",
  waitAfterAnInterruptedRequest0:
    "espera tras una petición interrumpida: de 0 a 15 minutos, indicada en segundos",
  requestCompletionTimeAllowedAtShutdown:
    "tiempo para terminar una petición al apagar: de 0 a 25 segundos",
  timeBeforeAnAlertForA: "tiempo antes de una alerta por espera prolongada: de 1 a 168 horas",
  pauseBeforeRetryingAWholeNumber:
    "pausa antes de reintentar: un número entero de segundos, de 5 segundos a una hora",
  maximumPauseBeforeRetryingAtLeast:
    "pausa máxima antes de reintentar: al menos igual que la pausa inicial y hasta 6 horas",
  daytimeWaitBeforeDeferringAMeeting:
    "espera diurna antes de aplazar una reunión a la cola nocturna: de 0 a 1440 minutos",
  consecutiveSlowResponsesBeforeARecord:
    "respuestas lentas consecutivas antes de que un registro tarde demasiado: de 2 a 20",
  provideARecordTitleSubstringOf:
    "indica un fragmento del título del registro de 8 a 200 caracteres. Solo se puede pedir un fallo para tus propios registros de prueba",
  alwaysBusyYesOrNo: "«siempre ocupado»: sí o no",
  numberOfBusyResponses0To: "número de respuestas «ocupado»: de 0 a 20",
  faultTypeBusyUnavailableNetworkInterruption:
    "tipo de fallo: ocupado, no disponible, interrupción de red, tiempo de espera agotado, error de puerta de enlace, clave rechazada o modelo desconocido",
  aConfigurationFaultKeyOrModel:
    "un fallo de configuración (clave o nombre de modelo) solo se puede establecer en «always». No cambia el número de intentos",
  timeToHoldTheModel0:
    "tiempo de retención del modelo: de 0 a 60 segundos, indicado en milisegundos",
  cannedResponseYesOrNo: "«respuesta predefinida»: sí o no",
  cannedResponsesAndModelHoldsAre:
    "las respuestas predefinidas y las retenciones del modelo solo se permiten en una instalación de prueba",
});
