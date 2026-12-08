// The workspace meetings page in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const pageText: Messages<typeof en.pageText> = {
  meetingsWithMe: "Reuniones en las que participo",
  requestsToDeleteYourMeetings: "Solicitudes para eliminar tus reuniones",
  aParticipantAskedToDeleteA: "Una persona que figura como participante ha solicitado eliminar una reunión. Si no asistió, retírala de la lista de participantes para conservar la reunión. En la página de la reunión, «Eliminar registro» la mueve a la papelera. Con «Conservar reunión», la persona que hizo la solicitud verá tu respuesta y la administración de la memoria tomará la decisión final.",
  untitled: "(sin título)",
  requestedBy: (value0: string | number | null | undefined): string => `Solicitud de ${value0}`,
  removeFromParticipants: (value0: string | number | null | undefined): string => `Quitar a ${value0} de la lista de participantes`,
  yourDeletionRequests: "Tus solicitudes de eliminación",
  theMeetingOrganiserOrMemoryAdministrator: "Quien organiza la reunión o la administración de la memoria pueden eliminarla. Las reuniones eliminadas desaparecen de esta lista.",
  organiser: (value0: string | number | null | undefined): string => `organizada por ${value0}`,
  theAdministratorKeptTheMeeting: "la administración conservó la reunión",
  theOrganiserKeptItTheAdministrator: "La persona organizadora conservó la reunión. La administración decidirá",
  awaitingADecision: "pendiente de decisión",
  meetingsForThisProject: "Reuniones del proyecto",
  meetings: "Reuniones",
  project: "Proyecto: {value0}",
  projectNotFoundAmongYourSpaces: "No se encontró el proyecto entre tus espacios",
  showAllMeetings: "Mostrar todas las reuniones",
  meetingsWhoseDecisionsWereHandedOver: "Incluye reuniones cuyas decisiones se transfirieron a este proyecto y reuniones que quien las organizó vinculó al proyecto.",
  whichMeetingsToShow: "Qué reuniones mostrar",
  meetingList: "lista de reuniones",
  backToTheStartOfThe: "Volver al inicio de la lista",
  searchMemory: "Buscar en la memoria",
};
