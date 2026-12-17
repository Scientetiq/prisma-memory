// Texts of the personal morning note e-mail. The counting phrases and "Since …" are the words of the workspace card
// (admin area ws-morning-note): the mail and the card use the same phrases. The e-mail carries numbers and links only. {count} is a
// number, {name} the name in the greeting, {list} the joined waiting items, {text} and {url} a line and its link.
import { plural } from "@memory/i18n";
import { defineMessages } from "./define.ts";

export const MORNING_NOTE = defineMessages("shared.morning-note", {
  subjectMeetings: {
    en: plural({ one: "{product}: your morning note — {count} meeting summarised", other: "{product}: your morning note — {count} meetings summarised" }),
    ru: plural({ one: "{product}: ваша утренняя записка — {count} встреча пересказана", few: "{product}: ваша утренняя записка — {count} встречи пересказаны", many: "{product}: ваша утренняя записка — {count} встреч пересказаны", other: "{product}: ваша утренняя записка — {count} встречи пересказаны" }),
  },
  subjectDocuments: {
    en: plural({ one: "{product}: your morning note — {count} document processed", other: "{product}: your morning note — {count} documents processed" }),
    ru: plural({ one: "{product}: ваша утренняя записка — {count} документ обработан", few: "{product}: ваша утренняя записка — {count} документа обработаны", many: "{product}: ваша утренняя записка — {count} документов обработаны", other: "{product}: ваша утренняя записка — {count} документа обработаны" }),
  },
  subjectFailed: {
    en: plural({ one: "{product}: your morning note — {count} document could not be processed", other: "{product}: your morning note — {count} documents could not be processed" }),
    ru: plural({ one: "{product}: ваша утренняя записка — {count} документ не удалось обработать", few: "{product}: ваша утренняя записка — {count} документа не удалось обработать", many: "{product}: ваша утренняя записка — {count} документов не удалось обработать", other: "{product}: ваша утренняя записка — {count} документа не удалось обработать" }),
  },
  subjectWaiting: {
    en: plural({ one: "{product}: your morning note — {count} thing waiting for you", other: "{product}: your morning note — {count} things waiting for you" }),
    ru: plural({ one: "{product}: ваша утренняя записка — {count} дело ждёт вас", few: "{product}: ваша утренняя записка — {count} дела ждут вас", many: "{product}: ваша утренняя записка — {count} дел ждут вас", other: "{product}: ваша утренняя записка — {count} дела ждут вас" }),
  },
  greetingName: {
    en: "Good morning, {name}.",
    ru: "Доброе утро, {name}.",
  },
  greetingPlain: {
    en: "Good morning.",
    ru: "Доброе утро.",
  },
  since: {
    en: "Since {weekday} {time}:",
    ru: "С {weekday}, {time}:",
  },
  meetings: {
    en: plural({ one: "{count} meeting summarised", other: "{count} meetings summarised" }),
    ru: plural({ one: "{count} встреча пересказана", few: "{count} встречи пересказаны", many: "{count} встреч пересказаны", other: "{count} встречи пересказаны" }),
  },
  eventsDecision: {
    en: plural({ one: "{count} decision", other: "{count} decisions" }),
    ru: plural({ one: "{count} решение", few: "{count} решения", many: "{count} решений", other: "{count} решения" }),
  },
  eventsAction: {
    en: plural({ one: "{count} action item", other: "{count} action items" }),
    ru: plural({ one: "{count} задача", few: "{count} задачи", many: "{count} задач", other: "{count} задачи" }),
  },
  eventsQuestionRisk: {
    en: plural({ one: "{count} open question or risk", other: "{count} open questions and risks" }),
    ru: plural({ one: "{count} открытый вопрос или риск", few: "{count} открытых вопроса или риска", many: "{count} открытых вопросов и рисков", other: "{count} открытого вопроса или риска" }),
  },
  eventsFact: {
    en: plural({ one: "{count} fact", other: "{count} facts" }),
    ru: plural({ one: "{count} факт", few: "{count} факта", many: "{count} фактов", other: "{count} факта" }),
  },
  documentsProcessed: {
    en: plural({ one: "{count} document processed", other: "{count} documents processed" }),
    ru: plural({ one: "{count} документ обработан", few: "{count} документа обработаны", many: "{count} документов обработаны", other: "{count} документа обработаны" }),
  },
  documentsFailed: {
    en: plural({ one: "{count} document could not be processed", other: "{count} documents could not be processed" }),
    ru: plural({ one: "{count} документ не удалось обработать", few: "{count} документа не удалось обработать", many: "{count} документов не удалось обработать", other: "{count} документа не удалось обработать" }),
  },
  waiting: {
    en: "Waiting for you: {list}",
    ru: "Ждёт вас: {list}",
  },
  waitingPlans: {
    en: plural({ one: "{count} bulk change to apply", other: "{count} bulk changes to apply" }),
    ru: plural({ one: "{count} массовое изменение ждёт применения", few: "{count} массовых изменения ждут применения", many: "{count} массовых изменений ждут применения", other: "{count} массового изменения ждут применения" }),
  },
  waitingDeletion: {
    en: plural({ one: "{count} request to delete your meeting", other: "{count} requests to delete your meetings" }),
    ru: plural({ one: "{count} запрос на удаление вашей встречи", few: "{count} запроса на удаление ваших встреч", many: "{count} запросов на удаление ваших встреч", other: "{count} запроса на удаление ваших встреч" }),
  },
  waitingHeld: {
    en: plural({ one: "{count} record kept hidden by the secrets check", other: "{count} records kept hidden by the secrets check" }),
    ru: plural({ one: "{count} запись оставлена скрытой проверкой на секреты", few: "{count} записи оставлены скрытыми проверкой на секреты", many: "{count} записей оставлены скрытыми проверкой на секреты", other: "{count} записи оставлены скрытыми проверкой на секреты" }),
  },
  waitingKeys: {
    en: plural({ one: "{count} agent key expiring soon", other: "{count} agent keys expiring soon" }),
    ru: plural({ one: "{count} ключ агента скоро истекает", few: "{count} ключа агента скоро истекут", many: "{count} ключей агента скоро истекут", other: "{count} ключа агента скоро истекут" }),
  },
  lineLink: {
    en: "- {text} — {url}",
    ru: "- {text} — {url}",
  },
  linePlain: {
    en: "- {text}",
    ru: "- {text}",
  },
  footer: {
    en: "Titles and text are not included in this e-mail.",
    ru: "Заголовки и текст в это письмо не входят.",
  },
  offLink: {
    en: "Turn the note off: {url} (card \"Morning note\").",
    ru: "Выключить записку: {url} (карточка \"Утренняя записка\").",
  },
  offPlain: {
    en: "Turn the note off in the workspace: card \"Morning note\" on the Overview.",
    ru: "Выключить записку можно в рабочем месте: карточка \"Утренняя записка\" на странице «Обзор».",
  },
  // the weekday in "Since {weekday} {time}:", Monday first (a language with cases writes the form "since" needs)
  weekdaySince1: {
    en: "Monday",
    ru: "понедельника",
  },
  weekdaySince2: {
    en: "Tuesday",
    ru: "вторника",
  },
  weekdaySince3: {
    en: "Wednesday",
    ru: "среды",
  },
  weekdaySince4: {
    en: "Thursday",
    ru: "четверга",
  },
  weekdaySince5: {
    en: "Friday",
    ru: "пятницы",
  },
  weekdaySince6: {
    en: "Saturday",
    ru: "субботы",
  },
  weekdaySince7: {
    en: "Sunday",
    ru: "воскресенья",
  },
});
