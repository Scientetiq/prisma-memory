// "Make available to agents" (despite-open.ts): the stale and not-allowed answers and the never-open refusal the workplace
// shows to the author as is — rendered per request by the one rule of request-locale.ts.
import { defineMessages } from "./define.ts";

export const DESPITE_OPEN = defineMessages("gateway.despite-open", {
  stale_changed: {
    en: "The record changed while this page was open. Review the check results again",
    ru: "Запись изменилась, пока эта страница была открыта. Ещё раз просмотрите результаты проверки",
  },
  stale_more_found: {
    en: "The check found something new in the record. Review the results again",
    ru: "Проверка нашла в записи что-то новое. Ещё раз просмотрите результаты",
  },
  stale_audience: {
    en: "Who can see this record has changed. Review who will be able to see it",
    ru: "Круг людей, которые видят эту запись, изменился. Посмотрите, кто сможет её видеть",
  },
  stale_expired: {
    en: "The page was open too long. The memory checked the record again. Review the results",
    ru: "Страница была открыта слишком долго. Память проверила запись заново. Просмотрите результаты",
  },
  stale_hint: {
    en: "Refresh the record page so the memory can check it again and show what it finds",
    ru: "Обновите страницу записи, чтобы память проверила её заново и показала, что нашла",
  },
  stale_page: {
    en: "This page is out of date. Refresh it and confirm again",
    ru: "Эта страница устарела. Обновите её и подтвердите ещё раз",
  },
  no_write_in_space: {
    en: "You can no longer edit records in the space “{space}”, so you cannot show this record to agents.",
    ru: "Вы больше не можете редактировать записи в пространстве «{space}», поэтому не можете показать эту запись агентам.",
  },
  no_write_here: {
    en: "You can no longer edit records in this space, so you cannot show this record to agents.",
    ru: "Вы больше не можете редактировать записи в этом пространстве, поэтому не можете показать эту запись агентам.",
  },
  anew: {
    en: "as a new note, or upload a corrected file again (editing this record will not help: memory checks its earlier versions too)",
    ru: "как новую заметку или загрузите исправленный файл заново (правка этой записи не поможет: память проверяет и её прежние версии)",
  },
  meeting: {
    en: "Meetings and records derived from them cannot be shown this way. Neither can records whose source was deleted or whose source link is incomplete: memory cannot verify whether they came from a meeting.",
    ru: "Встречи и записи, полученные из них, так показать нельзя. Нельзя и записи, у которых источник удалён или ссылка на источник неполная: память не может проверить, получены ли они из встречи.",
  },
  // the place alone, like the switches: nothing is said about findings or the file
  org_space: {
    en: "You cannot show a record in “Company knowledge” to agents this way. Save what agents need as a new note.",
    ru: "Запись в «Общих знаниях компании» так показать агентам нельзя. Сохраните нужное агентам новой заметкой.",
  },
  org_placement: {
    en: "This record is placed in “Company knowledge”, so it cannot be shown to agents this way.",
    ru: "Эта запись лежит в «Общих знаниях компании», поэтому так её показать агентам нельзя.",
  },
  other_spaces: {
    en: "Some records extracted from this record are in another space, so they cannot all be shown together.",
    ru: "Часть записей, извлечённых из этой записи, лежит в другом пространстве, поэтому показать их все вместе нельзя.",
  },
  // the switch alone: nothing is said about findings or the file
  disabled: {
    en: "The administrator turned off “Make available to agents”. Save what agents need as a new note, or ask the administrator.",
    ru: "Администратор отключил «Сделать доступным агентам». Сохраните нужное агентам новой заметкой или обратитесь к администратору.",
  },
  projects_disabled: {
    en: "The administrator turned off “Make available to agents” for team spaces and projects. Save what agents need as a new note, or ask the administrator.",
    ru: "Администратор отключил «Сделать доступным агентам» для командных пространств и проектов. Сохраните нужное агентам новой заметкой или обратитесь к администратору.",
  },
  scans_disabled: {
    en: "The administrator has disabled showing documents that could not be checked in full as text.",
    ru: "Администратор выключил показ текстом документов, которые не удалось проверить целиком.",
  },
  never_refusal: {
    en: "You cannot show this record to agents, even if you consent. It appears to contain {reasons}",
    ru: "Вы не можете показать эту запись агентам, даже с согласием. Похоже, она содержит {reasons}",
  },
  never_hint: {
    en: "If agents need the information, save what they need without the flagged content {anew}",
    ru: "Если агентам нужна эта информация, сохраните нужное без отмеченного содержимого {anew}",
  },
});
