import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_PASSWORD } from "../local-password-change.ts";

export default overlay<typeof LOCAL_PASSWORD>()({
  session_only: "Solo puedes cambiar tu contraseña si has iniciado sesión en el portal.",
  bad_request: "Envía la contraseña actual y la nueva, de hasta 1024 caracteres cada una.",
  no_account: "Esta cuenta no tiene una contraseña propia que se pueda cambiar aquí.",
  wrong_current: "La contraseña actual no es correcta.",
  limited: "Demasiados intentos fallidos. Inténtalo de nuevo en {minutes} min.",
  in_flight: "Ya se está comprobando un cambio de contraseña. Inténtalo de nuevo en unos segundos.",
  busy: "El servidor está ocupado comprobando otros inicios de sesión. Inténtalo de nuevo en unos segundos.",
  same_as_current: "La contraseña nueva debe ser distinta de la actual.",
  too_short: "La contraseña debe tener al menos 12 caracteres.",
  too_long: "La contraseña debe tener como máximo 1024 caracteres.",
  same_as_login: "La contraseña no puede coincidir con tu dirección de correo electrónico ni con la parte que va antes de la arroba.",
  one_character: "La contraseña no puede consistir en un solo carácter repetido.",
  common: "Esta contraseña es demasiado común. Elige otra.",
  audit_down: "El historial de auditoría no está disponible, por lo que no se cambió la contraseña. Inténtalo de nuevo más tarde.",
  changed: "La cuenta cambió mientras se comprobaba la contraseña. El cambio de contraseña no se aplicó. Inténtalo de nuevo.",
  internal: "No se cambió la contraseña debido a un error interno. Inténtalo de nuevo más tarde.",
});
