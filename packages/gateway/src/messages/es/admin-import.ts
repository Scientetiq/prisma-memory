import { overlay } from "@memory/shared/i18n-overlay";
import type { ADMIN_IMPORT } from "../admin-import.ts";

export default overlay<typeof ADMIN_IMPORT>()({
  department_has_no_code_the:
    "el departamento «{n}» no tiene código. El código se generó a partir del nombre ({slugify})",
  has_left_the_company_and:
    "{login} dejó la empresa y era titular de estos espacios: {value}{value2}. Asigna una persona titular en «Espacios»",
  manager_is_inactive: "la jefatura directa {manager} está inactiva",
  manager_was_not_found_in:
    "la jefatura directa {manager} no se encontró en la importación ni en la memoria",
  not_deactivated_last_admin_role:
    "{value} no se desactivó (last_admin_role): la última persona con la administración de la memoria sigue activa mientras no exista una cuenta de administración local ni otra persona con la administración de la memoria",
  the_export_does_not_affect:
    "la exportación no afecta a los perfiles de demostración: {demo_left}",
  rows_for_department_list_different:
    "las filas del departamento {code} indican departamentos superiores distintos ({value}, {parent}). Se usó el último: {parent2}",
  parent_department_was_not_found:
    "el departamento superior {parent} no se encontró en la carga ni en la memoria. No se indicó departamento superior para {code}",
  department_has_no_department_code:
    "el departamento «{department}» no tiene department_code. El código se generó a partir del nombre ({slugify}), filas: {value}",
  identifier_is_already_linked_to:
    "el identificador {system}:{external} ya está vinculado a otra persona",
  identities_ad_is_not_an:
    "identities: ad:{value} no es un objectGUID (formato 3f2504e0-4f89-11d3-9a0c-0305e82c3301, sin llaves)",
  identities_requires_system_and_external:
    "identities requiere system y external_id",
  department_was_inactive_the_org:
    "el departamento {code} estaba inactivo. La importación de la tabla organizativa lo reactivó",
  department_is_inactive_a_test:
    "el departamento {code} está inactivo. Una fila de prueba no puede reactivarlo",
  a_directory_sign_in_created:
    "un inicio de sesión del directorio creó un perfil con este nombre de usuario durante la importación. Vuelve a importar",
  employee_id_already_belongs_to:
    "el ID de personal {employee_id} ya pertenece a {from}. El nombre de usuario cambió de {from} a {login}. Si la persona no cambió de apellido ni de correo electrónico, corrige el ID de personal",
  already_has_a_different_employee:
    "{login} ya tiene otro employee_id ({employee_id}). La exportación no puede cambiar el ID de personal",
  employee_id_belongs_to_a:
    "el employee_id {employee_id} pertenece a otra persona ({login})",
  department_is_listed_as_its:
    "el departamento {department_code} figura como su propio departamento superior",
  the_person_is_their_own:
    "la persona figura como su propia jefatura directa (manager_login). Deja este campo vacío para la dirección de la empresa",
  active_must_be_a_boolean:
    "active debe ser un valor booleano, no una cadena de texto",
  employee_id_appears_more_than:
    "el ID de personal {employee_id} aparece más de una vez en la importación (filas {rows_text}). Cada persona debe tener un ID único",
  login_e_mail_address_and:
    "login (dirección de correo electrónico) y display_name son obligatorios",
  login_appears_more_than_once:
    "login aparece más de una vez en la importación. Prevalece la fila {value} y esta fila se omitió",
  org_owner_login_person_not:
    "org_owner_login {login}: persona no encontrada o inactiva. No se asignó ninguna persona titular de Conocimiento de la empresa",
  other_departments_without_an_active:
    "otros departamentos sin jefatura de departamento activa ni persona titular asignada: {value}. La lista completa está en el informe",
  reactivation_late:
    "La importación haría que los perfiles reactivados de antiguas jefaturas pasaran a ser personas depositarias de los registros de quienes dependían de ellas. Confirma el regreso de esas jefaturas. No se cambió nada",
  custodian_operator_row:
    "la fila te indica a ti, con la administración de la memoria, como jefatura directa de la persona que dejó la empresa, pero su perfil indica otra jefatura. Pasarías a ser la persona depositaria de sus registros. Deja la jefatura directa vacía o corrige la fila. Puedes asignar una persona depositaria en el perfil de la persona",
  custodian_operator_unlinked_row:
    "la fila indica una jefatura directa distinta de la de su perfil para la persona que dejó la empresa, y «Acceso de administración» no te incluye. La memoria no puede comprobar si pasarías a ser la persona depositaria de sus registros. Inclúyete en «Acceso de administración» y vuelve a importar, o deja la jefatura directa vacía",
  last_admin_row:
    "esta es la última persona con la administración de la memoria (last_admin_role): la ficha no se desactiva, porque la instalación se quedaría sin ninguna y solo podría recuperarse en el servidor. Concede antes el rol a otra persona",
  reactivation_confirm:
    "la persona está inactiva{since}, {why}. Reactiva el perfil existente solo si es la misma persona: el ID de personal coincide o su regreso está confirmado",
  reactivation_why_manager:
    "es la jefatura directa de personas que dejaron la empresa y cuyos registros se conservan",
  reactivation_why_meetings:
    "sus reuniones se transfirieron a otras personas y se le devolverán",
  reactivation_why_kept: "sus registros se conservan",
  identity_verified_ignored:
    "vínculo de identidad {idn}: la tabla organizativa no puede marcarlo como verificado. El vínculo se guardó como no verificado. Solo el inicio de sesión de la propia persona puede verificarlo. Los vínculos ya verificados siguen verificados",
  custodian_operator_warning:
    "con esta regla pasarías a ser la persona depositaria de los registros de personas que dejaron la empresa ({logins}), porque importaste o firmaste la tabla organizativa como administración de la memoria. La administración no da acceso de lectura. La importación se rechazó y no se cambió nada. Asigna otra persona depositaria en el perfil de la persona o corrige las jefaturas directas en la tabla organizativa",
  and_more: " y {n} más",
  custody_manager_missing:
    "la jefatura directa {manager} no se encontró en la importación ni en la memoria. La jefatura del departamento será la persona depositaria de los registros de quien dejó la empresa, salvo que asignes a otra persona. Si {manager} aparece más adelante en la memoria, asígnala en el perfil de la persona si debe pasar a ser la persona depositaria",
  custody_manager_late:
    "la dirección de la jefatura directa {manager} apareció en la memoria después de que la persona dejara la empresa. La jefatura directa no pasará a ser automáticamente la persona depositaria de los registros de esa persona. Si es la jefatura correcta, asígnala en el perfil de la persona",
  custody_detached:
    "{to} figura en la tabla organizativa como jefatura directa de {person}, que dejó la empresa, pero la dirección era nueva para la memoria. Una persona ha cambiado ahora su correo electrónico ({from} → {to}), y {rest}",
  custody_detached_snapshot:
    "no pasará a ser automáticamente la persona depositaria de los registros de {person}. Si es la jefatura directa de {person}, asígnala como persona depositaria en el perfil de {person}",
  custody_detached_chain:
    "no pasará a ser automáticamente la persona depositaria a través de {person} en la cadena de jefaturas. Si es la jefatura correcta, asigna la persona depositaria manualmente en el perfil de la persona que dejó la empresa",
  identities_requires: "identities requiere system y external_id",
  identities_not_guid:
    "identities: ad:{id} no es un objectGUID (formato 3f2504e0-4f89-11d3-9a0c-0305e82c3301, sin llaves)",
  department_without_head:
    "el espacio del departamento «{name}» no tiene jefatura de departamento activa. Hasta que la tenga, la administración de la memoria gestiona el espacio. Asigna una jefatura de departamento en la lista de personal con el rol de departamento, o una persona titular del espacio en «Espacios»",
  mass_deactivation:
    "La exportación completa desactivará a {will} de {total} personas activas, más del {pct} (parámetro access.mass_deactivation_share). Puede ocurrir si el archivo está dañado.",
  deactivation_changed:
    "Confirmaste la desactivación de {confirmed} personas, pero la exportación completa desactivará a {will} de {total} personas activas. El grupo ha cambiado.",
  given_name_type: "el nombre de pila (attrs.given_name) debe ser una cadena de texto o null",
  given_name_long:
    "el nombre de pila (attrs.given_name) no puede superar los 100 caracteres",
  rows_and:
    "{list} y {last}",
});
