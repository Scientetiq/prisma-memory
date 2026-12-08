import { overlay } from "../../i18n-overlay.ts";
import type { MORNING_NOTE } from "../morning-note.ts";

export default overlay<typeof MORNING_NOTE>()({
  subjectMeetings: {
    one: "{product}: tu resumen de la mañana — {count} reunión resumida",
    other: "{product}: tu resumen de la mañana — {count} reuniones resumidas",
  },
  subjectDocuments: {
    one: "{product}: tu resumen de la mañana — {count} documento procesado",
    other: "{product}: tu resumen de la mañana — {count} documentos procesados",
  },
  subjectFailed: {
    one: "{product}: tu resumen de la mañana — {count} documento no se pudo procesar",
    other: "{product}: tu resumen de la mañana — {count} documentos no se pudieron procesar",
  },
  subjectWaiting: {
    one: "{product}: tu resumen de la mañana — {count} asunto pendiente de ti",
    other: "{product}: tu resumen de la mañana — {count} asuntos pendientes de ti",
  },
  greetingName: "Buenos días, {name}.",
  greetingPlain: "Buenos días.",
  since: "Desde el {weekday} a las {time}:",
  meetings: { one: "{count} reunión resumida", other: "{count} reuniones resumidas" },
  eventsDecision: { one: "{count} decisión", other: "{count} decisiones" },
  eventsAction: { one: "{count} tarea", other: "{count} tareas" },
  eventsQuestionRisk: {
    one: "{count} pregunta abierta o riesgo",
    other: "{count} preguntas abiertas y riesgos",
  },
  eventsFact: { one: "{count} dato", other: "{count} datos" },
  documentsProcessed: { one: "{count} documento procesado", other: "{count} documentos procesados" },
  documentsFailed: {
    one: "{count} documento no se pudo procesar",
    other: "{count} documentos no se pudieron procesar",
  },
  waiting: "Pendiente de ti: {list}",
  waitingPlans: { one: "{count} cambio por lotes por aplicar", other: "{count} cambios por lotes por aplicar" },
  waitingDeletion: {
    one: "{count} solicitud para eliminar tu reunión",
    other: "{count} solicitudes para eliminar tus reuniones",
  },
  waitingHeld: {
    one: "{count} registro oculto por la comprobación de secretos",
    other: "{count} registros ocultos por la comprobación de secretos",
  },
  waitingKeys: {
    one: "{count} clave de agente a punto de caducar",
    other: "{count} claves de agente a punto de caducar",
  },
  lineLink: "- {text} — {url}",
  linePlain: "- {text}",
  footer: "Los títulos y el texto no se incluyen en este correo.",
  offLink: "Desactivar el resumen: {url} (tarjeta «Resumen de la mañana»).",
  offPlain: "Desactivar el resumen en el portal: tarjeta «Resumen de la mañana» en «Visión general».",
  weekdaySince1: "lunes",
  weekdaySince2: "martes",
  weekdaySince3: "miércoles",
  weekdaySince4: "jueves",
  weekdaySince5: "viernes",
  weekdaySince6: "sábado",
  weekdaySince7: "domingo",
});
