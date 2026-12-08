import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_ACCOUNTS } from "../local-accounts-admin.ts";

export default overlay<typeof LOCAL_ACCOUNTS>()({
  link_invalid: "Este enlace ya no es válido. Pide uno nuevo a la administración.",
  setup_bad_request: "Envía el enlace y la contraseña nueva.",
  too_short: "La contraseña debe tener al menos 12 caracteres.",
  too_long: "La contraseña debe tener como máximo 1024 caracteres.",
  same_as_login: "La contraseña no puede coincidir con tu dirección de correo electrónico ni con la parte que va antes de la arroba.",
  one_character: "La contraseña no puede consistir en un solo carácter repetido.",
  common: "Esta contraseña es demasiado común. Elige otra.",
  security_mode_advanced: "Las cuentas locales solo se gestionan en el modo de seguridad «basic».",
  directory_person: "Esta persona inicia sesión a través del directorio de la empresa, por lo que no se crea una cuenta local.",
  account_exists: "Esta persona ya tiene una cuenta local con contraseña. Usa «Restablecer contraseña».",
  account_disabled: "La cuenta local de esta persona está desactivada.",
  person_inactive: "El perfil de esta persona está inactivo.",
  login_case_conflict: "Este nombre de usuario solo se distingue del de otra persona por las mayúsculas y minúsculas.",
  bad_login: "El nombre de usuario debe ser una dirección de correo electrónico de hasta 200 caracteres.",
  bad_name: "Indica el nombre de la persona, de 1 a 200 caracteres.",
});
