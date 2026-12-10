// Answers of saving a document as a meeting in the workspace (meeting-from-document.ts) and the reserved external id of
// such meetings (meetings/envelope.ts): a person reads them in the form, an agent or a script reads the reserved-id one.
import { defineMessages } from "./define.ts";

export const MEETING_FROM_DOCUMENT = defineMessages("gateway.meeting-from-document", {
  meeting_id_reserved: {
    en: "meeting_id: ids that start with “document:” belong to meetings made from a document in the workspace. Use another id",
    ru: "meeting_id: идентификаторы, начинающиеся с «document:», принадлежат встречам, сделанным из документа в рабочем месте. Укажите другой идентификатор",
  },
  owner_only: {
    en: "Only the person who uploaded the document can save it as a meeting",
    ru: "Сохранить документ как встречу может только тот, кто его загрузил",
  },
  not_a_document: {
    en: "Only an uploaded document can be saved as a meeting",
    ru: "Сохранить как встречу можно только загруженный документ",
  },
  not_current: {
    en: "This is not the current version of the document, or its new version is still being processed. Open the current version and try again",
    ru: "Это не последняя версия документа, или его новая версия ещё обрабатывается. Откройте последнюю версию и попробуйте снова",
  },
  text_not_ready: {
    en: "The text of the document is not ready yet. Try again when its processing is finished",
    ru: "Текст документа ещё не готов. Попробуйте снова, когда его обработка закончится",
  },
  text_empty: {
    en: "The document has no text to make a meeting from",
    ru: "В документе нет текста, из которого можно сделать встречу",
  },
  not_meeting_like: {
    en: "The document does not look like a record of a meeting. Confirm in the form that it is one to save it as a meeting anyway",
    ru: "Документ не похож на запись встречи. Чтобы всё равно сохранить его как встречу, подтвердите в форме, что это встреча",
  },
  started_at_invalid: {
    en: "started_at: the date and time the meeting started",
    ru: "started_at: дата и время начала встречи",
  },
  title_invalid: {
    en: "title: the name of the meeting, up to 300 characters",
    ru: "title: название встречи, до 300 знаков",
  },
  participants_invalid: {
    en: "participants: a list of up to {max} logins or names of the people who took part",
    ru: "participants: список из не более чем {max} логинов или имён участников",
  },
  body_not_object: {
    en: "The request body must be a JSON object",
    ru: "Тело запроса должно быть объектом JSON",
  },
  unknown_fields: {
    en: "Unknown fields: {fields}",
    ru: "Неизвестные поля: {fields}",
  },
  force_invalid: {
    en: "force: true or false",
    ru: "force: true или false",
  },
});
