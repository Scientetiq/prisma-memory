// Answers to a request a person can cause in the panel (a value typed, chosen or uploaded): rendered per request by the
// one rule of request-locale.ts. The program-only shapes (a body that is not JSON or not an object, unknown fields) stay
// English under the rule request-answer of tools/i18n/check-sources.mjs (sources.json, program_only_answers).
import { defineMessages } from "./define.ts";

export const ADMIN_REQUEST = defineMessages("gateway.admin-requests", {
  is_required_clearing_it_makes: {
    en: "{value} is required. Clearing it makes memory unavailable to all employees and their agents. To clear it, pass confirm_clear: true. Nothing was saved",
    ru: "{value} обязательна. Если её очистить, память станет недоступна всем сотрудникам и их агентам. Чтобы очистить, передайте confirm_clear: true. Ничего не сохранено",
  },
  nothing_was_saved: {
    en: "{message}: nothing was saved",
    ru: "{message}: ничего не сохранено",
  },
  unknown_setting_nothing_was_saved: {
    en: "Unknown setting {value}. Nothing was saved",
    ru: "Неизвестная настройка {value}. Ничего не сохранено",
  },
  nothing_was_saved_2: {
    en: "{message} Nothing was saved.",
    ru: "{message} Ничего не сохранено.",
  },
  nothing_was_saved_3: {
    en: "{problem}: nothing was saved",
    ru: "{problem}: ничего не сохранено",
  },
  open_check_settings_were_not: {
    en: "“Open check” settings were not saved: {value}",
    ru: "Настройки «Проверки открытого» не сохранены: {value}",
  },
  mail_smtp_settings_were_not: {
    en: "“Mail (SMTP)” settings were not saved: {value}",
    ru: "Настройки «Почты (SMTP)» не сохранены: {value}",
  },
  single_sign_on_openid_connect: {
    en: "“Single sign-on (OpenID Connect)” settings were not saved: {value}",
    ru: "Настройки «Единого входа (OpenID Connect)» не сохранены: {value}",
  },
  sign_in_and_ldap_settings: {
    en: "“Sign-in and LDAP” settings were not saved: {value}",
    ru: "Настройки «Входа и LDAP» не сохранены: {value}",
  },
  the_batch_contains_a_duplicate: {
    en: "The batch contains a duplicate setting {value}. Nothing was saved",
    ru: "В наборе повторяется настройка {value}. Ничего не сохранено",
  },
  the_registry_default_must_be: {
    en: "{path}: the registry default must be a boolean",
    ru: "{path}: значение по умолчанию в реестре должно быть логическим (boolean)",
  },
  value_is_required_use_null: {
    en: "{category}.{key}: value is required (use null to explicitly clear it)",
    ru: "{category}.{key}: нужно значение (чтобы явно очистить, укажите null)",
  },
  setting_object_category_key_value: {
    en: "Setting object: category, key, value",
    ru: "Объект настройки: category, key, value",
  },
  the_document_converter_is_not: {
    en: "The document converter is not configured. Set integrations.converter_url",
    ru: "Конвертер документов не настроен. Задайте integrations.converter_url",
  },
  only_the_author_can_retry: {
    en: "Only the author can retry showing a record despite a finding. The author must consent again in the workspace",
    ru: "Повторить показ записи, несмотря на находку, может только автор. Автор должен снова согласиться в рабочем месте",
  },
  an_administrator_cannot_retry_a: {
    en: "An administrator cannot retry a move confirmed by a person through an agent. The person must confirm again with memory_open or select “Make available to agents” in the workspace",
    ru: "Администратор не может повторить перенос, который человек подтвердил через агента. Человек должен подтвердить заново через memory_open или нажать «Сделать доступным агентам» в рабочем месте",
  },
  this_record_is_part_of: {
    en: "This record is part of another record and moves with it. Move the source record",
    ru: "Эта запись — часть другой записи и переносится вместе с ней. Перенесите исходную запись",
  },
  the_record_was_deleted_there: {
    en: "The record was deleted. There is nothing to move",
    ru: "Запись удалена. Переносить нечего",
  },
  the_never_open_rule_prevents: {
    en: "The “never open” rule prevents opening the record. Retrying will give the same result",
    ru: "Правило «никогда не открывать» не позволяет открыть запись. Повтор даст тот же результат",
  },
  you_can_retry_only_a: {
    en: "You can retry only a failed move. This move is {status}",
    ru: "Повторить можно только неудавшийся перенос. Состояние этого переноса: {status}",
  },
  latest_true_or_false: {
    en: "latest: true or false",
    ru: "latest: true или false",
  },
  status_separate_multiple_values_with: {
    en: "status: {value} (separate multiple values with commas)",
    ru: "status: {value} (несколько значений — через запятую)",
  },
  since_iso_8601_date_and: {
    en: "since: ISO 8601 date and time",
    ru: "since: дата и время по ISO 8601",
  },
  settle_sec_an_integer_from: {
    en: "settle_sec: an integer from 0–900",
    ru: "settle_sec: целое число от 0 до 900",
  },
  weeks_4_12_or_26: {
    en: "weeks: 4, 12 or 26",
    ru: "weeks: 4, 12 или 26",
  },
  text_a_string_of_1: {
    en: "text: a string of 1 to 200,000 characters",
    ru: "text: строка от 1 до 200000 знаков",
  },
  sign_out_using_an_admin: {
    en: "Sign out using an admin panel session. A system key has no session to sign out of",
    ru: "Выйти можно только из сеанса панели администратора. У системного ключа нет сеанса, из которого можно выйти",
  },
  you_can_run_up_to: {
    en: "You can run up to 20 individual records immediately",
    ru: "Сразу запустить можно до 20 отдельных записей",
  },
  skip_terminal_true_or_false: {
    en: "skip_terminal: true or false",
    ru: "skip_terminal: true или false",
  },
  now_true_or_false: {
    en: "now: true or false",
    ru: "now: true или false",
  },
  include_waiting_true_or_false: {
    en: "include_waiting: true or false",
    ru: "include_waiting: true или false",
  },
  error_contains_a_string_up: {
    en: "error_contains: a string up to 200 characters",
    ru: "error_contains: строка до 200 знаков",
  },
  failed_since_a_date: {
    en: "failed_since: a date",
    ru: "failed_since: дата",
  },
  record_ids_an_array_of: {
    en: "record_ids: an array of up to 1000 UUIDs",
    ru: "record_ids: массив до 1000 UUID",
  },
  class_open_closed: {
    en: "class: open | closed",
    ru: "class: open или closed",
  },
  stage: {
    en: "stage: {value}",
    ru: "этап (stage): {value}",
  },
  stage_moved_represents_a_class: {
    en: "stage moved represents a class move (class_moves). It has no record_stages row to retry",
    ru: "Этап «moved» означает перенос класса (class_moves). Строки record_stages для повтора у него нет",
  },
  q_up_to_200_characters: {
    en: "q: up to 200 characters",
    ru: "q: до 200 знаков",
  },
  q_record_id_spaces_path: {
    en: "q: record id, /spaces/… path, a person’s login or name, space slug or name, or key prefix",
    ru: "q: идентификатор записи, путь /spaces/…, логин или имя человека, slug или название пространства либо начало ключа",
  },
  terminal_true_or_false: {
    en: "terminal: true or false",
    ru: "terminal: true или false",
  },
  error_code_a_reason_code: {
    en: "error_code: a reason code up to 60 characters without a colon",
    ru: "error_code: код причины до 60 знаков без двоеточия",
  },
  older_than_a_date: {
    en: "older_than: a date",
    ru: "older_than: дата",
  },
  role_member_reader: {
    en: "role: member | reader",
    ru: "role: member или reader",
  },
  a_project_entity_already_uses: {
    en: "A project entity already uses this slug. Choose another one",
    ru: "Такой slug уже занят проектом. Выберите другой",
  },
  kind_use_project_to_convert: {
    en: "kind: use project to convert a team space without a department to a project space",
    ru: "kind: укажите project, чтобы превратить командное пространство без подразделения в проект",
  },
  the_org_table_sets_the: {
    en: "The org table sets the department space name and description",
    ru: "Название и описание пространства подразделения задаёт орг-таблица",
  },
  description_a_string_up_to: {
    en: "description: a string up to 2000 characters",
    ru: "description: строка до 2000 знаков",
  },
  name_a_name_of_1: {
    en: "name: a name of 1 to 120 characters",
    ru: "name: название от 1 до 120 знаков",
  },
  owner_login_must_be_a: {
    en: "owner_login must be a login (e-mail address)",
    ru: "owner_login должен быть логином (адресом почты)",
  },
  provide_at_least_one_field: {
    en: "Provide at least one field: owner_login, name, description or kind",
    ru: "Укажите хотя бы одно поле: owner_login, name, description или kind",
  },
  with_records_true_or_false: {
    en: "with_records: true or false",
    ru: "with_records: true или false",
  },
  person_not_found_or_inactive: {
    en: "{login}: person not found or inactive",
    ru: "{login}: человек не найден или неактивен",
  },
  only_the_owner_can_administer: {
    en: "Only the owner can administer a personal space",
    ru: "Личным пространством управляет только его владелец",
  },
  this_slug_is_already_in: {
    en: "This slug is already in use",
    ru: "Этот slug уже занят",
  },
  company_knowledge_org_already_exists: {
    en: "Company knowledge (org) already exists. Each installation has one such space",
    ru: "Общие знания компании (org) уже существуют. В каждой установке такое пространство одно",
  },
  slug_use_latin_letters_digits: {
    en: "slug: use Latin letters, digits and hyphens",
    ru: "slug: латинские буквы, цифры и дефисы",
  },
  the_owner_was_not_found: {
    en: "The owner was not found in the org table",
    ru: "Владелец не найден в орг-таблице",
  },
  default_class_open_closed: {
    en: "default_class: open | closed",
    ru: "default_class: open или closed",
  },
  provide_kind_team_project_org: {
    en: "Provide kind (team | project | org), name and owner",
    ru: "Укажите kind (team | project | org), name и владельца",
  },
  q_2_to_100_characters: {
    en: "q: 2 to 100 characters",
    ru: "q: от 2 до 100 знаков",
  },
  exclude_use_personal_to_exclude: {
    en: "exclude: use personal to exclude personal spaces",
    ru: "exclude: укажите personal, чтобы исключить личные пространства",
  },
  status_active_default_archived_or: {
    en: "status: active (default), archived or all",
    ru: "status: active (по умолчанию), archived или all",
  },
  owner_use_inactive_for_spaces: {
    en: "owner: use inactive for spaces without an active owner",
    ru: "owner: укажите inactive для пространств без активного владельца",
  },
  login_the_test_person_s: {
    en: "login: the test person’s login",
    ru: "login: логин тестового человека",
  },
  net_cidrs_specify_addresses_or: {
    en: "net_cidrs: specify addresses or networks for the {value}. You cannot remove the address restriction or use an “entire internet” network (/0)",
    ru: "net_cidrs: укажите адреса или сети для {value}. Убрать ограничение по адресам или задать сеть «весь интернет» (/0) нельзя",
  },
  open_write_only_an_extended: {
    en: "open_write: only an extended key (extended) may be allowed to write open records",
    ru: "open_write: писать в открытые записи можно разрешить только расширенному ключу (extended)",
  },
  paused_until_accepts_only_null: {
    en: "paused_until accepts only null to end the pause. To disable the key manually, revoke it",
    ru: "paused_until принимает только null — чтобы завершить паузу. Чтобы отключить ключ вручную, отзовите его",
  },
  provide_net_cidrs_an_array: {
    en: "Provide net_cidrs (an array of CIDR ranges or null), paused_until: null or open_write",
    ru: "Укажите net_cidrs (массив диапазонов CIDR или null), paused_until: null или open_write",
  },
  basis_the_reason_for_issuing: {
    en: "basis: the reason for issuing a key on behalf of a person (a request number or a decision), at least 3 characters",
    ru: "basis: причина выдачи ключа от имени человека (номер заявки или решение), не короче 3 знаков",
  },
  preview_a_preview_key_is: {
    en: "preview: a preview key is issued only to a demo persona (attrs.demo = true)",
    ru: "preview: ключ для просмотра выдаётся только демо-персоне (attrs.demo = true)",
  },
  preview_only_a_personal_key: {
    en: "preview: only a personal key of a demo persona",
    ru: "preview: только личный ключ демо-персоны",
  },
  expires_at_not_a_date: {
    en: "expires_at: not a date",
    ru: "expires_at: не дата",
  },
  ops_override_must_be_an: {
    en: "ops_override must be an array of operations",
    ru: "ops_override должен быть массивом операций",
  },
  a_key_for_an_on: {
    en: "a key for an on-behalf-of service is issued",
    ru: "ключ службы, действующей от имени людей, выдаётся",
  },
  an_extended_key_is_issued: {
    en: "an extended key is issued",
    ru: "расширенный ключ выдаётся",
  },
  person_not_found_or_inactive_2: {
    en: "Person not found or inactive",
    ru: "Человек не найден или неактивен",
  },
  no_t1_providers_are_configured: {
    en: "No T1 providers are configured (access.t1_providers is empty): no key is issued to a T1 service",
    ru: "Поставщики T1 не настроены (access.t1_providers пуст): ключ службе T1 не выдаётся",
  },
  this_t1_service_is_not: {
    en: "This T1 service is not in access.t1_providers: no key is issued",
    ru: "Этой службы T1 нет в access.t1_providers: ключ не выдаётся",
  },
  service_not_found: {
    en: "Service not found",
    ru: "Служба не найдена",
  },
  kind_personal_service_extended: {
    en: "kind: personal | service | extended",
    ru: "kind: personal, service или extended",
  },
  net_cidrs_cover_a_trusted: {
    en: "net_cidrs: {value} cover a trusted proxy or the server's own network — behind the proxy every client would match. Bind the key to the clients' addresses.",
    ru: "net_cidrs: {value} охватывают доверенный прокси или собственную сеть сервера — за прокси подошёл бы любой клиент. Привяжите ключ к адресам клиентов.",
  },
  not_a_cidr: {
    en: "Not a CIDR: {value}",
    ru: "Не CIDR: {value}",
  },
  net_cidrs_must_be_an: {
    en: "net_cidrs must be an array of CIDRs, at most 20",
    ru: "net_cidrs должен быть массивом CIDR, не больше 20",
  },
  obo_read_must_be_a: {
    en: "obo_read must be a boolean value",
    ru: "obo_read должно быть логическим значением (boolean)",
  },
  a_service_with_this_name: {
    en: "A service with this name already exists",
    ru: "Служба с таким именем уже есть",
  },
  no_t1_providers_are_configured_2: {
    en: "No T1 providers are configured (access.t1_providers is empty). The T1 tier is unavailable and the service cannot be registered",
    ru: "Поставщики T1 не настроены (access.t1_providers пуст). Уровень T1 недоступен, службу зарегистрировать нельзя",
  },
  this_service_is_not_in: {
    en: "This service is not in the trusted T1 provider list (access.t1_providers)",
    ru: "Этой службы нет в списке доверенных поставщиков T1 (access.t1_providers)",
  },
  service_kind: {
    en: "Service kind: {value}",
    ru: "Вид службы: {value}",
  },
  provide_name_kind_and_tier: {
    en: "Provide name, kind and tier (T0 | T1)",
    ru: "Укажите name, kind и tier (T0 | T1)",
  },
  reading_on_behalf_of_people: {
    en: "Reading on behalf of people was not enabled. The service has active keys with no expiry or with more than {obo_read_key_max_days} days until expiry: {long}. Revoke them and issue keys valid for no more than {obo_read_key_max_days2} days",
    ru: "Чтение от имени людей не включено. У службы есть действующие ключи без срока или со сроком больше {obo_read_key_max_days} дн.: {long}. Отзовите их и выпустите ключи не дольше чем на {obo_read_key_max_days2} дн.",
  },
  active_and_obo_read_must: {
    en: "active and obo_read must be boolean values",
    ru: "active и obo_read должны быть логическими значениями (boolean)",
  },
  provide_active_or_obo_read: {
    en: "Provide active or obo_read (boolean), or write_space (slug or null)",
    ru: "Укажите active или obo_read (boolean) либо write_space (slug или null)",
  },
  active_true_false: {
    en: "active: true | false",
    ru: "active: true или false",
  },
  space_archived: {
    en: "Space archived",
    ru: "Пространство в архиве",
  },
  services_can_write_this_way: {
    en: "Services can write this way only to a team space. Personal spaces and Company knowledge are excluded",
    ru: "Так службы могут писать только в командное пространство. Личные пространства и «Общие знания компании» исключены",
  },
  space_was_not_found: {
    en: "Space “{slug}” was not found",
    ru: "Пространство «{slug}» не найдено",
  },
  write_space_must_be_the: {
    en: "write_space must be the slug of a team space or null",
    ru: "write_space должен быть slug командного пространства или null",
  },
  the_space_scope_must_point: {
    en: "The space scope must point to a team space or project space. Only the owner can read a personal space, and everyone can read Company knowledge",
    ru: "Область пространства должна указывать на командное пространство или проект. Личное пространство читает только владелец, «Общие знания компании» читают все",
  },
  space_is_archived_to_issue: {
    en: "Space {scope_ref} is archived. To issue a new grant for it, first choose “Restore from archive” in “Spaces”",
    ru: "Пространство {scope_ref} в архиве. Чтобы выдать на него новое назначение, сначала выберите «Вернуть из архива» в разделе «Пространства»",
  },
  space_was_not_found_2: {
    en: "Space {value} was not found",
    ru: "Пространство {value} не найдено",
  },
  org_unit_was_not_found: {
    en: "Org unit {value} was not found",
    ru: "Подразделение {value} не найдено",
  },
  a_broad_grant_memory_admin: {
    en: "A broad grant (memory_admin, security_auditor, company scope) requires basis_ref, a request or decision number of at least 3 characters",
    ru: "Для широкого назначения (memory_admin, security_auditor, область company) нужен basis_ref — номер заявки или решения не короче 3 знаков",
  },
  for_a_broad_grant_memory: {
    en: "For a broad grant (memory_admin, security_auditor, company scope), set basis_source to request or manual",
    ru: "Для широкого назначения (memory_admin, security_auditor, область company) укажите basis_source: request или manual",
  },
  the_security_auditor_audits_the: {
    en: "The security auditor audits the local administrator’s actions, so these roles must belong to different people (admin@local: {login}). First select another person on the “Administrator access” page",
    ru: "Аудитор безопасности проверяет действия локального администратора, поэтому эти роли должны быть у разных людей (admin@local: {login}). Сначала выберите другого человека на странице «Кто администратор»",
  },
  the_curator_role_only_applies: {
    en: "The curator role only applies to “Company knowledge”: scope_kind = space, scope_ref = {value}",
    ru: "Роль куратора действует только в «Общих знаниях компании»: scope_kind = space, scope_ref = {value}",
  },
  provide_a_basis_for_the: {
    en: "Provide a basis for the grant: basis_source and basis_ref, the request or decision number",
    ru: "Укажите основание назначения: basis_source и basis_ref — номер заявки или решения",
  },
  this_role_comes_from_the: {
    en: "This role comes from the org table and cannot be assigned manually",
    ru: "Эта роль приходит из орг-таблицы, вручную её назначить нельзя",
  },
  the_role_is_missing_from: {
    en: "The role is missing from the directory",
    ru: "Роли нет в справочнике",
  },
  department_head_was_not_found: {
    en: "Department head {head_login} was not found in the org table",
    ru: "Руководитель подразделения {head_login} не найден в орг-таблице",
  },
  the_export_contains_departments_without: {
    en: "The export contains departments without code (department_code). The entire batch was rejected and nothing changed (access.require_department_code)",
    ru: "В выгрузке есть подразделения без кода (department_code). Весь набор отклонён, ничего не изменено (access.require_department_code)",
  },
  test_must_be_a_boolean: {
    en: "test must be a boolean value, not a string",
    ru: "test должно быть логическим значением (boolean), а не строкой",
  },
  each_org_unit_requires_name: {
    en: "Each org unit requires name and code",
    ru: "У каждого подразделения нужны name и code",
  },
  provide_an_org_units_array: {
    en: "Provide an org_units array",
    ru: "Передайте массив org_units",
  },
  people_at_most_20_000: {
    en: "people: at most 20 000 rows at a time",
    ru: "people: не больше 20000 строк за раз",
  },
  provide_a_people_array: {
    en: "Provide a people array",
    ru: "Передайте массив people",
  },
  the_export_contains_departments_without_2: {
    en: "The export contains departments without department_code. The entire batch was rejected and nothing changed (access.require_department_code)",
    ru: "В выгрузке есть подразделения без department_code. Весь набор отклонён, ничего не изменено (access.require_department_code)",
  },
  deactivate_missing_the_export_contains: {
    en: "deactivate_missing: the export contains invalid rows. Nothing changed",
    ru: "deactivate_missing: в выгрузке есть неверные строки. Ничего не изменено",
  },
  the_people_list_was_refused: {
    en: "The people list was refused and nothing changed: a row is invalid or would change an existing department",
    ru: "Список людей отклонён, ничего не изменено: есть неверная строка или строка, которая изменила бы существующее подразделение",
  },
  a_provisioned_people_list_only: {
    en: "A provisioned people list only adds new people: deactivate_missing, the confirmations and org_owner_login are set in the panel",
    ru: "Заводимый список людей только добавляет новых: deactivate_missing, подтверждения и org_owner_login задаются в панели",
  },
  confirm_reactivations_is_a_list: {
    en: "confirm_reactivations is a list of logins (e-mail addresses), up to 20 000, for former employees whose return you confirmed",
    ru: "confirm_reactivations — список логинов (адресов почты), до 20000, бывших сотрудников, возвращение которых вы подтвердили",
  },
  confirm_deactivations_must_be_the: {
    en: "confirm_deactivations must be the whole number of people whose deactivation you confirmed, from the preview or the last rejection",
    ru: "confirm_deactivations должно быть полным числом людей, деактивацию которых вы подтвердили, из предпросмотра или последнего отказа",
  },
  test_true_or_false: {
    en: "test: true or false",
    ru: "test: true или false",
  },
  key_prefix_the_first_8: {
    en: "key_prefix: the first 8 characters of the service key secret (mem_s_ and two characters)",
    ru: "key_prefix: первые 8 знаков секрета ключа службы (mem_s_ и ещё два знака)",
  },
  key_sha256_the_sha256_of: {
    en: "key_sha256: the sha256 of the key secret, 64 hexadecimal characters",
    ru: "key_sha256: sha256 секрета ключа, 64 шестнадцатеричных знака",
  },
  key_sha256_only_a_service: {
    en: "key_sha256: only a service key is registered by fingerprint (kind: service)",
    ru: "key_sha256: по отпечатку регистрируется только ключ службы (kind: service)",
  },
  expires_at_this_service_reads: {
    en: "expires_at: this service reads on behalf of people, so its key lasts at most {obo_read_key_max_days} days (until {value} inclusive)",
    ru: "expires_at: эта служба читает от имени людей, поэтому её ключ действует не дольше {obo_read_key_max_days} дн. (до {value} включительно)",
  },
  expires_at_this_date_has: {
    en: "expires_at: this date has already passed",
    ru: "expires_at: эта дата уже прошла",
  },
  expires_at_this_service_reads_2: {
    en: "expires_at: this service reads on behalf of people, so its key needs an expiry date at most {obo_read_key_max_days} days ahead",
    ru: "expires_at: эта служба читает от имени людей, поэтому её ключу нужна дата окончания не позже чем через {obo_read_key_max_days} дн.",
  },
  nothing_changed_if_the_file: {
    en: "{head} Nothing changed. If the file is correct, confirm the deactivation again: confirm_deactivations = {will_deactivate}",
    ru: "{head} Ничего не изменено. Если файл верный, подтвердите деактивацию снова: confirm_deactivations = {will_deactivate}",
  },
  from_is_later_than_to: {
    en: "from is later than to. Check the dates",
    ru: "from позже, чем to. Проверьте даты",
  },
  space_space_address_slug: {
    en: "space: space address (slug)",
    ru: "space: адрес пространства (slug)",
  },
  op: {
    en: "op: {value}",
    ru: "операция (op): {value}",
  },
  record_id_record_identifier_uuid: {
    en: "record_id: record identifier (uuid)",
    ru: "record_id: идентификатор записи (uuid)",
  },
  person_id_person_identifier_uuid: {
    en: "person_id: person identifier (uuid)",
    ru: "person_id: идентификатор человека (uuid)",
  },
  q_name_or_part_of: {
    en: "q: name or part of a login, 2 to 100 characters",
    ru: "q: имя или часть логина, от 2 до 100 знаков",
  },
  true_or_false: {
    en: "{name}: true or false",
    ru: "{name}: true или false",
  },
  key_id_key_identifier_uuid: {
    en: "key_id: key identifier (uuid)",
    ru: "key_id: идентификатор ключа (uuid)",
  },
  a_yyyy_mm_dd_date: {
    en: "{name}: a YYYY-MM-DD date or ISO 8601 timestamp",
    ru: "{name}: дата ГГГГ-ММ-ДД или метка времени ISO 8601",
  },
  external_audit_log_forwarding_is: {
    en: "External audit log forwarding is off (observability.audit_ship_mode = off)",
    ru: "Пересылка журнала аудита наружу выключена (observability.audit_ship_mode = off)",
  },
  per_hour_must_be_an: {
    en: "per_hour must be an integer from {value} to {value2} events per hour",
    ru: "per_hour должно быть целым числом от {value} до {value2} событий в час",
  },
  external_audit_log_forwarding_is_2: {
    en: "External audit log forwarding is off (observability.audit_ship_mode = off). There is no destination for historical events",
    ru: "Пересылка журнала аудита наружу выключена (observability.audit_ship_mode = off). Для исторических событий нет получателя",
  },
  external_audit_log_forwarding_is_3: {
    en: "External audit log forwarding is off (observability.audit_ship_mode = off). There is nothing to reconcile",
    ru: "Пересылка журнала аудита наружу выключена (observability.audit_ship_mode = off). Сверять нечего",
  },
  status_open_acked_or_closed: {
    en: "status: open, acked or closed",
    ru: "status: open, acked или closed",
  },
  level_page_high_medium_or: {
    en: "level: page, high, medium or metric",
    ru: "level: page, high, medium или metric",
  },
  origin_edge_keycloak_or_builtin: {
    en: "origin: edge, keycloak or builtin",
    ru: "origin: edge, keycloak или builtin",
  },
  expiring_true_or_false: {
    en: "expiring: true or false",
    ru: "expiring: true или false",
  },
  the_record_is_not_awaiting: {
    en: "The record is not awaiting a decision. The recheck did not hide it, or a decision was already made",
    ru: "Запись не ждёт решения. Перепроверка её не скрыла, или решение уже принято",
  },
  the_strict_nda_client_list: {
    en: "The strict NDA client list is empty. There is nothing to check against",
    ru: "Список заказчиков со строгим NDA пуст. Сверять не с чем",
  },
  action_held_to_recheck_hidden: {
    en: "action: held to recheck hidden records, all to check everything again",
    ru: "action: held — перепроверить скрытые записи, all — проверить всё заново",
  },
  is_a_security_auditor_an: {
    en: "{login} is a security auditor. An administrator cannot be linked to someone who audits their actions. Revoke the role first on the “Roles and grants” page",
    ru: "{login} — аудитор безопасности. Администратора нельзя связать с тем, кто проверяет его действия. Сначала отзовите роль на странице «Роли и назначения»",
  },
  is_already_linked_to_administrator: {
    en: "{login} is already linked to administrator {login2}. A person can only have one administrator account",
    ru: "{login} уже связан с администратором {login2}. У человека может быть только одна учётная запись администратора",
  },
  is_a_demo_persona_from: {
    en: "{login} is a demo persona from the role showcase. An administrator must be linked to a real person",
    ru: "{login} — демо-персона из витрины ролей. Администратора нужно связать с настоящим человеком",
  },
  is_inactive_an_administrator_can: {
    en: "{login} is inactive. An administrator can only be linked to an active employee",
    ru: "{login} неактивен. Администратора можно связать только с активным сотрудником",
  },
  there_is_no_profile_with: {
    en: "There is no profile with login {login}. A person appears in memory after directory sign-in or an org table upload",
    ru: "Профиля с логином {login} нет. Человек появляется в памяти после входа через каталог или загрузки орг-таблицы",
  },
  enter_the_person_s_login: {
    en: "Enter the person’s login (e-mail address) or remove the link",
    ru: "Введите логин человека (адрес почты) или уберите связь",
  },
  person_the_person_s_login: {
    en: "person — the person’s login (e-mail address) or null",
    ru: "person — логин человека (адрес почты) или null",
  },
  the_person_field_is_required: {
    en: "The person field is required: provide the person’s login, or null to remove the link",
    ru: "Поле person обязательно: укажите логин человека или null, чтобы убрать связь",
  },
  part_a_part_number_from: {
    en: "part: a part number from 1 to 9999, or manifest",
    ru: "part: номер части от 1 до 9999 или manifest",
  },
  partition_the_name_of_a: {
    en: "partition: the name of a month partition, audit_events_YYYY_MM",
    ru: "partition: название месячной секции, audit_events_ГГГГ_ММ",
  },
  verify_quick_or_full: {
    en: "verify: quick or full",
    ru: "verify: quick или full",
  },
  only_unconfirmed_records_have_a: {
    en: "Only unconfirmed records have a deadline. This record’s status is {state}",
    ru: "Срок есть только у неподтверждённых записей. Состояние этой записи: {state}",
  },
  part_return_digest_or_all: {
    en: "part: return, digest or all",
    ru: "part: return, digest или all",
  },
  only_the_part_field_is: {
    en: "Only the part field is allowed: return, digest or all",
    ru: "Допустимо только поле part: return, digest или all",
  },
  no_request_body_is_needed: {
    en: "No request body is needed. The e-mail is built from the “Company knowledge review” queue",
    ru: "Тело запроса не нужно. Письмо собирается из очереди «Проверка общих знаний»",
  },
  the_record_cannot_be_deleted: {
    en: "The record cannot be deleted by returning it. The original space is missing and the author’s personal space is unavailable",
    ru: "Запись нельзя удалить возвратом. Исходного пространства нет, а личное пространство автора недоступно",
  },
  the_author_no_longer_works: {
    en: "The author no longer works here and the original space is missing or archived. There is nowhere to return the record. Confirm or delete it",
    ru: "Автор здесь больше не работает, а исходного пространства нет или оно в архиве. Вернуть запись некуда. Подтвердите её или удалите",
  },
  there_is_nowhere_to_return: {
    en: "There is nowhere to return the record. The original space is missing or archived, and the author’s personal space is unavailable",
    ru: "Вернуть запись некуда. Исходного пространства нет или оно в архиве, а личное пространство автора недоступно",
  },
  the_employee_profile_comes_from: {
    en: "The employee profile comes from the org table and cannot be returned or deleted. Select “Confirm” if the “Wrong” mark is incorrect, or correct the data in the org table",
    ru: "Профиль сотрудника приходит из орг-таблицы, его нельзя вернуть или удалить. Нажмите «Подтвердить», если отметка «Неверно» ошибочна, или исправьте данные в орг-таблице",
  },
  this_is_an_earlier_version: {
    en: "This is an earlier version of the record. Mark the current version",
    ru: "Это прежняя версия записи. Отметьте текущую версию",
  },
  wrong_write_what_is_correct: {
    en: "“Wrong”: write what is correct (text)",
    ru: "«Неверно»: напишите, как правильно (text)",
  },
  text_must_be_up_to: {
    en: "text must be up to {correction_text_max} characters",
    ru: "text должен быть не длиннее {correction_text_max} знаков",
  },
  text_must_be_a_string: {
    en: "text must be a string",
    ru: "text должен быть строкой",
  },
  reason_wrong_an_error_write: {
    en: "reason: wrong (an error; write what is correct) or not_for_all (not for every employee)",
    ru: "reason: wrong (ошибка; напишите, как правильно) или not_for_all (не для каждого сотрудника)",
  },
  authors_cannot_mark_their_own: {
    en: "Authors cannot mark their own records as “Useful”",
    ru: "Авторы не могут отмечать свои записи как «Полезно»",
  },
  this_record_is_outside_the: {
    en: "This record is outside the review. You can mark only records awaiting or through curator review as “Useful”",
    ru: "Эта запись вне проверки. Отметить «Полезно» можно только записи, которые ждут проверки кураторами или прошли её",
  },
  the_administrator_disabled_company_knowledge: {
    en: "The administrator disabled “Company knowledge” record review",
    ru: "Администратор отключил проверку записей «Общих знаний компании»",
  },
  you_can_only_mark_company: {
    en: "You can only mark “Company knowledge” records as “Useful”",
    ru: "Отметить «Полезно» можно только записи «Общих знаний компании»",
  },
  limit_must_be_between_1: {
    en: "limit must be between 1 and {directory_max}",
    ru: "limit должен быть от 1 до {directory_max}",
  },
  enter_at_least_characters: {
    en: "Enter at least {min} characters: {what}",
    ru: "Введите не меньше {min} знаков: {what}",
  },
  enter_a_query_of_up: {
    en: "Enter a query of up to 100 characters",
    ru: "Введите запрос не длиннее 100 знаков",
  },
  turn_off_showing_in_teams: {
    en: "Turn off showing in teams and projects first",
    ru: "Сначала выключите показ в командах и проектах",
  },
  set_confirm_to_true_to: {
    en: "Set confirm to true to confirm",
    ru: "Для подтверждения передайте confirm: true",
  },
  you_can_only_ask_to: {
    en: "You can only ask to delete a whole meeting. Open the meeting and select “Ask to delete the meeting”",
    ru: "Просить об удалении можно только всей встречи. Откройте встречу и нажмите «Попросить удалить встречу»",
  },
  you_own_this_meeting_select: {
    en: "You own this meeting. Select “Delete” on the meeting page to move it to Trash",
    ru: "Эта встреча ваша. Нажмите «Удалить» на странице встречи, чтобы переместить её в корзину",
  },
  reason_or_omit_the_reason: {
    en: "reason: {value} or omit the reason",
    ru: "reason: {value} или не указывайте причину",
  },
  expires_at_a_key_for: {
    en: "expires_at: a key for a person lasts at most {person_key_max_days} days (until {value} inclusive)",
    ru: "expires_at: ключ человека действует не дольше {person_key_max_days} дн. (до {value} включительно)",
  },
  expires_at_a_key_for_2: {
    en: "expires_at: a key for a person needs an expiry date at most {person_key_max_days} days ahead; there is no renewal, a new key is issued when it expires",
    ru: "expires_at: ключу человека нужна дата окончания не позже чем через {person_key_max_days} дн.; продления нет, по истечении выдаётся новый ключ",
  },
  key_binding_required: {
    en: "net_cidrs: {what} only when bound to addresses: give the addresses or networks of the server (for example, 192.0.2.20/32), not the “whole internet” network (/0)",
    ru: "net_cidrs: {what} только при привязке к адресам: укажите адреса или сети сервера (например, 192.0.2.20/32), а не сеть «весь интернет» (/0)",
  },
  oidc_secret_reentry: {
    en: "when changing the issuer, client ID or root certificate, enter the client secret again",
    ru: "при смене издателя, client ID или корневого сертификата введите секрет клиента заново",
  },
  ldap_secret_reentry: {
    en: "when changing directory servers, port, encryption, certificate or account, enter the service account password again",
    ru: "при смене серверов каталога, порта, шифрования, сертификата или учётной записи введите пароль служебной учётной записи заново",
  },
  smtp_secret_reentry: {
    en: "when changing the mail server, port, encryption, certificate or username, enter the mail password again",
    ru: "при смене почтового сервера, порта, шифрования, сертификата или имени пользователя введите пароль почты заново",
  },
  person_key_admin: {
    en: "Only the person can issue their own key, in the workspace under “Keys and agents”. An administrator issues personal and extended keys only to test persons, for checks",
    ru: "Свой ключ может выпустить только сам человек в рабочем месте, в разделе «Ключи и агенты». Администратор выпускает личные и расширенные ключи только тестовым людям, для проверок",
  },
  obo_service_keys_off: {
    en: "Issuing keys to services acting on behalf of people is turned off (access.obo_service_keys)",
    ru: "Выдача ключей службам, действующим от имени людей, выключена (access.obo_service_keys)",
  },
  fingerprint_obo: {
    en: "A key for an on-behalf-of service is registered by fingerprint only: generate the secret on your side (node tools/keys/gen-service-key.mjs) and send key_sha256 and key_prefix",
    ru: "Ключ службы, действующей от имени людей, регистрируется только по отпечатку: создайте секрет у себя (node tools/keys/gen-service-key.mjs) и передайте key_sha256 и key_prefix",
  },
  fingerprint_only: {
    en: "Service keys are registered by fingerprint only (admin.service_keys_by_fingerprint): generate the secret on your side (node tools/keys/gen-service-key.mjs) and send key_sha256 and key_prefix",
    ru: "Ключи служб регистрируются только по отпечатку (admin.service_keys_by_fingerprint): создайте секрет у себя (node tools/keys/gen-service-key.mjs) и передайте key_sha256 и key_prefix",
  },
  fingerprint_taken: {
    en: "A key with this fingerprint is already registered: generate a new secret",
    ru: "Ключ с таким отпечатком уже зарегистрирован: создайте новый секрет",
  },
  first_run_code_env_hint: {
    en: "Enter the correct installation code. It is stored on the server in ~/memory/.env (the MEMORY_FIRST_RUN_CODE line)",
    ru: "Введите верный код установки. Он хранится на сервере в ~/memory/.env (строка MEMORY_FIRST_RUN_CODE)",
  },
  approver_is_subject: {
    en: "Another person must sign a request for an action affecting you. The signer would gain access through this request. Submit it again",
    ru: "Запрос на действие, которое касается вас, должен подписать другой человек. Подписавший получил бы доступ через этот запрос. Отправьте его снова",
  },
  grant_mode_changed: {
    en: "The security mode changed to advanced during the role change. Nothing changed. Try again with a second signature",
    ru: "Во время смены роли режим безопасности стал advanced. Ничего не изменено. Повторите со второй подписью",
  },
  last_admin_role: {
    en: "This is the last memory administrator: without it the installation would have none and could then be recovered only on the server. Grant the role to another person first",
    ru: "Это последний администратор памяти: без него в установке не осталось бы администратора, и восстановить её можно было бы только на сервере. Сначала выдайте роль другому человеку",
  },
  local_login_closed: {
    en: "The record, path or space was not found or is not available",
    ru: "Запись, путь или пространство не найдены или недоступны",
  },
  certificate_unparsed: {
    en: "could not be parsed",
    ru: "не удалось разобрать",
  },
  admin_api_only: {
    en: "Only the admin panel and the system key can access the admin API",
    ru: "К API администратора есть доступ только у панели администратора и системного ключа",
  },
  self_role_session: {
    en: "You cannot assign a role to yourself. Another memory administrator must do it in a personal session",
    ru: "Назначить роль самому себе нельзя. Это должен сделать другой администратор памяти в личном сеансе",
  },
  self_role_key: {
    en: "You cannot assign a role to yourself. Use another memory administrator or a system key",
    ru: "Назначить роль самому себе нельзя. Используйте другого администратора памяти или системный ключ",
  },
  org_space_missing: {
    en: "org (Company knowledge does not exist yet. Import the org table)",
    ru: "org («Общих знаний компании» ещё нет. Загрузите орг-таблицу)",
  },
  service_became_obo: {
    en: "The service has become an on-behalf-of service: register the key again by fingerprint",
    ru: "Служба стала действовать от имени людей: зарегистрируйте ключ заново по отпечатку",
  },
  extended_key: {
    en: "extended key",
    ru: "расширенного ключа",
  },
  obo_service_key: {
    en: "“on behalf of” service key",
    ru: "ключа службы «от имени людей»",
  },
  test_sessions_off: {
    en: "The access.test_sessions test hook is off. Test sessions are unavailable",
    ru: "Тестовый механизм access.test_sessions выключен. Тестовые сеансы недоступны",
  },
  test_sessions_person: {
    en: "Test sessions require an active test person (attrs.test = true) who has no AD link and is not a demo persona",
    ru: "Для тестовых сеансов нужен активный тестовый человек (attrs.test = true) без связи с AD, не демо-персона",
  },
  space_has_records: {
    en: "This space has {live} live records. Archive it with the records (with_records=true: read-only and excluded from search by default), or have the owners delete them first (memory_delete)",
    ru: "В этом пространстве записей: {live}. Архивируйте его вместе с записями (with_records=true: только чтение и по умолчанию вне поиска) или пусть владельцы сначала удалят их (memory_delete)",
  },
  custodian_not_signer: {
    en: "Choose a custodian other than the person who signed the assignment",
    ru: "Выберите хранителя, который не тот человек, что подписал назначение",
  },
  required_setting_clear: {
    en: "required setting: pass confirm_clear: true to clear it",
    ru: "обязательная настройка: чтобы очистить, передайте confirm_clear: true",
  },
  kept_embedder_model: {
    en: "retrieval.embeddings_model: the kept embedder {id} holds vectors of {model}; only {model} can be saved until that embedder is closed",
    ru: "retrieval.embeddings_model: сохранённый эмбеддер {id} хранит векторы {model}; сохранить можно только {model}, пока этот эмбеддер не закрыт",
  },
  journal_down_recovery: {
    en: "The audit journal is unavailable, so the sign-in was not completed. Your recovery code was accepted and is now used up{left}: wait until the journal is back before trying again",
    ru: "Журнал аудита недоступен, поэтому вход не завершён. Ваш код восстановления принят и израсходован{left}: дождитесь, когда журнал вернётся, и повторите",
  },
  journal_down_left: {
    en: " ({left} left)",
    ru: " (осталось {left})",
  },
  journal_down_totp: {
    en: "The audit journal is unavailable, so the sign-in was not completed. Your code was accepted and is now used: wait until the journal is back, then sign in with the next code from your authenticator app",
    ru: "Журнал аудита недоступен, поэтому вход не завершён. Ваш код принят и уже использован: дождитесь, когда журнал вернётся, и войдите со следующим кодом из приложения-аутентификатора",
  },
  journal_down: {
    en: "The audit journal is unavailable, so the sign-in was not completed. Try again once the journal is back",
    ru: "Журнал аудита недоступен, поэтому вход не завершён. Повторите, когда журнал вернётся",
  },
  first_admin_person: {
    en: "person: the profile’s login (e-mail address), up to 200 characters",
    ru: "person: логин профиля (адрес почты), до 200 знаков",
  },
  first_admin_assigned: {
    en: "A memory administrator is already assigned. Assign additional administrators in the admin panel with a second signature",
    ru: "Администратор памяти уже назначен. Дополнительных администраторов назначайте в панели администратора со второй подписью",
  },
  first_admin_closed: {
    en: "This installation already had its first administrator, so first-run is closed for good. Give the role back on the server with recover grant",
    ru: "В этой установке первый администратор уже был, поэтому первый запуск закрыт навсегда. Верните роль на сервере командой recover grant",
  },
  first_admin_no_link: {
    en: "{login}: no active profile has a verified directory link. The person must first sign in to the workspace through the directory",
    ru: "{login}: ни у одного активного профиля нет подтверждённой связи с каталогом. Человек должен сначала войти в рабочее место через каталог",
  },
  not_implemented: {
    en: "This function is not switched on in this release yet",
    ru: "В этом выпуске эта функция ещё не включена",
  },
  session_expired: {
    en: "The administrator session has ended. Sign in again",
    ru: "Сеанс администратора завершён. Войдите снова",
  },
  role_forbidden: {
    en: "This action is not available to your role",
    ru: "Это действие недоступно вашей роли",
  },
  breakglass_only: {
    en: "Emergency access allows only actions that narrow access",
    ru: "Аварийный доступ допускает только действия, сужающие доступ",
  },
  stepup_required: {
    en: "Touch the key once more: this action needs a fresh confirmation",
    ru: "Коснитесь ключа ещё раз: для этого действия нужно новое подтверждение",
  },
  security_mode_changed_settings: {
    en: "Security mode changed to advanced while saving settings. Nothing was saved. Try again. Weakening a setting now requires a second signature",
    ru: "При сохранении настроек режим безопасности стал advanced. Ничего не сохранено. Повторите. Теперь для ослабления настройки нужна вторая подпись",
  },
  human_session_required: {
    en: "Only an administrator in a personal session through the identity provider makes this change: the system key, a tool session, emergency access and admin@local do not qualify",
    ru: "Это изменение делает только администратор в личном сеансе через провайдера входа: системный ключ, сеанс инструмента, аварийный доступ и admin@local не подходят",
  },
  human_session_required_local: {
    en: "Only a personal administrator makes this change: a panel login linked to a person, signed in with its own code and confirmed on the server (memory-admin personal-admin confirm). The system key, a tool session, emergency access, a recovery code and admin@local do not qualify",
    ru: "Это изменение делает только личный администратор: вход панели, связанный с человеком, вошедший со своим кодом и подтверждённый на сервере (memory-admin personal-admin confirm). Системный ключ, сеанс инструмента, аварийный доступ, код восстановления и admin@local не подходят",
  },
  admin_oidc_issuer_required: {
    en: "oidc.issuer: the issuer address of the identity provider is required",
    ru: "oidc.issuer: нужен адрес издателя провайдера входа",
  },
  admin_oidc_client_required: {
    en: "admin.oidc_client_id: the admin panel’s client at the identity provider is required",
    ru: "admin.oidc_client_id: нужен клиент панели администратора у провайдера входа",
  },
  admin_oidc_secret_required: {
    en: "admin.oidc_client_secret: the admin panel’s client secret is required",
    ru: "admin.oidc_client_secret: нужен секрет клиента панели администратора",
  },
  admin_oidc_redirect_required: {
    en: "admin.oidc_redirect_uri: a redirect URI is required (https://example.com{path})",
    ru: "admin.oidc_redirect_uri: нужен адрес перенаправления (https://example.com{path})",
  },
  admin_oidc_redirect_path: {
    en: "admin.oidc_redirect_uri: the path must be {path}",
    ru: "admin.oidc_redirect_uri: путь должен быть {path}",
  },
  settings_not_saved_list: {
    en: "Settings were not saved: {problems}",
    ru: "Настройки не сохранены: {problems}",
  },
  external_gate_would_break: {
    en: "while the external perimeter is open, this change would weaken a condition for opening it. Close the perimeter first",
    ru: "пока внешний контур открыт, это изменение ослабило бы условие его открытия. Сначала закройте внешний контур",
  },
  custodian_login_length: {
    en: "The custodian login must be 1 to 254 characters",
    ru: "Логин хранителя должен содержать от 1 до 254 символов",
  },
  custodian_reason_length: {
    en: "The reason must be at most 1000 characters",
    ru: "Причина должна содержать не больше 1000 символов",
  },
  org_record_just_updated: {
    en: "The record was just updated. Refresh the page and try again",
    ru: "Запись только что обновили. Обновите страницу и повторите",
  },
  org_record_busy: {
    en: "The record is being moved or a decision is in progress. Try again in a few seconds",
    ru: "Запись переносится или по ней идёт решение. Повторите через несколько секунд",
  },
  org_demo_no_feedback: {
    en: "Demo personas cannot give feedback",
    ru: "Демонстрационные персоны не могут оставлять отзывы",
  },
  org_confirm_curator_only: {
    en: "Only a “Company knowledge” curator can confirm it",
    ru: "Подтвердить может только куратор раздела «Общие знания компании»",
  },
  org_return_curator_or_author: {
    en: "A “Company knowledge” curator or the author can return the record",
    ru: "Вернуть запись может куратор раздела «Общие знания компании» или её автор",
  },
  org_delete_curator_only: {
    en: "A “Company knowledge” curator can delete records from “Company knowledge review”",
    ru: "Удалять записи из раздела «Проверка общих знаний» может куратор раздела «Общие знания компании»",
  },
  audit_archive_missing: {
    en: "No archive of {partition}",
    ru: "Архива {partition} нет",
  },
  audit_archive_parts: {
    en: "The archive of {partition} has {parts} parts",
    ru: "Архив {partition} состоит из частей: {parts}",
  },
  audit_archive_mismatch: {
    en: "The archive of {partition} in the storage is not the one the archive job wrote ({problem})",
    ru: "Архив {partition} в хранилище не тот, который записало задание архивации ({problem})",
  },
  recheck_running: {
    en: "A recheck is already running. Wait for its results on this page",
    ru: "Повторная проверка уже идёт. Дождитесь её результатов на этой странице",
  },
  org_digest_review_disabled: {
    en: "Curator review is disabled (access.org_review_enabled = false). There is no e-mail",
    ru: "Проверка кураторами выключена (access.org_review_enabled = false). Письма нет",
  },
  org_digest_smtp_disabled: {
    en: "E-mail is disabled (smtp.enabled = false). The e-mail to curators was not queued",
    ru: "Почта выключена (smtp.enabled = false). Письмо кураторам не поставлено в очередь",
  },
  org_digest_nothing: {
    en: "There is nothing to review in “Company knowledge review”, so no e-mail is needed",
    ru: "В разделе «Проверка общих знаний» нечего проверять, поэтому письмо не нужно",
  },
  org_digest_no_curators: {
    en: "No curators have e-mail addresses. Assign the “Company knowledge curator” role under “Roles”",
    ru: "Ни у одного куратора нет адреса электронной почты. Назначьте роль «Куратор общих знаний компании» в разделе «Роли»",
  },
  audit_archive_part_missing: {
    en: "Part {part} of the archive of {partition} is missing in the storage",
    ru: "Части {part} архива {partition} в хранилище нет",
  },
  writing_profile_unconfirmed: {
    en: "The external perimeter core keys are weaker than the baseline. Confirm them in “Readiness”, then switch writing from outside on",
    ru: "Ключи ядра внешнего контура слабее эталона. Подтвердите их в «Готовности», затем включите запись извне",
  },
  writing_second_signature: {
    en: "The second signature approved this save without writing from outside. Switch writing from outside on as a separate change",
    ru: "Вторая подпись одобрила это сохранение без записи извне. Включите запись извне отдельным изменением",
  },
  writing_state_changed: {
    en: "Writing from outside was changed by another save while this one was saved. Check it and switch it on as a separate change",
    ru: "Запись извне изменило другое сохранение, пока шло это. Проверьте её и включите отдельным изменением",
  },
});
