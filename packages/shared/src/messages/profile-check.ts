// The refusals of profile-check.ts a person reads when saving the work profile in the workspace (a section or the whole
// profile over its limit, a word that suggests private life), in the reader's language. The section names are the
// labels of the profile page; the stored headings of the profile (PROFILE_SECTION_TITLES) stay English.
import { plural } from "@memory/i18n";
import { defineMessages } from "./define.ts";

export const PROFILE_CHECK = defineMessages("shared.profile-check", {
  section_over_limit: {
    en: plural({ one: "The “{title}” section exceeds the limit: it contains {chars} character, the limit is about {max}. Shorten it and save again", other: "The “{title}” section exceeds the limit: it contains {chars} characters, the limit is about {max}. Shorten it and save again" }),
    ru: plural({ one: "Раздел «{title}» превышает предел: в нём {chars} символ, предел — около {max}. Сократите его и сохраните снова", few: "Раздел «{title}» превышает предел: в нём {chars} символа, предел — около {max}. Сократите его и сохраните снова", many: "Раздел «{title}» превышает предел: в нём {chars} символов, предел — около {max}. Сократите его и сохраните снова", other: "Раздел «{title}» превышает предел: в нём {chars} символа, предел — около {max}. Сократите его и сохраните снова" }),
  },
  profile_over_limit: {
    en: plural({ one: "The profile exceeds the limit: it contains {chars} character, the limit is about {max} for the entire profile. Shorten the sections and save again", other: "The profile exceeds the limit: it contains {chars} characters, the limit is about {max} for the entire profile. Shorten the sections and save again" }),
    ru: plural({ one: "Профиль превышает предел: в нём {chars} символ, предел на весь профиль — около {max}. Сократите разделы и сохраните снова", few: "Профиль превышает предел: в нём {chars} символа, предел на весь профиль — около {max}. Сократите разделы и сохраните снова", many: "Профиль превышает предел: в нём {chars} символов, предел на весь профиль — около {max}. Сократите разделы и сохраните снова", other: "Профиль превышает предел: в нём {chars} символа, предел на весь профиль — около {max}. Сократите разделы и сохраните снова" }),
  },
  private_word: {
    en: "The “{title}” section contains the word “{word}”, which suggests {topic}. The profile cannot include health or family information, salaries or assessments of people. Remove that information and save again",
    ru: "В разделе «{title}» есть слово «{word}», которое указывает на {topic}. В профиле нельзя указывать сведения о здоровье и семье, зарплаты и оценки людей. Уберите эти сведения и сохраните снова",
  },
  section_role: {
    en: "Role and responsibilities",
    ru: "Роль и ответственность",
  },
  section_focus: {
    en: "Current work",
    ru: "Сейчас в работе",
  },
  section_expertise: {
    en: "Expertise",
    ru: "В чём разбираюсь",
  },
  section_work_with_me: {
    en: "How to work with me",
    ru: "Как со мной работать",
  },
  section_agent: {
    en: "For the agent",
    ru: "Для агента",
  },
  topic_health: {
    en: "health information",
    ru: "сведения о здоровье",
  },
  topic_family: {
    en: "family information",
    ru: "сведения о семье",
  },
  topic_money: {
    en: "a person’s salary or income",
    ru: "зарплату или доход человека",
  },
  topic_people_rating: {
    en: "an assessment of people",
    ru: "оценку людей",
  },
});
