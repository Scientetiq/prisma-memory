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
});
