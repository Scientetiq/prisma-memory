// Answers of owner.ts a person or an agent reads (open by word, delete, restore): rendered per request by the one rule of
// request-locale.ts — a person in the web app reads the reader's language, a key the agent language.
import { defineMessages } from "./define.ts";

export const OWNER_TEXT = defineMessages("gateway.owner-texts", {
  gate_key: {
    en: "memory_open is available only to cloud agents using a person’s personal key",
    ru: "memory_open доступен только облачным агентам с личным ключом человека",
  },
  gate_workplace: {
    en: "outside your personal space, only the author can show the record to agents in the workspace",
    ru: "вне вашего личного пространства показать запись агентам в рабочем месте может только её автор",
  },
  gate_space: {
    en: "your confirmation can only make your own record open in your personal space, without other readers or copies in other spaces",
    ru: "ваше подтверждение может только открыть вашу собственную запись в вашем личном пространстве, без других читателей и копий в других пространствах",
  },
  gate_marker: {
    en: "confirmation only works once and only for a record that the open check saved as closed. After “Hide from agents”, only a person can show it again",
    ru: "подтверждение срабатывает один раз и только для записи, которую проверка открытого сохранила закрытой. После «Скрыть от агентов» показать её снова может только человек",
  },
  gate_notebook: {
    en: "the person disabled agent writes to their personal space",
    ru: "человек отключил запись агентов в своё личное пространство",
  },
  gate_disabled: {
    en: "the administrator disabled the open check",
    ru: "администратор отключил проверку открытого",
  },
  where_url: {
    en: "A person can show it to agents in the workspace: {url}",
    ru: "Человек может показать её агентам в рабочем месте: {url}",
  },
  where_path: {
    en: "Ask the person to open the record {path} in the workspace (the administrator knows the workspace address)",
    ru: "Попросите человека открыть запись {path} в рабочем месте (адрес рабочего места знает администратор)",
  },
  by_word_forbidden: {
    en: "This record cannot be made open with your confirmation: {why}. {where}",
    ru: "Эту запись нельзя открыть по вашему подтверждению: {why}. {where}",
  },
  by_word_forbidden_hint: {
    en: "Send the person the workspace link. Do not open it or select the button on their behalf",
    ru: "Отправьте человеку ссылку на рабочее место. Не открывайте её и не нажимайте кнопку за него",
  },
  being_hidden: {
    en: "The record is being hidden from agents",
    ru: "Запись скрывается от агентов",
  },
  appears_to_contain: {
    en: "appears to contain {reasons}",
    ru: "похоже, содержит {reasons}",
  },
  never_by_word_hint: {
    en: "Remove this and save the record again. Agents cannot make secrets, clients on the strict NDA list, information blocked by the administrator’s custom rules or a document without extracted text available",
    ru: "Уберите это и сохраните запись снова. Агентам нельзя открыть секреты, заказчиков из списка строгого NDA, сведения, закрытые собственными правилами администратора, и документ без извлечённого текста",
  },
  never_by_word: {
    en: "This record cannot be made open even with your confirmation: {why}",
    ru: "Эту запись нельзя открыть даже по вашему подтверждению: {why}",
  },
  deleted_meeting_event: {
    en: " This is a meeting event. If it was extracted incorrectly, correct it with memory_correct (wrong or outdated). Otherwise, extracting the meeting again will bring it back.",
    ru: " Это событие встречи. Если оно извлечено неверно, исправьте его через memory_correct (wrong или outdated). Иначе повторное извлечение встречи вернёт его.",
  },
  deleted_held: {
    en: "The record was deleted and can no longer be found. Records affected: {affected}. It is {held}. A person can restore it in the workspace: {where}",
    ru: "Запись удалена, и найти её больше нельзя. Затронуто записей: {affected}. Сейчас она {held}. Человек может восстановить её в рабочем месте: {where}",
  },
  deleted_trash: {
    en: "The record was deleted and can no longer be found. Records affected: {affected}. It stays in Trash until {until} (retention is {days} days), then it and the original are removed permanently. A person can restore or permanently delete it in the workspace: {where}{reextract}",
    ru: "Запись удалена, и найти её больше нельзя. Затронуто записей: {affected}. Она хранится в корзине до {until} (срок хранения — {days} дн.), затем она и оригинал удаляются окончательно. Человек может восстановить её или удалить окончательно в рабочем месте: {where}{reextract}",
  },
  org_restore_author_only: {
    en: "Only the author can restore a record they deleted to “Company knowledge”. Someone else deleted this record, so it cannot be restored there. The author can save it again for curator review",
    ru: "Восстановить запись, удалённую из «Общих знаний компании», может только её автор. Эту запись удалил другой человек, поэтому восстановить её там нельзя. Автор может сохранить её заново на проверку кураторам",
  },
  directory_card_refusal: {
    en: "The company directory maintains colleague profiles; they cannot be moved",
    ru: "Профили коллег ведёт справочник компании, их нельзя переносить",
  },
  work_profile_move_refusal: {
    en: "You cannot move a work profile to another space. Use “Show to colleagues” to make it visible to colleagues",
    ru: "Рабочий профиль нельзя перенести в другое пространство. Чтобы коллеги его видели, воспользуйтесь «Показывать коллегам»",
  },
  space_guide_move_refusal: {
    en: "You cannot move the “How we work” guide to another space. Each space has its own guide, which its owner can edit on the guide page",
    ru: "Карту «Как мы работаем» нельзя перенести в другое пространство. У каждого пространства своя карта, владелец правит её на странице карты",
  },
  profile_one_by_one: {
    en: "To hide a work profile from agents or delete it, act on it individually in “My profile”",
    ru: "Чтобы скрыть рабочий профиль от агентов или удалить его, выполните это по отдельности в «Мой профиль»",
  },
});
