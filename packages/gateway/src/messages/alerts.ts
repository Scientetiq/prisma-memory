// Summaries of the alerts the admin plane raises (admin_alerts.summary): stored when raised and shown later on the
// "Alerts" page, so they render in the installation language (trInstance). Setting keys, codes and logins in the
// placeholders stay as written. Entries whose ru equals en are not translated yet.
import { plural } from "@memory/i18n";
import { defineMessages } from "./define.ts";

export const ALERT = defineMessages("gateway.alerts", {
  ssoLoginDisabled: {
    en: "Personal administrator sign-in is disabled. Review the setting and restore sign-in.",
    ru: "Личный вход администраторов выключен. Проверьте настройку и восстановите вход.",
  },
  ldapPlainOpen: {
    en: "External sign-in is open ({flags}), and sign-in passwords go to the domain controller unencrypted{who}: {keys}",
    ru: "Вход извне открыт ({flags}), а пароли для входа уходят на контроллер домена без шифрования{who}: {keys}",
  },
  ldapPlainWho: {
    en: ", {who}",
    ru: ", {who}",
  },
  anchoredChanged: {
    en: "Anchored settings changed while anchors were inactive{who}: {keys}",
    ru: "Настройки, закреплённые якорями, изменены, пока якоря не действовали{who}: {keys}",
  },
  anchoredWho: {
    en: ", administrator {who}",
    ru: ", администратор {who}",
  },
  channelChanged: {
    en: "The alert e-mail channel changed{who}: {keys}. The notification goes to the previous and new recipients",
    ru: "Канал писем-оповещений изменён{who}: {keys}. Уведомление уходит прежним и новым получателям",
  },
  byWho: {
    en: " ({who})",
    ru: " ({who})",
  },
  externalWeakenedAction: {
    en: "External perimeter in basic: executed action {action}{who}{pre}",
    ru: "Внешний контур в basic: выполнено действие {action}{who}{pre}",
  },
  externalWeakenedKeys: {
    en: "External perimeter in basic: weakened {keys}{who}{pre}",
    ru: "Внешний контур в basic: ослаблено {keys}{who}{pre}",
  },
  previousTransportFailed: {
    en: "; the previous mail transport failed to send the message",
    ru: "; прежний почтовый канал не смог отправить письмо",
  },
  recoveryChanged: {
    en: "Protected settings changed through server recovery (command line on the server): {keys}",
    ru: "Защищённые настройки изменены через восстановление сервера (командная строка на сервере): {keys}",
  },
  edgeOpenedByInstaller: {
    en: "External access was opened by the installer on the server: {switches}",
    ru: "Доступ извне открыт установщиком на сервере: {switches}",
  },
  breakglassLocked: {
    en: "Emergency access is locked for one hour: {failures} failed attempts in the past hour",
    ru: "Аварийный доступ заблокирован на один час: неудачных попыток за последний час — {failures}",
  },
  breakglassOpened: {
    en: "Opened an emergency access window ({reason}) until {until} UTC",
    ru: "Открыто окно аварийного доступа ({reason}) до {until} UTC",
  },
  sessionsRevokedCli: {
    en: "Revoked all administrator sessions from the server command line: {count}. Canceled second-signature requests: {cancelled}",
    ru: "Все сессии администраторов отозваны из командной строки сервера: {count}. Отменено запросов второй подписи: {cancelled}",
  },
  systemKeyIssuedCli: {
    en: "Issued the system key from the server command line (fingerprint {fingerprint}). Previous keys revoked: {revoked}",
    ru: "Системный ключ выпущен из командной строки сервера (отпечаток {fingerprint}). Отозвано прежних ключей: {revoked}",
  },
  systemKeyRotatedCli: {
    en: "Rotated the system key from the server command line (fingerprint {fingerprint}). Previous keys revoked: {revoked}",
    ru: "Системный ключ заменён из командной строки сервера (отпечаток {fingerprint}). Отозвано прежних ключей: {revoked}",
  },
  basicReturnCanceledCli: {
    en: "The request to return to basic was canceled from the server command line",
    ru: "Запрос на возврат в basic отменён из командной строки сервера",
  },
  edgePreparedUnverified: {
    en: plural({ one: "The gateway could not verify the “edge prepared” marker {count} time in a row. Until the check passes, a person must use their own session to turn off alert e-mail", other: "The gateway could not verify the “edge prepared” marker {count} times in a row. Until the check passes, a person must use their own session to turn off alert e-mail" }),
    ru: plural({ one: "Шлюз не смог проверить отметку «ребро подготовлено» {count} раз подряд. Пока проверка не пройдена, отключить письма-оповещения может только человек в своей сессии", few: "Шлюз не смог проверить отметку «ребро подготовлено» {count} раза подряд. Пока проверка не пройдена, отключить письма-оповещения может только человек в своей сессии", many: "Шлюз не смог проверить отметку «ребро подготовлено» {count} раз подряд. Пока проверка не пройдена, отключить письма-оповещения может только человек в своей сессии", other: "Шлюз не смог проверить отметку «ребро подготовлено» {count} раза подряд. Пока проверка не пройдена, отключить письма-оповещения может только человек в своей сессии" }),
  },
  routeWithoutClass: {
    en: "Admin API route without a class: {method} {path}",
    ru: "Маршрут админ-API без класса: {method} {path}",
  },
  recoveryActor: {
    en: "command line on the server",
    ru: "командная строка на сервере",
  },
  roleGrantedRecovery: {
    en: "Granted role {role} to {login} ({who})",
    ru: "Роль {role} выдана пользователю {login} ({who})",
  },
  roleRevokedRecovery: {
    en: "Revoked role {role} from {login} ({who})",
    ru: "Роль {role} отозвана у пользователя {login} ({who})",
  },
  basicReturnCanceled: {
    en: "Canceled the request to return to basic ({login})",
    ru: "Запрос на возврат в basic отменён ({login})",
  },
  sessionAddressChanged: {
    en: "Administrator {login}’s session came from a different address and was revoked",
    ru: "Сессия администратора {login} пришла с другого адреса и была отозвана",
  },
  sessionEndRequested: {
    en: "An administrator requested ending another administrator's session",
    ru: "Администратор запросил завершение сессии другого администратора",
  },
  setupModeExpired: {
    en: "Setup mode closed: its time is over. Configuration through the API follows the usual rules again",
    ru: "Режим первой настройки закрыт: его время вышло. Настройка через API снова идёт по обычным правилам",
  },
  failedSignInsForLogin: {
    en: plural({ one: "{count} failed administrator sign-in attempt for {login} in 15 minutes", other: "{count} failed administrator sign-in attempts for {login} in 15 minutes" }),
    ru: plural({ one: "{count} неудачная попытка входа администратора {login} за 15 минут", few: "{count} неудачные попытки входа администратора {login} за 15 минут", many: "{count} неудачных попыток входа администратора {login} за 15 минут", other: "{count} неудачной попытки входа администратора {login} за 15 минут" }),
  },
  failedSignInsFromAddress: {
    en: plural({ one: "{count} failed administrator sign-in attempt from {ip} in 15 minutes", other: "{count} failed administrator sign-in attempts from {ip} in 15 minutes" }),
    ru: plural({ one: "{count} неудачная попытка входа администратора с {ip} за 15 минут", few: "{count} неудачные попытки входа администратора с {ip} за 15 минут", many: "{count} неудачных попыток входа администратора с {ip} за 15 минут", other: "{count} неудачной попытки входа администратора с {ip} за 15 минут" }),
  },
  adminSignedIn: {
    en: "Administrator {login} signed in ({method})",
    ru: "Администратор {login} вошёл ({method})",
  },
  signInMethodSso: {
    en: "single sign-on",
    ru: "единый вход",
  },
  signInMethodSsoKey: {
    en: "single sign-on and security key",
    ru: "единый вход и ключ безопасности",
  },
  signInMethodSsoEmergency: {
    en: "single sign-on, emergency access",
    ru: "единый вход, аварийный доступ",
  },
  webauthnKeyCopied: {
    en: "The key for administrator {login} appears to be a copy. Its signature counter did not increase, so the key was disabled",
    ru: "Ключ администратора {login}, по-видимому, является копией. Счётчик подписей у него не увеличился, поэтому ключ отключён",
  },
  webauthnKeyRegistered: {
    en: "Administrator {login} registered a WebAuthn key",
    ru: "Администратор {login} зарегистрировал ключ WebAuthn",
  },
  webauthnKeyRegisteredEmergency: {
    en: "Administrator {login} registered a WebAuthn key during emergency access",
    ru: "Администратор {login} зарегистрировал ключ WebAuthn во время аварийного доступа",
  },
  webauthnKeyDeleted: {
    en: "Administrator {login} deleted their WebAuthn key",
    ru: "Администратор {login} удалил свой ключ WebAuthn",
  },
  webauthnKeyDisabled: {
    en: "Administrator {login} disabled another person’s WebAuthn key. Keys remaining for the owner: {left}{tail}",
    ru: "Администратор {login} отключил чужой ключ WebAuthn. У владельца осталось ключей: {left}{tail}",
  },
  webauthnFewerKeys: {
    en: " — fewer than {min}. Ask the owner to register a replacement",
    ru: " — меньше {min}. Попросите владельца зарегистрировать замену",
  },
  webauthnOnlyEmergency: {
    en: " — the owner can sign in only through emergency access",
    ru: " — владелец может войти только через аварийный доступ",
  },
  firstAdminAssigned: {
    en: "Assigned {login} as the first memory administrator (first-admin command with the installation code)",
    ru: "{login} назначен первым администратором памяти (команда first-admin с кодом установки)",
  },
  archiveHashMismatch: {
    en: "Downloaded audit archive bytes differ from the recorded hash: {what} of {partition} ({reason}); download {download} failed — do not restore its bytes, check the closed-data bucket and compare the manifest with audit_archive_runs before retrying",
    ru: "Скачанные байты архива аудита отличаются от записанного хэша: {what} месяца {partition} ({reason}); скачивание {download} не удалось — не восстанавливайте его байты, проверьте хранилище закрытых данных и сверьте манифест с audit_archive_runs, прежде чем повторять",
  },
  archiveManifest: {
    en: "the manifest",
    ru: "манифест",
  },
  archivePart: {
    en: "part {part}",
    ru: "часть {part}",
  },
  systemKeyWhileDisabled: {
    en: "A system key was provided while system keys are disabled (admin.system_key_admin)",
    ru: "Предъявлен системный ключ, хотя системные ключи отключены (admin.system_key_admin)",
  },
  actedWithoutConsent: {
    en: "Service “{service}” acted on behalf of someone who did not consent. Read access on their behalf was restricted",
    ru: "Служба «{service}» действовала от имени человека, который не давал согласия. Чтение от его имени ограничено",
  },
  personLinkEndedSessions: {
    en: "A change of an administrator's person link ended that administrator's live sessions",
    ru: "Смена связи администратора с карточкой человека завершила действующие сессии этого администратора",
  },
  groupMembershipExpired: {
    en: "Directory group membership expired: {groups} group(s) not verified for {hours} h, {removed} membership(s) removed until the directory answers (a group over ldap.group_max_members does not come back by itself)",
    ru: "Членство в группах каталога истекло: групп, не проверявшихся {hours} ч, — {groups}, снято членств — {removed}, пока каталог не ответит (группа больше ldap.group_max_members сама не возвращается)",
  },
  approvalRequested: {
    en: "New second-signature request from {login}: {summary}",
    ru: "Новый запрос второй подписи от {login}: {summary}",
  },
  approvalExecuted: {
    en: "Executed second-signature request ({action}), response {status}",
    ru: "Запрос второй подписи исполнен ({action}), ответ {status}",
  },
  adminListenerAbsent: {
    en: "The gateway is running without its admin listener (MEMORY_ADMIN_LISTEN is unset) after setup. Personal sessions are unavailable, and the “always” group, alert e-mail and “human only” roles are inactive. Restore the configuration with the admin listener",
    ru: "После настройки шлюз работает без слушателя администратора (не задана MEMORY_ADMIN_LISTEN). Личные сессии недоступны, а группа «всегда», письма-оповещения и роли «только человек» не действуют. Восстановите настройку вместе со слушателем администратора",
  },
  roleGrantedUnverified: {
    en: "Role {role} for {login} was granted outside a personal administrator session or before audit logging. Review it and revoke it if in doubt",
    ru: "Роль {role} для {login} выдана вне личной сессии администратора или до начала журнала аудита. Проверьте выдачу и при сомнениях отзовите роль",
  },
  localSignInWithoutFactor: {
    en: "Local administrator {login} signed in with a password only: no second factor is set up",
    ru: "Локальный администратор {login} вошёл только по паролю: второй фактор не настроен",
  },
  advancedEnabled: {
    en: "Enabled advanced mode ({login}). System keys revoked: {keys}, sessions revoked: {sessions}",
    ru: "Включён режим advanced ({login}). Отозвано системных ключей: {keys}, отозвано сессий: {sessions}",
  },
  strictModeEnabled: {
    en: "Strict administration mode enabled (advanced, {login})",
    ru: "Включён строгий режим администрирования (advanced, {login})",
  },
  basicReturnRequested: {
    en: "Request to return to basic by {login}. Execute at or after {at} UTC, once another administrator signs it",
    ru: "Запрос на возврат в basic от {login}. Исполнить в {at} UTC или позже, когда его подпишет другой администратор",
  },
  basicReturned: {
    en: "Returned the mode to basic ({login}). Second-signature requests canceled: {count}",
    ru: "Режим возвращён в basic ({login}). Отменено запросов второй подписи: {count}",
  },
  toolSessionIssued: {
    en: "Administrator {login} issued a tool session",
    ru: "Администратор {login} выпустил сессию инструментов",
  },
  adminDeactivated: {
    en: "Administrator deactivated. Sessions revoked: {count}",
    ru: "Администратор деактивирован. Отозвано сессий: {count}",
  },
  gateBatchRefused: {
    en: "Settings batch rejected. With the perimeter open, it would weaken a gate condition ({keys}){who}",
    ru: "Пакет настроек отклонён: при открытом входе извне он ослабил бы условие шлюза ({keys}){who}",
  },
  setupModeClosedBy: {
    en: "Setup mode closed ({by}){keyChange}. Configuration through the API follows the usual rules again",
    ru: "Режим первой настройки закрыт ({by}){keyChange}. Настройка через API снова идёт по обычным правилам",
  },
  setupModeClosedAdvanced: {
    en: "the security mode became advanced",
    ru: "режим безопасности стал advanced",
  },
  setupModeKeyReplaced: {
    en: ", the system key replaced",
    ru: ", системный ключ заменён",
  },
  setupModeKeyRevoked: {
    en: ", the system key revoked",
    ru: ", системный ключ отозван",
  },
  setupModeOpened: {
    en: "Setup mode opened by {login} for {hours} h: until it closes, the system key and the provisioning command may change what otherwise only a person in a personal session changes",
    ru: "Режим первой настройки открыт пользователем {login} на {hours} ч: пока он не закроется, системный ключ и команда подготовки могут менять то, что обычно меняет только человек в личной сессии",
  },
  actorSystemKey: {
    en: "system key",
    ru: "системный ключ",
  },
  profileActiveRoleRevokedSecond: {
    en: "Profile {login} is active again and role {role} was revoked. Assign the role with a second signature to restore it ({who})",
    ru: "Профиль {login} снова активен, роль {role} отозвана. Чтобы вернуть роль, назначьте её со второй подписью ({who})",
  },
  profileActiveRoleRevokedHuman: {
    en: "Profile {login} is active again and role {role} was revoked. Only an administrator in a personal session can restore it ({who})",
    ru: "Профиль {login} снова активен, роль {role} отозвана. Вернуть её может только администратор в личной сессии ({who})",
  },
  profileActiveAgain: {
    en: "Profile {login} and role {role} are active again ({who})",
    ru: "Профиль {login} и роль {role} снова активны ({who})",
  },
  identityLinksChanged: {
    en: "The org table import changed administrator or auditor accounts for {login} ({who})",
    ru: "Загрузка оргтаблицы изменила учётные записи администратора или аудитора для {login} ({who})",
  },
  roleAssigned: {
    en: "Assigned role {role} to {login} ({who})",
    ru: "Роль {role} выдана пользователю {login} ({who})",
  },
  roleRevoked: {
    en: "Revoked role {role} from {login} ({who})",
    ru: "Роль {role} отозвана у пользователя {login} ({who})",
  },
  oboKeyRegistered: {
    en: "Key registered for the on-behalf-of service {service}",
    ru: "Зарегистрирован ключ для службы «{service}», действующей от имени человека",
  },
  diskLow: {
    en: "{percent} % free ({where}), below {min} %. File uploads are blocked. Reading and search still work",
    ru: "Свободно {percent} % ({where}), меньше порога {min} %. Загрузка файлов заблокирована. Чтение и поиск работают",
  },
  diskInvalidPath: {
    en: "Invalid path: it must start with “/” ({where}). File uploads are blocked. Reading and search still work",
    ru: "Неверный путь: он должен начинаться с «/» ({where}). Загрузка файлов заблокирована. Чтение и поиск работают",
  },
  diskUnchecked: {
    en: "Could not check disk space ({where}). File uploads are blocked. Reading and search still work",
    ru: "Не удалось проверить свободное место на диске ({where}). Загрузка файлов заблокирована. Чтение и поиск работают",
  },
  diskWhere: {
    en: "path {n} of {total} in MEMORY_DISK_GUARD_PATHS",
    ru: "путь {n} из {total} в MEMORY_DISK_GUARD_PATHS",
  },
  actorProvision: {
    en: "server command line (provision)",
    ru: "командная строка сервера (provision)",
  },
  /** The actor of setup mode closed on the server's command line (admin-plane/cli.ts), in the {by} slot of setupModeClosedBy. */
  actorCli: {
    en: "server command line",
    ru: "командная строка сервера",
  },
  /** A call from outside came again under a recorded id with another envelope (edge-calls/route.ts): nothing was run. */
  callReplayMismatch: {
    en: "A call from outside arrived under an id already recorded for another call. It was not run. Check the bridge and the external server",
    ru: "Вызов извне пришёл под номером, уже записанным для другого вызова. Он не выполнен. Проверьте мост и внешний сервер",
  },
  /** The outbound filter withheld the answer of a call from outside (edge-calls/filter.ts); the call itself was carried out. */
  callAnswerFiltered: {
    en: "The answer of a call from outside ({tool}) was withheld by the outbound filter. The call was carried out",
    ru: "Ответ на вызов извне ({tool}) задержан исходящим фильтром. Сам вызов выполнен",
  },
  edgeCallsAccountPaused: {
    en: "Calls from outside of one person crossed a deletion or change threshold. The account is paused for access from outside; lift the pause on the external access page once it is checked",
    ru: "Вызовы извне одного человека превысили порог удалений или изменений. Доступ извне для него приостановлен; снимите паузу на странице доступа извне после проверки",
  },
  /** The upgrade step revoked the connections of the removed inside agent sign-ins (inside-signin-retired.ts). */
  insideSignInRetired: {
    en: "An upgrade removed the agent sign-in inside the network. Agent connections disconnected: {count}. People connect their agents again on the page “Connect an agent”. Keys of scripts and services keep working.",
    ru: "Обновление убрало вход агентов внутри сети. Отключено подключений агентов: {count}. Люди заново подключают своих агентов на странице «Подключить агента». Ключи скриптов и служб продолжают работать.",
  },
});
