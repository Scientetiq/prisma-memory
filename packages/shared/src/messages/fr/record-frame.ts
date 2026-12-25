// French texts of ../record-frame.ts: the headings and lines of a meeting summary and the labels of its cards, written
// around the content when French is the language chosen for the record. {label}, {value} and {path} stay as written;
// the space before « : » and « ; » is the no-break space U+00A0, written \u00a0 so it stays visible.
import { overlay } from "../../i18n-overlay.ts";
import type { RECORD_FRAME } from "../record-frame.ts";

export default overlay<typeof RECORD_FRAME>()({
  labelled: "{label}\u00a0: {value}",
  summary: "Compte rendu",
  meeting: "Réunion",
  outcome: "Bilan",
  topics: "Sujets abordés",
  decisions: "Décisions",
  actions: "Tâches et accords",
  questions: "Questions ouvertes et risques",
  mentions: "Entreprises, projets et documents mentionnés",
  notes: "Remarques sur la source",
  nothing: "rien de consigné",
  dueInline: "échéance",
  mentionCompany: "entreprises",
  mentionDeal: "affaires",
  mentionPerson: "personnes",
  mentionProject: "projets",
  mentionDocument: "documents",
  mentionOther: "autres",
  kindDecision: "Décision",
  kindAction: "Tâche",
  kindQuestionRisk: "Question / risque",
  kindFact: "Fait",
  rationale: "Justification",
  alternatives: "Alternatives écartées",
  due: "Échéance",
  participants: "Participants",
  whoDecided: "Qui a décidé",
  whoDoesIt: "Qui s’en charge",
  whoSaidIt: "Qui l’a dit",
  sourceLine: "Source\u00a0: transcription `{path}`\u00a0; les repères temporels renvoient à ses passages.",
});
