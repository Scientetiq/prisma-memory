// Setting problems of smtp.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_SMTP = defineMessages("shared.setting-problems-smtp", {
  serverANameMailExampleCom: {
    en: "server — a name (mail.example.com) or an IPv4 address, without a scheme and port",
    ru: "server — имя (mail.example.com) или адрес IPv4, без схемы и порта",
  },
  portMustBe165535587: {
    en: "port must be 1–65535 (587 for STARTTLS, 465 for TLS)",
    ru: "port должен быть от 1 до 65535 (587 для STARTTLS, 465 для TLS)",
  },
  encryptionMustBeStarttlsTlsOr: {
    en: "encryption must be STARTTLS, TLS or no encryption",
    ru: "encryption должно быть STARTTLS, TLS или без шифрования",
  },
  withoutEncryptionMailLoginAndPassword: {
    en: "without encryption, mail, login and password travel as plain text; acknowledge the risk or choose STARTTLS",
    ru: "без шифрования почта, логин и пароль передаются открытым текстом; подтвердите риск или выберите STARTTLS",
  },
  couldNotParseTheRootCertificate: {
    en: "could not parse the root certificate: {message}",
    ru: "не удалось разобрать корневой сертификат: {message}",
  },
  loginMustBeOneLineAt: {
    en: "login must be one line, at most 254 characters",
    ru: "логин должен быть одной строкой не длиннее 254 символов",
  },
  senderAddressAnEMailMemory: {
    en: "sender address — an e-mail (memory@example.com)",
    ru: "адрес отправителя — адрес электронной почты (memory@example.com)",
  },
  senderNameMustBeOneLine: {
    en: "sender name must be one line, at most 100 characters, without quotes or angle brackets",
    ru: "имя отправителя должно быть одной строкой не длиннее 100 символов, без кавычек и угловых скобок",
  },
  administratorEmailMustBeAnEmail: {
    en: "administrator email must be an email address",
    ru: "адрес электронной почты администратора должен быть адресом электронной почты",
  },
  timeoutMustBe1120Seconds: {
    en: "timeout must be 1–120 seconds",
    ru: "timeout — от 1 до 120 секунд",
  },
  attemptsMustBe120: {
    en: "attempts must be 1–20",
    ru: "число попыток — от 1 до 20",
  },
  retryDelayMustBe13600: {
    en: "retry delay must be 1–3600 seconds",
    ru: "задержка перед повтором — от 1 до 3600 секунд",
  },
  mailLogRetentionMustBe1: {
    en: "mail log retention must be 1–365 days",
    ru: "срок хранения журнала почты — от 1 до 365 дней",
  },
  aServerIsRequiredMailExample: {
    en: "a server is required (mail.example.com)",
    ru: "нужен сервер (mail.example.com)",
  },
  aSenderAddressIsRequired: {
    en: "a sender address is required",
    ru: "нужен адрес отправителя",
  },
  aLoginIsSetWithoutA: {
    en: "a login is set without a password; set a password or clear the login to send without authentication",
    ru: "логин задан без пароля; задайте пароль или очистите логин, чтобы отправлять без проверки подлинности",
  },
});
