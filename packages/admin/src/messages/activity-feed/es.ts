// The activity feed in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const text: Messages<typeof en.text> = {
  highlights: "Lo destacado",
  agents: "Agentes",
  me: "Yo",
  all: "Todo",
  records: "Registros",
  search: "Búsqueda",
  deletions: "Eliminaciones",
  errors: "Errores",
  yourAgent: "Tu agente",
  you: "Tú",
  onYourBehalf: "en tu nombre",
  administratorInViewAsMode: "Administración en modo «Ver como»",
  actorService: "Servicio",
  actorMemory: "Memoria",
  actorAdministrator: "Administración",
  actorOrgCurator: "Curaduría de Conocimiento de la empresa",
  actorColleague: "Colega",
  actorMeetingParticipant: "Participante en la reunión",
  actorSpaceOwner: "Titular del espacio",
  actorSpaceMember: "Integrante del espacio",
  actorColleagueProposal: "Colega (sugerencia)",
  and: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} y ${value1}`,
  fileSavedAgentsCannotSeeIt: (value0: string | number | null | undefined): string => `archivo guardado. Aún no es visible para los agentes: la comprobación previa a la apertura detectó ${value0}`,
  record: "registro",
  untitled: "sin título",
  agentRequest: "petición de agente",
  workspaceAction: "acción en el portal",
  serviceRequest: "petición de servicio",
  shown: (value0: string | number | null | undefined): string => `se muestran: ${value0}`,
  actionsRows: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `acciones: ${value0}, filas: ${value1}`,
  inOneMinute: "en un minuto",
  moreRecords: (n: number): string => `y ${n} ${pluralOf("es", n, { one: "registro", other: "registros" })} más`,
  goneRecords: (n: number): string => n === 1 ? "registro no disponible o eliminado" : `${n} registros no disponibles o eliminados`,
  minutesSpan: (n: number): string => `en ${n} ${pluralOf("es", n, { one: "minuto", other: "minutos" })}`,
  hoursSpan: (n: number): string => `en ${n} ${pluralOf("es", n, { one: "hora", other: "horas" })}`,
  daysSpan: (n: number): string => `en ${n} ${pluralOf("es", n, { one: "día", other: "días" })}`,
  repeats: (n: number, span: string): string => `${n} ${pluralOf("es", n, { one: "vez", other: "veces" })} ${span}`,
};

export const FEED_EVENT: Messages<typeof en.FEED_EVENT> = {
  read: "lectura", search: "búsqueda", list: "consulta de una lista", write: "guardado", promote: "traslado entre espacios",
  open: "mostrado a los agentes", forget: "eliminado", extended_key_use: "registro cerrado leído por un agente con acceso ampliado",
  t1_fallback: "respuesta con algunas comprobaciones omitidas", confirmation: "confirmación", admin: "gestión de claves e inicios de sesión", processing: "procesamiento en la memoria",
  auth_failure: "petición rechazada: la clave no se aceptó", rate_limited: "petición rechazada: frecuencia excesiva", class_move: "cambio de acceso", purge: "limpieza", directory: "búsqueda de colegas",
  external: "acceso externo",
};

export const REFUSED_TOOL_PLAIN: Messages<typeof en.REFUSED_TOOL_PLAIN> = {
  memory_search: "búsqueda", memory_read: "lectura de un registro", memory_list: "consulta de una lista", memory_me: "tu perfil",
  memory_remember: "guardado de un registro", memory_upload: "subida de un archivo", memory_meeting_upload: "subida de una reunión",
  memory_process_now: "procesamiento de un registro", memory_space_create: "creación de un proyecto", memory_project_create: "creación de un espacio de proyecto", memory_space_add_member: "invitación a una persona",
  memory_space_remove_member: "retirada de acceso a una persona", memory_promote: "traslado de un registro", memory_open: "mostrar un registro a los agentes",
  memory_close: "ocultar un registro a los agentes", memory_delete: "eliminación de un registro", memory_correct: "corrección de un registro",
  memory_plan: "cambio masivo", memory_apply: "cambio masivo",
};
