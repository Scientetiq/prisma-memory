// The refusals of corrections.ts a person reads in the web app: a curator marking a record "Wrong, not for everyone" on
// the review page, a person correcting a record on the corrections pages. A record busy or moving, a mark or an edit
// of a record shown to agents despite the check, a correction of a "How we work" map while the map is off. Rendered for
// the caller by the one rule of request-locale.ts: a person in the web app reads the reader's language, an agent-side
// key the agent language (locale.mcp_language; at the default English, byte for byte as before the table existed).
// The other refusals of the file are decided by code and details.reason in the web app (REASON_TEXTS of
// packages/admin/src/lib/corrections.ts); the hints for a model stay English.
import { defineMessages } from "./define.ts";

export const CORRECTIONS_TEXT = defineMessages("gateway.corrections", {
  moved: {
    en: "The record is being moved or has changed. Try again in a minute",
    ru: "Запись переносится или изменилась. Повторите через минуту",
  },
  moving_classes: {
    en: "The record is moving between classes. Try again in a minute",
    ru: "Запись переносится между классами. Повторите через минуту",
  },
  being_moved: {
    en: "The record is being moved. Try again in a minute",
    ru: "Запись переносится. Повторите через минуту",
  },
  being_edited: {
    en: "The record is being edited. Try again",
    ru: "Запись редактируется. Повторите попытку",
  },
  replaced_link_busy: {
    en: "Could not save the “replaced” link because the record is being edited. Nothing changed. Try again in a minute",
    ru: "Не удалось сохранить связь «заменена», потому что запись редактируется. Ничего не изменилось. Повторите через минуту",
  },
  link_busy: {
    en: "Could not save the link. Try again in a minute",
    ru: "Не удалось сохранить связь. Повторите через минуту",
  },
  /** {reasons} — what the check found, joined by ", " (openCheckReasons, in the reader's language). */
  shown_edit_refused: {
    en: "The correction was not saved because its text contains {reasons} and the record is visible to agents. Hide the record from agents, edit it and show it to agents again.",
    ru: "Исправление не сохранено: в его тексте найдено: {reasons}, а запись видна агентам. Скройте запись от агентов, отредактируйте её и покажите агентам снова.",
  },
  /** {reasons} — what the check found in the title, joined by ", ". */
  shown_mark_refused: {
    en: "The mark was not saved because the record title contains {reasons} and agents can see the record and its marks. The mark uses the record title. Ask the author to edit the title or hide the record from agents.",
    ru: "Отметка не сохранена: в названии записи найдено: {reasons}; агенты видят запись и её отметки. Отметка использует название записи. Попросите автора отредактировать название или скрыть запись от агентов.",
  },
  shown_refused_hint: {
    en: "Nothing was written. The correction would have been stored alongside the record in its open class",
    ru: "Ничего не записано. Исправление легло бы рядом с записью в её открытом классе",
  },
  guide_correct_refusal: {
    en: "Only the space owner can change the “How we work” guide in the workspace. A correction cannot update it. Tell the space owner what to change",
    ru: "Карту «Как мы работаем» в рабочем месте может изменить только владелец пространства. Исправление её не обновит. Сообщите владельцу пространства, что нужно изменить",
  },
});
