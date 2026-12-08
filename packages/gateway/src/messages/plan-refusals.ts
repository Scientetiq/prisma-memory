// Refusals of change plans (plans.ts) a person reads in the workspace; on /mcp an agent gets locale.mcp_language.
import { defineMessages } from "./define.ts";

export const PLAN_REFUSAL = defineMessages("gateway.plan-refusals", {
  you_can_only_cancel_a: {
    en: "You can only cancel a plan before it starts applying",
    ru: "Отменить план можно только до начала применения",
  },
  these_changes_are_outside_the: {
    en: "These changes are outside the plan",
    ru: "Эти изменения не входят в план",
  },
  you_can_only_edit_the: {
    en: "You can only edit the list before applying the plan",
    ru: "Править список можно только до применения плана",
  },
  the_plan_expired_create_a: {
    en: "The plan expired. Create a new one",
    ru: "Срок плана истёк. Создайте новый",
  },
  plan_cancelled: {
    en: "Plan cancelled",
    ru: "План отменён",
  },
  you_can_only_exclude_pending: {
    en: "You can only exclude pending changes in this plan",
    ru: "Исключить можно только ожидающие изменения этого плана",
  },
  the_meeting_is_moving_between: {
    en: "The meeting is moving between classes. Try again in a minute",
    ru: "Встреча переносится между классами. Повторите через минуту",
  },
  the_meeting_has_more_than: {
    en: "The meeting has more than {max} events, which is too many for one change plan",
    ru: "Во встрече больше {max} событий — слишком много для одного плана изменений",
  },
  to_replace_the_assignee_in: {
    en: "To replace the assignee in all events, specify the meeting itself. You cannot do this on an individual event",
    ru: "Чтобы заменить исполнителя во всех событиях, укажите саму встречу. Для отдельного события это сделать нельзя",
  },
  moves_already_wait_for_the: {
    en: "{confirmation_pending_max} moves already wait for the person's confirmation in the workplace. Ask the person to apply or cancel them first.",
    ru: "Переносов, ожидающих подтверждения человека в рабочем месте, уже {confirmation_pending_max}. Попросите человека сначала применить или отменить их.",
  },
  more_than_records_match_narrow: {
    en: "More than {max} records match. Narrow the criteria",
    ru: "Подходит больше {max} записей. Сузьте условия",
  },
  change_plans_do_not_support: {
    en: "Change plans do not support this operation",
    ru: "Планы изменений не поддерживают эту операцию",
  },
  trash_can_be_filtered_by: {
    en: "Trash can be filtered by space and record type",
    ru: "Корзину можно отфильтровать по пространству и типу записи",
  },
  specify_a_space_entity_author: {
    en: "Specify a space, entity, author or query",
    ru: "Укажите пространство, сущность, автора или запрос",
  },
  only_a_person_can_apply: {
    en: "Only a person can apply this change plan in the workspace",
    ru: "Применить этот план изменений в рабочем месте может только человек",
  },
  only_a_person_and_their: {
    en: "Only a person and their keys can access change plans",
    ru: "К планам изменений есть доступ только у человека и его ключей",
  },
});
