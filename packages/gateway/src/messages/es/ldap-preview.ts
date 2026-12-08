import { overlay } from "@memory/shared/i18n-overlay";
import type { LDAP_PREVIEW } from "../ldap-preview.ts";

export default overlay<typeof LDAP_PREVIEW>()({
  attribute_missing: "{failure} (objectGUID no mide 16 bytes)",
  guid_conflict:
    "Se denegará el inicio de sesión: el perfil con este correo electrónico o número de empleado ya está vinculado a otra cuenta del directorio (otro objectGUID vinculado por el inicio de sesión o por la tabla organizativa). Una coincidencia no cambia el vínculo",
  guid_link_unconfirmed:
    "Se denegará el inicio de sesión: el vínculo entre este objectGUID y el perfil no está confirmado (es provisional por la tabla organizativa o está desactivado), y el número de empleado y el correo electrónico del directorio apuntan a otro perfil",
  rights_base:
    "integrante de la plantilla: su espacio personal, Conocimiento de la empresa, sus equipos y el espacio de su departamento (según la tabla organizativa)",
  rights_note:
    "el perfil se crea en el primer inicio de sesión; la administración de la memoria asigna los roles",
  own_only:
    "Solo puedes probar el inicio de sesión con tu propia cuenta o con un nombre de usuario de prueba (un dominio .test o corp.test). El panel de administración no comprueba la contraseña de otra persona",
  empty_password:
    "No se comprobará una contraseña vacía, porque el directorio la aceptaría como inicio de sesión anónimo",
  domain_not_allowed: "El dominio «{domain}» queda fuera de ldap.domains",
  ambiguous:
    "El filtro encontró más de una coincidencia. Se denegaría el inicio de sesión antes de comprobar la contraseña",
  not_found: "El filtro no encontró ningún registro",
  bad_password:
    "El directorio rechazó la contraseña (la persona vería «El nombre de usuario o la contraseña no son correctos»)",
});
