// Answers about the “How we work” guide of a space (space-guide*.ts, corrections.ts) a person or an agent reads: rendered
// per request by the one rule of request-locale.ts.
import { defineMessages } from "./define.ts";

export const GUIDE_TEXT = defineMessages("gateway.space-guide-texts", {
  guide_kind_refusal: {
    en: "For the “How we work” guide, propose the full replacement text with kind wrong",
    ru: "Для карты «Как мы работаем» предлагайте полный заменяющий текст с видом wrong",
  },
  guide_confirm_refusal: {
    en: "Apply guide corrections on the “How we work” page, where you can see what will change",
    ru: "Применяйте правки карты на странице «Как мы работаем»: там видно, что изменится",
  },
  guide_undo_refusal: {
    en: "Applied corrections to “How we work” cannot be undone. Edit the guide on its page to create a new version",
    ru: "Применённые правки «Как мы работаем» отменить нельзя. Измените карту на её странице — появится новая версия",
  },
  guide_reader_refusal: {
    en: "Space members can propose corrections to the “How we work” guide",
    ru: "Предлагать правки карты «Как мы работаем» могут участники пространства",
  },
  guide_proposal_missing: {
    en: "The proposal was not found or belongs to another guide",
    ru: "Предложение не найдено или относится к другой карте",
  },
  guide_proposal_decided: {
    en: "The proposal has already been resolved or withdrawn",
    ru: "Предложение уже рассмотрено или отозвано",
  },
  guide_personal: {
    en: "“How we work” guides are for teams, projects and “Company knowledge”. Personal spaces have no guide",
    ru: "Карты «Как мы работаем» бывают у команд, проектов и «Общих знаний компании». У личных пространств карты нет",
  },
  guide_restore: {
    en: "This space already has a “How we work” guide, and each space can have only one. This guide will stay in the Trash. Move any content you need to the current guide",
    ru: "У этого пространства уже есть карта «Как мы работаем», а может быть только одна. Эта карта останется в корзине. Перенесите нужное в действующую карту",
  },
  guide_disabled: {
    en: "The administrator disabled the “How we work” guide",
    ru: "Администратор отключил карту «Как мы работаем»",
  },
  guide_org_curators: {
    en: "Company knowledge curators edit the “How we work” guide in “Company knowledge”",
    ru: "Карту «Как мы работаем» в разделе «Общие знания компании» правят кураторы",
  },
  guide_owner_edits: {
    en: "The owner of space {slug} edits the “How we work” guide",
    ru: "Карту «Как мы работаем» правит владелец пространства {slug}",
  },
  guide_section_too_long: {
    en: "The “{title}” section is too long",
    ru: "Раздел «{title}» слишком длинный",
  },
  guide_too_large: {
    en: "The guide exceeds the limit of {max} tokens (it is about {tokens}). Keep the guide to short lines and links, and save knowledge as notes",
    ru: "Карта превышает предел в {max} токенов (сейчас около {tokens}). Оставьте в карте короткие строки и ссылки, а знания сохраняйте заметками",
  },
  guide_closing: {
    en: "The space is now “people only”, so the “How we work” guide is also being hidden from AI agents. The move will take a few seconds. Save again in a minute. The guide was unchanged",
    ru: "Пространство теперь «только люди», поэтому карта «Как мы работаем» тоже скрывается от ИИ-агентов. Перенос займёт несколько секунд. Сохраните снова через минуту. Карта не изменилась",
  },
  section_title_tasks: {
    en: "Where tasks live",
    ru: "Где задачи",
  },
  section_title_docs: {
    en: "Where documents live",
    ru: "Где документы",
  },
  section_title_sources: {
    en: "Sources to trust",
    ru: "Главные источники",
  },
  section_title_glossary: {
    en: "Glossary",
    ru: "Словарь",
  },
  section_title_people: {
    en: "Who does what",
    ru: "Кто за что",
  },
  section_title_rhythm: {
    en: "Routine",
    ru: "Ритм",
  },
  guide_refused_in_section: {
    en: "In the “{title}” section, content resembling {reasons} was found. The space members’ cloud AI agents read the guide. Remove that content and save again",
    ru: "В разделе «{title}» найдено содержимое, похожее на {reasons}. Облачные ИИ-агенты участников пространства читают карту. Уберите это содержимое и сохраните снова",
  },
  guide_refused: {
    en: "In the guide, content resembling {reasons} was found. The space members’ cloud AI agents read the guide. Remove that content and save again",
    ru: "В карте найдено содержимое, похожее на {reasons}. Облачные ИИ-агенты участников пространства читают карту. Уберите это содержимое и сохраните снова",
  },
  guide_refused_hint: {
    en: "The guide was unchanged. Remove that content from the section and save again",
    ru: "Карта не изменилась. Уберите это содержимое из раздела и сохраните снова",
  },
});
