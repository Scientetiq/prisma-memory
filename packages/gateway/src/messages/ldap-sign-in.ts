// Refusals of the company-account sign-in and of “Test sign-in” (ldap-login.ts) a person reads: rendered per request, the rule
// of the sign-in failure tables (a request without a signed-in person gets the installation language).
import { defineMessages } from "./define.ts";

export const LDAP_SIGN_IN = defineMessages("gateway.ldap-sign-in", {
  too_many_failed_attempts_for: {
    en: "Too many failed attempts for this account. Try again in {minutes} min. (The ldap.max_failures_per_login limit protects the account from lockout in AD)",
    ru: "Слишком много неудачных попыток для этой учётной записи. Повторите через {minutes} мин. (Лимит ldap.max_failures_per_login защищает учётную запись от блокировки в AD)",
  },
  the_audit_log_is_unavailable: {
    en: "The audit log is unavailable, so sign-in was not completed. Try again later",
    ru: "Журнал аудита недоступен, поэтому вход не завершён. Повторите позже",
  },
  too_many_failed_sign_in: {
    en: "Too many failed sign-in attempts. Try again in {minutes} min.",
    ru: "Слишком много неудачных попыток входа. Повторите через {minutes} мин.",
  },
  the_password_is_longer_than: {
    en: "The password is longer than 1024 characters",
    ru: "Пароль длиннее 1024 знаков",
  },
  the_installation_is_not_serving: {
    en: "The installation is not serving requests (fail-closed): see /api/v1/health",
    ru: "Установка не обслуживает запросы (fail-closed): см. /api/v1/health",
  },
  sign_in_with_a_company: {
    en: "Sign-in with a company account is accepted only from the workspace server",
    ru: "Вход с учётной записью компании принимается только от сервера рабочего места",
  },
  incorrect_login_or_password: {
    en: "Incorrect login or password",
    ru: "Неверный логин или пароль",
  },
  in_flight_account: {
    en: "A sign-in for this account is already being checked. Try again in a few seconds",
    ru: "Вход для этой учётной записи уже проверяется. Повторите через несколько секунд",
  },
  in_flight_address: {
    en: "Too many sign-in attempts from this address. Try again in a few seconds",
    ru: "Слишком много попыток входа с этого адреса. Повторите через несколько секунд",
  },
  /** The detail of the step “user_bind” in “Test sign-in” when the directory did not answer the password check */
  unanswered_bind: {
    en: "the directory did not respond to the password check. The attempt counts toward the account’s failed sign-in limit because the directory may have counted it too",
    ru: "каталог не ответил на проверку пароля. Попытка засчитывается в лимит неудачных входов учётной записи, потому что каталог мог засчитать её тоже",
  },
  /** The directory password is closed on the workspace sign-in page (ldap.password_login = false with the identity provider on). */
  password_login_off: {
    en: "Sign-in with the company account password is closed on this installation. Use “Sign in with company single sign-on” on the sign-in page",
    ru: "Вход по паролю учётной записи компании на этой установке закрыт. Войдите кнопкой «Войти через единый вход компании» на странице входа",
  },
  /** A sign-in name the route cannot read (the sign-in and the test sign-in). */
  name_rules: {
    en: "Sign-in name — as in the company: jsmith, jsmith@example.com or EXAMPLE\\jsmith (Latin letters, no spaces)",
    ru: "Имя для входа — как в компании: jsmith, jsmith@example.com или EXAMPLE\\jsmith (латинские буквы, без пробелов)",
  },
});
