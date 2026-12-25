// Spanish texts of ../record-frame.ts: the headings and lines of a meeting summary and the labels of its cards, written
// around the content when Spanish is the language chosen for the record. {label}, {value} and {path} stay as written.
import { overlay } from "../../i18n-overlay.ts";
import type { RECORD_FRAME } from "../record-frame.ts";

export default overlay<typeof RECORD_FRAME>()({
  labelled: "{label}: {value}",
  summary: "Resumen",
  meeting: "Reunión",
  outcome: "Resultado",
  topics: "Temas tratados",
  decisions: "Decisiones",
  actions: "Tareas y acuerdos",
  questions: "Preguntas y riesgos pendientes",
  mentions: "Empresas, proyectos y documentos mencionados",
  notes: "Notas sobre la fuente",
  nothing: "nada registrado",
  dueInline: "plazo",
  mentionCompany: "empresas",
  mentionDeal: "operaciones comerciales",
  mentionPerson: "personas",
  mentionProject: "proyectos",
  mentionDocument: "documentos",
  mentionOther: "otros",
  kindDecision: "Decisión",
  kindAction: "Tarea",
  kindQuestionRisk: "Pregunta / riesgo",
  kindFact: "Hecho",
  rationale: "Justificación",
  alternatives: "Alternativas descartadas",
  due: "Plazo",
  participants: "Participantes",
  whoDecided: "Quién decidió",
  whoDoesIt: "Quién se encarga",
  whoSaidIt: "Quién lo dijo",
  sourceLine: "Fuente: transcripción `{path}`; las marcas de tiempo enlazan con sus fragmentos.",
});
