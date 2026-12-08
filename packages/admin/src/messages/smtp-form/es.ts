// The SMTP form in Spanish. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const SMTP_GROUPS: Messages<typeof en.SMTP_GROUPS> = [
    { title: "Servidor", fields: [
            { key: "host", category: "smtp", kind: "text", label: "Servidor de correo", placeholder: "mail.example.com", hint: "Nombre de servidor o dirección IPv4, sin esquema ni puerto." },
            { key: "port", category: "smtp", kind: "number", label: "Puerto", hint: "587 para STARTTLS, 465 para TLS desde el primer byte y 25 para el envío sin cifrar." },
            { key: "security", category: "smtp", kind: "smtp_security", label: "Cifrado", hint: "STARTTLS activa TLS tras la conexión en el puerto 587. En el puerto 465, TLS se usa desde el primer byte. El certificado del servidor se comprueba siempre." },
            { key: "insecure_ack", category: "smtp", kind: "bool", label: "Entiendo que, sin cifrado, el nombre de usuario, la contraseña y los mensajes viajan por la red en claro" },
            { key: "ca_cert", category: "smtp", kind: "multiline", label: "Certificado raíz del servidor (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Obligatorio si el certificado del servidor de correo lo emite una autoridad de certificación interna. Si se deja vacío, se usa el almacén de certificados de confianza del sistema del servidor de la memoria." },
            { key: "timeout_sec", category: "smtp", kind: "number", label: "Tiempo de espera, s", hint: "1–120 para la conexión y para cada respuesta del servidor." },
        ] },
    { title: "Cuenta de envío", hint: "Si se deja vacío el nombre de usuario, el correo se envía sin autenticación. El servidor de correo autoriza la retransmisión según la dirección del servidor de la memoria.", fields: [
            { key: "username", category: "smtp", kind: "text", label: "Nombre de usuario", placeholder: "memory@example.com" },
            { key: "password", category: "smtp", kind: "secret", label: "Contraseña" },
        ] },
    { title: "Mensajes", fields: [
            { key: "from_address", category: "smtp", kind: "text", label: "Dirección de envío", placeholder: "memory@example.com" },
            { key: "from_name", category: "smtp", kind: "text", label: "Nombre de envío", get placeholder() { return `${productName()}`; } },
            { key: "workplace_url", category: "access", kind: "text", label: "URL del portal para enlaces", placeholder: "https://memory.example.com",
                hint: "El correo y las respuestas de los agentes incluyen enlaces al portal. Si se deja vacío, se menciona el apartado sin incluir el enlace." },
            { key: "admin_email", category: "smtp", kind: "text", label: "Correo de notificaciones para la administración", placeholder: "admin@example.com",
                hint: "Recibe avisos de errores e informes de la memoria. Si se deja vacío, las notificaciones solo aparecen en el panel de administración." },
        ] },
    { title: "Cola", hint: "El correo se pone en cola. Ante un error temporal, se reintenta el envío y se duplica el tiempo de espera entre intentos, hasta un máximo de una hora. Si falla el último intento, el mensaje se marca como «con error» y se indica el motivo.", fields: [
            { key: "max_attempts", category: "smtp", kind: "number", label: "Intentos por mensaje", hint: "1–20." },
            { key: "retry_base_sec", category: "smtp", kind: "number", label: "Espera inicial antes del reintento, s", hint: "1–3600." },
            { key: "keep_days", category: "smtp", kind: "number", label: "Conservación del historial de correo, días", hint: "1–365. Los mensajes enviados y aquellos cuyo envío se ha abandonado se conservan durante ese plazo y luego se eliminan." },
        ] },
];

export const SMTP_ENABLED: Messages<typeof en.SMTP_ENABLED> = { key: "enabled", category: "smtp", kind: "bool", label: "Envío de correo activado",
    hint: "Cuando se desactiva el envío de correo, los mensajes quedan en cola. Actívalo una vez configurados el servidor y la dirección de envío. Puedes enviar un mensaje de prueba aunque el envío de correo esté desactivado." };

export const MAIL_KIND_TITLES: Messages<typeof en.MAIL_KIND_TITLES> = {
    test: "mensaje de prueba",
    approval: "solicitud de aprobación",
    meeting_delete: "solicitud de eliminación de una reunión",
    curator_digest: "resumen periódico semanal de curaduría",
    meeting_new: "notificación de nueva reunión",
    custody: "registros confiados de una persona que dejó la empresa",
};

