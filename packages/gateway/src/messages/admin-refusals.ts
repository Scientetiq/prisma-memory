// Refusals and notes of the admin routes of admin.ts a person reads (the admin panel, the first-run page, the console sign-in):
// rendered per request — the reader's language for the web app, the installation language for a key or the command line.
import { defineMessages } from "./define.ts";

export const ADMIN_REFUSAL = defineMessages("gateway.admin-refusals", {
  the_second_factor_cannot_be: {
    en: "The second factor cannot be checked right now; try again later",
    ru: "Сейчас не удаётся проверить второй фактор. Повторите позже",
  },
  a_second_factor_is_required: {
    en: "A second factor is required for this account, but none is set up. Reset it with tools/admin/local-totp-reset.mjs on the server",
    ru: "Для этой учётной записи нужен второй фактор, но он не настроен. Сбросьте его на сервере командой tools/admin/local-totp-reset.mjs",
  },
  the_database_clock_and_this: {
    en: "The database clock and this server's clock differ by {abs} seconds (at most {session_clock_skew_sec} allowed, either way), so a session could not be used. Nothing was used: ask the operator to fix the time synchronization",
    ru: "Часы базы данных и часы этого сервера расходятся на {abs} с (допустимо не больше {session_clock_skew_sec} в любую сторону), поэтому сеанс использовать не удалось. Ничего не использовано: попросите оператора исправить синхронизацию времени",
  },
  the_sign_in_was_interrupted: {
    en: "The sign-in was interrupted. Sign in again",
    ru: "Вход прерван. Войдите снова",
  },
  the_sign_in_was_interrupted_2: {
    en: "The sign-in was interrupted after your code was accepted. That code is now used: sign in again with the next code from your authenticator app",
    ru: "Вход прерван после того, как ваш код был принят. Этот код уже использован: войдите снова со следующим кодом из приложения-аутентификатора",
  },
  the_sign_in_was_interrupted_3: {
    en: "The sign-in was interrupted after your recovery code was accepted. That code is now used up: sign in again with another recovery code",
    ru: "Вход прерван после того, как ваш код восстановления был принят. Этот код израсходован: войдите снова с другим кодом восстановления",
  },
  another_sign_in_or_a: {
    en: "Another sign-in or a change of this account's second factor is in progress. Try again in a few seconds",
    ru: "Идёт другой вход или смена второго фактора этой учётной записи. Повторите через несколько секунд",
  },
  too_many_wrong_codes_the: {
    en: "Too many wrong codes: the second factor is locked for a while",
    ru: "Слишком много неверных кодов: второй фактор на время заблокирован",
  },
  the_code_is_wrong_or: {
    en: "The code is wrong or was already used. Check the time on the phone",
    ru: "Код неверный или уже использован. Проверьте время на телефоне",
  },
  enter_the_code_from_your: {
    en: "Enter the code from your authenticator app or a recovery code",
    ru: "Введите код из приложения-аутентификатора или код восстановления",
  },
  the_second_factor_is_unavailable: {
    en: "The second factor is unavailable; try again later",
    ru: "Второй фактор недоступен. Повторите позже",
  },
  a_second_factor_is_required_2: {
    en: "A second factor is required by the installation policy",
    ru: "Политика установки требует второй фактор",
  },
  send_login_install_code_and: {
    en: "Send login, install code and an optional boolean remove",
    ru: "Передайте login, install code и необязательное логическое значение remove",
  },
  the_install_code_is_incorrect: {
    en: "The install code is incorrect",
    ru: "Установочный код неверный",
  },
  too_many_install_code_attempts: {
    en: "Too many install-code attempts",
    ru: "Слишком много попыток ввода установочного кода",
  },
  a_supplied_install_code_is: {
    en: "A supplied install code is required for console recovery",
    ru: "Для восстановления через консоль нужен переданный установочный код",
  },
  the_audit_journal_is_unavailable: {
    en: "The audit journal is unavailable, so sign-in is not possible right now. Your code was not used: try again once the journal is back",
    ru: "Журнал аудита недоступен, поэтому войти сейчас нельзя. Ваш код не использован: повторите, когда журнал вернётся",
  },
  the_audit_journal_refused_the: {
    en: "The audit journal refused the record of a sign-in moments ago, so sign-in is paused for up to {audit_write_hold_sec} seconds to keep your codes. Your code was not used: try again in {audit_hold} seconds",
    ru: "Журнал аудита только что отказался записать вход, поэтому вход приостановлен не больше чем на {audit_write_hold_sec} с, чтобы сохранить ваши коды. Ваш код не использован: повторите через {audit_hold} с",
  },
  incorrect_login_or_password: {
    en: "Incorrect login or password",
    ru: "Неверный логин или пароль",
  },
  too_many_failed_sign_in: {
    en: "Too many failed sign-in attempts",
    ru: "Слишком много неудачных попыток входа",
  },
  a_sign_in_is_already: {
    en: "A sign-in is already being checked. Try again in a few seconds",
    ru: "Вход уже проверяется. Повторите через несколько секунд",
  },
  the_system_key_is_shown: {
    en: "The system key is shown only once",
    ru: "Системный ключ показывается только один раз",
  },
  the_system_key_was_not: {
    en: "The system key was not created because admin.system_key_admin is off. Sign in through the admin panel",
    ru: "Системный ключ не создан, потому что admin.system_key_admin выключен. Войдите через панель администратора",
  },
  the_first_administrator_already_exists: {
    en: "The first administrator already exists",
    ru: "Первый администратор уже существует",
  },
  the_login_must_be_1: {
    en: "The login must be 1 to {admin_login_max} characters",
    ru: "Логин должен быть от 1 до {admin_login_max} знаков",
  },
  provide_login_and_password_at: {
    en: "Provide login and password (at least 12 characters)",
    ru: "Укажите логин и пароль (не короче 12 знаков)",
  },
  assigning_the_first_administrator_to: {
    en: "Assigning the first administrator to a person’s profile requires the installation code (MEMORY_FIRST_RUN_CODE). This installation has no code",
    ru: "Чтобы назначить первого администратора в профиль человека, нужен код установки (MEMORY_FIRST_RUN_CODE). В этой установке кода нет",
  },
  too_many_failed_attempts: {
    en: "Too many failed attempts",
    ru: "Слишком много неудачных попыток",
  },
  the_request_body_exceeds_the: {
    en: "The request body exceeds the size limit",
    ru: "Тело запроса превышает допустимый размер",
  },
  the_record_already_has_a: {
    en: "The record already has a newer move. This move does not need a retry",
    ru: "У записи уже есть более новый перенос. Этот перенос повторять не нужно",
  },
  space_is_not_archived: {
    en: "Space {slug} is not archived",
    ru: "Пространство {slug} не в архиве",
  },
  to_restore_a_personal_space: {
    en: "To restore a personal space, reactivate the person in the org table or their profile",
    ru: "Чтобы восстановить личное пространство, снова активируйте человека в орг-таблице или в его профиле",
  },
  a_department_space_with_records: {
    en: "A department space with records cannot be archived because it is managed by the org table",
    ru: "Пространство подразделения с записями нельзя архивировать: им управляет орг-таблица",
  },
  a_personal_space_is_archived: {
    en: "A personal space is archived only when the person is deactivated in the org table",
    ru: "Личное пространство архивируется только когда человека деактивируют в орг-таблице",
  },
  company_knowledge_org_cannot_be: {
    en: "Company knowledge (org) cannot be archived. Each installation has only one such space",
    ru: "Общие знания компании (org) архивировать нельзя. В каждой установке такое пространство одно",
  },
  department_exists_provisioning_does_not: {
    en: "department {existing} exists: provisioning does not move it under another department (parent_department_code)",
    ru: "подразделение {existing} уже есть: создание не переносит его под другое подразделение (parent_department_code)",
  },
  department_exists_a_new_person: {
    en: "department {existing} exists: a new person joins it as a member; its head or deputy is set in the panel or by the org table import",
    ru: "подразделение {existing} уже есть: новый человек входит в него участником, а его руководитель или заместитель задаётся в панели или загрузкой орг-таблицы",
  },
  department_has_no_department_code: {
    en: "department “{department}” has no department_code (access.require_department_code)",
    ru: "у подразделения «{department}» нет department_code (access.require_department_code)",
  },
  employee_id_appears_more_than: {
    en: "employee ID {employee_id} appears more than once in the list (row {row})",
    ru: "табельный номер {employee_id} встречается в списке больше одного раза (строка {row})",
  },
  login_appears_more_than_once: {
    en: "login appears more than once in the list (row {row})",
    ru: "login встречается в списке больше одного раза (строка {row})",
  },
  active_must_be_a_boolean: {
    en: "active must be a boolean value, not a string",
    ru: "active должно быть логическим значением (boolean), а не строкой",
  },
  login_e_mail_address_and: {
    en: "login (e-mail address) and display_name are required",
    ru: "login (адрес почты) и display_name обязательны",
  },
  /** A system key is asked for (contracts/edge/error-codes.json system_key_removed) */
  system_key_removed: {
    en: "This route does not issue system keys; for maintenance use an administrator session or the server command line (memory-admin), which issues and rotates the system key in basic mode",
    ru: "Этот маршрут не выдаёт системные ключи. Для обслуживания используйте сеанс администратора или командную строку сервера (memory-admin), которая в режиме basic выдаёт и заменяет системный ключ",
  },
  /** {login_max}, {password_max} — numbers */
  credentials_too_long: {
    en: "The login can be up to {login_max} characters and the password up to {password_max}",
    ru: "Логин может быть не длиннее {login_max} знаков, а пароль — не длиннее {password_max}",
  },
  /** A one-time code of the sign-in that is not one */
  otp_shape: {
    en: "otp: six digits from the authenticator app or a recovery code, at most 64 characters",
    ru: "otp: шесть цифр из приложения-аутентификатора или код восстановления, не больше 64 знаков",
  },
});
