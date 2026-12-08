import { overlay } from "@memory/shared/i18n-overlay";
import type { AUTHCHECK_CLOSED } from "../authcheck-closed.ts";

export default overlay<typeof AUTHCHECK_CLOSED>()({
  threshold_unknown:
    "El umbral de bloqueo de AD no está definido (edge.ad_lockout_threshold). No se comprueban las contraseñas del inicio de sesión desde el exterior",
  window_unknown:
    "El intervalo del contador de contraseñas incorrectas de AD no está definido (edge.ad_lockout_window_min)",
  pdc_unset: "el controlador de dominio principal no está definido (edge.ad_pdc)",
  pdc_unreachable: "el controlador de dominio principal no responde",
  counter_unreadable: "no se puede leer el contador de contraseñas incorrectas del directorio",
  pso_unreadable: "no se pudo leer la política de contraseñas (PSO) del directorio",
  tls_none: "no hay una conexión segura con el directorio",
  no_keys:
    "al servicio de comprobación de inicio de sesión le faltan las claves de solicitud o las claves de firma del perímetro externo",
  anchors_invalid: "las anclas del perímetro externo no superaron la validación",
  login_disabled: "el inicio de sesión desde el exterior está desactivado (edge.login_enabled)",
  settings_invalid:
    "los ajustes del servicio de comprobación de inicio de sesión están dañados",
  groups_unreadable:
    "no se pueden leer del directorio los grupos de inicio de sesión y de denegación",
  pdc_not_emulator:
    "edge.ad_pdc no figura en ldap.servers, no es el emulador de PDC o no se puede leer su rol",
  closed:
    "el servicio de comprobación de inicio de sesión está bloqueado por un motivo que la puerta de enlace desconoce",
});