export const MAIL_STATUS_TITLES: Messages<typeof en.MAIL_STATUS_TITLES> = {
    pending: "en espera",
    sending: "en curso",
    sent: "enviado",
    failed: "con error",
    cancelled: "cancelado",
};

export const SMTP_ERROR_TITLES: Messages<typeof en.SMTP_ERROR_TITLES> = {
    smtp_not_configured: "el correo no está configurado",
    smtp_dns_failed: "no se pudo resolver el nombre del servidor",
    smtp_unreachable: "no se puede conectar con el servidor",
    smtp_timeout: "el servidor no respondió a tiempo",
    smtp_tls_failed: "error de cifrado o del certificado",
    smtp_auth_failed: "el servidor rechazó la autenticación",
    smtp_rejected: "el servidor rechazó la entrega",
    smtp_temporary: "rechazo temporal",
    smtp_interrupted: "se interrumpió la entrega",
    smtp_failed: "no se envió el correo",
    participant_removed: "se retiró a la persona de la lista de participantes de la reunión",
    recipient_not_participant: "la persona destinataria no participa en la reunión",
    recipient_check_failed: "no se pudo comprobar quién recibe el mensaje",
    custody_not_current: "los datos de custodia ya no coinciden con los del mensaje",
};

export const TEXT: Messages<typeof en.TEXT> = {
  unencryptedDelivery: "envío sin cifrar",
  portNormallyUsesButTLSFromThe: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `El puerto ${value1} suele usar ${value2}, pero se ha seleccionado TLS desde el primer byte. Puede agotarse el tiempo de espera del mensaje de prueba. TLS suele usar el puerto 465.`,
  noEncryption: "sin cifrado",
  portNormallyExpectsTLSFromTheFirst: (value1: string | number | null | undefined): string => `El puerto 465 suele esperar TLS desde el primer byte, pero se ha seleccionado «${value1}». Puede agotarse el tiempo de espera del mensaje de prueba. STARTTLS suele usar el puerto 587 y el envío sin cifrar, el 25.`,
  aLoginIsSetWithoutAPassword: "se ha indicado un nombre de usuario sin contraseña. Indica una contraseña o borra el nombre de usuario para enviar sin autenticación",
  aSenderAddressIsRequired: "se requiere una dirección de envío",
  aServerIsRequiredMailExampleCom: "se requiere un servidor (mail.example.com)",
  mailLogRetentionMustBeDays: "el historial de correo debe conservarse de 1 a 365 días",
  retryDelayMustBeSeconds: "la espera entre reintentos debe ser de 1 a 3600 segundos",
  attemptsMustBe: "debe haber entre 1 y 20 intentos",
  timeoutMustBeSeconds: "el tiempo de espera debe ser de 1 a 120 segundos",
  administratorEmailMustBeAnEmailAddress: "el correo de la administración debe ser una dirección de correo electrónico",
  senderNameMustBeOneLineAt: "el nombre de envío debe ocupar una sola línea de hasta 100 caracteres, sin comillas ni signos de ángulo",
  senderAddressMustBeAnEmailAddress: "la dirección de envío debe ser una dirección de correo electrónico (memory@example.com)",
  loginMustBeOneLineAtMost: "el nombre de usuario debe ocupar una sola línea de hasta 254 caracteres",
  theRootCertificateCouldNotBeParsed: "no se pudo interpretar el certificado raíz: falta el bloque -----BEGIN CERTIFICATE-----",
  withoutEncryptionMailLoginAndPasswordTravel: "sin cifrado, el correo, el nombre de usuario y la contraseña viajan en claro. Confirma que entiendes el riesgo o elige STARTTLS",
  encryptionMustBeSTARTTLSTLSOrNo: "el cifrado debe ser STARTTLS, TLS o sin cifrado",
  portMustBeForSTARTTLSForTLS: "el puerto debe estar entre 1 y 65 535 (587 para STARTTLS, 465 para TLS)",
  serverMustBeAHostNameMail: "el servidor debe ser un nombre de servidor (mail.example.com) o una dirección IPv4, sin esquema ni puerto",
};
