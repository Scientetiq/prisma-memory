// The refusal of the open check on a work profile, its copy for colleagues and a space guide, in their own words: the
// lead in place of the common one and the hint (profile.ts, space-guide.ts). Rendered for the caller by the rule of
// request-locale.ts, as the rest of the refusal is.
import { defineMessages } from "./define.ts";

export const PROFILE_OPEN = defineMessages("gateway.profile-open", {
  /** The lead of a refusal of the profile or its copy: "{lead}: {why}". */
  profile_lead: {
    en: "Profile not saved",
    ru: "Профиль не сохранён",
  },
  guide_lead: {
    en: "Guide not saved",
    ru: "Карта не сохранена",
  },
  profile_hint_unchecked: {
    en: "Try again in a minute with the same text. Your profile was unchanged",
    ru: "Повторите через минуту с тем же текстом. Ваш профиль не изменился",
  },
  profile_hint_rule: {
    en: "A memory administrator’s rule prevents you from showing this type of record to agents. Your profile was unchanged. Ask the memory administrator",
    ru: "Правило администратора памяти не позволяет показывать записи этого типа агентам. Ваш профиль не изменился. Обратитесь к администратору памяти",
  },
  copy_hint_rule: {
    en: "A memory administrator’s rule prevents you from showing this content to colleagues in “Company knowledge”. Your profile was unchanged. Clear “Show to colleagues” or ask the memory administrator",
    ru: "Правило администратора памяти не позволяет показывать это содержимое коллегам в «Общих знаниях компании». Ваш профиль не изменился. Снимите «Показывать коллегам» или обратитесь к администратору памяти",
  },
  guide_hint_unchecked: {
    en: "Try again in a minute with the same text. The guide was unchanged",
    ru: "Повторите через минуту с тем же текстом. Карта не изменилась",
  },
  guide_hint_rule: {
    en: "A memory administrator’s rule prevents you from showing this type of record to agents. The guide was unchanged. Ask the memory administrator",
    ru: "Правило администратора памяти не позволяет показывать записи этого типа агентам. Карта не изменилась. Обратитесь к администратору памяти",
  },
});
