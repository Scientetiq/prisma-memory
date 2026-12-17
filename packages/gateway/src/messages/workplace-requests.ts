// Answers to a request a person can cause in the workspace, or an agent with a key (a value typed, chosen or uploaded):
// rendered per request by the one rule of request-locale.ts. The program-only shapes (a body that is not JSON or not an
// object, unknown fields) stay English under the rule request-answer of tools/i18n/check-sources.mjs.
import { defineMessages } from "./define.ts";

export const WORKPLACE_REQUEST = defineMessages("gateway.workplace-requests", {
  service_saves_meetings_here_the: {
    en: "Service {svc} saves meetings here (the service’s write space). The memory administrator must assign it another space in the admin panel first",
    ru: "Служба {svc} сохраняет здесь встречи (это пространство записи службы). Сначала администратор памяти должен назначить ей другое пространство в панели администратора",
  },
  the_memory_administrator_archives_and: {
    en: "The memory administrator archives and restores team spaces under “Spaces” in the admin panel. Only projects can be archived and restored in the workspace",
    ru: "Командные пространства архивирует и восстанавливает администратор памяти в разделе «Пространства» панели администратора. В рабочем месте архивировать и восстанавливать можно только проекты",
  },
  the_project_creator_already_has: {
    en: "The project creator already has {created} active spaces (limit {max}). Restore it from archive after one of those spaces is archived or the memory administrator raises the limit",
    ru: "У создателя проекта уже {created} действующих пространств (предел {max}). Восстановите его из архива, когда одно из этих пространств будет заархивировано или администратор памяти поднимет предел",
  },
  fields_due_must_be_a: {
    en: "fields.due must be a YYYY-MM-DD date or null",
    ru: "fields.due должно быть датой ГГГГ-ММ-ДД или null",
  },
  write_the_text_for_the: {
    en: "Write the text for the project",
    ru: "Напишите текст для проекта",
  },
  title_must_be_between_1: {
    en: "Title must be between 1 and 200 characters",
    ru: "Заголовок — от 1 до 200 знаков",
  },
  confirm_that_you_read_the: {
    en: "Confirm that you read the decision and agree that project members can see it",
    ru: "Подтвердите, что вы прочитали решение и согласны, что участники проекта его увидят",
  },
  choose_the_project_to_send: {
    en: "Choose the project to send the decision to",
    ru: "Выберите проект, в который отправить решение",
  },
  meeting_decisions_can_only_be: {
    en: "Meeting decisions can only be handed over to a project. You cannot hand them over to a team space, “Company knowledge” or a personal space",
    ru: "Решения встреч можно передать только в проект. В командное пространство, «Общие знания компании» или личное пространство передать их нельзя",
  },
  only_meeting_decisions_which_are: {
    en: "Only meeting decisions, which are events extracted from the transcript, can be handed over to a project. Summaries, transcripts and notes cannot be handed over",
    ru: "В проект можно передать только решения встреч — события, извлечённые из стенограммы. Резюме, стенограммы и заметки передать нельзя",
  },
  this_is_an_earlier_version: {
    en: "This is an earlier version of the decision. Send the current version",
    ru: "Это прежняя версия решения. Отправьте текущую версию",
  },
  open_write_use_false_here: {
    en: "open_write: use false here to revoke permission to write to open spaces",
    ru: "open_write: здесь false отзывает разрешение писать в открытые пространства",
  },
  open_write_only_the_memory: {
    en: "open_write: only the memory administrator can grant the key permission to write to open spaces. Here you can only revoke it (false)",
    ru: "open_write: разрешить ключу писать в открытые пространства может только администратор памяти. Здесь его можно только отозвать (false)",
  },
  restrict_one_permission_per_request: {
    en: "Restrict one permission per request: open_write: false or client_kind: script",
    ru: "Ограничивайте одно разрешение за запрос: open_write: false или client_kind: script",
  },
  open_write_basis_provide_it: {
    en: "open_write_basis: provide it only with open_write: true; revoking permission does not require a reason",
    ru: "open_write_basis: указывайте только вместе с open_write: true; для отзыва разрешения причина не нужна",
  },
  open_write_must_be_true: {
    en: "open_write must be true or false",
    ru: "open_write должно быть true или false",
  },
  open_write_basis_is_accepted: {
    en: "open_write_basis is accepted only with open_write: true",
    ru: "open_write_basis принимается только вместе с open_write: true",
  },
  open_write_only_an_extended: {
    en: "open_write: only an extended key (extended) may be allowed to write open records",
    ru: "open_write: писать в открытые записи можно разрешить только расширенному ключу (extended)",
  },
  open_write_basis_the_reason: {
    en: "open_write_basis: the reason for letting the key write open records (a request number or a decision), 3 to 500 characters",
    ru: "open_write_basis: причина, по которой ключу разрешено писать в открытые записи (номер заявки или решение), от 3 до 500 знаков",
  },
  client_kind_you_can_only: {
    en: "client_kind: you can only mark the key as a script (script) here. Issue a new key for a different program",
    ru: "client_kind: здесь ключ можно только пометить как скрипт (script). Для другой программы выпустите новый ключ",
  },
  client_kind_only_personal_and: {
    en: "client_kind: only personal and extended keys carry a program",
    ru: "client_kind: программу указывают только у личных и расширенных ключей",
  },
  status_confirmed_can_only_be: {
    en: "status: confirmed can only be set by a person",
    ru: "status: confirmed может задать только человек",
  },
  status_confirmed_requires_decided_by: {
    en: "status: confirmed requires decided_by_login for a test account",
    ru: "status: для confirmed у тестовой учётной записи нужен decided_by_login",
  },
  relation_unknown_link_type: {
    en: "relation: unknown link type",
    ru: "relation: неизвестный тип связи",
  },
  method_unknown_link_method: {
    en: "method: unknown link method",
    ru: "method: неизвестный способ связи",
  },
  expected_a_link_object: {
    en: "Expected a link object",
    ru: "Ожидался объект связи",
  },
  too_many_visible_links_for: {
    en: "Too many visible links for one request",
    ru: "Слишком много видимых связей для одного запроса",
  },
  status: {
    en: "status: {value}",
    ru: "состояние (status): {value}",
  },
  this_is_a_record_path: {
    en: "This is a record path. Use memory_read",
    ru: "Это путь записи. Используйте memory_read",
  },
  you_are_the_meeting_organizer: {
    en: "You are the meeting organizer. You can delete the meeting, but you cannot leave it",
    ru: "Вы организатор встречи. Её можно удалить, но выйти из неё нельзя",
  },
  a_meeting_can_have_up: {
    en: "A meeting can have up to {max_total} participants. Adding these participants would bring the total to {total}, so the list was not changed",
    ru: "В встрече может быть до {max_total} участников. Если добавить этих, всего будет {total}, поэтому список не изменён",
  },
  a_meeting_can_have_up_2: {
    en: "A meeting can have up to {max_total} participants, and it already has {was}. You cannot add anyone, but you can always remove participants",
    ru: "В встрече может быть до {max_total} участников, а уже {was}. Добавить никого нельзя, но убрать участников можно всегда",
  },
  participants_1_to_strings_with: {
    en: "participants: 1 to {meeting_max_participants} strings with logins, e-mail addresses or full names (up to 200 characters)",
    ru: "participants: от 1 до {meeting_max_participants} строк с логинами, адресами почты или полными именами (до 200 знаков)",
  },
  initiator_does_not_match_the: {
    en: "initiator does not match the key owner",
    ru: "initiator не совпадает с владельцем ключа",
  },
  initiator_does_not_match_x: {
    en: "initiator does not match X-On-Behalf-Of",
    ru: "initiator не совпадает с X-On-Behalf-Of",
  },
  text: {
    en: "text: {message}",
    ru: "текст (text): {message}",
  },
  format_auto: {
    en: "format: auto, {value}",
    ru: "format: auto или {value}",
  },
  started_at_is_not_a: {
    en: "started_at is not a valid date",
    ru: "started_at — не допустимая дата",
  },
  entities_at_most_20: {
    en: "entities: at most 20",
    ru: "entities: не больше 20",
  },
  participants_at_most: {
    en: "participants: at most {meeting_max_participants}",
    ru: "participants: не больше {meeting_max_participants}",
  },
  participants_an_item_is_at: {
    en: "participants: an item is at most 200 characters long",
    ru: "participants: элемент не длиннее 200 знаков",
  },
  required_field: {
    en: "Required field: {k}",
    ru: "Обязательное поле: {k}",
  },
  required_field_text: {
    en: "Required field: text",
    ru: "Обязательное поле: text",
  },
  participants_the_name_of_a: {
    en: "participants[{i}]: the name of a participant object cannot be empty",
    ru: "participants[{i}]: имя в объекте участника не может быть пустым",
  },
  participants_a_participant_is_a: {
    en: "participants[{i}]: a participant is a string (login, e-mail or full name) or an object {name, is_agent}: name is a string of up to 200 characters, is_agent is true or false",
    ru: "participants[{i}]: участник — это строка (логин, адрес почты или полное имя) или объект {name, is_agent}: name — строка до 200 знаков, is_agent — true или false",
  },
  segments_is_agent_is_true: {
    en: "segments[{i}]: is_agent is true or false",
    ru: "segments[{i}]: is_agent — true или false",
  },
  segments_speaker_is_a_string: {
    en: "segments[{i}]: speaker is a string or null",
    ru: "segments[{i}]: speaker — строка или null",
  },
  segments_a_non_empty_text: {
    en: "segments[{i}]: a non-empty text is required",
    ru: "segments[{i}]: нужен непустой текст",
  },
  segments_start_sec_and_end: {
    en: "segments[{i}]: start_sec and end_sec are seconds from the start of the meeting",
    ru: "segments[{i}]: start_sec и end_sec — секунды от начала встречи",
  },
  segments_at_most_20_000: {
    en: "segments: at most 20,000 segments",
    ru: "segments: не больше 20000 сегментов",
  },
  segments_an_array_of_segments: {
    en: "segments: an array of segments {start_sec, end_sec, speaker?, text}",
    ru: "segments: массив сегментов {start_sec, end_sec, speaker?, text}",
  },
  add_at_least_one_participant: {
    en: "{field}: add at least one participant",
    ru: "{field}: добавьте хотя бы одного участника",
  },
  at_most: {
    en: "{field}: at most {meeting_max_participants}",
    ru: "{field}: не больше {meeting_max_participants}",
  },
  a_list_of_strings_with: {
    en: "{field}: a list of strings with participant logins, e-mail addresses or full names",
    ru: "{field}: список строк с логинами, адресами почты или полными именами участников",
  },
  the_request_body_must_contain: {
    en: "The request body must contain one field: participants (the full list), add or remove",
    ru: "В теле запроса должно быть одно поле: participants (полный список), add или remove",
  },
  this_project_is_not_among: {
    en: "This project is not among your projects. Choose a project you are a member of",
    ru: "Этого проекта нет среди ваших проектов. Выберите проект, в котором вы участник",
  },
  use_as_the_request_body: {
    en: "Use {\"space\": project address or null} as the request body",
    ru: "Передайте в теле запроса {\"space\": адрес проекта или null}",
  },
  you_are_not_on_the: {
    en: "You are not on the participant list. You can see the meeting through a project or because it is shared with the company. Ask to delete it if it should not be in memory",
    ru: "Вас нет в списке участников. Вы видите встречу через проект или потому, что она открыта для всей компании. Попросите удалить её, если ей не место в памяти",
  },
  the_participant_list_is_available: {
    en: "The participant list is available for the whole meeting. Open the meeting",
    ru: "Список участников доступен для всей встречи. Откройте встречу",
  },
  new_1_for_new_meetings: {
    en: "new: 1 for new meetings only, 0 or empty for all meetings",
    ru: "new: 1 — только новые встречи, 0 или пусто — все встречи",
  },
  role_owner_for_meetings_you: {
    en: "role: owner for meetings you organize, participant for meetings you attend",
    ru: "role: owner — встречи, которые вы организуете, participant — встречи, в которых вы участвуете",
  },
  q_a_search_string_from: {
    en: "q: a search string from {meetings_q_min} to {meetings_q_max} characters with a meeting title, full name or e-mail address",
    ru: "q: строка поиска от {meetings_q_min} до {meetings_q_max} знаков — название встречи, полное имя или адрес почты",
  },
  service_id_service_identifier_uuid: {
    en: "service_id — service identifier (uuid)",
    ru: "service_id — идентификатор службы (uuid)",
  },
  restore_the_source_record_first: {
    en: "Restore the source record first. This derived record was deleted separately, and the source record is also in Trash",
    ru: "Сначала восстановите исходную запись. Эта производная запись была удалена отдельно, и исходная запись тоже в корзине",
  },
  you_already_have_a_new: {
    en: "You already have a new work profile. To restore the old one, delete the new one first",
    ru: "У вас уже есть новый рабочий профиль. Чтобы восстановить старый, сначала удалите новый",
  },
  the_space_owner_cannot_be: {
    en: "The space owner cannot be removed",
    ru: "Владельца пространства убрать нельзя",
  },
  you_are_already_in_this: {
    en: "You are already in this space and cannot add yourself as a member",
    ru: "Вы уже в этом пространстве и не можете добавить себя участником",
  },
  a_showcase_demo_persona_cannot: {
    en: "A showcase demo persona cannot join a space",
    ru: "Демо-персона из витрины не может вступить в пространство",
  },
  no_person_with_that_login: {
    en: "No person with that login is in the org table",
    ru: "Человека с таким логином нет в орг-таблице",
  },
  slug_2_to_63_characters: {
    en: "slug: 2 to 63 characters, using Latin letters, digits and hyphens",
    ru: "slug: от 2 до 63 знаков, латинские буквы, цифры и дефисы",
  },
  name_a_name_of_1: {
    en: "name: a name of 1 to 120 characters",
    ru: "name: название от 1 до 120 знаков",
  },
  this_record_is_part_of: {
    en: "This record is part of another record (such as a meeting event or a correction) and cannot be made open on its own. Make the source record open to open it and all its parts",
    ru: "Эта запись — часть другой записи (например, события встречи или правки) и не может быть открыта сама по себе. Откройте исходную запись, чтобы открыть её и все её части",
  },
  this_record_is_part_of_2: {
    en: "This record is part of another record (such as a meeting event or a correction) and cannot be closed on its own. Close the source record to close it and all its parts",
    ru: "Эта запись — часть другой записи (например, события встречи или правки) и не может быть закрыта сама по себе. Закройте исходную запись, чтобы закрыть её и все её части",
  },
  a_correction_record_can_only: {
    en: "A correction record can only be made open with the corrected record. Make the corrected record open",
    ru: "Запись-правку можно открыть только вместе с исправляемой записью. Откройте исправляемую запись",
  },
  a_correction_record_can_only_2: {
    en: "A correction record can only be moved with the corrected record. Move the corrected record",
    ru: "Запись-правку можно перенести только вместе с исправляемой записью. Перенесите исправляемую запись",
  },
  cursor_the_opaque_string_from: {
    en: "cursor: the opaque string from the previous response (next_cursor)",
    ru: "cursor: непрозрачная строка из предыдущего ответа (next_cursor)",
  },
  an_iso_8601_date_or: {
    en: "{name}: an ISO 8601 date or time",
    ru: "{name}: дата или время по ISO 8601",
  },
  an_integer_from_to: {
    en: "{name}: an integer from {min} to {max}",
    ru: "{name}: целое число от {min} до {max}",
  },
  a_change_cannot_be_excluded: {
    en: "A change cannot be excluded and restored in the same request",
    ru: "Одно изменение нельзя исключить и восстановить в одном запросе",
  },
  status_pending_or_all: {
    en: "status: pending or all",
    ru: "status: pending или all",
  },
  from_and_to_assignees_are: {
    en: "“from” and “to” assignees are the same",
    ru: "Исполнители «from» и «to» совпадают",
  },
  correct_include_meeting_id_and: {
    en: "correct: include meeting_id and actors_map with “from” and “to” assignees, each 1 to 120 characters long",
    ru: "correct: укажите meeting_id и actors_map с исполнителями «from» и «to», каждый от 1 до 120 знаков",
  },
  ids_a_non_empty_list: {
    en: "ids: a non-empty list with no duplicates",
    ru: "ids: непустой список без повторов",
  },
  specify_exactly_one_of_these: {
    en: "Specify exactly one of these: ids or criteria",
    ru: "Укажите ровно одно из двух: ids или criteria",
  },
  for_correct_bulk_provide_only: {
    en: "For correct_bulk, provide only correct. Omit ids, criteria and to_space",
    ru: "Для correct_bulk передавайте только correct. Не указывайте ids, criteria и to_space",
  },
  use_correct_only_with_op: {
    en: "Use correct only with op correct_bulk",
    ru: "Используйте correct только с op correct_bulk",
  },
  correct_bulk_requires_correct_meeting: {
    en: "correct_bulk requires correct: meeting_id and actors_map",
    ru: "correct_bulk требует correct: meeting_id и actors_map",
  },
  unrecognized_entity_key: {
    en: "Unrecognized entity key",
    ru: "Неизвестный ключ сущности",
  },
  from_cannot_be_later_than: {
    en: "from cannot be later than to",
    ru: "from не может быть позже to",
  },
  date_an_existing_date_in: {
    en: "Date: an existing date in YYYY-MM-DD format, or an ISO date and time with a time zone",
    ru: "Дата: существующая дата в формате ГГГГ-ММ-ДД или дата и время по ISO с часовым поясом",
  },
  in_append_mode_provide_text: {
    en: "In append mode, provide text to add to the “{value}” section",
    ru: "В режиме append укажите текст, который нужно добавить в раздел «{value}»",
  },
  mode_must_be_replace_or: {
    en: "mode must be replace or append",
    ru: "mode должен быть replace или append",
  },
  section_must_be_one_of: {
    en: "section must be one of these profile sections: {value}",
    ru: "section должен быть одним из разделов профиля: {value}",
  },
  with_kind_profile_specify_section: {
    en: "With kind: profile, specify section as one of {value}",
    ru: "При kind: profile укажите section — один из: {value}",
  },
  profile_writes_have_no_field: {
    en: "Profile writes have no {f} field. Pass text, section, mode and origin: human",
    ru: "У записи профиля нет поля {f}. Передайте text, section, mode и origin: human",
  },
  you_can_write_only_to: {
    en: "You can write only to your own work profile in your personal space. Omit space or pass space: me",
    ru: "Писать можно только в свой рабочий профиль в личном пространстве. Не указывайте space или передайте space: me",
  },
  the_profile_is_empty_fill: {
    en: "The profile is empty. Fill in at least one section",
    ru: "Профиль пуст. Заполните хотя бы один раздел",
  },
  provide_sections_for_the_section: {
    en: "Provide sections for the section text or public for what to show to colleagues",
    ru: "Передайте sections для текста раздела или public для того, что показывать коллегам",
  },
  the_person_decides_what_to: {
    en: "The person decides what to show to colleagues under “My profile” in the workspace",
    ru: "Что показывать коллегам, решает человек в разделе «Мой профиль» рабочего места",
  },
  unknown_profile_sections_in_public: {
    en: "Unknown profile sections in public: {value}. Allowed sections: {value2}",
    ru: "Неизвестные разделы профиля в public: {value}. Допустимые разделы: {value2}",
  },
  public_the_list_is_too: {
    en: "public: the list is too long",
    ru: "public: список слишком длинный",
  },
  public_must_list_the_sections: {
    en: "public must list the sections to show to colleagues",
    ru: "public должен перечислять разделы, которые показывать коллегам",
  },
  sections_provide_text_to_add: {
    en: "sections.{s}: provide text to add in append mode",
    ru: "sections.{s}: в режиме append укажите текст для добавления",
  },
  sections_text_or_null: {
    en: "sections.{s}: text or null",
    ru: "sections.{s}: текст или null",
  },
  sections_provide_at_least_one: {
    en: "sections: provide at least one section",
    ru: "sections: укажите хотя бы один раздел",
  },
  unknown_profile_sections_allowed_sections: {
    en: "Unknown profile sections: {value}. Allowed sections: {value2}",
    ru: "Неизвестные разделы профиля: {value}. Допустимые разделы: {value2}",
  },
  sections_must_be_an_object: {
    en: "sections must be an object {section: text}",
    ru: "sections должно быть объектом {section: text}",
  },
  give_an_id_or_a: {
    en: "Give an id or a path",
    ru: "Укажите id или путь",
  },
  invalid_date: {
    en: "Invalid date: {raw}",
    ru: "Неверная дата: {raw}",
  },
  the_text_is_empty: {
    en: "The text is empty",
    ru: "Текст пуст",
  },
  unrecognized_entity_key_2: {
    en: "Unrecognized entity key: {item}",
    ru: "Неизвестный ключ сущности: {item}",
  },
  entities_accepts_at_most: {
    en: "entities accepts at most {entities_max}",
    ru: "entities принимает не больше {entities_max}",
  },
  entities_must_be_a_list: {
    en: "entities must be a list of entity keys",
    ru: "entities должно быть списком ключей сущностей",
  },
  consent_a_string_of_1: {
    en: "consent: a string of 1 to {consent_max_len} characters",
    ru: "consent: строка от 1 до {consent_max_len} знаков",
  },
  despite_findings_must_be_true: {
    en: "despite_findings must be true or false",
    ru: "despite_findings должно быть true или false",
  },
  ids_accepts_at_most_50: {
    en: "ids accepts at most 50 IDs at a time",
    ru: "ids принимает не больше 50 идентификаторов за раз",
  },
  ids_a_comma_separated_list: {
    en: "ids: a comma-separated list of record IDs",
    ru: "ids: список идентификаторов записей через запятую",
  },
  derived_true_or_false: {
    en: "derived: true or false",
    ru: "derived: true или false",
  },
  object_key_must_start_with: {
    en: "object_key must start with {prefix}",
    ru: "object_key должен начинаться с {prefix}",
  },
  ingestion_with_object_key_is: {
    en: "Ingestion with object_key is for services. With a personal key, upload the file as multipart/form-data",
    ru: "Приём с object_key предназначен для служб. С личным ключом загрузите файл как multipart/form-data",
  },
  provide_object_key_filename_and: {
    en: "Provide object_key, filename and mime",
    ru: "Укажите object_key, filename и mime",
  },
  provide_the_file_field: {
    en: "Provide the file field",
    ru: "Укажите поле file",
  },
  date_must_use_the_yyyy: {
    en: "date must use the YYYY-MM-DD format",
    ru: "date должна быть в формате ГГГГ-ММ-ДД",
  },
  archived_true_or_false: {
    en: "archived: true or false",
    ru: "archived: true или false",
  },
  space_a_project_address_with: {
    en: "space: a project address with Latin letters, digits and hyphens",
    ru: "space: адрес проекта из латинских букв, цифр и дефисов",
  },
  enabled_true_or_false: {
    en: "enabled: true or false",
    ru: "enabled: true или false",
  },
  role_to_confirm_or_mine: {
    en: "role: to_confirm or mine",
    ru: "role: to_confirm или mine",
  },
  a_list_of_ids: {
    en: "{field}: a list of IDs",
    ru: "{field}: список идентификаторов",
  },
  you_already_have_active_personal: {
    en: "You already have {active} active personal keys (limit: {max}). Revoke any you no longer need",
    ru: "У вас уже {active} действующих личных ключей (предел: {max}). Отзовите те, что вам не нужны",
  },
  client_label_a_string_of: {
    en: "client_label: a string of up to 60 characters",
    ru: "client_label: строка до 60 знаков",
  },
  titles_true_or_false: {
    en: "titles: true or false",
    ru: "titles: true или false",
  },
  view: {
    en: "view: {value}",
    ru: "вид (view): {value}",
  },
  exclude_auto_true_or_false: {
    en: "exclude_auto: true or false",
    ru: "exclude_auto: true или false",
  },
  readers_accepts_at_most_200: {
    en: "readers accepts at most 200",
    ru: "readers принимает не больше 200",
  },
  provide_source_ref_and_readers: {
    en: "Provide source_ref and readers[]",
    ru: "Укажите source_ref и readers[]",
  },
  entity_key_not_recognized: {
    en: "Entity key not recognized: {entity}",
    ru: "Ключ сущности не распознан: {entity}",
  },
  the_date_to_is_earlier: {
    en: "The date “to” is earlier than “from”",
    ru: "Дата «to» раньше даты «from»",
  },
  invalid_date_in_the_filter: {
    en: "Invalid date in the filter",
    ru: "Неверная дата в фильтре",
  },
  this_mode_needs_a_query: {
    en: "This mode needs a query; without a query use mode = recent",
    ru: "Для этого режима нужен запрос; без запроса используйте mode = recent",
  },
  the_directory_now_has_a: {
    en: "The directory now has a different group under the name {name} than the one the earlier binding pointed to (that one was renamed or deleted): try again after the directory groups are reconciled or ask the memory administrator",
    ru: "В каталоге теперь под именем {name} другая группа, чем та, на которую указывала прежняя привязка (ту переименовали или удалили): повторите после сверки групп каталога или обратитесь к администратору памяти",
  },
  group_has_more_than_active: {
    en: "Group {name} has more than {group_max_members} active accounts (ldap.group_max_members): bind a smaller group — the limit is raised by the memory administrator",
    ru: "В группе {name} больше {group_max_members} активных учётных записей (ldap.group_max_members): привяжите группу поменьше — предел повышает администратор памяти",
  },
  the_directory_has_no_group: {
    en: "The directory has no group {dn}, or it is not a group. Select it using the group search",
    ru: "В каталоге нет группы {dn}, либо это не группа. Выберите её через поиск групп",
  },
  group_is_outside_the_directory: {
    en: "Group {first_rdn_value} is outside the directory branch for spaces ({base}). The memory administrator sets the branch under “Sign-in and LDAP”",
    ru: "Группа {first_rdn_value} вне ветки каталога для пространств ({base}). Ветку задаёт администратор памяти в разделе «Вход и LDAP»",
  },
  directory_groups_can_be_bound: {
    en: "{why}. Directory groups can be bound only to projects or team spaces without a department",
    ru: "{why}. Группы каталога можно привязывать только к проектам и командным пространствам без подразделения",
  },
  role_member_can_write_or: {
    en: "role: member (can write) or reader (read-only)",
    ru: "role: member (может писать) или reader (только читает)",
  },
  group_dn_enter_the_directory: {
    en: "group_dn: enter the directory group DN on one line (CN=…,OU=…,DC=…). Select the group using the group search",
    ru: "group_dn: введите DN группы каталога одной строкой (CN=…,OU=…,DC=…). Выберите группу через поиск групп",
  },
  proposals_cursor_must_be_the: {
    en: "proposals_cursor must be the opaque string from the previous response (proposals_next)",
    ru: "proposals_cursor должен быть непрозрачной строкой из предыдущего ответа (proposals_next)",
  },
  proposal_must_be_the_id: {
    en: "proposal must be the id of a guide correction proposal",
    ru: "proposal должен быть идентификатором предложения правки карты",
  },
  the_proposal_exceeds_the_guide: {
    en: "The proposal exceeds the guide’s limit of {max_tokens} tokens. It is about {tokens} tokens. Keep the guide to short lines and links, and save knowledge as notes",
    ru: "Предложение превышает предел карты в {max_tokens} токенов: в нём примерно {tokens}. Оставляйте в карте короткие строки и ссылки, а знания сохраняйте как заметки",
  },
  for_a_how_we_work: {
    en: "For a “How we work” proposal, provide the full replacement guide in text, including section headings (## Where to find tasks …)",
    ru: "Для предложения «Как мы работаем» передайте в text полный заменяющий текст карты вместе с заголовками разделов (## Где искать задачи …)",
  },
  for_a_how_we_work_2: {
    en: "For a “How we work” proposal, use only text for the full replacement guide text",
    ru: "Для предложения «Как мы работаем» используйте только text с полным заменяющим текстом карты",
  },
  the_guide_is_empty_fill: {
    en: "The guide is empty. Fill in at least one section",
    ru: "Карта пуста. Заполните хотя бы один раздел",
  },
  you_cannot_clear_every_section: {
    en: "You cannot clear every section. Delete the guide’s record if you no longer need it",
    ru: "Очистить все разделы нельзя. Удалите запись карты, если она больше не нужна",
  },
  from_proposal_must_be_the: {
    en: "from_proposal must be the id of a guide correction proposal",
    ru: "from_proposal должен быть идентификатором предложения правки карты",
  },
  unknown_guide_sections_allowed_sections: {
    en: "Unknown guide sections: {value}. Allowed sections: {value2}",
    ru: "Неизвестные разделы карты: {value}. Допустимые разделы: {value2}",
  },
  block_decisions_risks_or_due: {
    en: "block: decisions, risks or due_this_week",
    ru: "block: decisions, risks или due_this_week",
  },
  use_omit_without_block_to: {
    en: "Use omit without block to get the full overview except for one block",
    ru: "Используйте omit без block, чтобы получить весь обзор без одного блока",
  },
  omit_decisions_risks_or_due: {
    en: "omit: decisions, risks or due_this_week",
    ru: "omit: decisions, risks или due_this_week",
  },
  cursor_requires_block_decisions_risks: {
    en: "cursor requires block: decisions, risks or due_this_week",
    ru: "cursor требует block: decisions, risks или due_this_week",
  },
  confirm_that_you_understand_the: {
    en: "Confirm that you understand the consequences: the space's new records will be read by the members' cloud agents on external models (open_ack: true)",
    ru: "Подтвердите, что понимаете последствия: новые записи пространства будут читать облачные агенты участников на внешних моделях (open_ack: true)",
  },
  open_ack_true_or_false: {
    en: "open_ack: true or false",
    ru: "open_ack: true или false",
  },
  default_class_open_or_closed: {
    en: "default_class: open or closed",
    ru: "default_class: open или closed",
  },
  membership_through_the_org_table: {
    en: "Membership through the org table changes in the org table",
    ru: "Участие через орг-таблицу меняется в орг-таблице",
  },
  a_role_by_assignment_is: {
    en: "A role by assignment is changed by the memory administrator",
    ru: "Роль по назначению меняет администратор памяти",
  },
  the_role_of_a_member: {
    en: "The role of a member through a directory group is set by the group link: “can add records” or “read-only”",
    ru: "Роль участника через группу каталога задаётся привязкой группы: «может добавлять» или «только читают»",
  },
  the_owner_s_role_does: {
    en: "The owner's role does not change: hand over ownership",
    ru: "Роль владельца не меняется: передайте владение",
  },
  the_owner_does_not_change: {
    en: "The owner does not change their own role: hand over ownership",
    ru: "Владелец не меняет собственную роль: передайте владение",
  },
  there_is_no_such_person: {
    en: "There is no such person in memory or in the company directory: check the email address",
    ru: "Такого человека нет ни в памяти, ни в справочнике компании: проверьте адрес почты",
  },
  this_person_has_not_signed: {
    en: "This person has not signed in to memory yet, and the company directory is not connected: you can invite only someone who has already signed in",
    ru: "Этот человек ещё не входил в память, а справочник компании не подключён: пригласить можно только того, кто уже входил",
  },
  you_are_already_the_owner: {
    en: "You are already the owner of this space",
    ru: "Вы уже владелец этого пространства",
  },
  a_showcase_demo_persona_does: {
    en: "A showcase demo persona does not become a member of a space",
    ru: "Демо-персона из витрины не становится участником пространства",
  },
  role_member_reads_and_adds: {
    en: "role: member (reads and adds) or reader (only reads)",
    ru: "role: member (читает и добавляет) или reader (только читает)",
  },
  login_a_colleague_s_email: {
    en: "login: a colleague's email address",
    ru: "login: адрес почты коллеги",
  },
  everyone_in_the_company_sees: {
    en: "Everyone in the company sees “Company knowledge”: nobody is invited into it",
    ru: "«Общие знания компании» видят все в компании: в них никого не приглашают",
  },
  a_personal_space_is_yours: {
    en: "A personal space is yours alone: it has no members",
    ru: "Личное пространство только ваше: участников в нём нет",
  },
  the_more_about_the_space: {
    en: "The “More about this space” field is turned off by the administrator",
    ru: "Администратор отключил поле «Подробнее о пространстве»",
  },
  readme_more_about_the_space: {
    en: "readme: “More about this space” — a string of up to {readme_max} characters",
    ru: "readme: «Подробнее о пространстве» — строка до {readme_max} знаков",
  },
  the_person_is_not_found: {
    en: "{login}: the person is not found in memory or is inactive",
    ru: "{login}: человек не найден в памяти или неактивен",
  },
  is_a_showcase_demo_persona: {
    en: "{login} is a showcase demo persona: it does not become an owner",
    ru: "{login} — демо-персона из витрины: владельцем она не становится",
  },
  you_have_already_created_spaces: {
    en: "You have already created {limited} spaces (limit {max}): the administrator archives the ones you do not need and also raises the limit",
    ru: "Вы уже создали пространств: {limited} (предел {max}). Ненужные архивирует администратор, он же может повысить предел",
  },
  this_slug_is_already_taken: {
    en: "This slug is already taken by a project entity: choose another one",
    ru: "Этот slug уже занят проектом: выберите другой",
  },
  there_is_no_free_slug: {
    en: "There is no free slug based on {base}: choose another one",
    ru: "Свободного slug на основе {base} нет: выберите другой",
  },
  slug_is_reserved_me_org: {
    en: "slug {base} is reserved (me, org, u-…, dep-…, demo-…, zz-… — aliases, personal spaces, departments, the showcase, the release check): choose another one",
    ru: "slug {base} зарезервирован (me, org, u-…, dep-…, demo-…, zz-… — псевдонимы, личные пространства, подразделения, витрина, проверка выпуска): выберите другой",
  },
  login_the_new_owner_s: {
    en: "login: the new owner's login is a company email address",
    ru: "login: логин нового владельца — адрес почты компании",
  },
  give_name_or_description: {
    en: "Give name or description",
    ru: "Укажите name или description",
  },
  give_name_description_or_readme: {
    en: "Give name, description or readme",
    ru: "Укажите name, description или readme",
  },
  only_the_name_and_the: {
    en: "Only the name and the description change (name, description{value}); {value2} — no: the slug is already in repositories, and the kind and the class are set at creation",
    ru: "Меняются только название и описание (name, description{value}); {value2} — нельзя: slug уже в репозиториях, а вид и класс задаются при создании",
  },
  confirm_that_you_understand_the_2: {
    en: "Confirm that you understand the consequences: the records of an open space are read by the members' cloud agents on external models (open_ack: true)",
    ru: "Подтвердите, что понимаете последствия: записи открытого пространства будут читать облачные агенты участников на внешних моделях (open_ack: true)",
  },
  slug_lowercase_latin_letters_digits: {
    en: "slug: lowercase Latin letters, digits and hyphens, 2 to 63 characters, starting with a letter or a digit",
    ru: "slug: строчные латинские буквы, цифры и дефисы, от 2 до 63 знаков, начинается с буквы или цифры",
  },
  members_a_login_is_a: {
    en: "members: a login is a company email address",
    ru: "members: логин — адрес почты компании",
  },
  members_a_list_of_logins: {
    en: "members: a list of logins (email addresses), at most {max}",
    ru: "members: список логинов (адресов почты), не больше {max}",
  },
  description_what_to_write_here: {
    en: "description: “What to save here” — a string of up to {description_max} characters",
    ru: "description: «Что сюда писать» — строка до {description_max} знаков",
  },
  name_a_name_of_1_2: {
    en: "name: a name of 1 to {name_max} characters",
    ru: "name: название от 1 до {name_max} знаков",
  },
  the_file_is_empty: {
    en: "The file is empty",
    ru: "Файл пуст",
  },
  the_file_is_not_utf: {
    en: "The file is not UTF-8 text",
    ru: "Файл не является текстом UTF-8",
  },
  initiator_does_not_match_the_2: {
    en: "initiator does not match the owner of the key",
    ru: "initiator не совпадает с владельцем ключа",
  },
  the_transcript_is_not_sent: {
    en: "The transcript is not sent when a link is issued: only the meeting description; the file itself goes by PUT to the link (curl -T)",
    ru: "При выдаче ссылки стенограмма не отправляется: только описание встречи; сам файл передаётся командой PUT на ссылку (curl -T)",
  },
  the_document_converter_is_not: {
    en: "The document converter is not configured ({value}). Accepted formats are markdown and text ({value2})",
    ru: "Конвертер документов не настроен ({value}). Принимаются форматы markdown и текст ({value2})",
  },
  derived_from_a_record_is: {
    en: "derived_from: a record is not a retelling of itself. Remove its id from derived_from",
    ru: "derived_from: запись не пересказ самой себя. Уберите её id из derived_from",
  },
  section_and_mode_are_for: {
    en: "section and mode are for work profile writes only (kind: profile)",
    ru: "section и mode — только для записи рабочего профиля (kind: profile)",
  },
  to_write_to_the_work: {
    en: "To write to the work profile, use memory_remember with kind: profile",
    ru: "Чтобы писать в рабочий профиль, используйте memory_remember с kind: profile",
  },
  participants_ambiguous_more: {
    en: "The meeting participants could not be identified uniquely ({names}). Others in the company directory may have the same name as the people shown. Ask the person for the participant’s e-mail address and send it",
    ru: "Участников встречи не удалось определить однозначно ({names}). В справочнике компании могут быть другие люди с такими же именами. Спросите у человека адрес почты участника и передайте его",
  },
  participants_ambiguous: {
    en: "The meeting participants could not be identified uniquely ({names}). Ask the person and send the login (e-mail address) from the candidate list",
    ru: "Участников встречи не удалось определить однозначно ({names}). Спросите у человека и передайте логин (адрес почты) из списка кандидатов",
  },
  /** One name of the {names} list above, in the quotation marks of the language: {name} — the participant as the person named them */
  participant_name: {
    en: "“{name}”",
    ru: "«{name}»",
  },
  enabled_true_false: {
    en: "enabled: true or false.",
    ru: "enabled: true или false.",
  },
  morning_note_human_only: {
    en: "Only you, signed in to the workspace, can see your morning note and switch its e-mail.",
    ru: "Увидеть свою утреннюю записку и переключить её письмо можете только вы, войдя в рабочее место.",
  },
  morning_note_human_only_hint: {
    en: "Open the workspace",
    ru: "Открыть рабочее место",
  },
  unmanageable_personal: {
    en: "A personal space is yours alone: its name, members and owner do not change",
    ru: "Личное пространство принадлежит только вам: его название, участники и владелец не меняются",
  },
  unmanageable_org: {
    en: "The memory administrator manages {space} under “Spaces” in the admin panel",
    ru: "Пространством {space} управляет администратор памяти в разделе «Пространства» панели администратора",
  },
  unmanageable_department: {
    en: "A department space is run by the org table: its name, members and owner come from it",
    ru: "Пространством подразделения управляет оргтаблица: название, участники и владелец берутся из неё",
  },
  demo_cannot_archive: {
    en: "The showcase demo persona cannot archive or restore spaces",
    ru: "Демонстрационная персона витрины не может архивировать и восстанавливать пространства",
  },
  owner_only_space: {
    en: "Only the owner of space {slug} can do this",
    ru: "Это может сделать только владелец пространства {slug}",
  },
  memory_overloaded: {
    en: "The memory is receiving too many requests. Try again in a few seconds",
    ru: "В память приходит слишком много запросов. Повторите через несколько секунд",
  },
  edge_show_owner_only: {
    en: "Only the record owner or a space member with write access can show the record externally again",
    ru: "Снова показать запись снаружи может только её владелец или участник пространства с правом записи",
  },
  handover_plain_forbidden: {
    en: "A meeting participant, its organizer or the owner of the meeting space can send the decision. Ask a meeting participant to send it",
    ru: "Решение может отправить участник встречи, её организатор или владелец пространства встречи. Попросите участника встречи отправить его",
  },
  meeting_despite_add_people: {
    en: "The meeting was shown to agents despite a finding from the check. Only a record you alone can read can be shown this way. To add participants, select “Hide from agents” first, then add them",
    ru: "Встреча показана агентам, несмотря на находку проверки. Так можно показать только запись, которую читаете лишь вы. Чтобы добавить участников, сначала выберите «Скрыть от агентов», затем добавляйте",
  },
  meeting_tag_organizer_only: {
    en: "Only the organizer can tag the meeting with a project",
    ru: "Пометить встречу проектом может только организатор",
  },
  meeting_people_organizer_only: {
    en: "Only the organizer can change the participant list. A participant can ask to delete the meeting",
    ru: "Менять список участников может только организатор. Участник может попросить удалить встречу",
  },
  addable_disabled: {
    en: "“Available to add” is turned off by the administrator",
    ru: "Администратор выключил «Можно добавить»",
  },
  groups_syncing: {
    en: "Directory groups are syncing — try again in a minute",
    ru: "Группы каталога синхронизируются — повторите через минуту",
  },
  group_sync_running: {
    en: "A directory group sync is already in progress — try again in a minute",
    ru: "Синхронизация групп каталога уже идёт — повторите через минуту",
  },
  space_groups_syncing: {
    en: "Another process is syncing this space’s groups — try again in a minute",
    ru: "Другой процесс синхронизирует группы этого пространства — повторите через минуту",
  },
  group_syncing: {
    en: "Another process is syncing this group — try again in a minute",
    ru: "Другой процесс синхронизирует эту группу — повторите через минуту",
  },
  overview_disabled: {
    en: "The administrator disabled the space overview",
    ru: "Администратор отключил обзор пространства",
  },
  demo_cannot_create: {
    en: "A showcase demo persona does not create spaces",
    ru: "Демонстрационная персона витрины не создаёт пространства",
  },
  org_readme_curators: {
    en: "Company knowledge curators edit the “{space}” description",
    ru: "Описание «{space}» правят кураторы общих знаний компании",
  },
  transfer_owner_only: {
    en: "Ownership is handed over only by the owner of the space {slug}: an assigned role or managing the department does not give that right",
    ru: "Передать владение может только владелец пространства {slug}: назначенная роль или управление подразделением такого права не дают",
  },
  org_readme_refused: {
    en: "The “Company knowledge” description was not saved because it appears to contain {reasons}",
    ru: "Описание «Общие знания компании» не сохранено: в нём, похоже, есть {reasons}",
  },
  org_readme_hint: {
    en: "Every employee’s AI agents read “About this space” along with the title and short description of “Company knowledge”, so the open check examines them together. Remove the flagged content from “About this space” and save again. The title and short description are maintained by the memory administrator",
    ru: "ИИ-агенты каждого сотрудника читают «Подробнее о пространстве» вместе с названием и кратким описанием «Общие знания компании», поэтому открытая проверка смотрит на них вместе. Уберите отмеченное содержимое из «Подробнее о пространстве» и сохраните снова. Название и краткое описание ведёт администратор памяти",
  },
  handover_read_only: {
    en: "You have read-only access to this project and cannot send a decision there",
    ru: "У вас доступ к этому проекту только на чтение, отправить туда решение нельзя",
  },
  space_read_only: {
    en: "This space is read-only",
    ru: "Это пространство только для чтения",
  },
  body_too_large_stream: {
    en: "Request body exceeds the allowed size",
    ru: "Тело запроса превышает допустимый размер",
  },
  request_too_large: {
    en: "The request body exceeds the size limit",
    ru: "Тело запроса превышает предел размера",
  },
  text_too_many_tokens: {
    en: "The text exceeds {max} tokens. Upload it as a document with memory_upload",
    ru: "Текст превышает {max} токенов. Загрузите его документом через memory_upload",
  },
  file_larger_than: {
    en: "The file is larger than {mb} MB",
    ru: "Файл больше {mb} МБ",
  },
  file_exceeds: {
    en: "The file exceeds {mb} MB",
    ru: "Файл превышает {mb} МБ",
  },
  meeting_file_too_large: {
    en: "File larger than {mb} MB (meetings.upload_max_mb): the link is still valid, send a smaller file",
    ru: "Файл больше {mb} МБ (meetings.upload_max_mb): ссылка по-прежнему действует, отправьте файл поменьше",
  },
  meeting_text_too_long: {
    en: "text is longer than 2,000,000 characters",
    ru: "text длиннее 2000000 символов",
  },
  /** The answer of /mcp while the installation is fail-closed (mcp.ts): the web app's tool calls read it too. */
  mcp_fail_closed: {
    en: "The installation is not serving requests: required settings are missing or checks failed (fail-closed)",
    ru: "Установка не обслуживает запросы: не хватает обязательных настроек или не пройдены проверки (fail-closed)",
  },
  /** A call from outside whose payload is not what its tool needs (mcp.ts runEdgeCallTool). */
  edge_call_file_missing: {
    en: "The file of the call is missing",
    ru: "В вызове нет файла",
  },
  edge_call_transcript_not_utf8: {
    en: "The transcript is not valid UTF-8",
    ru: "Стенограмма — не корректный UTF-8",
  },
  /** Answers of the `calls` listener to memory-callexec (edge-calls/route.ts). */
  edge_call_content_type: {
    en: "Unexpected content type",
    ru: "Неожиданный тип содержимого",
  },
  edge_call_replay_mismatch: {
    en: "This call id was recorded with another envelope",
    ru: "Этот номер вызова записан с другим конвертом",
  },
  /** A call from outside into a space that keeps records closed (records.ts admitRecord, calls.md 9.2). */
  edge_closed_target: {
    en: "This space keeps its records closed, and a call from outside does not write closed records. Open places you can write to: {places}",
    ru: "Это пространство хранит записи закрытыми, а вызов снаружи не пишет закрытых записей. Открытые места, куда можно писать: {places}",
  },
  /** memory_upload from outside: the declared type is a text type, the bytes are a document (write.ts edgeUploadKind). */
  edge_upload_is_document: {
    en: "The file is a document, but its declared type is a text type. Send it with the document's type",
    ru: "Файл — документ, а заявленный тип у него текстовый. Отправьте его с типом документа",
  },
  /** memory_upload from outside: the declared type is a document type, the bytes are text. */
  edge_upload_is_text: {
    en: "The file is text, but its declared type is not a text type. Send it as text/plain or text/markdown",
    ru: "Файл — текст, а заявленный тип у него не текстовый. Отправьте его как text/plain или text/markdown",
  },
  /** A call from outside asks for an action the installation does not allow (calls.md 9.2). */
  edge_action_off: {
    en: "This action is not allowed for calls from outside in this memory",
    ru: "Это действие не разрешено вызовам извне в этой памяти",
  },
  /** memory_plan from outside: criteria.author can only be the caller (calls.md 9.2). */
  edge_author_only_me: {
    en: "From outside, criteria.author can only be you: write \"me\" or leave it out",
    ru: "Извне в criteria.author можно указать только себя: напишите \"me\" или не указывайте автора",
  },
  /** A call from outside whose body does not match the tool's body rule (calls.md 8.3, mcp-tools-edge.json). */
  edge_call_body_mismatch: {
    en: "The body of the call does not match the tool",
    ru: "Тело вызова не соответствует инструменту",
  },
  /** memory_meeting_upload with check_only from outside while edge.meeting_statuses is off: the agent passes it on. */
  meeting_check_off_outside: {
    en: "The administrator has not allowed participant checks from outside. Nothing was checked or saved; the meeting can still be uploaded without check_only.",
    ru: "Администратор памяти не разрешил проверять участников при подключении извне. Ничего не проверено и не сохранено; встречу можно загрузить без check_only.",
  },
  /** memory_meeting_upload: check_only was sent together with the meeting's text. */
  meeting_check_takes_no_text: {
    en: "check_only takes no text: send the meeting without check_only to upload it.",
    ru: "С check_only текст не передают: чтобы загрузить встречу, отправьте её без check_only.",
  },
});
