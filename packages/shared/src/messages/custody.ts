// Refusals of assigning a custodian to a former employee (the panel's People page), and of deleting for good a meeting
// transferred from an employee who left (the workspace's Trash).
import { defineMessages } from "./define.ts";

export const CUSTODY = defineMessages("shared.custody", {
  personMissing: {
    en: "This person does not exist.",
    ru: "Такого человека нет.",
  },
  personActive: {
    en: "This person is an active employee. Custodians are assigned only to former employees.",
    ru: "Этот человек — действующий сотрудник. Хранителей назначают только бывшим сотрудникам.",
  },
  personDemo: {
    en: "A showcase demo persona cannot have a custodian.",
    ru: "У демонстрационной персоны витрины не может быть хранителя.",
  },
  nothingToKeep: {
    en: "This employee has no records or meetings of their own, so no custodian is needed.",
    ru: "У этого сотрудника нет собственных записей и встреч, поэтому хранитель не нужен.",
  },
  custodianMissing: {
    en: "This person does not exist.",
    ru: "Такого человека нет.",
  },
  custodianInactive: {
    en: "The custodian must be an active employee.",
    ru: "Хранитель должен быть действующим сотрудником.",
  },
  custodianSelf: {
    en: "The former employee cannot be their own custodian.",
    ru: "Бывший сотрудник не может быть собственным хранителем.",
  },
  custodianOperator: {
    en: "You cannot assign yourself as custodian. Memory administrators do not read employee records.",
    ru: "Назначить хранителем себя нельзя. Администраторы памяти не читают записи сотрудников.",
  },
  operatorUnlinked: {
    en: "Identify yourself under “Administrator access” so the memory can check that you are assigning someone else as custodian.",
    ru: "Укажите, кто вы, в разделе «Кто администратор», чтобы память могла проверить, что вы назначаете хранителем другого человека.",
  },
  custodianCircle: {
    en: "Assign a test account as custodian for a test account and an employee as custodian for an employee.",
    ru: "Тестовой учётной записи назначайте хранителем тестовую, а сотруднику — сотрудника.",
  },
  reasonNeeded: {
    en: "Give a reason because you are assigning someone other than the manager listed in the org table.",
    ru: "Укажите причину: вы назначаете не того руководителя, который указан в таблице организации.",
  },
  reasonLateManager: {
    en: "Give a reason, for example “manager added after the employee left”. This manager’s e-mail address appeared in memory after the employee left, so the assignment is manual.",
    ru: "Укажите причину, например «руководитель добавлен после ухода сотрудника». Адрес электронной почты этого руководителя появился в памяти после ухода сотрудника, поэтому назначение ручное.",
  },
  reasonLength: {
    en: "The reason must be 3–200 characters long.",
    ru: "Причина — от 3 до 200 знаков.",
  },
  /** “Delete forever” of a meeting transferred from an employee who left (gateway trash-held.ts). */
  held_refused: {
    en: "This meeting cannot be permanently deleted: it was transferred to you from an employee who left, and their records are retained. It will remain in Trash and can be restored",
    ru: "Эту встречу нельзя удалить окончательно: она передана вам от ушедшего сотрудника, и его записи хранятся. Она останется в корзине, и её можно восстановить",
  },
  /** The hint of that refusal. */
  held_restore_hint: {
    en: "You can restore the record from the Trash",
    ru: "Запись можно восстановить из корзины",
  },
  /** Where a deleted transferred meeting stays (inside the English answer of gateway owner.ts). */
  held_deleted: {
    en: "in the Trash and exempt from permanent deletion while the former organizer’s records are under retention",
    ru: "лежит в корзине и не подлежит окончательному удалению, пока записи прежнего организатора на хранении",
  },
  /** How long a transferred meeting stays in the Trash. */
  held_trash: {
    en: "kept for as long as the former organiser’s records are retained",
    ru: "хранится, пока хранятся записи прежнего организатора",
  },
});
