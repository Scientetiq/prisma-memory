// The answers of memory_plan and memory_apply (plans.ts): the plan heading with what to do next, the item effect of a
// correct_bulk plan, the empty and applied answers. Rendered per request by the one rule of request-locale.ts, like the
// labels and effects of PLAN_TEXT they hold, so an answer is never half in one language.
import { defineMessages } from "./define.ts";

export const PLAN_ANSWER = defineMessages("gateway.plan-answers", {
  heading: {
    en: "Plan “{label}”: {count} {noun} · plan_id {plan_id}. {how} Valid until {expires_at}.{shown}",
    ru: "План «{label}» — {noun}: {count} · plan_id {plan_id}. {how} Действует до {expires_at}.{shown}",
  },
  how_mcp: {
    en: "Show the list to the person. Use memory_apply with this plan_id only after they explicitly agree. The id values at the end of rows are for exclude_ids and should be hidden from the person.",
    ru: "Покажите список человеку. Применяйте memory_apply с этим plan_id только после его явного согласия. Значения id в конце строк нужны для exclude_ids, человеку их показывать не нужно.",
  },
  how_mcp_url: {
    en: " Plan in the workspace: {url}.",
    ru: " План в рабочем месте: {url}.",
  },
  how_workplace: {
    en: "Only a person can apply this plan in the workspace: {where}. Hide the id values at the end of the rows from the person.",
    ru: "Применить этот план в рабочем месте может только человек: {where}. Значения id в конце строк человеку не показывайте.",
  },
  bulk_changes_section: {
    en: "the “Bulk changes” section",
    ru: "раздел «Массовые изменения»",
  },
  shown_first: {
    en: "Showing the first {shown} of {count}.",
    ru: "Показаны первые {shown} из {count}.",
  },
  untitled: {
    en: "untitled",
    ru: "без названия",
  },
  noun_record: {
    en: "record",
    ru: "записей",
  },
  noun_records: {
    en: "records",
    ru: "записей",
  },
  noun_events: {
    en: "events",
    ru: "событий",
  },
  nothing_matches: {
    en: "No matching records can be changed with your permissions. Nothing changed.",
    ru: "С вашими правами нельзя изменить ни одной подходящей записи. Ничего не изменено.",
  },
  meeting_events_open: {
    en: "This meeting’s events are open. This key can read a person’s closed records, but can only write to open spaces if the memory administrator grants permission in the key settings. No plan was created and nothing changed. A person can replace the assignee in the workspace: {where}",
    ru: "События этой встречи открыты. Этот ключ может читать закрытые записи человека, но писать в открытые пространства может только если администратор памяти разрешил это в настройках ключа. План не создан, ничего не изменено. Заменить исполнителя может человек в рабочем месте: {where}",
  },
  no_meeting_events: {
    en: "There are no meeting events with this assignee that you can correct. Nothing changed.",
    ru: "Нет событий встречи с этим исполнителем, которые вы можете исправить. Ничего не изменено.",
  },
  applied: {
    en: "Applied: {done}; skipped: {skipped}; excluded: {excluded}; remaining: {remaining}.{trash}",
    ru: "Применено: {done}; пропущено: {skipped}; исключено: {excluded}; осталось: {remaining}.{trash}",
  },
  applied_trash: {
    en: " Trash: {url}",
    ru: " Корзина: {url}",
  },
  assignee_effect: {
    en: "Assignee “{was}” → “{now}”",
    ru: "Исполнитель «{was}» → «{now}»",
  },
});
