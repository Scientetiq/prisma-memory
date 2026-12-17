import { overlay } from "@memory/shared/i18n-overlay";
import type { WORKPLACE_REQUEST } from "../workplace-requests.ts";

export default overlay<typeof WORKPLACE_REQUEST>()({
  service_saves_meetings_here_the:
    "El servicio {svc} guarda las reuniones aquí (el espacio de escritura del servicio). Antes, la administración de la memoria debe asignarle otro espacio en el panel de administración",
  the_memory_administrator_archives_and:
    "La administración de la memoria archiva y restaura los espacios de equipo en «Espacios», en el panel de administración. En el portal solo se pueden archivar y restaurar proyectos",
  the_project_creator_already_has:
    "Quien crea el proyecto ya tiene {created} espacios activos (límite: {max}). Restaura el proyecto desde el archivo cuando se archive uno de esos espacios o la administración de la memoria suba el límite",
  fields_due_must_be_a: "fields.due debe ser una fecha AAAA-MM-DD o null",
  write_the_text_for_the: "Escribe el texto para el proyecto",
  title_must_be_between_1: "El título debe tener entre 1 y 200 caracteres",
  confirm_that_you_read_the:
    "Confirma que has leído la decisión y que aceptas que las personas integrantes del proyecto puedan verla",
  choose_the_project_to_send: "Elige el proyecto al que enviar la decisión",
  meeting_decisions_can_only_be:
    "Las decisiones de reuniones solo se pueden transferir a un proyecto. No se pueden transferir a un espacio de equipo, a «Conocimiento de la empresa» ni a un espacio personal",
  only_meeting_decisions_which_are:
    "Solo se pueden transferir a un proyecto las decisiones de reuniones, que son registros extraídos de la transcripción. Los resúmenes, las transcripciones y las notas no se pueden transferir",
  this_is_an_earlier_version:
    "Esta es una versión anterior de la decisión. Envía la versión actual",
  open_write_use_false_here:
    "open_write: aquí usa false para revocar el permiso de escribir en espacios abiertos",
  open_write_only_the_memory:
    "open_write: solo la administración de la memoria puede conceder a la clave el permiso de escribir en espacios abiertos. Aquí solo puedes revocarlo (false)",
  restrict_one_permission_per_request:
    "Restringe un permiso por petición: open_write: false o client_kind: script",
  open_write_basis_provide_it:
    "open_write_basis: indícalo solo con open_write: true; revocar el permiso no requiere un motivo",
  open_write_must_be_true: "open_write debe ser true o false",
  open_write_basis_is_accepted:
    "open_write_basis solo se admite con open_write: true",
  open_write_only_an_extended:
    "open_write: solo una clave ampliada (extended) puede tener permiso para escribir registros abiertos",
  open_write_basis_the_reason:
    "open_write_basis: el motivo para permitir que la clave escriba registros abiertos (un número de solicitud o una decisión), de 3 a 500 caracteres",
  client_kind_you_can_only:
    "client_kind: aquí solo puedes marcar la clave como script (script). Para otro programa, emite una clave nueva",
  client_kind_only_personal_and:
    "client_kind: solo las claves personales y ampliadas indican un programa",
  status_confirmed_can_only_be:
    "status: confirmed solo lo puede indicar una persona",
  status_confirmed_requires_decided_by:
    "status: confirmed requiere decided_by_login para una cuenta de prueba",
  relation_unknown_link_type: "relation: tipo de vínculo desconocido",
  method_unknown_link_method: "method: método de vínculo desconocido",
  expected_a_link_object: "Se esperaba un objeto de vínculo",
  too_many_visible_links_for: "Demasiados vínculos visibles para una sola petición",
  status: "status: {value}",
  this_is_a_record_path: "Esto es la ruta de un registro. Usa memory_read",
  you_are_the_meeting_organizer:
    "Eres quien organiza la reunión. Puedes eliminar la reunión, pero no puedes abandonarla",
  a_meeting_can_have_up:
    "Una reunión puede tener hasta {max_total} participantes. Con estos participantes el total sería {total}, por lo que la lista no se cambió",
  a_meeting_can_have_up_2:
    "Una reunión puede tener hasta {max_total} participantes y esta ya tiene {was}. No puedes añadir a nadie, pero siempre puedes quitar participantes",
  participants_1_to_strings_with:
    "participants: de 1 a {meeting_max_participants} cadenas de texto con nombres de usuario, direcciones de correo electrónico o nombres completos (hasta 200 caracteres)",
  initiator_does_not_match_the:
    "initiator no coincide con la persona titular de la clave",
  initiator_does_not_match_x: "initiator no coincide con X-On-Behalf-Of",
  text: "text: {message}",
  format_auto: "format: auto, {value}",
  started_at_is_not_a: "started_at no es una fecha válida",
  entities_at_most_20: "entities: 20 como máximo",
  participants_at_most: "participants: {meeting_max_participants} como máximo",
  participants_an_item_is_at:
    "participants: cada elemento puede tener 200 caracteres como máximo",
  required_field: "Campo obligatorio: {k}",
  required_field_text: "Campo obligatorio: text",
  participants_the_name_of_a:
    "participants[{i}]: el nombre del objeto de un participante no puede estar vacío",
  participants_a_participant_is_a:
    "participants[{i}]: un participante es una cadena de texto (nombre de usuario, correo electrónico o nombre completo) o un objeto {name, is_agent}: name es una cadena de texto de hasta 200 caracteres e is_agent es true o false",
  segments_is_agent_is_true: "segments[{i}]: is_agent es true o false",
  segments_speaker_is_a_string: "segments[{i}]: speaker es una cadena de texto o null",
  segments_a_non_empty_text: "segments[{i}]: se requiere un texto no vacío",
  segments_start_sec_and_end:
    "segments[{i}]: start_sec y end_sec son segundos desde el inicio de la reunión",
  segments_at_most_20_000: "segments: 20000 segmentos como máximo",
  segments_an_array_of_segments:
    "segments: una lista de segmentos {start_sec, end_sec, speaker?, text}",
  add_at_least_one_participant: "{field}: añade al menos un participante",
  at_most: "{field}: {meeting_max_participants} como máximo",
  a_list_of_strings_with:
    "{field}: una lista de cadenas de texto con nombres de usuario, direcciones de correo electrónico o nombres completos de participantes",
  the_request_body_must_contain:
    "El cuerpo de la petición debe contener un solo campo: participants (la lista completa), add o remove",
  this_project_is_not_among:
    "Este proyecto no está entre tus proyectos. Elige un proyecto del que seas integrante",
  use_as_the_request_body:
    "Usa {\"space\": dirección del proyecto o null} como cuerpo de la petición",
  you_are_not_on_the:
    "No estás en la lista de participantes. Puedes ver la reunión a través de un proyecto o porque se comparte con la empresa. Si no debería estar en la memoria, solicita su eliminación",
  the_participant_list_is_available:
    "La lista de participantes está disponible para la reunión completa. Abre la reunión",
  new_1_for_new_meetings:
    "new: 1 solo para reuniones nuevas, 0 o vacío para todas las reuniones",
  role_owner_for_meetings_you:
    "role: owner para las reuniones que organizas, participant para las reuniones a las que asistes",
  q_a_search_string_from:
    "q: un texto de búsqueda de {meetings_q_min} a {meetings_q_max} caracteres con el título de una reunión, un nombre completo o una dirección de correo electrónico",
  service_id_service_identifier_uuid: "service_id: identificador del servicio (uuid)",
  restore_the_source_record_first:
    "Restaura antes el registro de origen. Este registro derivado se eliminó por separado y el registro de origen también está en la papelera",
  you_already_have_a_new:
    "Ya tienes un perfil profesional nuevo. Para restaurar el anterior, elimina antes el nuevo",
  the_space_owner_cannot_be:
    "No se puede quitar a la persona titular del espacio",
  you_are_already_in_this:
    "Ya estás en este espacio y no puedes añadirte como integrante",
  a_showcase_demo_persona_cannot:
    "Un perfil de demostración del escaparate no puede unirse a un espacio",
  no_person_with_that_login:
    "No hay ninguna persona con ese nombre de usuario en la tabla organizativa",
  slug_2_to_63_characters:
    "slug: de 2 a 63 caracteres, con letras latinas, dígitos y guiones",
  name_a_name_of_1: "name: un nombre de 1 a 120 caracteres",
  this_record_is_part_of:
    "Este registro forma parte de otro registro (por ejemplo, un registro extraído de una reunión o una corrección) y no se puede abrir por separado. Abre el registro de origen para abrirlo con todas sus partes",
  this_record_is_part_of_2:
    "Este registro forma parte de otro registro (por ejemplo, un registro extraído de una reunión o una corrección) y no se puede cerrar por separado. Cierra el registro de origen para cerrarlo con todas sus partes",
  a_correction_record_can_only:
    "Un registro de corrección solo se puede abrir junto con el registro corregido. Abre el registro corregido",
  a_correction_record_can_only_2:
    "Un registro de corrección solo se puede mover junto con el registro corregido. Mueve el registro corregido",
  cursor_the_opaque_string_from:
    "cursor: la cadena opaca de la respuesta anterior (next_cursor)",
  an_iso_8601_date_or: "{name}: una fecha u hora ISO 8601",
  an_integer_from_to: "{name}: un número entero de {min} a {max}",
  a_change_cannot_be_excluded:
    "Un cambio no se puede excluir y restaurar en la misma petición",
  status_pending_or_all: "status: pending o all",
  from_and_to_assignees_are:
    "Las personas responsables «from» y «to» son la misma",
  correct_include_meeting_id_and:
    "correct: incluye meeting_id y actors_map con las personas responsables «from» y «to», de 1 a 120 caracteres cada una",
  ids_a_non_empty_list: "ids: una lista no vacía y sin duplicados",
  specify_exactly_one_of_these: "Indica exactamente uno de estos: ids o criteria",
  for_correct_bulk_provide_only:
    "Para correct_bulk, indica solo correct. Omite ids, criteria y to_space",
  use_correct_only_with_op: "Usa correct solo con op correct_bulk",
  correct_bulk_requires_correct_meeting:
    "correct_bulk requiere correct: meeting_id y actors_map",
  unrecognized_entity_key: "Clave de entidad no reconocida",
  from_cannot_be_later_than: "from no puede ser posterior a to",
  date_an_existing_date_in:
    "Fecha: una fecha existente en formato AAAA-MM-DD, o una fecha y hora ISO con zona horaria",
  in_append_mode_provide_text:
    "En el modo append, indica el texto que se añadirá a la sección «{value}»",
  mode_must_be_replace_or: "mode debe ser replace o append",
  section_must_be_one_of:
    "section debe ser una de estas secciones del perfil: {value}",
  with_kind_profile_specify_section:
    "Con kind: profile, indica section como una de estas: {value}",
  profile_writes_have_no_field:
    "Las escrituras en el perfil no tienen el campo {f}. Indica text, section, mode y origin: human",
  you_can_write_only_to:
    "Solo puedes escribir en tu propio perfil profesional, en tu espacio personal. Omite space o indica space: me",
  the_profile_is_empty_fill:
    "El perfil está vacío. Completa al menos una sección",
  provide_sections_for_the_section:
    "Indica sections para el texto de las secciones o public para lo que se muestra a colegas",
  the_person_decides_what_to:
    "La persona decide qué mostrar a colegas en «Mi perfil», en el portal",
  unknown_profile_sections_in_public:
    "Secciones del perfil desconocidas en public: {value}. Secciones permitidas: {value2}",
  public_the_list_is_too: "public: la lista es demasiado larga",
  public_must_list_the_sections:
    "public debe enumerar las secciones que se muestran a colegas",
  sections_provide_text_to_add:
    "sections.{s}: indica el texto que se añadirá en el modo append",
  sections_text_or_null: "sections.{s}: texto o null",
  sections_provide_at_least_one: "sections: indica al menos una sección",
  unknown_profile_sections_allowed_sections:
    "Secciones del perfil desconocidas: {value}. Secciones permitidas: {value2}",
  sections_must_be_an_object: "sections debe ser un objeto {section: text}",
  give_an_id_or_a: "Indica un ID o una ruta",
  invalid_date: "Fecha no válida: {raw}",
  the_text_is_empty: "El texto está vacío",
  unrecognized_entity_key_2: "Clave de entidad no reconocida: {item}",
  entities_accepts_at_most: "entities admite como máximo {entities_max}",
  entities_must_be_a_list: "entities debe ser una lista de claves de entidad",
  consent_a_string_of_1:
    "consent: una cadena de texto de 1 a {consent_max_len} caracteres",
  despite_findings_must_be_true: "despite_findings debe ser true o false",
  ids_accepts_at_most_50: "ids admite como máximo 50 ID a la vez",
  ids_a_comma_separated_list:
    "ids: una lista de ID de registros separados por comas",
  derived_true_or_false: "derived: true o false",
  object_key_must_start_with: "object_key debe empezar por {prefix}",
  ingestion_with_object_key_is:
    "La ingesta con object_key es para servicios. Con una clave personal, sube el archivo como multipart/form-data",
  provide_object_key_filename_and: "Indica object_key, filename y mime",
  provide_the_file_field: "Indica el campo file",
  date_must_use_the_yyyy: "date debe tener el formato AAAA-MM-DD",
  archived_true_or_false: "archived: true o false",
  space_a_project_address_with:
    "space: una dirección de proyecto con letras latinas, dígitos y guiones",
  enabled_true_or_false: "enabled: true o false",
  role_to_confirm_or_mine: "role: to_confirm o mine",
  a_list_of_ids: "{field}: una lista de ID",
  you_already_have_active_personal:
    "Ya tienes {active} claves personales activas (límite: {max}). Revoca las que ya no necesites",
  client_label_a_string_of:
    "client_label: una cadena de texto de hasta 60 caracteres",
  titles_true_or_false: "titles: true o false",
  view: "view: {value}",
  exclude_auto_true_or_false: "exclude_auto: true o false",
  readers_accepts_at_most_200: "readers admite como máximo 200",
  provide_source_ref_and_readers: "Indica source_ref y readers[]",
  entity_key_not_recognized: "Clave de entidad no reconocida: {entity}",
  the_date_to_is_earlier: "La fecha «to» es anterior a «from»",
  invalid_date_in_the_filter: "Fecha no válida en el filtro",
  this_mode_needs_a_query:
    "Este modo necesita una consulta; sin consulta usa mode = recent",
  the_directory_now_has_a:
    "El directorio tiene ahora, con el nombre {name}, un grupo distinto del que señalaba el vínculo anterior (ese se renombró o se eliminó): inténtalo de nuevo cuando se concilien los grupos del directorio o consulta a la administración de la memoria",
  group_has_more_than_active:
    "El grupo {name} tiene más de {group_max_members} cuentas activas (ldap.group_max_members): vincula un grupo más pequeño; el límite lo sube la administración de la memoria",
  the_directory_has_no_group:
    "El directorio no tiene el grupo {dn}, o no es un grupo. Selecciónalo con la búsqueda de grupos",
  group_is_outside_the_directory:
    "El grupo {first_rdn_value} queda fuera de la rama del directorio para los espacios ({base}). La administración de la memoria define la rama en «Inicio de sesión y LDAP»",
  directory_groups_can_be_bound:
    "{why}. Los grupos del directorio solo se pueden vincular a proyectos o a espacios de equipo sin departamento",
  role_member_can_write_or:
    "role: member (puede escribir) o reader (solo lectura)",
  group_dn_enter_the_directory:
    "group_dn: introduce el DN del grupo del directorio en una sola línea (CN=…,OU=…,DC=…). Selecciona el grupo con la búsqueda de grupos",
  proposals_cursor_must_be_the:
    "proposals_cursor debe ser la cadena opaca de la respuesta anterior (proposals_next)",
  proposal_must_be_the_id:
    "proposal debe ser el ID de una propuesta de corrección de la guía",
  the_proposal_exceeds_the_guide:
    "La propuesta supera el límite de {max_tokens} tokens de la guía. Tiene unos {tokens} tokens. Mantén la guía en líneas cortas y enlaces, y guarda el conocimiento como notas",
  for_a_how_we_work:
    "Para una propuesta de «Cómo trabajamos», indica en text la guía de sustitución completa, con los títulos de sección (## Dónde encontrar las tareas …)",
  for_a_how_we_work_2:
    "Para una propuesta de «Cómo trabajamos», usa solo text para el texto completo de la guía de sustitución",
  the_guide_is_empty_fill: "La guía está vacía. Completa al menos una sección",
  you_cannot_clear_every_section:
    "No puedes vaciar todas las secciones. Elimina el registro de la guía si ya no la necesitas",
  from_proposal_must_be_the:
    "from_proposal debe ser el ID de una propuesta de corrección de la guía",
  unknown_guide_sections_allowed_sections:
    "Secciones de la guía desconocidas: {value}. Secciones permitidas: {value2}",
  block_decisions_risks_or_due: "block: decisions, risks o due_this_week",
  use_omit_without_block_to:
    "Usa omit sin block para obtener la visión general completa salvo un bloque",
  omit_decisions_risks_or_due: "omit: decisions, risks o due_this_week",
  cursor_requires_block_decisions_risks:
    "cursor requiere block: decisions, risks o due_this_week",
  confirm_that_you_understand_the:
    "Confirma que entiendes las consecuencias: los registros nuevos del espacio los leerán los agentes en la nube de las personas integrantes con modelos externos (open_ack: true)",
  open_ack_true_or_false: "open_ack: true o false",
  default_class_open_or_closed: "default_class: open o closed",
  membership_through_the_org_table:
    "La pertenencia mediante la tabla organizativa se cambia en la tabla organizativa",
  a_role_by_assignment_is:
    "Un rol por asignación lo cambia la administración de la memoria",
  the_role_of_a_member:
    "El rol de una persona integrante mediante un grupo del directorio lo define el vínculo del grupo: «puede añadir registros» o «solo lectura»",
  the_owner_s_role_does:
    "El rol de la persona titular no cambia: transfiere la titularidad",
  the_owner_does_not_change:
    "La persona titular no cambia su propio rol: transfiere la titularidad",
  there_is_no_such_person:
    "No hay ninguna persona así en la memoria ni en el directorio de la empresa: comprueba la dirección de correo electrónico",
  this_person_has_not_signed:
    "Esta persona aún no ha iniciado sesión en la memoria y el directorio de la empresa no está conectado: solo se puede invitar a quien ya haya iniciado sesión",
  you_are_already_the_owner: "Ya eres titular de este espacio",
  a_showcase_demo_persona_does:
    "Un perfil de demostración del escaparate no pasa a ser integrante de un espacio",
  role_member_reads_and_adds:
    "role: member (lee y añade) o reader (solo lee)",
  login_a_colleague_s_email:
    "login: la dirección de correo electrónico de una persona colega",
  everyone_in_the_company_sees:
    "Todas las personas de la empresa ven «Conocimiento de la empresa»: no se invita a nadie",
  a_personal_space_is_yours:
    "Un espacio personal es solo tuyo: no tiene integrantes",
  the_more_about_the_space:
    "La administración desactivó el campo «Sobre este espacio»",
  readme_more_about_the_space:
    "readme: «Sobre este espacio», una cadena de texto de hasta {readme_max} caracteres",
  the_person_is_not_found:
    "{login}: la persona no se encuentra en la memoria o está inactiva",
  is_a_showcase_demo_persona:
    "{login} es un perfil de demostración del escaparate: no pasa a ser titular",
  you_have_already_created_spaces:
    "Ya has creado {limited} espacios (límite: {max}): la administración archiva los que no necesites y también puede subir el límite",
  this_slug_is_already_taken:
    "Un proyecto ya usa este identificador corto: elige otro",
  there_is_no_free_slug:
    "No hay ningún identificador corto libre basado en {base}: elige otro",
  slug_is_reserved_me_org:
    "el identificador corto {base} está reservado (me, org, u-…, dep-…, demo-…, zz-… — alias, espacios personales, departamentos, el escaparate, la comprobación de la versión): elige otro",
  login_the_new_owner_s:
    "login: el nombre de usuario de la nueva persona titular es una dirección de correo electrónico de la empresa",
  give_name_or_description: "Indica name o description",
  give_name_description_or_readme: "Indica name, description o readme",
  only_the_name_and_the:
    "Solo cambian el nombre y la descripción (name, description{value}); {value2}: no, porque el identificador corto ya está en repositorios y el tipo y la clase se definen al crear el espacio",
  confirm_that_you_understand_the_2:
    "Confirma que entiendes las consecuencias: los registros de un espacio abierto los leerán los agentes en la nube de las personas integrantes con modelos externos (open_ack: true)",
  slug_lowercase_latin_letters_digits:
    "slug: letras latinas minúsculas, dígitos y guiones, de 2 a 63 caracteres, empezando por una letra o un dígito",
  members_a_login_is_a:
    "members: un nombre de usuario es una dirección de correo electrónico de la empresa",
  members_a_list_of_logins:
    "members: una lista de nombres de usuario (direcciones de correo electrónico), {max} como máximo",
  description_what_to_write_here:
    "description: «Qué guardar aquí», una cadena de texto de hasta {description_max} caracteres",
  name_a_name_of_1_2: "name: un nombre de 1 a {name_max} caracteres",
  the_file_is_empty: "El archivo está vacío",
  the_file_is_not_utf: "El archivo no es texto UTF-8",
  initiator_does_not_match_the_2:
    "initiator no coincide con la persona titular de la clave",
  the_transcript_is_not_sent:
    "La transcripción no se envía al emitir un enlace: solo la descripción de la reunión; el archivo en sí se envía con PUT al enlace (curl -T)",
  the_document_converter_is_not:
    "El conversor de documentos no está configurado ({value}). Los formatos admitidos son markdown y texto ({value2})",
  derived_from_a_record_is:
    "derived_from: un registro no es una reformulación de sí mismo. Quita su ID de derived_from",
  section_and_mode_are_for:
    "section y mode son solo para escrituras en el perfil profesional (kind: profile)",
  to_write_to_the_work:
    "Para escribir en el perfil profesional, usa memory_remember con kind: profile",
  participants_ambiguous_more:
    "No se pudo identificar a los participantes de la reunión de forma única ({names}). Otras personas del directorio de la empresa pueden tener el mismo nombre que las mostradas. Pide a la persona la dirección de correo electrónico del participante y envíala",
  participants_ambiguous:
    "No se pudo identificar a los participantes de la reunión de forma única ({names}). Pregunta a la persona y envía el nombre de usuario (dirección de correo electrónico) de la lista de candidatos",
  participant_name: "«{name}»",
  enabled_true_false: "enabled: true o false.",
  morning_note_human_only:
    "Solo tú, con la sesión iniciada en el portal, puedes ver tu resumen de la mañana y activar su envío por correo electrónico.",
  morning_note_human_only_hint: "Abrir el portal",
  unmanageable_personal:
    "Un espacio personal es solo tuyo: su nombre, sus integrantes y su titular no cambian",
  unmanageable_org:
    "La administración de la memoria gestiona {space} en «Espacios» del panel de administración",
  unmanageable_department:
    "Un espacio de departamento se gestiona desde la tabla organizativa: su nombre, sus integrantes y su titular proceden de ella",
  demo_cannot_archive:
    "El perfil de demostración del escaparate no puede archivar ni restaurar espacios",
  owner_only_space:
    "Solo la persona titular del espacio {slug} puede hacerlo",
  memory_overloaded:
    "La memoria está recibiendo demasiadas solicitudes. Inténtalo de nuevo en unos segundos",
  edge_show_owner_only:
    "Solo la persona titular del registro o una persona integrante del espacio con permiso de escritura puede volver a mostrar el registro al exterior",
  handover_plain_forbidden:
    "Pueden enviar la decisión quienes participan en la reunión, quien la organiza o la persona titular del espacio de la reunión. Pide a una persona que participó en la reunión que la envíe",
  meeting_despite_add_people:
    "La reunión se mostró a los agentes a pesar de un hallazgo de la comprobación. Solo se puede mostrar así un registro que únicamente tú puedes leer. Para añadir participantes, selecciona primero «Ocultar a los agentes» y luego añádelos",
  meeting_tag_organizer_only:
    "Solo quien organiza la reunión puede etiquetarla con un proyecto",
  meeting_people_organizer_only:
    "Solo quien organiza la reunión puede cambiar la lista de participantes. Una persona participante puede pedir que se elimine la reunión",
  addable_disabled:
    "La administración ha desactivado «Reuniones que se pueden añadir»",
  groups_syncing:
    "Los grupos del directorio se están sincronizando: inténtalo de nuevo en un minuto",
  group_sync_running:
    "Ya hay una sincronización de grupos del directorio en curso: inténtalo de nuevo en un minuto",
  space_groups_syncing:
    "Otro proceso está sincronizando los grupos de este espacio: inténtalo de nuevo en un minuto",
  group_syncing:
    "Otro proceso está sincronizando este grupo: inténtalo de nuevo en un minuto",
  overview_disabled:
    "La administración ha desactivado la visión general del espacio",
  demo_cannot_create:
    "Un perfil de demostración del escaparate no crea espacios",
  org_readme_curators:
    "La curaduría de «Conocimiento de la empresa» edita la descripción de «{space}»",
  transfer_owner_only:
    "Solo la persona titular del espacio {slug} puede traspasar la titularidad: un rol asignado o la gestión del departamento no da ese derecho",
  org_readme_refused:
    "La descripción de «Conocimiento de la empresa» no se guardó porque parece contener {reasons}",
  org_readme_hint:
    "Los agentes de IA de todas las personas de la empresa leen «Sobre este espacio» junto con el título y la descripción breve de «Conocimiento de la empresa», así que la comprobación de apertura los examina juntos. Quita de «Sobre este espacio» el contenido señalado y vuelve a guardar. El título y la descripción breve los mantiene la administración de la memoria",
  handover_read_only:
    "Tienes acceso de solo lectura a este proyecto y no puedes enviar una decisión allí",
  space_read_only:
    "Este espacio es de solo lectura",
  body_too_large_stream:
    "El cuerpo de la solicitud supera el tamaño permitido",
  request_too_large:
    "El cuerpo de la solicitud supera el límite de tamaño",
  text_too_many_tokens:
    "El texto supera los {max} tokens. Súbelo como documento con memory_upload",
  file_larger_than:
    "El archivo pesa más de {mb} MB",
  file_exceeds:
    "El archivo supera los {mb} MB",
  meeting_file_too_large:
    "Archivo de más de {mb} MB (meetings.upload_max_mb): el enlace sigue siendo válido, envía un archivo más pequeño",
  meeting_text_too_long:
    "text tiene más de 2000000 de caracteres",
  mcp_fail_closed:
    "La instalación no atiende peticiones: faltan ajustes obligatorios o fallaron comprobaciones (fail-closed)",
  edge_call_file_missing: "Falta el archivo de la llamada",
  edge_call_transcript_not_utf8: "La transcripción no es UTF-8 válido",
  edge_call_content_type: "Tipo de contenido inesperado",
  edge_call_replay_mismatch: "Este identificador de llamada se registró con otro sobre",
  edge_closed_target: "Este espacio mantiene sus registros cerrados y una llamada desde fuera no escribe registros cerrados. Lugares abiertos donde puede escribir: {places}",
  edge_upload_is_document: "El archivo es un documento, pero su tipo declarado es de texto. Envíelo con el tipo del documento",
  edge_upload_is_text: "El archivo es texto, pero su tipo declarado no es de texto. Envíelo como text/plain o text/markdown",
  edge_action_off: "Esta acción no está permitida para llamadas desde fuera en esta memoria",
  edge_author_only_me: "Desde fuera, criteria.author solo puede ser usted: escriba \"me\" u omítalo",
  edge_call_body_mismatch: "El cuerpo de la llamada no corresponde a la herramienta",
  meeting_check_off_outside: "La administración de la memoria no ha permitido comprobar a los participantes desde fuera. No se ha comprobado ni guardado nada; la reunión se puede subir igualmente sin check_only.",
  meeting_check_takes_no_text: "check_only no admite texto: envía la reunión sin check_only para subirla.",
});
