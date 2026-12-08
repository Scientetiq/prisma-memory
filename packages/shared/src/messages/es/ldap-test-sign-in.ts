import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_TEST } from "../ldap-test-sign-in.ts";

export default overlay<typeof LDAP_TEST>()({
  addresses: "direcciones accesibles: {list}",
  addresses_none: "direcciones accesibles: ninguna",
  service_bind: "cuenta de servicio aceptada ({server})",
  user_search: "coincidencias del filtro: {count}",
  user_search_many:
    "coincidencias del filtro: {count} (se requiere exactamente una coincidencia. El inicio de sesión se rechaza antes de comprobar la contraseña)",
  user_bind_held:
    "no se comprobó la contraseña porque esta cuenta del directorio acumuló demasiados intentos fallidos seguidos",
  user_bind_rejected: "el directorio rechazó la contraseña",
  user_bind_rejected_why: "el directorio rechazó la contraseña: {why}",
  subcode_unknown: "subcódigo {code}",
  user_bind_ok: "el directorio aceptó la contraseña",
  group_ok: "grupo de acceso: {groups}",
  group_none:
    "la persona no pertenece a ningún grupo de acceso, por lo que se rechazó el inicio de sesión",
  ad_525: "cuenta no encontrada",
  ad_52e: "contraseña incorrecta",
  ad_530: "el inicio de sesión está bloqueado en este momento",
  ad_531: "el inicio de sesión desde este equipo está bloqueado",
  ad_532: "contraseña caducada",
  ad_533: "cuenta desactivada",
  ad_701: "cuenta caducada",
  ad_773: "es obligatorio cambiar la contraseña",
  ad_775: "cuenta bloqueada",
});
