import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_FAILURES } from "../ldap-failures.ts";

export default overlay<typeof LDAP_FAILURES>()({
  ldap_disabled:
    "El inicio de sesión con el directorio de la empresa está desactivado. La administración de la memoria puede activarlo en «Inicio de sesión y LDAP» del panel de administración",
  ldap_not_configured:
    "El inicio de sesión con el directorio no está del todo configurado. La administración puede revisar «Inicio de sesión y LDAP» en el panel de administración",
  ldap_dns_failed:
    "El servidor de la memoria no puede resolver el nombre del controlador del directorio. Introduce las direcciones IP de los controladores y el nombre para verificar el certificado, o configura el DNS en el servidor de la memoria",
  ldap_unreachable:
    "El servidor de la memoria no puede conectarse con los controladores del directorio. Revisa la dirección, el puerto y el acceso de red desde el servidor de la memoria",
  ldap_tls_failed:
    "No se pudo establecer una conexión segura con el directorio. Revisa el modo de cifrado, el certificado raíz y el nombre del certificado",
  ldap_service_bind_failed:
    "El directorio rechazó la cuenta de servicio de la memoria. Revisa su DN y su contraseña en «Inicio de sesión y LDAP»",
  ldap_base_dn_invalid:
    "El base DN configurado no existe en el directorio. Revísalo en «Inicio de sesión y LDAP»",
  ldap_search_failed:
    "El directorio no pudo buscar a la persona. Revisa el filtro «Quién puede iniciar sesión» y los permisos de la cuenta de servicio",
  ldap_timeout:
    "El directorio superó el tiempo de espera. Revisa la disponibilidad de los controladores y los tiempos de espera en «Inicio de sesión y LDAP»",
  ldap_attribute_missing:
    "El directorio no devolvió un atributo necesario. Revisa los nombres de los atributos en «Inicio de sesión y LDAP»",
  checkAfterSuspension:
    "«Comprobar conexión» puede ejecutarse durante la suspensión no antes de las {at}",
  checkDuringSuspension:
    "durante la suspensión, solo una persona con una sesión personal puede usar «Comprobar conexión», como máximo una vez cada 5 min. Las claves de sistema, las sesiones de herramientas y las sesiones de emergencia no pueden usarlo",
  detailAndCheck: "{detail}; {check}",
});
