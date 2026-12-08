// MCP messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  keyNotAccepted: "Clave rechazada",
  theInstanceIsNotServingRequests: "La instancia rechaza peticiones por seguridad",
  requestLimitExceeded: "Se ha superado el límite de peticiones",
  gatewayReturnedHttpError: (value0: string | number | null | undefined): string => `La puerta de enlace devolvió el error HTTP ${value0}`,
  mcpProtocolError: "Error de protocolo MCP",
  gatewayResponseIsMissingResult: "Falta el campo «result» en la respuesta de la puerta de enlace",
  toolReturnedAnError: "La herramienta devolvió un error",
  since: (value0: string | number | null | undefined): string => ` desde ${value0}`,
  thisSpaceIsArchivedItIs: (value0: string | number | null | undefined): string => `Este espacio está archivado${value0} y es de solo lectura. No puedes añadir registros, moverlos a este espacio o sacarlos de él, mostrarlos a los agentes ni restaurarlos desde la papelera. La persona titular del espacio o la administración de la memoria pueden restaurarlo desde el archivo.`,
  s: (value0: string | number | null | undefined): string => `${value0} s`,
  aFewSeconds: "unos segundos",
  memoryIsBusyWithTooMany: (value0: string | number | null | undefined): string => `La memoria está atendiendo demasiadas peticiones. Inténtalo de nuevo en ${value0}.`,
  memoryIsUnavailableTryAgainIn: "La memoria no está disponible. Inténtalo de nuevo en unos minutos. Si el problema continúa, consulta con la administración de la memoria.",
  waitSAndTryAgain: (value0: string | number | null | undefined): string => `espera ${value0} s e inténtalo de nuevo`,
  waitAMomentAndTryAgain: "espera un momento e inténtalo de nuevo",
  tooFrequent: (value0: string | number | null | undefined): string => `Demasiadas peticiones: ${value0}.`,
  thisIsAClosedRecordOnly: "Este es un registro cerrado. Solo las personas con acceso pueden leerlo aquí en el portal. Los agentes de IA no pueden verlo. Si es tu registro, puedes mostrarlo a los agentes desde su página.",
  theRecordSectionOrSpaceWas: "No se encontró el registro, la sección o el espacio, o no tienes acceso.",
  memoryIsNotRespondingTryAgain: "La memoria no responde. Inténtalo de nuevo en unos minutos.",
  theConnectionToMemoryWasInterrupted: "Se interrumpió la conexión con la memoria y no se pudo confirmar si se guardó el contenido. Revisa la lista antes de intentarlo de nuevo.",
  theConnectionToMemoryWasInterrupted2: "Se interrumpió la conexión con la memoria y no se pudo confirmar si se guardó el contenido. Revisa la lista antes de intentarlo de nuevo. Si vuelves a enviar el mismo texto, no se creará un duplicado.",
  thisActionIsUnavailableToYou: "Esta acción no está disponible para ti.",
  checkTheInformationYouEntered: "Revisa los datos que has introducido.",
  memoryReturnedAnErrorTryAgain: "La memoria devolvió un error. Inténtalo de nuevo. Si el problema continúa, consulta con la administración de la memoria.",
  cannotShowToAgents: (value0: string | number | null | undefined): string => `No se puede mostrar a los agentes: ${value0}`,
  theRecordWasNotAcceptedAs: "El registro no se aceptó como abierto porque parece contener información que no debe mostrarse a los agentes.",
  tooMuchData: (value0: string | number | null | undefined): string => `Demasiados datos: ${value0}`,
  theOperationIsStillRunning: (value0: string | number | null | undefined): string => `La operación sigue en curso: ${value0}`,
};
