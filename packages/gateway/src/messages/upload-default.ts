// Texts of the person's default for new records in the personal space. {path} — the record path, {fields} — the
// names of refused body fields.
import { defineMessages } from "./define.ts";

export const UPLOAD_DEFAULT = defineMessages("gateway.upload-default", {
  saved_open: {
    en: "Saved and visible to your agents: {path}. Colleagues do not see it. You can hide it again on the record page.",
    ru: "Сохранено и видно вашим агентам: {path}. Коллеги её не видят. Скрыть запись снова можно на странице записи.",
  },
  saved_open_pending_conversion: {
    en: "Accepted: {path}. The text is checked for passwords, keys and personal data after conversion; until then agents do not see the file. If the check finds something, the document stays hidden from agents.",
    ru: "Принято: {path}. После преобразования текст проверяется на пароли, ключи и персональные данные; до тех пор агенты файл не видят. Если проверка что-то найдёт, документ останется скрытым от агентов.",
  },
  saved_hidden_by_check: {
    en: "Saved, but hidden from agents: {path}. The secrets check found something agents should not see; the record page shows what it found.",
    ru: "Сохранено, но скрыто от агентов: {path}. Проверка на секреты нашла то, что агентам видеть не следует; страница записи показывает, что именно.",
  },
  human_only: {
    en: "Only you, signed in to the workspace, can see this page and change this choice.",
    ru: "Эту страницу и этот выбор могут видеть и менять только вы — войдя в рабочее место.",
  },
  human_only_hint: {
    en: "Open the workspace",
    ru: "Открыть рабочее место",
  },
  choice_disabled: {
    en: "Your administrator set one default for everyone; a personal choice is not available.",
    ru: "Ваш администратор задал одно значение по умолчанию для всех; личный выбор недоступен.",
  },
  value_invalid: {
    en: "value: \"closed\", \"open\" or null (the default of your administrator).",
    ru: "value: \"closed\", \"open\" или null (значение по умолчанию вашего администратора).",
  },
  unknown_fields: {
    en: "Unknown fields: {fields}; only value is accepted.",
    ru: "Неизвестные поля: {fields}; принимается только value.",
  },
});
