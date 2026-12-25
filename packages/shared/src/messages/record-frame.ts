// The fixed words the pipeline writes around the content of a meeting's records: the headings and lines of the summary
// and the labels of its cards (decisions, tasks, questions, facts). The model writes the content; these words are
// taken in the interface language chosen for the record (record-frame.ts of the package: frameLanguage, frameTexts).
// The English texts are those of ENGLISH_FRAME (pipeline-text/frame.ts), the default of the renderers.
// A text holds no line break, `*`, `#`, `|` or back-tick (except around {path}) and no space at its ends: the readers
// of a record find its sections by these words. {label}, {value} and {path} stay as written; they may move.
import { defineMessages } from "./define.ts";

export const RECORD_FRAME = defineMessages("shared.record-frame", {
  /** A labelled line: {label} — one of the labels below; {value} — the text of the record. */
  labelled: { en: "{label}: {value}", ru: "{label}: {value}" },
  /** The first line of a summary, before its title; also the record title. */
  summary: { en: "Summary", ru: "Резюме" },
  /** The title of a meeting without a title. */
  meeting: { en: "Meeting", ru: "Встреча" },
  /** The headings of the summary's sections. */
  outcome: { en: "Outcome", ru: "Итог" },
  topics: { en: "Topics discussed", ru: "Обсуждённые темы" },
  decisions: { en: "Decisions", ru: "Решения" },
  actions: { en: "Actions and agreements", ru: "Задачи и договорённости" },
  questions: { en: "Open questions and risks", ru: "Открытые вопросы и риски" },
  mentions: { en: "Companies, projects and documents mentioned", ru: "Упомянутые компании, проекты и документы" },
  notes: { en: "Notes on the source", ru: "Замечания об источнике" },
  /** The line of an empty section, after "- ". */
  nothing: { en: "nothing recorded", ru: "ничего не зафиксировано" },
  /** The due date inside a line of the actions section, after a comma. */
  dueInline: { en: "due date", ru: "срок" },
  /** The kinds of mentions, at the start of a line of the mentions section. */
  mentionCompany: { en: "companies", ru: "компании" },
  mentionDeal: { en: "deals", ru: "сделки" },
  mentionPerson: { en: "people", ru: "люди" },
  mentionProject: { en: "projects", ru: "проекты" },
  mentionDocument: { en: "documents", ru: "документы" },
  mentionOther: { en: "other", ru: "другое" },
  /** The kinds of cards, before the statement. */
  kindDecision: { en: "Decision", ru: "Решение" },
  kindAction: { en: "Action", ru: "Задача" },
  kindQuestionRisk: { en: "Question / risk", ru: "Вопрос / риск" },
  kindFact: { en: "Fact", ru: "Факт" },
  /** The labels of a card's lines. */
  rationale: { en: "Rationale", ru: "Обоснование" },
  alternatives: { en: "Rejected alternatives", ru: "Отклонённые варианты" },
  due: { en: "Due date", ru: "Срок" },
  /** The people of a card: the speakers, or with the role assignee who decided, who does it, who said it. */
  participants: { en: "Participants", ru: "Участники" },
  whoDecided: { en: "Who decided", ru: "Кто решил" },
  whoDoesIt: { en: "Who does it", ru: "Кто делает" },
  whoSaidIt: { en: "Who said it", ru: "Кто сказал" },
  /** The line naming the transcript; {path} — its path, inside back-ticks. */
  sourceLine: {
    en: "Source: transcript `{path}`; the time marks link to its fragments.",
    ru: "Источник: стенограмма `{path}`; отметки времени ведут к её фрагментам.",
  },
});
