import { overlay } from "@memory/shared/i18n-overlay";
import type { LDAP_SIGN_IN } from "../ldap-sign-in.ts";

export default overlay<typeof LDAP_SIGN_IN>()({
  too_many_failed_attempts_for:
    "Demasiados intentos fallidos con esta cuenta. Inténtalo de nuevo dentro de {minutes} min. (El límite ldap.max_failures_per_login protege la cuenta de un bloqueo en AD)",
  the_audit_log_is_unavailable:
    "El historial de auditoría no está disponible, por lo que el inicio de sesión no se completó. Inténtalo de nuevo más tarde",
  too_many_failed_sign_in:
    "Demasiados intentos fallidos de inicio de sesión. Inténtalo de nuevo dentro de {minutes} min.",
  the_password_is_longer_than: "La contraseña supera los 1024 caracteres",
  the_installation_is_not_serving:
    "La instalación no está atendiendo peticiones (rechazo por seguridad): consulta /api/v1/health",
  sign_in_with_a_company:
    "El inicio de sesión con la cuenta de la empresa solo se acepta desde el servidor del portal",
  incorrect_login_or_password: "El nombre de usuario o la contraseña no son correctos",
  in_flight_account:
    "Ya se está comprobando un inicio de sesión de esta cuenta. Inténtalo de nuevo en unos segundos",
  in_flight_address:
    "Demasiados intentos de inicio de sesión desde esta dirección. Inténtalo de nuevo en unos segundos",
  unanswered_bind:
    "el directorio no respondió a la comprobación de la contraseña. El intento cuenta para el límite de inicios de sesión fallidos de la cuenta, porque el directorio puede haberlo contado también",
  password_login_off:
    "El inicio de sesión con la contraseña de la cuenta de la empresa está cerrado en esta instalación. Usa «Usar el inicio de sesión único de la empresa» en la página de inicio de sesión",
  name_rules:
    "Nombre de usuario como en la empresa: jsmith, jsmith@example.com o EXAMPLE\\jsmith (letras latinas, sin espacios)",
});
