// Refusals of the admin listener a person reads (the admin panel, its sign-in and session pages, memory-admin):
// rendered per request — the reader's language for the web app, the installation language for a key, the command line
// or a request without a signed-in person (the rule of the sign-in failure tables).
import { defineMessages } from "./define.ts";

export const ADMIN_PLANE_REFUSAL = defineMessages("gateway.admin-plane-refusals", {
  the_job_queue_is_unavailable: {
    en: "The job queue is unavailable. Try again later",
    ru: "Очередь заданий недоступна. Попробуйте позже",
  },
  a_personal_administrator_session_is: {
    en: "A personal administrator session is required.",
    ru: "Нужен личный сеанс администратора.",
  },
  emergency_access_may_only_read: {
    en: "Emergency access may only read alerts.",
    ru: "Аварийный доступ может только читать оповещения.",
  },
  administrator_access_required: {
    en: "Administrator access required.",
    ru: "Нужен доступ администратора.",
  },
  security_mode_min_must_be: {
    en: "security_mode_min must be basic or advanced",
    ru: "security_mode_min должен быть basic или advanced",
  },
  the_request_body_exceeds_the: {
    en: "The request body exceeds the size limit",
    ru: "Тело запроса превышает допустимый размер",
  },
  not_found: {
    en: "Not found",
    ru: "Не найдено",
  },
  grant_id_must_be_a: {
    en: "grant_id must be a grant identifier",
    ru: "grant_id должен быть идентификатором разрешения",
  },
  rotate_system_key_is_true: {
    en: "rotate_system_key is true or absent",
    ru: "rotate_system_key равно true или не указано",
  },
  an_active_system_key_already: {
    en: "An active system key already exists. Use memory-admin system-key rotate to replace it. Save its output in a new private file",
    ru: "Действующий системный ключ уже есть. Чтобы заменить его, используйте memory-admin system-key rotate. Сохраните вывод команды в новом закрытом файле",
  },
  in_advanced_mode_a_system: {
    en: "In advanced mode, a system key cannot be issued. Request a return to basic first",
    ru: "В режиме advanced системный ключ выдать нельзя. Сначала запросите возврат в basic",
  },
  body_security_mode_min_basic: {
    en: "body: {signers_pub?: signer file text, accept?: [keys], set?: {key: value}, security_mode_min?: basic|advanced, retire?: true}",
    ru: "тело: {signers_pub?: текст файла подписантов, accept?: [ключи], set?: {ключ: значение}, security_mode_min?: basic|advanced, retire?: true}",
  },
  the_existing_anchors_remain_in: {
    en: "{reason}. The existing anchors remain in effect",
    ru: "{reason}. Действующие якоря остаются в силе",
  },
  the_installed_signer_file_anchor: {
    en: "The installed signer file anchor-signers.pub is missing. There is no file to verify against (use --root for a root from the package)",
    ru: "Установленный файл подписантов якорей anchor-signers.pub отсутствует. Проверять не по чему (используйте --root с корнем из пакета)",
  },
  the_anchors_disabled_marker_removed: {
    en: "The anchors-disabled marker removed the anchors, and the signer file is missing. There is no file to verify against",
    ru: "Метка отключённых якорей убрала якоря, а файла подписантов нет. Проверять не по чему",
  },
  root_files_requires_in_the: {
    en: "root: files requires {anchor_signers_file} in the request body",
    ru: "root: для files в теле запроса нужен {anchor_signers_file}",
  },
  root_installed_the_installed_signer: {
    en: "root: installed (the installed signer file) or files (from the request body)",
    ru: "root: installed (установленный файл подписантов) или files (из тела запроса)",
  },
  files_map_file_names_to: {
    en: "files: map file names to text for trust-anchors-inner.json, trust-anchors.json, their .sig.<n> files and optionally anchor-signers.pub",
    ru: "files: сопоставьте имена файлов с текстом для trust-anchors-inner.json, trust-anchors.json, их файлов .sig.<n> и при необходимости anchor-signers.pub",
  },
  internal_gateway_error: {
    en: "Internal gateway error",
    ru: "Внутренняя ошибка шлюза",
  },
  person_id_must_be_a: {
    en: "person_id must be a profile identifier",
    ru: "person_id должен быть идентификатором профиля",
  },
  label_must_be_1_to: {
    en: "label must be 1 to 60 characters",
    ru: "label должен быть от 1 до 60 знаков",
  },
  touch_the_key_once_more: {
    en: "Touch the key once more: this action needs a fresh confirmation",
    ru: "Коснитесь ключа ещё раз: действие требует свежего подтверждения",
  },
  this_action_is_not_available: {
    en: "This action is not available to your role",
    ru: "Это действие недоступно вашей роли",
  },
  a_tool_session_cannot_create: {
    en: "A tool session cannot create another session",
    ru: "Сеанс инструмента не может создать другой сеанс",
  },
  session_not_found: {
    en: "Session not found",
    ru: "Сеанс не найден",
  },
  a_memory_administrator_is_required: {
    en: "A memory administrator is required",
    ru: "Нужен администратор памяти",
  },
  use_person_id_or_local: {
    en: "Use person_id or local_login and a limit from 1 to 500",
    ru: "Укажите person_id или local_login и limit от 1 до 500",
  },
  no_webauthn_keys_are_configured: {
    en: "No WebAuthn keys are configured for the admin panel. Sign-in with a key is unavailable",
    ru: "Для панели администратора не настроены ключи WebAuthn. Вход по ключу недоступен",
  },
  the_audit_log_is_unavailable: {
    en: "The audit log is unavailable, so sign-in was not completed. Try again later",
    ru: "Журнал аудита недоступен, поэтому вход не завершён. Повторите позже",
  },
  the_identity_provider_is_not: {
    en: "The identity provider is not responding. Administrator sign-in is temporarily unavailable",
    ru: "Провайдер входа не отвечает. Вход администратора временно недоступен",
  },
  key_not_found: {
    en: "Key not found",
    ru: "Ключ не найден",
  },
  the_key_label_must_be: {
    en: "The key label must be a single line of up to 60 characters",
    ru: "Название ключа должно быть одной строкой не длиннее 60 знаков",
  },
  request_body_a_single_line: {
    en: "Request body: {field}, a single-line key label of up to 60 characters, or null",
    ru: "Тело запроса: {field} — название ключа одной строкой не длиннее 60 знаков или null",
  },
  this_key_cannot_be_deleted: {
    en: "This key cannot be deleted. When a key is required, the administrator must keep at least {min_keys} keys (admin.webauthn_min_keys). Register a replacement first",
    ru: "Этот ключ нельзя удалить. Когда ключ обязателен, у администратора должно остаться не меньше {min_keys} ключей (admin.webauthn_min_keys). Сначала зарегистрируйте замену",
  },
  this_key_is_already_registered: {
    en: "This key is already registered",
    ru: "Этот ключ уже зарегистрирован",
  },
  you_already_have_keys_and: {
    en: "You already have {count} keys and cannot register more. Delete a key you no longer need",
    ru: "У вас уже {count} ключей, больше зарегистрировать нельзя. Удалите ключ, который вам не нужен",
  },
  webauthn_keys_are_not_configured: {
    en: "WebAuthn keys are not configured: {problems}",
    ru: "Ключи WebAuthn не настроены: {problems}",
  },
  no_security_key_is_registered: {
    en: "No security key is registered; recovery goes through the emergency access",
    ru: "Ключ не зарегистрирован; восстановление — через аварийный вход",
  },
  session_ended: {
    en: "The administrator session has ended. Sign in again",
    ru: "Сеанс администратора завершён. Войдите снова",
  },
  session_ended_2: {
    en: "The administrator session has ended. Sign in again",
    ru: "Сессия администратора завершилась. Войдите снова",
  },
  webauthn_failed: {
    en: "The security key did not confirm the sign-in. Try again",
    ru: "Ключ не подтвердил вход. Попробуйте ещё раз",
  },
  webauthn_no_card: {
    en: "WebAuthn keys belong to a person’s profile, and this admin@local account has no profile",
    ru: "Ключи WebAuthn принадлежат профилю человека, а у этой учётной записи admin@local профиля нет",
  },
  webauthn_not_sso: {
    en: "Sign in with your company account through the identity provider to register and delete your own keys. The admin@local sign-in and tool sessions cannot do this",
    ru: "Чтобы зарегистрировать и удалить свои ключи, войдите с учётной записью компании через провайдера входа. Вход admin@local и сеансы инструментов этого не могут",
  },
  webauthn_own_key_here: {
    en: "Delete your own key through DELETE /api/v1/admin-auth/webauthn/credentials/{id} (the “WebAuthn keys” page)",
    ru: "Свой ключ удаляется через DELETE /api/v1/admin-auth/webauthn/credentials/{id} (страница «Ключи WebAuthn»)",
  },
  sso_restart: {
    en: "Sign-in through the identity provider did not complete. Start again",
    ru: "Вход через провайдера входа не завершён. Начните заново",
  },
  sso_too_many: {
    en: "Too many sign-in attempts; wait a minute",
    ru: "Слишком много попыток входа — подождите минуту",
  },
  history_not_started: {
    en: "Audit log forwarding has not run yet. The first pass will establish the cutoff for historical events. Try again in a minute",
    ru: "Пересылка журнала аудита ещё не запускалась. Первый проход определит границу исторических событий. Повторите через минуту",
  },
  history_done: {
    en: "Historical events have already been forwarded",
    ru: "Исторические события уже пересланы",
  },
  /** {why} — the roles_not_split reason (security-mode-admin rolesNotSplitWhy) */
  anchors_floor_refused: {
    en: "security_mode_min advanced is refused \u2014 {why}. Draft the document without the floor (security_mode_min=basic, memory-admin anchors draft --floor basic)",
    ru: "security_mode_min advanced отклонён — {why}. Составьте документ без нижней планки (security_mode_min=basic, memory-admin anchors draft --floor basic)",
  },
  /** {why} — the roles_not_split reason (security-mode-admin rolesNotSplitWhy) */
  anchors_floor_implicit_refused: {
    en: "the draft would carry security_mode_min advanced (the mode or the floor in force is advanced), and it is refused — {why}. Draft the document without the floor explicitly: security_mode_min=basic (memory-admin anchors draft --floor basic)",
    ru: "черновик нёс бы security_mode_min advanced (действует режим или нижняя планка advanced), и он отклонён — {why}. Составьте документ без нижней планки явно: security_mode_min=basic (memory-admin anchors draft --floor basic)",
  },
  /** The configuration problems of WebAuthn (webauthnProblems): each follows its setting key, "admin.webauthn_rp_id: …". */
  webauthn_rp_id_unset: {
    en: "the admin panel hostname is unset",
    ru: "не задано имя хоста панели администратора",
  },
  webauthn_no_origins: {
    en: "no admin panel origins are configured",
    ru: "не задан ни один адрес панели администратора",
  },
  /** {origin} — the configured origin, at most 80 characters */
  webauthn_origin_not_address: {
    en: "“{origin}” is not an address",
    ru: "«{origin}» — не адрес",
  },
  /** {origin} — the configured origin, at most 80 characters; {rp_id} — admin.webauthn_rp_id */
  webauthn_origin_off_host: {
    en: "“{origin}” is not on the hostname {rp_id}",
    ru: "«{origin}» не относится к хосту {rp_id}",
  },
});
