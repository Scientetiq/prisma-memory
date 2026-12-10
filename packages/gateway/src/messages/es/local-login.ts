import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_LOGIN } from "../local-login.ts";

export default overlay<typeof LOCAL_LOGIN>()({
  invalid: "La dirección de correo electrónico o la contraseña no son correctas.",
  limited: "Demasiados intentos fallidos de inicio de sesión. Inténtalo de nuevo en {minutes} min.",
  in_flight: "Ya se está comprobando un inicio de sesión. Inténtalo de nuevo en unos segundos.",
  busy: "El servidor está ocupado comprobando otros inicios de sesión. Inténtalo de nuevo en unos segundos.",
  workplace_only: "Solo se puede iniciar sesión con correo electrónico y contraseña desde el servidor del portal.",
  bad_request: "Envía la dirección de correo electrónico, de hasta 200 caracteres, y la contraseña, de hasta 1024 caracteres.",
  audit_down: "El historial de auditoría no está disponible, por lo que no se completó el inicio de sesión. Inténtalo de nuevo más tarde.",
  changed: "La cuenta cambió mientras se comprobaba el inicio de sesión. Inicia sesión de nuevo.",
  internal: "No se completó el inicio de sesión debido a un error interno. Inténtalo de nuevo más tarde.",
  otp_required: "Introduce el código de tu aplicación de autenticación.",
  bad_code: "El código no es correcto o ya se ha usado. Introduce un código nuevo.",
  factor_locked: "Demasiados códigos incorrectos. La introducción de códigos está bloqueada durante un tiempo. Inténtalo de nuevo más tarde.",
  setup_required: "Para iniciar sesión, configura un segundo factor: una aplicación de autenticación en tu teléfono.",
  setup_invalid: "Este paso de configuración ha caducado o ya se ha usado. Inicia sesión de nuevo.",
  setup_ended: "Demasiados códigos incorrectos. La configuración se ha cancelado. Inicia sesión de nuevo para empezar otra vez.",
  factor_session_only: "Solo la persona que ha iniciado sesión en el portal puede gestionar su segundo factor.",
  factor_no_account: "No inicias sesión con correo electrónico y contraseña, así que no hay ningún segundo factor que gestionar.",
  factor_bad_request: "Envía tu contraseña y, cuando se pida, un código de la aplicación o un código de recuperación.",
  factor_wrong_password: "La contraseña no es correcta.",
  factor_already_active: "Ya hay un segundo factor configurado. Para pasarlo a otro teléfono, elige sustituirlo.",
  factor_not_active: "No hay ningún segundo factor configurado.",
  factor_required_on: "El administrador exige un segundo factor a todos, así que no se puede desactivar.",
  factor_nothing_pending: "No hay ninguna configuración esperando un código, o ha caducado. Empieza de nuevo.",
});
