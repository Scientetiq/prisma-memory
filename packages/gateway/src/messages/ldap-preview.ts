// Texts of the sign-in test in “Sign-in and LDAP” (ldap-login.ts: the preview of the outcome, the rights a person would get,
// the refusal to test someone else's account), in the reader's language.
import { defineMessages } from "./define.ts";

export const LDAP_PREVIEW = defineMessages("gateway.ldap-preview", {
  /** {failure} — the failure text ldap_attribute_missing */
  attribute_missing: {
    en: "{failure} (objectGUID is not 16 bytes long)",
    ru: "{failure} (длина objectGUID не 16 байт)",
  },
  guid_conflict: {
    en: "Sign-in will be denied: the profile with this e-mail address or employee number is already linked to another directory account (a different objectGUID linked by sign-in or the org table). A match does not change the link",
    ru: "Вход будет отклонён: профиль с этим адресом электронной почты или табельным номером уже связан с другой учётной записью каталога (другой objectGUID, связанный при входе или через таблицу организации). Совпадение связь не меняет",
  },
  guid_link_unconfirmed: {
    en: "Sign-in will be denied: the link between this objectGUID and the profile is unconfirmed (provisional from the org table or disabled), and the directory employee number and e-mail address point elsewhere",
    ru: "Вход будет отклонён: связь этого objectGUID с профилем не подтверждена (предварительная из таблицы организации или отключённая), а табельный номер и адрес электронной почты в каталоге указывают на другой профиль",
  },
  /** What every employee gets; “Company knowledge” is the name of the company space */
  rights_base: {
    en: "employee: their personal space, Company knowledge, their teams and their department’s space (from the org table)",
    ru: "сотрудник: его личное пространство, «Общие знания компании», его команды и пространство его отдела (из таблицы организации)",
  },
  /** Said instead of the roles when the person has no profile yet */
  rights_note: {
    en: "the profile is created at first sign-in; the memory administrator assigns roles",
    ru: "профиль создаётся при первом входе; роли назначает администратор памяти",
  },
  /** Refusal of a test sign-in with another person's account */
  own_only: {
    en: "You can only test sign-in with your own account or a test login (a .test or corp.test domain). The admin panel does not check someone else’s password",
    ru: "Проверить вход можно только со своей учётной записью или с тестовым логином (домен .test или corp.test). Панель администратора не проверяет чужой пароль",
  },
  empty_password: {
    en: "An empty password will not be checked because the directory would accept it as anonymous sign-in",
    ru: "Пустой пароль не проверяется: каталог принял бы его как анонимный вход",
  },
  domain_not_allowed: {
    en: "The domain “{domain}” is outside ldap.domains",
    ru: "Домен «{domain}» не входит в ldap.domains",
  },
  ambiguous: {
    en: "The filter found more than one match. Sign-in would be denied before the password check",
    ru: "Фильтр нашёл больше одной записи. Вход был бы отклонён до проверки пароля",
  },
  not_found: {
    en: "The filter found no records",
    ru: "Фильтр не нашёл ни одной записи",
  },
  bad_password: {
    en: "The directory rejected the password (the person would see “Incorrect login or password”)",
    ru: "Каталог отклонил пароль (человек увидел бы «Неверный логин или пароль»)",
  },
});
