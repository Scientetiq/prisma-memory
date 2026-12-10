import { defineMessages } from "./define.ts";

export const LOCAL_LOGIN = defineMessages("gateway.local-login", {
  invalid: {
    en: "Wrong e-mail or password.",
    ru: "Неверная почта или пароль.",
  },
  limited: {
    en: "Too many failed sign-in attempts. Try again in {minutes} min.",
    ru: "Слишком много неудачных попыток входа. Повторите через {minutes} мин.",
  },
  in_flight: {
    en: "A sign-in is already being checked. Try again in a few seconds.",
    ru: "Вход уже проверяется. Повторите через несколько секунд.",
  },
  busy: {
    en: "The server is busy checking other sign-ins. Try again in a few seconds.",
    ru: "Сервер занят проверкой других входов. Повторите через несколько секунд.",
  },
  workplace_only: {
    en: "Sign-in with e-mail and password is accepted only from the workplace server.",
    ru: "Вход по почте и паролю принимается только от сервера рабочего места.",
  },
  bad_request: {
    en: "Send the e-mail, up to 200 characters, and the password, up to 1024 characters.",
    ru: "Укажите почту, до 200 знаков, и пароль, до 1024 знаков.",
  },
  audit_down: {
    en: "The audit journal is unavailable, so sign-in was not completed. Try again later.",
    ru: "Журнал аудита недоступен, поэтому вход не выполнен. Повторите позже.",
  },
  changed: {
    en: "The account changed while the sign-in was being checked. Sign in again.",
    ru: "Учётная запись изменилась, пока шла проверка входа. Войдите снова.",
  },
  internal: {
    en: "Sign-in was not completed because of an internal error. Try again later.",
    ru: "Вход не завершён из-за внутренней ошибки. Повторите позже.",
  },
  otp_required: {
    en: "Enter the code from your authenticator app.",
    ru: "Введите код из приложения-аутентификатора.",
  },
  bad_code: {
    en: "The code is wrong or has already been used. Enter a new code.",
    ru: "Код неверный или уже использован. Введите новый код.",
  },
  factor_locked: {
    en: "Too many wrong codes. Code entry is locked for a while. Try again later.",
    ru: "Слишком много неверных кодов. Ввод кода временно закрыт. Повторите позже.",
  },
  setup_required: {
    en: "To sign in, set up a second factor: an authenticator app on your phone.",
    ru: "Чтобы войти, подключите второй фактор: приложение-аутентификатор на телефоне.",
  },
  setup_invalid: {
    en: "This setup step has expired or was already used. Sign in again.",
    ru: "Этот шаг подключения устарел или уже использован. Войдите снова.",
  },
  setup_ended: {
    en: "Too many wrong codes. The setup was cancelled. Sign in again to start over.",
    ru: "Слишком много неверных кодов. Подключение отменено. Войдите снова, чтобы начать заново.",
  },
  factor_session_only: {
    en: "Only the person signed in to the workspace can manage their second factor.",
    ru: "Второй фактор может настроить только сам сотрудник, вошедший в рабочее место.",
  },
  factor_no_account: {
    en: "You do not sign in with an e-mail and a password, so there is no second factor to manage.",
    ru: "Вы не входите по почте и паролю, поэтому второй фактор настраивать не нужно.",
  },
  factor_bad_request: {
    en: "Send your password and, where asked, a code from the app or a recovery code.",
    ru: "Укажите пароль и, если просят, код из приложения или код восстановления.",
  },
  factor_wrong_password: {
    en: "The password is wrong.",
    ru: "Неверный пароль.",
  },
  factor_already_active: {
    en: "A second factor is already set up. To move it to another phone, choose replacement.",
    ru: "Второй фактор уже подключён. Чтобы перенести его на другой телефон, выберите замену.",
  },
  factor_not_active: {
    en: "No second factor is set up.",
    ru: "Второй фактор не подключён.",
  },
  factor_required_on: {
    en: "The administrator requires a second factor for everyone, so it cannot be switched off.",
    ru: "Администратор требует второй фактор от всех, поэтому отключить его нельзя.",
  },
  factor_nothing_pending: {
    en: "No setup is waiting for a code, or it has expired. Start again.",
    ru: "Нет подключения, которое ждёт код, или оно устарело. Начните заново.",
  },
});
