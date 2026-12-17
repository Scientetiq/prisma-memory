// Texts of change plans a person reads (plans.ts): the label of an operation and the effect line of an item, rendered
// per request (the plan list, the plan page, the memory_plan answer); nothing of them is stored. The memory_plan and
// memory_apply answer texts around them are in plan-answers.ts.
import { defineMessages } from "./define.ts";

export const PLAN_TEXT = defineMessages("gateway.plans", {
  /** Label of the operation “delete” (as in the record menu) */
  label_delete: {
    en: "Move to Trash",
    ru: "Удалить в корзину",
  },
  /** Label of the operation “close” (the workspace button “Hide from agents”) */
  label_close: {
    en: "Hide from agents",
    ru: "Скрыть от агентов",
  },
  /** Label of the operation “promote” */
  label_promote: {
    en: "Move",
    ru: "Перенести",
  },
  /** Label of the operation “move_space” */
  label_move_space: {
    en: "Move between spaces",
    ru: "Перенести между пространствами",
  },
  /** Label of the operation “purge” (in Trash) */
  label_purge: {
    en: "Delete permanently",
    ru: "Удалить навсегда",
  },
  /** Label of the operation “correct_bulk” */
  label_correct_bulk: {
    en: "Correct the assignee in meeting events",
    ru: "Исправить исполнителя в событиях встречи",
  },
  /** Effect of a move into one's own personal space */
  effect_return: {
    en: "Return to personal space",
    ru: "Вернуть в личное",
  },
  /** Effect of a move: {label} — the operation label, {target} — the space (its name in quotes on the plan page, its slug for an agent) */
  effect_to: {
    en: "{label} to {target}",
    ru: "{label} в {target}",
  },
  /** {effect} — the effect so far; {count} — how many derived records go with the record */
  effect_derived: {
    en: "{effect} with derived records ({count})",
    ru: "{effect}, вместе с производными записями ({count})",
  },
  /** {effect} — the effect so far; {days} — how long Trash keeps the record */
  effect_trash: {
    en: "{effect}; in Trash for {days} days.",
    ru: "{effect}; в корзине {days} дн.",
  },
  /** {effect} — the effect so far */
  effect_purge: {
    en: "{effect}; cannot be restored",
    ru: "{effect}; восстановить нельзя",
  },
  /** {effect} — the effect so far */
  effect_close: {
    en: "{effect}; agents with a personal key will no longer see the record",
    ru: "{effect}; агенты с личным ключом больше не увидят запись",
  },
  /** Effect of an applied correct_bulk item that waits for a person's confirmation */
  correct_sent: {
    en: "Sent for confirmation",
    ru: "Отправлено на подтверждение",
  },
  /** Effect of an applied correct_bulk item */
  correct_done: {
    en: "Assignee corrected",
    ru: "Исполнитель исправлен",
  },
  /** Effect of a correct_bulk item before applying, when the change cannot be shown */
  correct_pending: {
    en: "Correct the assignee",
    ru: "Исправить исполнителя",
  },
  /** Effect of a correct_bulk item before applying: {was} — the assignees removed, {now} — the assignees added (comma-separated) */
  correct_change: {
    en: "Assignee “{was}” → “{now}”",
    ru: "Исполнитель «{was}» → «{now}»",
  },
  /** The title of the target space in an effect line, in the quotation marks of the language: {name} — the space title */
  space_title: {
    en: "“{name}”",
    ru: "«{name}»",
  },
});
