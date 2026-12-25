// German texts of ../record-frame.ts: the headings and lines of a meeting summary and the labels of its cards, written
// around the content when German is the language chosen for the record. {label}, {value} and {path} stay as written.
import { overlay } from "../../i18n-overlay.ts";
import type { RECORD_FRAME } from "../record-frame.ts";

export default overlay<typeof RECORD_FRAME>()({
  labelled: "{label}: {value}",
  summary: "Zusammenfassung",
  meeting: "Besprechung",
  outcome: "Ergebnis",
  topics: "Besprochene Themen",
  decisions: "Entscheidungen",
  actions: "Aufgaben und Vereinbarungen",
  questions: "Offene Fragen und Risiken",
  mentions: "Erwähnte Unternehmen, Projekte und Dokumente",
  notes: "Hinweise zur Quelle",
  nothing: "nichts festgehalten",
  dueInline: "Frist",
  mentionCompany: "Unternehmen",
  mentionDeal: "Geschäfte",
  mentionPerson: "Personen",
  mentionProject: "Projekte",
  mentionDocument: "Dokumente",
  mentionOther: "Sonstiges",
  kindDecision: "Entscheidung",
  kindAction: "Aufgabe",
  kindQuestionRisk: "Frage / Risiko",
  kindFact: "Fakt",
  rationale: "Begründung",
  alternatives: "Verworfene Alternativen",
  due: "Frist",
  participants: "Teilnehmende",
  whoDecided: "Entschieden von",
  whoDoesIt: "Zuständig",
  whoSaidIt: "Gesagt von",
  sourceLine: "Quelle: Transkript `{path}`; die Zeitmarken führen zu seinen Abschnitten.",
});
