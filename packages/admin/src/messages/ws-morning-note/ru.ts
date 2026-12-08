import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";

export const cardText: Messages<typeof en.cardText> = {
  title: "Утренняя записка",
  since: "С {weekday}, {time}",

  meetings: (n: number): string => pluralOf("ru", n, { one: "{n} встреча пересказана", few: "{n} встречи пересказаны", many: "{n} встреч пересказаны", other: "{n} встречи пересказаны" }),
  "events.decision": (n: number): string => pluralOf("ru", n, { one: "{n} решение", few: "{n} решения", many: "{n} решений", other: "{n} решения" }),
  "events.action": (n: number): string => pluralOf("ru", n, { one: "{n} задача", few: "{n} задачи", many: "{n} задач", other: "{n} задачи" }),
  "events.question_risk": (n: number): string => pluralOf("ru", n, { one: "{n} открытый вопрос или риск", few: "{n} открытых вопроса или риска", many: "{n} открытых вопросов и рисков", other: "{n} открытого вопроса или риска" }),
  "events.fact": (n: number): string => pluralOf("ru", n, { one: "{n} факт", few: "{n} факта", many: "{n} фактов", other: "{n} факта" }),
  "documents.processed": (n: number): string => pluralOf("ru", n, { one: "{n} документ обработан", few: "{n} документа обработаны", many: "{n} документов обработаны", other: "{n} документа обработаны" }),
  "documents.failed": (n: number): string => pluralOf("ru", n, { one: "{n} документ не удалось обработать", few: "{n} документа не удалось обработать", many: "{n} документов не удалось обработать", other: "{n} документа не удалось обработать" }),
  waiting: "Ждёт вас:",
  nothing_new: "Для вас в этой записке нет ничего нового.",
  "waiting.plans": (n: number): string => pluralOf("ru", n, { one: "{n} массовое изменение ждёт применения", few: "{n} массовых изменения ждут применения", many: "{n} массовых изменений ждут применения", other: "{n} массового изменения ждут применения" }),
  "waiting.deletion": (n: number): string => pluralOf("ru", n, { one: "{n} запрос на удаление вашей встречи", few: "{n} запроса на удаление ваших встреч", many: "{n} запросов на удаление ваших встреч", other: "{n} запроса на удаление ваших встреч" }),
  "waiting.held": (n: number): string => pluralOf("ru", n, { one: "{n} запись оставлена скрытой проверкой на секреты", few: "{n} записи оставлены скрытыми проверкой на секреты", many: "{n} записей оставлены скрытыми проверкой на секреты", other: "{n} записи оставлены скрытыми проверкой на секреты" }),
  "waiting.keys": (n: number): string => pluralOf("ru", n, { one: "{n} ключ агента скоро истекает", few: "{n} ключа агента скоро истекут", many: "{n} ключей агента скоро истекут", other: "{n} ключа агента скоро истекут" }),

  email_on: "Эта записка также приходит вам на почту в {time} ({tz}), {days}, когда есть что-то новое.",
  email_off: "Вы отключили отправку этой записки на почту.",
  email_turn_on: "Присылать записку на почту",
  email_turn_off: "Не присылать записку на почту",
  email_saving: "Сохраняем…",
  why_not_ready: "Эта установка пока не может отправлять записку на почту.",
  why_no_smtp: "Эта установка не отправляет почту, поэтому записка показывается только здесь.",
  why_admin_off: "Администратор не включил утренние письма, поэтому записка показывается только здесь.",
  why_no_days: "Администратор не выбрал дни для писем, поэтому записка показывается только здесь.",
  why_no_address: "Ваше имя для входа — не адрес почты, поэтому записка показывается только здесь.",
  why_excluded: "Тестовые и демонстрационные учётные записи это письмо не получают, поэтому записка показывается только здесь.",
  days_every: "каждый день",
  days_weekdays: "с понедельника по пятницу",
  days_list: "по дням: {list}",

  saved_on: "Письмо с утренней запиской включено.",
  saved_on_line: "Оно приходит по утрам, когда есть что-то новое; если сказать нечего, ничего не отправляется. Если письмо сейчас не может до вас дойти, карточка объяснит почему.",
  saved_off: "Утреннюю записку вам на почту присылать не будут.",
  saved_off_line: "Карточка на странице «Обзор» остаётся; письмо можно снова включить здесь.",
  switch_invalid: "Выберите, присылать ли вам эту записку на почту.",
  not_saved: "Не сохранено: {message}",
};

// The words of the days of the e-mail: weekdays in "on Monday, Wednesday and Friday", weekdaysSince in
// "Since Friday 08:00" (a language with cases may need another form there).
export const dayText: Messages<typeof en.dayText> = {
  weekdays: ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"],
  weekdaysSince: ["понедельника", "вторника", "среды", "четверга", "пятницы", "субботы", "воскресенья"],
  list: (head: string, last: string): string => `${head} и ${last}`,
};
