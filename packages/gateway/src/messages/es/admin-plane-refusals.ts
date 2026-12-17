import { overlay } from "@memory/shared/i18n-overlay";
import type { ADMIN_PLANE_REFUSAL } from "../admin-plane-refusals.ts";

export default overlay<typeof ADMIN_PLANE_REFUSAL>()({
  the_job_queue_is_unavailable:
    "La cola de tareas no está disponible. Inténtalo de nuevo más tarde",
  a_personal_administrator_session_is: "Se requiere una sesión personal de administración.",
  emergency_access_may_only_read: "El acceso de emergencia solo puede leer alertas.",
  administrator_access_required: "Se requiere acceso de administración.",
  security_mode_min_must_be: "security_mode_min debe ser basic o advanced",
  the_request_body_exceeds_the: "El cuerpo de la petición supera el límite de tamaño",
  not_found: "No encontrado",
  grant_id_must_be_a: "grant_id debe ser el identificador de un permiso concedido",
  rotate_system_key_is_true: "rotate_system_key es true o no se indica",
  an_active_system_key_already:
    "Ya existe una clave de sistema activa. Para sustituirla usa memory-admin system-key rotate. Guarda su salida en un archivo privado nuevo",
  in_advanced_mode_a_system:
    "En el modo advanced no se puede emitir una clave de sistema. Solicita antes volver al modo basic",
  body_security_mode_min_basic:
    "body: {signers_pub?: texto del archivo de firmantes, accept?: [claves], set?: {key: value}, security_mode_min?: basic|advanced, retire?: true}",
  the_existing_anchors_remain_in: "{reason}. Las anclas de confianza actuales siguen vigentes",
  the_installed_signer_file_anchor:
    "Falta el archivo de firmantes instalado anchor-signers.pub. No hay ningún archivo con el que comprobar (usa --root con una raíz del paquete)",
  the_anchors_disabled_marker_removed:
    "El marcador de anclas desactivadas quitó las anclas de confianza y falta el archivo de firmantes. No hay ningún archivo con el que comprobar",
  root_files_requires_in_the:
    "root: files requiere {anchor_signers_file} en el cuerpo de la petición",
  root_installed_the_installed_signer:
    "root: installed (el archivo de firmantes instalado) o files (del cuerpo de la petición)",
  files_map_file_names_to:
    "files: asigna a cada nombre de archivo su texto para trust-anchors-inner.json, trust-anchors.json, sus archivos .sig.<n> y, opcionalmente, anchor-signers.pub",
  internal_gateway_error: "Error interno de la puerta de enlace",
  person_id_must_be_a: "person_id debe ser el identificador de un perfil",
  label_must_be_1_to: "label debe tener de 1 a 60 caracteres",
  touch_the_key_once_more:
    "Toca la llave una vez más: esta acción requiere una confirmación nueva",
  this_action_is_not_available: "Esta acción no está disponible para tu rol",
  a_tool_session_cannot_create: "Una sesión de herramientas no puede crear otra sesión",
  session_not_found: "No se ha encontrado la sesión",
  a_memory_administrator_is_required: "Se requiere la administración de la memoria",
  use_person_id_or_local:
    "Usa person_id o local_login y un límite de 1 a 500",
  no_webauthn_keys_are_configured:
    "El panel de administración no tiene llaves WebAuthn configuradas. El inicio de sesión con llave no está disponible",
  the_audit_log_is_unavailable:
    "El historial de auditoría no está disponible, por lo que el inicio de sesión no se completó. Inténtalo de nuevo más tarde",
  the_identity_provider_is_not:
    "El proveedor de identidad no responde. El inicio de sesión de la administración no está disponible temporalmente",
  key_not_found: "No se ha encontrado la llave",
  the_key_label_must_be:
    "La etiqueta de la llave debe ser una sola línea de hasta 60 caracteres",
  request_body_a_single_line:
    "Cuerpo de la petición: {field}, una etiqueta de llave de una sola línea de hasta 60 caracteres, o null",
  this_key_cannot_be_deleted:
    "Esta llave no se puede eliminar. Cuando se exige una llave, la administración debe conservar al menos {min_keys} llaves (admin.webauthn_min_keys). Registra antes una llave de sustitución",
  this_key_is_already_registered: "Esta llave ya está registrada",
  you_already_have_keys_and:
    "Ya tienes {count} llaves y no puedes registrar más. Elimina una llave que ya no necesites",
  webauthn_keys_are_not_configured: "Las llaves WebAuthn no están configuradas: {problems}",
  no_security_key_is_registered:
    "No hay ninguna llave de seguridad registrada; la recuperación se hace mediante el acceso de emergencia",
  session_ended: "La sesión de administración ha terminado. Inicia sesión de nuevo",
  session_ended_2: "La sesión de administración ha terminado. Inicia sesión de nuevo",
  webauthn_failed:
    "La llave de seguridad no confirmó el inicio de sesión. Inténtalo de nuevo",
  webauthn_no_card:
    "Las llaves WebAuthn pertenecen al perfil de una persona, y esta cuenta admin@local no tiene perfil",
  webauthn_not_sso:
    "Inicia sesión con la cuenta de la empresa mediante el proveedor de identidad para registrar y eliminar tus propias llaves. El inicio de sesión admin@local y las sesiones de herramientas no pueden hacerlo",
  webauthn_own_key_here:
    "Elimina tu propia llave con DELETE /api/v1/admin-auth/webauthn/credentials/{id} (la página «Llaves de seguridad WebAuthn»)",
  sso_restart:
    "El inicio de sesión mediante el proveedor de identidad no se completó. Empieza de nuevo",
  sso_too_many: "Demasiados intentos de inicio de sesión. Espera un minuto",
  history_not_started:
    "El envío del historial de auditoría aún no se ha ejecutado. La primera pasada fijará el límite de los eventos anteriores. Inténtalo de nuevo en un minuto",
  history_done: "Los eventos anteriores ya se enviaron",
  anchors_floor_refused:
    "security_mode_min advanced se rechaza: {why}. Redacta el documento sin el modo mínimo (security_mode_min=basic, memory-admin anchors draft --floor basic)",
  anchors_floor_implicit_refused:
    "el borrador incluiría security_mode_min advanced (el modo o el modo mínimo vigente es advanced) y se rechaza: {why}. Redacta el documento sin el modo mínimo de forma explícita: security_mode_min=basic (memory-admin anchors draft --floor basic)",
  webauthn_rp_id_unset: "el nombre del servidor del panel de administración no está definido",
  webauthn_no_origins: "no hay orígenes del panel de administración configurados",
  webauthn_origin_not_address: "«{origin}» no es una dirección",
  webauthn_origin_off_host: "«{origin}» no pertenece al nombre de servidor {rp_id}",
});
