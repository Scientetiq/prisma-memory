import { overlay } from "@memory/shared/i18n-overlay";
import type { ADMIN_REQUEST } from "../admin-requests.ts";

export default overlay<typeof ADMIN_REQUEST>()({
  is_required_clearing_it_makes:
    "{value} es obligatorio. Si se borra, la memoria deja de estar disponible para todas las personas y sus agentes. Para borrarlo, indica confirm_clear: true. No se guardó nada",
  nothing_was_saved: "{message}: no se guardó nada",
  unknown_setting_nothing_was_saved: "Parámetro {value} desconocido. No se guardó nada",
  nothing_was_saved_2: "{message} No se guardó nada.",
  nothing_was_saved_3: "{problem}: no se guardó nada",
  open_check_settings_were_not:
    "No se guardó la configuración de «Comprobación previa a la apertura»: {value}",
  mail_smtp_settings_were_not: "No se guardó la configuración de «Correo (SMTP)»: {value}",
  single_sign_on_openid_connect:
    "No se guardó la configuración de «Inicio de sesión único (OpenID Connect)»: {value}",
  sign_in_and_ldap_settings:
    "No se guardó la configuración de «Inicio de sesión y LDAP»: {value}",
  the_batch_contains_a_duplicate:
    "El lote contiene el parámetro {value} duplicado. No se guardó nada",
  the_registry_default_must_be:
    "{path}: el valor predeterminado del registro debe ser booleano",
  value_is_required_use_null:
    "{category}.{key}: el valor es obligatorio (usa null para borrarlo de forma explícita)",
  setting_object_category_key_value: "Objeto de parámetro: category, key, value",
  the_document_converter_is_not:
    "El conversor de documentos no está configurado. Indica integrations.converter_url",
  only_the_author_can_retry:
    "Solo quien creó el registro puede reintentar mostrarlo a pesar de una detección. Esa persona debe dar de nuevo su consentimiento en el portal",
  an_administrator_cannot_retry_a:
    "La administración no puede reintentar un traslado confirmado por una persona mediante un agente. La persona debe confirmarlo de nuevo con memory_open o seleccionar «Hacer accesible a los agentes» en el portal",
  this_record_is_part_of:
    "Este registro forma parte de otro registro y se mueve con él. Mueve el registro de origen",
  the_record_was_deleted_there: "El registro se eliminó. No hay nada que mover",
  the_never_open_rule_prevents:
    "La regla «nunca abrir» impide abrir el registro. Reintentarlo dará el mismo resultado",
  you_can_retry_only_a: "Solo se puede reintentar un traslado fallido. Este traslado está {status}",
  latest_true_or_false: "latest: true o false",
  status_separate_multiple_values_with:
    "status: {value} (separa varios valores con comas)",
  since_iso_8601_date_and: "since: fecha y hora ISO 8601",
  settle_sec_an_integer_from: "settle_sec: un número entero de 0 a 900",
  weeks_4_12_or_26: "weeks: 4, 12 o 26",
  text_a_string_of_1: "text: una cadena de 1 a 200000 caracteres",
  sign_out_using_an_admin:
    "Cierra la sesión desde una sesión del panel de administración. Una clave de sistema no tiene sesión que cerrar",
  you_can_run_up_to:
    "Puedes ejecutar de inmediato hasta 20 registros individuales",
  skip_terminal_true_or_false: "skip_terminal: true o false",
  now_true_or_false: "now: true o false",
  include_waiting_true_or_false: "include_waiting: true o false",
  error_contains_a_string_up: "error_contains: una cadena de hasta 200 caracteres",
  failed_since_a_date: "failed_since: una fecha",
  record_ids_an_array_of: "record_ids: una lista de hasta 1000 UUID",
  class_open_closed: "class: open | closed",
  stage: "stage: {value}",
  stage_moved_represents_a_class:
    "stage moved representa un cambio de clase de datos (class_moves). No tiene ninguna fila de record_stages que reintentar",
  q_up_to_200_characters: "q: hasta 200 caracteres",
  q_record_id_spaces_path:
    "q: ID de registro, ruta /spaces/…, nombre de usuario o nombre de una persona, identificador corto o nombre de un espacio, o prefijo de una clave",
  terminal_true_or_false: "terminal: true o false",
  error_code_a_reason_code:
    "error_code: un código de motivo de hasta 60 caracteres, sin dos puntos",
  older_than_a_date: "older_than: una fecha",
  role_member_reader: "role: member | reader",
  a_project_entity_already_uses:
    "Un proyecto ya usa este identificador corto. Elige otro",
  kind_use_project_to_convert:
    "kind: usa project para convertir un espacio de equipo sin departamento en un espacio de proyecto",
  the_org_table_sets_the:
    "La tabla organizativa define el nombre y la descripción del espacio del departamento",
  description_a_string_up_to: "description: una cadena de hasta 2000 caracteres",
  name_a_name_of_1: "name: un nombre de 1 a 120 caracteres",
  owner_login_must_be_a:
    "owner_login debe ser un nombre de usuario (dirección de correo electrónico)",
  provide_at_least_one_field:
    "Indica al menos un campo: owner_login, name, description o kind",
  with_records_true_or_false: "with_records: true o false",
  person_not_found_or_inactive: "{login}: persona no encontrada o inactiva",
  only_the_owner_can_administer:
    "Solo la persona titular puede administrar un espacio personal",
  this_slug_is_already_in: "Este identificador corto ya está en uso",
  company_knowledge_org_already_exists:
    "Conocimiento de la empresa (org) ya existe. Cada instalación tiene un único espacio de este tipo",
  slug_use_latin_letters_digits:
    "slug: usa letras latinas, dígitos y guiones",
  the_owner_was_not_found:
    "No se encontró a la persona titular en la tabla organizativa",
  default_class_open_closed: "default_class: open | closed",
  provide_kind_team_project_org:
    "Indica kind (team | project | org), name y la persona titular",
  q_2_to_100_characters: "q: de 2 a 100 caracteres",
  exclude_use_personal_to_exclude:
    "exclude: usa personal para excluir los espacios personales",
  status_active_default_archived_or:
    "status: active (predeterminado), archived o all",
  owner_use_inactive_for_spaces:
    "owner: usa inactive para los espacios sin persona titular activa",
  login_the_test_person_s:
    "login: el nombre de usuario de la persona de prueba",
  net_cidrs_specify_addresses_or:
    "net_cidrs: indica las direcciones o redes para {value}. No se puede quitar la restricción de direcciones ni usar una red de «todo internet» (/0)",
  open_write_only_an_extended:
    "open_write: solo una clave ampliada (extended) puede tener permiso para escribir registros abiertos",
  paused_until_accepts_only_null:
    "paused_until solo acepta null para terminar la pausa. Para desactivar la clave manualmente, revócala",
  provide_net_cidrs_an_array:
    "Indica net_cidrs (una lista de rangos CIDR o null), paused_until: null u open_write",
  basis_the_reason_for_issuing:
    "basis: el motivo de emitir una clave en nombre de una persona (un número de solicitud o una decisión), de al menos 3 caracteres",
  preview_a_preview_key_is:
    "preview: una clave de vista previa solo se emite a un perfil de demostración (attrs.demo = true)",
  preview_only_a_personal_key:
    "preview: solo una clave personal de un perfil de demostración",
  expires_at_not_a_date: "expires_at: no es una fecha",
  ops_override_must_be_an: "ops_override debe ser una lista de operaciones",
  a_key_for_an_on: "una clave para un servicio que actúa en nombre de personas",
  an_extended_key_is_issued: "una clave ampliada",
  person_not_found_or_inactive_2: "Persona no encontrada o inactiva",
  no_t1_providers_are_configured:
    "No hay proveedores T1 configurados (access.t1_providers está vacío): no se emite ninguna clave a un servicio T1",
  this_t1_service_is_not:
    "Este servicio T1 no está en access.t1_providers: no se emite ninguna clave",
  service_not_found: "No se ha encontrado el servicio",
  kind_personal_service_extended: "kind: personal | service | extended",
  net_cidrs_cover_a_trusted:
    "net_cidrs: {value} abarcan un proxy de confianza o la red del propio servidor: tras el proxy coincidiría cualquier cliente. Vincula la clave a las direcciones de los clientes.",
  not_a_cidr: "No es un CIDR: {value}",
  net_cidrs_must_be_an: "net_cidrs debe ser una lista de CIDR, con 20 como máximo",
  obo_read_must_be_a: "obo_read debe ser un valor booleano",
  a_service_with_this_name: "Ya existe un servicio con este nombre",
  no_t1_providers_are_configured_2:
    "No hay proveedores T1 configurados (access.t1_providers está vacío). El nivel T1 no está disponible y el servicio no se puede registrar",
  this_service_is_not_in:
    "Este servicio no está en la lista de proveedores T1 de confianza (access.t1_providers)",
  service_kind: "Tipo de servicio: {value}",
  provide_name_kind_and_tier: "Indica name, kind y tier (T0 | T1)",
  reading_on_behalf_of_people:
    "No se activó la lectura en nombre de personas. El servicio tiene claves activas sin caducidad o con más de {obo_read_key_max_days} días hasta su caducidad: {long}. Revócalas y emite claves válidas durante {obo_read_key_max_days2} días como máximo",
  active_and_obo_read_must:
    "active y obo_read deben ser valores booleanos",
  provide_active_or_obo_read:
    "Indica active u obo_read (booleano), o write_space (identificador corto o null)",
  active_true_false: "active: true | false",
  space_archived: "Espacio archivado",
  services_can_write_this_way:
    "Los servicios solo pueden escribir así en un espacio de equipo. Los espacios personales y Conocimiento de la empresa quedan excluidos",
  space_was_not_found: "No se ha encontrado el espacio «{slug}»",
  write_space_must_be_the:
    "write_space debe ser el identificador corto de un espacio de equipo o null",
  the_space_scope_must_point:
    "El alcance del espacio debe apuntar a un espacio de equipo o de proyecto. Solo la persona titular puede leer un espacio personal, y todas las personas pueden leer Conocimiento de la empresa",
  space_is_archived_to_issue:
    "El espacio {scope_ref} está archivado. Para emitir un permiso nuevo para él, selecciona antes «Restaurar desde el archivo» en «Espacios»",
  space_was_not_found_2: "No se ha encontrado el espacio {value}",
  org_unit_was_not_found: "No se ha encontrado la unidad organizativa {value}",
  a_broad_grant_memory_admin:
    "Un permiso concedido de amplio alcance (memory_admin, security_auditor, alcance company) requiere basis_ref, un número de solicitud o de decisión de al menos 3 caracteres",
  for_a_broad_grant_memory:
    "Para un permiso concedido de amplio alcance (memory_admin, security_auditor, alcance company), indica en basis_source el valor request o manual",
  the_security_auditor_audits_the:
    "La auditoría de seguridad audita las acciones de la administración local, por lo que estos roles deben corresponder a personas distintas (admin@local: {login}). Selecciona antes a otra persona en la página «Acceso de administración»",
  the_curator_role_only_applies:
    "El rol de curaduría solo se aplica a «Conocimiento de la empresa»: scope_kind = space, scope_ref = {value}",
  provide_a_basis_for_the:
    "Indica el fundamento del permiso: basis_source y basis_ref, el número de solicitud o de decisión",
  this_role_comes_from_the:
    "Este rol procede de la tabla organizativa y no se puede asignar manualmente",
  the_role_is_missing_from: "El rol no existe en el catálogo de roles",
  department_head_was_not_found:
    "No se encontró la jefatura de departamento {head_login} en la tabla organizativa",
  the_export_contains_departments_without:
    "La exportación contiene departamentos sin código (department_code). Se rechazó todo el lote y no se cambió nada (access.require_department_code)",
  test_must_be_a_boolean: "test debe ser un valor booleano, no una cadena de texto",
  each_org_unit_requires_name: "Cada unidad organizativa requiere name y code",
  provide_an_org_units_array: "Indica una lista org_units",
  people_at_most_20_000: "people: 20000 filas como máximo cada vez",
  provide_a_people_array: "Indica una lista people",
  the_export_contains_departments_without_2:
    "La exportación contiene departamentos sin department_code. Se rechazó todo el lote y no se cambió nada (access.require_department_code)",
  deactivate_missing_the_export_contains:
    "deactivate_missing: la exportación contiene filas no válidas. No se cambió nada",
  the_people_list_was_refused:
    "Se rechazó la lista de personas y no se cambió nada: una fila no es válida o cambiaría un departamento existente",
  a_provisioned_people_list_only:
    "Una lista de personas aprovisionada solo añade personas nuevas: deactivate_missing, las confirmaciones y org_owner_login se indican en el panel",
  confirm_reactivations_is_a_list:
    "confirm_reactivations es una lista de nombres de usuario (direcciones de correo electrónico), hasta 20000, de personas que dejaron la empresa y cuyo regreso has confirmado",
  confirm_deactivations_must_be_the:
    "confirm_deactivations debe ser el número total de personas cuya desactivación confirmaste, según la vista previa o el último rechazo",
  test_true_or_false: "test: true o false",
  key_prefix_the_first_8:
    "key_prefix: los primeros 8 caracteres del secreto de la clave de servicio (mem_s_ y dos caracteres)",
  key_sha256_the_sha256_of:
    "key_sha256: el sha256 del secreto de la clave, 64 caracteres hexadecimales",
  key_sha256_only_a_service:
    "key_sha256: solo una clave de servicio se registra por huella (kind: service)",
  expires_at_this_service_reads:
    "expires_at: este servicio lee en nombre de personas, por lo que su clave dura {obo_read_key_max_days} días como máximo (hasta el {value} inclusive)",
  expires_at_this_date_has: "expires_at: esta fecha ya pasó",
  expires_at_this_service_reads_2:
    "expires_at: este servicio lee en nombre de personas, por lo que su clave necesita una fecha de caducidad de {obo_read_key_max_days} días como máximo desde hoy",
  nothing_changed_if_the_file:
    "{head} No se cambió nada. Si el archivo es correcto, confirma de nuevo la desactivación: confirm_deactivations = {will_deactivate}",
  from_is_later_than_to: "from es posterior a to. Revisa las fechas",
  space_space_address_slug: "space: dirección del espacio (slug)",
  op: "op: {value}",
  record_id_record_identifier_uuid: "record_id: identificador del registro (uuid)",
  person_id_person_identifier_uuid: "person_id: identificador de la persona (uuid)",
  q_name_or_part_of: "q: nombre o parte de un nombre de usuario, de 2 a 100 caracteres",
  true_or_false: "{name}: true o false",
  key_id_key_identifier_uuid: "key_id: identificador de la clave (uuid)",
  a_yyyy_mm_dd_date: "{name}: una fecha AAAA-MM-DD o una marca de tiempo ISO 8601",
  external_audit_log_forwarding_is:
    "El envío externo del historial de auditoría está desactivado (observability.audit_ship_mode = off)",
  per_hour_must_be_an:
    "per_hour debe ser un número entero de {value} a {value2} eventos por hora",
  external_audit_log_forwarding_is_2:
    "El envío externo del historial de auditoría está desactivado (observability.audit_ship_mode = off). No hay destino para los eventos anteriores",
  external_audit_log_forwarding_is_3:
    "El envío externo del historial de auditoría está desactivado (observability.audit_ship_mode = off). No hay nada que conciliar",
  status_open_acked_or_closed: "status: open, acked o closed",
  level_page_high_medium_or: "level: page, high, medium o metric",
  origin_edge_keycloak_or_builtin: "origin: edge, keycloak o builtin",
  expiring_true_or_false: "expiring: true o false",
  the_record_is_not_awaiting:
    "El registro no está pendiente de una decisión. La nueva comprobación no lo ocultó, o ya se tomó una decisión",
  the_strict_nda_client_list:
    "La lista estricta de clientes con NDA está vacía. No hay nada con qué comparar",
  action_held_to_recheck_hidden:
    "action: held para volver a comprobar los registros ocultos, all para volver a comprobarlo todo",
  is_a_security_auditor_an:
    "{login} tiene el rol de auditoría de seguridad. La administración no se puede vincular a quien audita sus acciones. Revoca antes el rol en la página «Roles y permisos concedidos»",
  is_already_linked_to_administrator:
    "{login} ya está vinculado a la cuenta de administración {login2}. Una persona solo puede tener una cuenta de administración",
  is_a_demo_persona_from:
    "{login} es un perfil de demostración del escaparate de roles. La administración debe vincularse a una persona real",
  is_inactive_an_administrator_can:
    "{login} está inactivo. La administración solo puede vincularse a una persona activa",
  there_is_no_profile_with:
    "No hay ningún perfil con el nombre de usuario {login}. Una persona aparece en la memoria tras iniciar sesión en el directorio o tras cargar la tabla organizativa",
  enter_the_person_s_login:
    "Introduce el nombre de usuario de la persona (dirección de correo electrónico) o quita el vínculo",
  person_the_person_s_login:
    "person: el nombre de usuario de la persona (dirección de correo electrónico) o null",
  the_person_field_is_required:
    "El campo person es obligatorio: indica el nombre de usuario de la persona, o null para quitar el vínculo",
  part_a_part_number_from: "part: un número de parte de 1 a 9999, o manifest",
  partition_the_name_of_a:
    "partition: el nombre de una partición mensual, audit_events_AAAA_MM",
  verify_quick_or_full: "verify: quick o full",
  only_unconfirmed_records_have_a:
    "Solo los registros sin confirmar tienen plazo. El estado de este registro es {state}",
  part_return_digest_or_all: "part: return, digest o all",
  only_the_part_field_is: "Solo se admite el campo part: return, digest o all",
  no_request_body_is_needed:
    "No hace falta cuerpo en la petición. El correo electrónico se genera a partir de la cola de «Revisión de Conocimiento de la empresa»",
  the_record_cannot_be_deleted:
    "El registro no se puede eliminar devolviéndolo. Falta el espacio de origen y el espacio personal de quien lo creó no está disponible",
  the_author_no_longer_works:
    "Quien creó el registro ya no trabaja aquí y el espacio de origen falta o está archivado. No hay adónde devolver el registro. Confírmalo o elimínalo",
  there_is_nowhere_to_return:
    "No hay adónde devolver el registro. El espacio de origen falta o está archivado y el espacio personal de quien lo creó no está disponible",
  the_employee_profile_comes_from:
    "El perfil de la persona procede de la tabla organizativa y no se puede devolver ni eliminar. Selecciona «Confirmar» si la valoración «Incorrecto» no es acertada, o corrige los datos en la tabla organizativa",
  this_is_an_earlier_version:
    "Esta es una versión anterior del registro. Valora la versión actual",
  wrong_write_what_is_correct:
    "«Incorrecto»: escribe lo que es correcto (text)",
  text_must_be_up_to: "text debe tener {correction_text_max} caracteres como máximo",
  text_must_be_a_string: "text debe ser una cadena de texto",
  reason_wrong_an_error_write:
    "reason: wrong (un error; escribe lo que es correcto) o not_for_all (no es para todas las personas de la empresa)",
  authors_cannot_mark_their_own:
    "Quien creó un registro no puede valorarlo como «Útil»",
  this_record_is_outside_the:
    "Este registro queda fuera de la revisión. Solo puedes valorar como «Útil» registros que esperan la revisión de la curaduría o que ya la superaron",
  the_administrator_disabled_company_knowledge:
    "La administración desactivó la revisión de registros de «Conocimiento de la empresa»",
  you_can_only_mark_company:
    "Solo puedes valorar como «Útil» registros de «Conocimiento de la empresa»",
  limit_must_be_between_1: "limit debe estar entre 1 y {directory_max}",
  enter_at_least_characters: "Introduce al menos {min} caracteres: {what}",
  enter_a_query_of_up: "Introduce una consulta de hasta 100 caracteres",
  turn_off_showing_in_teams:
    "Desactiva antes la visibilidad en equipos y proyectos",
  set_confirm_to_true_to: "Indica confirm en true para confirmar",
  you_can_only_ask_to:
    "Solo puedes solicitar la eliminación de una reunión completa. Abre la reunión y selecciona «Solicitar la eliminación de la reunión»",
  you_own_this_meeting_select:
    "Eres titular de esta reunión. Selecciona «Eliminar» en la página de la reunión para moverla a la papelera",
  reason_or_omit_the_reason: "reason: {value} u omite el motivo",
  expires_at_a_key_for:
    "expires_at: una clave para una persona dura {person_key_max_days} días como máximo (hasta el {value} inclusive)",
  expires_at_a_key_for_2:
    "expires_at: una clave para una persona necesita una fecha de caducidad de {person_key_max_days} días como máximo desde hoy; no hay renovación, se emite una clave nueva cuando caduca",
  key_binding_required:
    "net_cidrs: solo se emite {what} vinculada a direcciones: indica las direcciones o redes del servidor (por ejemplo, 192.0.2.20/32), no la red de «todo internet» (/0)",
  oidc_secret_reentry:
    "al cambiar el emisor, el ID de cliente o el certificado raíz, introduce de nuevo el secreto del cliente",
  ldap_secret_reentry:
    "al cambiar los servidores del directorio, el puerto, el cifrado, el certificado o la cuenta, introduce de nuevo la contraseña de la cuenta de servicio",
  smtp_secret_reentry:
    "al cambiar el servidor de correo, el puerto, el cifrado, el certificado o el nombre de usuario, introduce de nuevo la contraseña del correo",
  person_key_admin:
    "Solo la propia persona puede emitir su clave, en el portal, en «Claves y agentes». La administración emite claves personales y ampliadas solo a personas de prueba, para comprobaciones",
  obo_service_keys_off:
    "La emisión de claves a servicios que actúan en nombre de personas está desactivada (access.obo_service_keys)",
  fingerprint_obo:
    "Una clave para un servicio que actúa en nombre de personas se registra solo por huella: genera el secreto por tu cuenta (node tools/keys/gen-service-key.mjs) y envía key_sha256 y key_prefix",
  fingerprint_only:
    "Las claves de servicio se registran solo por huella (admin.service_keys_by_fingerprint): genera el secreto por tu cuenta (node tools/keys/gen-service-key.mjs) y envía key_sha256 y key_prefix",
  fingerprint_taken:
    "Ya hay una clave registrada con esta huella: genera un secreto nuevo",
  first_run_code_env_hint:
    "Introduce el código de instalación correcto. Está guardado en el servidor, en ~/memory/.env (la línea MEMORY_FIRST_RUN_CODE)",
  approver_is_subject:
    "Otra persona debe firmar una petición para una acción que te afecta. Quien firmara obtendría acceso mediante esta petición. Envíala de nuevo",
  grant_mode_changed:
    "El modo de seguridad cambió a advanced durante el cambio de rol. No se cambió nada. Inténtalo de nuevo con una segunda firma",
  last_admin_role:
    "Esta es la última persona con la administración de la memoria: sin ella la instalación se quedaría sin ninguna y solo podría recuperarse en el servidor. Concede antes el rol a otra persona",
  local_login_closed:
    "No se ha encontrado el registro, la ruta o el espacio, o no está disponible",
  certificate_unparsed: "no se pudo leer",
  admin_api_only:
    "Solo el panel de administración y la clave de sistema pueden acceder a la API de administración",
  self_role_session:
    "No puedes asignarte un rol a ti mismo. Debe hacerlo otra persona con la administración de la memoria, en una sesión personal",
  self_role_key:
    "No puedes asignarte un rol a ti mismo. Usa a otra persona con la administración de la memoria o una clave de sistema",
  org_space_missing:
    "org (Conocimiento de la empresa aún no existe. Importa la tabla organizativa)",
  service_became_obo:
    "El servicio pasó a actuar en nombre de personas: registra la clave de nuevo por huella",
  extended_key: "la clave ampliada",
  obo_service_key: "la clave de servicio «en nombre de personas»",
  test_sessions_off:
    "El mecanismo de pruebas access.test_sessions está desactivado. Las sesiones de prueba no están disponibles",
  test_sessions_person:
    "Las sesiones de prueba requieren una persona de prueba activa (attrs.test = true) sin vínculo con AD y que no sea un perfil de demostración",
  space_has_records:
    "Este espacio tiene {live} registros activos. Archívalo con los registros (with_records=true: de solo lectura y excluido de la búsqueda de forma predeterminada), o pide a quienes lo tienen que los eliminen antes (memory_delete)",
  custodian_not_signer:
    "Elige una persona depositaria distinta de quien firmó la asignación",
  required_setting_clear:
    "parámetro obligatorio: indica confirm_clear: true para borrarlo",
  kept_embedder_model:
    "retrieval.embeddings_model: el modelo de búsqueda semántica conservado {id} contiene vectores de {model}; solo se puede guardar {model} hasta que se cierre ese modelo",
  journal_down_recovery:
    "El historial de auditoría no está disponible, por lo que el inicio de sesión no se completó. Tu código de recuperación se aceptó y ya está agotado{left}: espera a que el historial vuelva a estar disponible antes de intentarlo de nuevo",
  journal_down_left: " (quedan {left})",
  journal_down_totp:
    "El historial de auditoría no está disponible, por lo que el inicio de sesión no se completó. Tu código se aceptó y ya está usado: espera a que el historial vuelva a estar disponible y luego inicia sesión con el siguiente código de tu aplicación de autenticación",
  journal_down:
    "El historial de auditoría no está disponible, por lo que el inicio de sesión no se completó. Inténtalo de nuevo cuando el historial vuelva a estar disponible",
  first_admin_person:
    "person: el nombre de usuario del perfil (dirección de correo electrónico), de 200 caracteres como máximo",
  first_admin_assigned:
    "Ya hay una persona con la administración de la memoria. Asigna más administradores desde el panel de administración, con una segunda firma",
  first_admin_closed:
    "Esta instalación ya tuvo su primera administración, por lo que el primer arranque quedó cerrado definitivamente. Devuelve el rol en el servidor con recover grant",
  first_admin_no_link:
    "{login}: ningún perfil activo tiene un vínculo verificado con el directorio. La persona debe iniciar antes sesión en el portal mediante el directorio",
  not_implemented: "Esta función aún no está activada en esta versión",
  session_expired: "La sesión de administración ha terminado. Inicia sesión de nuevo",
  role_forbidden: "Esta acción no está disponible para tu rol",
  breakglass_only:
    "El acceso de emergencia solo permite acciones que restringen el acceso",
  stepup_required:
    "Toca la llave una vez más: esta acción requiere una confirmación nueva",
  security_mode_changed_settings:
    "El modo de seguridad cambió a advanced mientras se guardaba la configuración. No se guardó nada. Inténtalo de nuevo. Debilitar un parámetro requiere ahora una segunda firma",
  human_session_required:
    "Este cambio solo lo hace una persona con la administración en una sesión personal mediante el proveedor de identidad: no sirven la clave de sistema, una sesión de herramientas, el acceso de emergencia ni admin@local",
  human_session_required_local:
    "Este cambio solo lo hace una persona con la administración confirmada a título personal: un acceso al panel vinculado a una persona, iniciado con su propio código y confirmado en el servidor (memory-admin personal-admin confirm). No sirven la clave de sistema, una sesión de herramientas, el acceso de emergencia, un código de recuperación ni admin@local",
  admin_oidc_issuer_required:
    "oidc.issuer: se requiere la dirección del emisor del proveedor de identidad",
  admin_oidc_client_required:
    "admin.oidc_client_id: se requiere el cliente del panel de administración en el proveedor de identidad",
  admin_oidc_secret_required:
    "admin.oidc_client_secret: se requiere el secreto del cliente del panel de administración",
  admin_oidc_redirect_required:
    "admin.oidc_redirect_uri: se requiere un URI de redirección (https://example.com{path})",
  admin_oidc_redirect_path: "admin.oidc_redirect_uri: la ruta debe ser {path}",
  settings_not_saved_list: "No se guardó la configuración: {problems}",
  external_gate_would_break:
    "mientras el perímetro externo esté abierto, este cambio debilitaría una condición para abrirlo. Cierra antes el perímetro",
  custodian_login_length:
    "El inicio de sesión de la persona depositaria debe tener de 1 a 254 caracteres",
  custodian_reason_length:
    "El motivo no puede superar los 1000 caracteres",
  org_record_just_updated:
    "El registro se acaba de actualizar. Recarga la página e inténtalo de nuevo",
  org_record_busy:
    "El registro se está moviendo o hay una decisión en curso. Inténtalo de nuevo en unos segundos",
  org_demo_no_feedback:
    "Los perfiles de demostración no pueden dar valoraciones",
  org_confirm_curator_only:
    "Solo quien ejerce la curaduría de «Conocimiento de la empresa» puede confirmarlo",
  org_return_curator_or_author:
    "Quien ejerce la curaduría de «Conocimiento de la empresa» o la persona autora puede devolver el registro",
  org_delete_curator_only:
    "Quien ejerce la curaduría de «Conocimiento de la empresa» puede eliminar registros de «Revisión de Conocimiento de la empresa»",
  audit_archive_missing:
    "No hay archivo de {partition}",
  audit_archive_parts:
    "El archivo de {partition} tiene {parts} partes",
  audit_archive_mismatch:
    "El archivo de {partition} en el almacenamiento no es el que escribió la tarea de archivado ({problem})",
  recheck_running:
    "Ya hay una nueva comprobación en curso. Espera sus resultados en esta página",
  org_digest_review_disabled:
    "La revisión de la curaduría está desactivada (access.org_review_enabled = false). No hay correo",
  org_digest_smtp_disabled:
    "El correo está desactivado (smtp.enabled = false). El correo a la curaduría no se puso en cola",
  org_digest_nothing:
    "No hay nada que revisar en «Revisión de Conocimiento de la empresa», por lo que no hace falta enviar correo",
  org_digest_no_curators:
    "Ninguna persona curadora tiene dirección de correo electrónico. Asigna el rol «Curaduría de Conocimiento de la empresa» en «Roles»",
  audit_archive_part_missing:
    "Falta en el almacenamiento la parte {part} del archivo de {partition}",
  writing_profile_unconfirmed:
    "Las claves del núcleo del perímetro externo son más débiles que la referencia. Confírmalas en «Preparación» y después activa la escritura desde fuera",
  writing_second_signature:
    "La segunda firma aprobó este guardado sin la escritura desde fuera. Activa la escritura desde fuera como un cambio aparte",
  writing_state_changed:
    "Otro guardado cambió la escritura desde fuera mientras se guardaba este. Revísala y actívala como un cambio aparte",
});
