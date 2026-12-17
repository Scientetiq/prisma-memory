import { overlay } from "@memory/shared/i18n-overlay";
import type { ADMIN_REFUSAL } from "../admin-refusals.ts";

export default overlay<typeof ADMIN_REFUSAL>()({
  the_second_factor_cannot_be:
    "No se puede comprobar el segundo factor en este momento. Inténtalo de nuevo más tarde",
  a_second_factor_is_required:
    "Esta cuenta requiere un segundo factor, pero no hay ninguno configurado. Restablécelo en el servidor con tools/admin/local-totp-reset.mjs",
  the_database_clock_and_this:
    "El reloj de la base de datos y el de este servidor difieren en {abs} segundos (se permiten {session_clock_skew_sec} como máximo, en cualquier sentido), por lo que no se pudo usar una sesión. No se usó nada: pide a quien opera el servidor que corrija la sincronización de la hora",
  the_sign_in_was_interrupted: "El inicio de sesión se interrumpió. Inicia sesión de nuevo",
  the_sign_in_was_interrupted_2:
    "El inicio de sesión se interrumpió después de aceptar tu código. Ese código ya está usado: inicia sesión de nuevo con el siguiente código de tu aplicación de autenticación",
  the_sign_in_was_interrupted_3:
    "El inicio de sesión se interrumpió después de aceptar tu código de recuperación. Ese código ya está agotado: inicia sesión de nuevo con otro código de recuperación",
  another_sign_in_or_a:
    "Hay otro inicio de sesión o un cambio del segundo factor de esta cuenta en curso. Inténtalo de nuevo en unos segundos",
  too_many_wrong_codes_the:
    "Demasiados códigos incorrectos: el segundo factor queda bloqueado durante un tiempo",
  the_code_is_wrong_or:
    "El código es incorrecto o ya se usó. Comprueba la hora del teléfono",
  enter_the_code_from_your:
    "Introduce el código de tu aplicación de autenticación o un código de recuperación",
  the_second_factor_is_unavailable:
    "El segundo factor no está disponible. Inténtalo de nuevo más tarde",
  a_second_factor_is_required_2:
    "La política de la instalación requiere un segundo factor",
  send_login_install_code_and:
    "Envía login, install code y un valor booleano opcional remove",
  the_install_code_is_incorrect: "El código de instalación es incorrecto",
  too_many_install_code_attempts: "Demasiados intentos con el código de instalación",
  a_supplied_install_code_is:
    "La recuperación desde la consola requiere el código de instalación",
  the_audit_journal_is_unavailable:
    "El historial de auditoría no está disponible, por lo que no se puede iniciar sesión ahora. Tu código no se usó: inténtalo de nuevo cuando el historial vuelva a estar disponible",
  the_audit_journal_refused_the:
    "El historial de auditoría rechazó hace un momento el registro de un inicio de sesión, por lo que el inicio de sesión queda en pausa hasta {audit_write_hold_sec} segundos para conservar tus códigos. Tu código no se usó: inténtalo de nuevo dentro de {audit_hold} segundos",
  incorrect_login_or_password: "El nombre de usuario o la contraseña no son correctos",
  too_many_failed_sign_in: "Demasiados intentos fallidos de inicio de sesión",
  a_sign_in_is_already:
    "Ya se está comprobando un inicio de sesión. Inténtalo de nuevo en unos segundos",
  the_system_key_is_shown: "La clave de sistema se muestra una sola vez",
  the_system_key_was_not:
    "La clave de sistema no se creó porque admin.system_key_admin está desactivado. Inicia sesión desde el panel de administración",
  the_first_administrator_already_exists: "La primera persona administradora ya existe",
  the_login_must_be_1: "El nombre de usuario debe tener de 1 a {admin_login_max} caracteres",
  provide_login_and_password_at:
    "Indica el nombre de usuario y la contraseña (al menos 12 caracteres)",
  assigning_the_first_administrator_to:
    "Asignar la primera administración al perfil de una persona requiere el código de instalación (MEMORY_FIRST_RUN_CODE). Esta instalación no tiene ningún código",
  too_many_failed_attempts: "Demasiados intentos fallidos",
  the_request_body_exceeds_the: "El cuerpo de la petición supera el límite de tamaño",
  the_record_already_has_a:
    "El registro ya tiene un traslado más reciente. Este traslado no necesita reintentarse",
  space_is_not_archived: "El espacio {slug} no está archivado",
  to_restore_a_personal_space:
    "Para restaurar un espacio personal, reactiva a la persona en la tabla organizativa o en su perfil",
  a_department_space_with_records:
    "No se puede archivar un espacio de departamento con registros, porque lo gestiona la tabla organizativa",
  a_personal_space_is_archived:
    "Un espacio personal solo se archiva cuando la persona se desactiva en la tabla organizativa",
  company_knowledge_org_cannot_be:
    "Conocimiento de la empresa (org) no se puede archivar. Cada instalación tiene un único espacio de este tipo",
  department_exists_provisioning_does_not:
    "el departamento {existing} ya existe: el aprovisionamiento no lo mueve bajo otro departamento (parent_department_code)",
  department_exists_a_new_person:
    "el departamento {existing} ya existe: una persona nueva se une como integrante; su jefatura o jefatura adjunta se indica en el panel o con la importación de la tabla organizativa",
  department_has_no_department_code:
    "el departamento «{department}» no tiene department_code (access.require_department_code)",
  employee_id_appears_more_than:
    "el ID de personal {employee_id} aparece más de una vez en la lista (fila {row})",
  login_appears_more_than_once:
    "login aparece más de una vez en la lista (fila {row})",
  active_must_be_a_boolean:
    "active debe ser un valor booleano, no una cadena de texto",
  login_e_mail_address_and:
    "login (dirección de correo electrónico) y display_name son obligatorios",
  system_key_removed:
    "Esta ruta no emite claves de sistema; para el mantenimiento usa una sesión de administración o la línea de comandos del servidor (memory-admin), que en el modo basic emite y renueva la clave de sistema",
  credentials_too_long:
    "El nombre de usuario puede tener hasta {login_max} caracteres y la contraseña hasta {password_max}",
  otp_shape:
    "otp: seis dígitos de la aplicación de autenticación o un código de recuperación, de 64 caracteres como máximo",
});
