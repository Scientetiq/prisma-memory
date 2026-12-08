// Answers of the work profile and its copy for colleagues (profile.ts) a person or an agent reads: rendered per request by
// the one rule of request-locale.ts.
import { defineMessages } from "./define.ts";

export const PROFILE_TEXT = defineMessages("gateway.profile-texts", {
  profile_guess: {
    en: "Write only what the person says in their profile. Tell them what you inferred and save it only if they confirm it (origin: human)",
    ru: "Записывайте в профиль только то, что говорит сам человек. Скажите ему, что вы предположили, и сохраняйте это, только если он подтвердит (origin: human)",
  },
  profile_hidden: {
    en: "The profile is hidden from agents. Edit it under “My profile” in the workspace, or select “Show to agents” first",
    ru: "Профиль скрыт от агентов. Правьте его в разделе «Мой профиль» рабочего места или сначала нажмите «Показать агентам»",
  },
  profile_workplace: {
    en: "You cannot edit the work profile through this address. The person can edit it under “My profile” in the workspace",
    ru: "Через этот адрес рабочий профиль править нельзя. Человек может изменить его в разделе «Мой профиль» рабочего места",
  },
  profile_script: {
    en: "A script key cannot relay a person’s words. The person can write to their work profile under “My profile” in the workspace, or ask their agent to write it in conversation",
    ru: "Ключ скрипта не может передавать слова человека. Человек может написать в свой рабочий профиль в разделе «Мой профиль» рабочего места или попросить своего агента записать это в разговоре",
  },
  extended: {
    en: "This key cannot edit the work profile. It has extended access and can read a person’s closed records. Agents using these keys cannot write to open spaces, unless the memory administrator grants permission in the key settings. The person can edit their profile under “My profile” in the workspace",
    ru: "Этот ключ не может править рабочий профиль. У него расширенный доступ, и он читает закрытые записи человека. Агенты с такими ключами не могут писать в открытые пространства, если администратор памяти не разрешил это в настройках ключа. Человек может изменить свой профиль в разделе «Мой профиль» рабочего места",
  },
  profile_public_hidden: {
    en: "Colleagues cannot see a profile while it is hidden from agents. To show sections to colleagues, first select “Show to agents”",
    ru: "Пока профиль скрыт от агентов, коллеги его не видят. Чтобы показать разделы коллегам, сначала нажмите «Показать агентам»",
  },
  profile_public_agent: {
    en: "Only you and your agents can see “For the agent”. Colleagues cannot see it",
    ru: "Раздел «Для агента» видите только вы и ваши агенты. Коллеги его не видят",
  },
  profile_public_empty: {
    en: "The profile is empty. Fill in at least one section before choosing what to show to colleagues",
    ru: "Профиль пуст. Заполните хотя бы один раздел, прежде чем выбирать, что показывать коллегам",
  },
  profile_public_no_org: {
    en: "There is no “Company knowledge” space in memory to show the profile to colleagues. Tell the memory administrator",
    ru: "В памяти нет пространства «Общие знания компании», чтобы показать в нём профиль коллегам. Сообщите администратору памяти",
  },
  section_text_rejected: {
    en: "The text for the “{title}” section was rejected: {problem}",
    ru: "Текст раздела «{title}» отклонён: {problem}",
  },
  section_already_empty: {
    en: "The profile has not been filled in. The “{title}” section is already empty. Pass the text you want to save in text",
    ru: "Профиль не заполнен. Раздел «{title}» уже пуст. Передайте в text тот текст, который нужно сохранить",
  },
  section_title_role: {
    en: "Role and responsibilities",
    ru: "Роль и ответственность",
  },
  section_title_focus: {
    en: "Current work",
    ru: "Сейчас в работе",
  },
  section_title_expertise: {
    en: "Expertise",
    ru: "В чём разбираюсь",
  },
  section_title_work_with_me: {
    en: "How to work with me",
    ru: "Как со мной работать",
  },
  section_title_agent: {
    en: "For the agent",
    ru: "Для агента",
  },
  profile_disabled: {
    en: "The administrator disabled the work profile",
    ru: "Администратор отключил рабочий профиль",
  },
  profile_service_only: {
    en: "Only the person or their agent relaying their words can write to the profile",
    ru: "В профиль может писать только сам человек или его агент, передающий его слова",
  },
  profile_preview: {
    en: "The work profile cannot be changed in preview",
    ru: "В режиме просмотра рабочий профиль изменить нельзя",
  },
  section_too_long: {
    en: "The “{title}” section is too long",
    ru: "Раздел «{title}» слишком длинный",
  },
  open_refused_in_section: {
    en: "In the “{title}” section, content resembling {reasons} was found. Your cloud AI agents read your profile. Remove that content and save again",
    ru: "В разделе «{title}» найдено содержимое, похожее на {reasons}. Ваши облачные ИИ-агенты читают ваш профиль. Уберите это содержимое и сохраните снова",
  },
  open_refused: {
    en: "In the profile, content resembling {reasons} was found. Your cloud AI agents read your profile. Remove that content and save again",
    ru: "В профиле найдено содержимое, похожее на {reasons}. Ваши облачные ИИ-агенты читают ваш профиль. Уберите это содержимое и сохраните снова",
  },
  open_refused_hint: {
    en: "Your profile was unchanged. Remove that content from the section and save again",
    ru: "Ваш профиль не изменился. Уберите это содержимое из раздела и сохраните снова",
  },
  copy_refused_in_section: {
    en: "In the “{title}” section you show to colleagues, content resembling {reasons} was found. Colleagues and their AI agents read it in “Company knowledge”. Remove that content or stop showing the section to colleagues, then save again",
    ru: "В разделе «{title}», который вы показываете коллегам, найдено содержимое, похожее на {reasons}. Коллеги и их ИИ-агенты читают его в разделе «Общие знания компании». Уберите это содержимое или перестаньте показывать раздел коллегам, затем сохраните снова",
  },
  copy_refused: {
    en: "In the content you show to colleagues, content resembling {reasons} was found. Colleagues and their AI agents read it in “Company knowledge”. Remove that content or stop showing the section to colleagues, then save again",
    ru: "В том, что вы показываете коллегам, найдено содержимое, похожее на {reasons}. Коллеги и их ИИ-агенты читают это в разделе «Общие знания компании». Уберите это содержимое или перестаньте показывать раздел коллегам, затем сохраните снова",
  },
  copy_refused_hint: {
    en: "Your profile was unchanged. Remove that content from the section or clear “Show to colleagues”",
    ru: "Ваш профиль не изменился. Уберите это содержимое из раздела или снимите отметку «Показывать коллегам»",
  },
});
