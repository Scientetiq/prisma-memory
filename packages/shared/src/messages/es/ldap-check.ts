import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_CHECK } from "../ldap-check.ts";

export default overlay<typeof LDAP_CHECK>()({
  config_incomplete: "los ajustes están incompletos o contienen errores",
  config_complete: "los ajustes están completos",
  config_disabled:
    "los ajustes están completos, pero el inicio de sesión con el directorio está desactivado (ldap.enabled)",
  tls_plain:
    "sin cifrado, las contraseñas viajan por la red en texto sin cifrar (se registra la confirmación de la administración: ldap.insecure_ack)",
  dns_failed: "{failure}. No se pudo resolver: {hosts}",
  dns_ok: "los nombres de los controladores se resuelven desde el servidor de la memoria",
  tcp_responding: "responden: {addresses}",
  tcp_skipped: "{responding}; omitidos: {addresses}",
  ldaps_ok: "LDAPS: certificado «{subject}» de «{issuer}» verificado ({protocol})",
  tls_failed: "{failure}: {reason}",
  tls_altname:
    "el certificado es para {names} y el nombre comprobado fue «{checked}». Usa un nombre de controlador del certificado o indica «Nombre del servidor en el certificado» ({error})",
  tls_untrusted:
    "el certificado «{subject}» lo emitió «{issuer}», en quien la memoria no confía. Pega el certificado raíz del directorio en «Certificado raíz del directorio (PEM)» ({error})",
  tls_expired: "el certificado «{subject}» caducó el {date} ({error})",
  tls_other_names: "otros nombres",
  starttls_ok: "StartTLS: canal seguro establecido y certificado verificado",
  bind_ok: "cuenta de servicio aceptada ({address})",
  base_dn_ok: "base DN encontrado: {dn}",
  group_found: "grupo de acceso encontrado: {group}",
  group_many: "Más de un grupo coincide con el nombre «{group}». Indica el DN",
  group_missing: "el grupo de acceso «{group}» no se encontró en el directorio",
  stopped:
    "la conexión de la cuenta de servicio está suspendida tras el rechazo del directorio. No se envió ninguna solicitud. La suspensión dura {when}",
  stopped_data:
    "la conexión de la cuenta de servicio está suspendida tras el rechazo del directorio (datos {subcode}). No se envió ninguna solicitud. La suspensión dura {when}",
  stopped_until_change:
    "hasta que cambies la contraseña o la cuenta en «Inicio de sesión y LDAP»",
  stopped_until_time:
    "hasta las {at} como mínimo (resuelve el subcódigo de AD en el directorio)",
});
