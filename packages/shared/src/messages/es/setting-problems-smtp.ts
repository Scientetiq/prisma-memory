import { overlay } from "../../i18n-overlay.ts";
import type { SP_SMTP } from "../setting-problems-smtp.ts";

export default overlay<typeof SP_SMTP>()({
  serverANameMailExampleCom:
    "server: un nombre (mail.example.com) o una dirección IPv4, sin esquema ni puerto",
  portMustBe165535587: "port debe estar entre 1 y 65535 (587 para STARTTLS, 465 para TLS)",
  encryptionMustBeStarttlsTlsOr: "el cifrado debe ser STARTTLS, TLS o sin cifrado",
  withoutEncryptionMailLoginAndPassword:
    "sin cifrado, el correo, el nombre de usuario y la contraseña viajan en texto sin protección; confirma el riesgo o elige STARTTLS",
  couldNotParseTheRootCertificate: "no se pudo interpretar el certificado raíz: {message}",
  loginMustBeOneLineAt:
    "el nombre de usuario debe ocupar una sola línea, de hasta 254 caracteres",
  senderAddressAnEMailMemory: "dirección del remitente: un correo electrónico (memory@example.com)",
  senderNameMustBeOneLine:
    "el nombre del remitente debe ocupar una sola línea, de hasta 100 caracteres, sin comillas ni corchetes angulares",
  administratorEmailMustBeAnEmail:
    "el correo de la administración debe ser una dirección de correo electrónico",
  timeoutMustBe1120Seconds: "el tiempo de espera debe ser de 1 a 120 segundos",
  attemptsMustBe120: "los intentos deben ser de 1 a 20",
  retryDelayMustBe13600: "la espera entre reintentos debe ser de 1 a 3600 segundos",
  mailLogRetentionMustBe1: "la conservación del registro de correo debe ser de 1 a 365 días",
  aServerIsRequiredMailExample: "se requiere un servidor (mail.example.com)",
  aSenderAddressIsRequired: "se requiere una dirección del remitente",
  aLoginIsSetWithoutA:
    "hay un nombre de usuario sin contraseña; indica una contraseña o borra el nombre de usuario para enviar sin autenticación",
});
