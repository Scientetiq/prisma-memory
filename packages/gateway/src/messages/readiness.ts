// Texts of the "Readiness" page of the admin panel (admin-plane/readiness.ts): the title and the details of each check,
// the gates and the path to advanced mode. Rendered per request in the reader's language. Setting keys, environment
// variable names, codes and file names in the texts stay as written. Entries whose ru equals en are not translated yet.
import { plural } from "@memory/i18n";
import { defineMessages } from "./define.ts";

export const R = defineMessages("gateway.readiness", {
  theAuditLogCouldNotBe: {
    en: "The audit log could not be read as memory_audit_reader{value}; see {AUDIT_UNREADABLE_EVENT} in the gateway log",
    ru: "Журнал аудита не удалось прочитать ролью memory_audit_reader{value}; см. {AUDIT_UNREADABLE_EVENT} в журнале шлюза",
  },
  theLastWindowCouldNotBe: {
    en: " The last window could not be read.",
    ru: " Последнее окно прочитать не удалось.",
  },
  lastWindowOpened: {
    en: "Last window: opened {value}{value2}",
    ru: "Последнее окно: открыто {value}{value2}",
  },
  itsAlertsNoData: {
    en: " {since}; its alerts: no data. {auditUnreadableDetail}",
    ru: " {since}; его тревоги: нет данных. {auditUnreadableDetail}",
  },
  andMore: {
    en: " and {value} more",
    ru: " и ещё {value}",
  },
  alertsRaisedInItAuditLog: {
    en: " {since}; alerts raised in it (audit log): {n} — {codes}{value}",
    ru: " {since}; тревоги за это время (по журналу аудита): {n} — {codes}{value}",
  },
  noAlertWasRaisedInIt: {
    en: " {since}; no alert was raised in it",
    ru: " {since}; за это время тревог не было",
  },
  theDirectoryChannelForSignIn: {
    en: "The directory channel for sign-in from outside is not restricted to LDAPS. Advanced mode requires LDAPS",
    ru: "Канал к каталогу для входа извне не ограничен протоколом LDAPS. Для advanced нужен LDAPS",
  },
  currentSettingsLdapTlsModeEdge: {
    en: "Current settings: ldap.tls_mode = {channelWords}, edge.ldap_require_ldaps = {value}. Use ldaps and yes. Needed from IT: LDAPS on the domain controllers, port 636 from the memory host, and the CA chain",
    ru: "Сейчас: ldap.tls_mode = {channelWords}, edge.ldap_require_ldaps = {value}. Нужны ldaps и yes. От ИТ требуется: LDAPS на контроллерах домена, порт 636 с хоста памяти и цепочка сертификатов центра сертификации",
  },
  theSignInCheckServiceHeartbeat: {
    en: "The sign-in check service heartbeat could not be read. The directory channel was not confirmed",
    ru: "Не удалось прочитать сигнал жизни службы проверки входа. Канал к каталогу не подтверждён",
  },
  retryTheCheckTheGatewayLog: {
    en: "Retry the check. The gateway log contains the query error (readiness_authcheck_beat_failed)",
    ru: "Повторите проверку. В журнале шлюза — ошибка запроса (readiness_authcheck_beat_failed)",
  },
  theDirectoryChannelForSignIn2: {
    en: "The directory channel for sign-in from outside is restricted to LDAPS",
    ru: "Канал к каталогу для входа извне ограничен протоколом LDAPS",
  },
  configuredAsRequiredButThereIs: {
    en: "Configured as required, but there is no recent heartbeat from the sign-in check service",
    ru: "Настроено как требуется, но свежего сигнала жизни от службы проверки входа нет",
  },
  theSignInCheckServiceIs: {
    en: "The sign-in check service is blocked because the directory channel is disallowed (tls_none)",
    ru: "Служба проверки входа заблокирована: канал к каталогу запрещён (tls_none)",
  },
  reportedChannel: {
    en: "Reported channel: {channelWords}",
    ru: "Сообщённый канал: {channelWords}",
  },
  theSignInCheckServiceDid: {
    en: "The sign-in check service did not confirm the channel",
    ru: "Служба проверки входа не подтвердила канал",
  },
  theMemoryAuthcheckHeartbeatHasNo: {
    en: "The memory-authcheck heartbeat has no ldap_channel field",
    ru: "В сигнале жизни memory-authcheck нет поля ldap_channel",
  },
  theSignInCheckServiceConnects: {
    en: "The sign-in check service connects to the directory without LDAPS",
    ru: "Служба проверки входа подключается к каталогу без LDAPS",
  },
  theSignInCheckServiceConfirms: {
    en: "The sign-in check service confirms LDAPS",
    ru: "Служба проверки входа подтверждает LDAPS",
  },
  theAdminApiIsOnThe: {
    en: "The admin API is on the main listener",
    ru: "Админ-API работает на основном слушателе",
  },
  setMemoryAdminListenInThe: {
    en: "Set MEMORY_ADMIN_LISTEN in the gateway unit to enable administrator sessions and second signatures",
    ru: "Задайте MEMORY_ADMIN_LISTEN в юните шлюза, чтобы включить сессии администраторов и вторые подписи",
  },
  theAdminListenerIsSeparateAnd: {
    en: "The admin listener is separate and the workspace runs on the main listener",
    ru: "Слушатель администратора отдельный, а рабочее место работает на основном слушателе",
  },
  memoryWorkplaceListenIsUnset: {
    en: "MEMORY_WORKPLACE_LISTEN is unset",
    ru: "MEMORY_WORKPLACE_LISTEN не задан",
  },
  theAdminListenerAndWorkspaceAre: {
    en: "The admin listener and workspace are separate but have a TCP address",
    ru: "Слушатели администратора и рабочего места отдельные, но у них есть адрес TCP",
  },
  useAUnixSocketOnThe: {
    en: "{tcp}: use a Unix socket on the server. TCP is for a test installation",
    ru: "{tcp}: на сервере используйте сокет Unix. TCP — для тестовой установки",
  },
  theAdminListenerAndWorkspaceAre2: {
    en: "The admin listener and workspace are separate",
    ru: "Слушатели администратора и рабочего места отдельные",
  },
  administratorSignInThroughTheIdentity: {
    en: "Administrator sign-in through the identity provider is not configured",
    ru: "Вход администраторов через провайдера единого входа не настроен",
  },
  administratorSignInThroughTheIdentity2: {
    en: "Administrator sign-in through the identity provider is configured but off",
    ru: "Вход администраторов через провайдера единого входа настроен, но выключен",
  },
  administratorSignInThroughTheIdentity3: {
    en: "Administrator sign-in through the identity provider is on, but the provider has not been checked",
    ru: "Вход администраторов через провайдера единого входа включён, но провайдер не проверен",
  },
  theLastCheckProviderAttemptFailed: {
    en: "The last “Check provider” attempt failed",
    ru: "Последняя попытка «Проверить провайдера» не удалась",
  },
  correctTheSettingsAndCheckThe: {
    en: "Correct the settings and check the provider again",
    ru: "Исправьте настройки и проверьте провайдера ещё раз",
  },
  administratorSignInThroughTheIdentity4: {
    en: "Administrator sign-in through the identity provider is on and the provider has passed its check",
    ru: "Вход администраторов через провайдера единого входа включён, провайдер проверку прошёл",
  },
  theDirectoryGuidMatchHasNot: {
    en: "The directory GUID match has not been checked",
    ru: "Сопоставление с каталогом по GUID не проверено",
  },
  theAdminPlaneIsNotConfigured: {
    en: "The admin plane is not configured (no memory_admin_plane pool)",
    ru: "Административный контур не настроен (нет пула memory_admin_plane)",
  },
  directoryGuidMatchingWorksForA: {
    en: "Directory GUID matching works for a memory administrator",
    ru: "Сопоставление с каталогом по GUID работает для администратора памяти",
  },
  directoryGuidMatchingFailed: {
    en: "Directory GUID matching failed",
    ru: "Сопоставление с каталогом по GUID не удалось",
  },
  noMemoryAdministratorWasFoundIn: {
    en: "No memory administrator was found in the directory",
    ru: "Ни один администратор памяти не найден в каталоге",
  },
  noMemoryAdministratorHasAVerified: {
    en: "No memory administrator has a verified directory link",
    ru: "Ни у одного администратора памяти нет подтверждённой связи с каталогом",
  },
  openReadinessInAnAdministratorSession: {
    en: "Open “Readiness” in an administrator session to check using your GUID",
    ru: "Откройте «Готовность» в сессии администратора, чтобы проверить по вашему GUID",
  },
  yourProfileHasNoVerifiedDirectory: {
    en: "Your profile has no verified directory link",
    ru: "В вашем профиле нет подтверждённой связи с каталогом",
  },
  directoryGuidMatchingWorks: {
    en: "Directory GUID matching works",
    ru: "Сопоставление с каталогом по GUID работает",
  },
  yourGuidWasNotFoundIn: {
    en: "Your GUID was not found in the directory",
    ru: "Ваш GUID не найден в каталоге",
  },
  theAdministratorTableHasNotBeen: {
    en: "The administrator table has not been checked",
    ru: "Таблица администраторов не проверена",
  },
  theAdminPlaneIsNotConfigured2: {
    en: "The admin plane is not configured",
    ru: "Административный контур не настроен",
  },
  administratorWebauthnKeysHaveNotBeen: {
    en: "Administrator WebAuthn keys have not been checked",
    ru: "Ключи безопасности WebAuthn администраторов не проверены",
  },
  nobodyHoldsTheMemoryAdministratorOr: {
    en: "Nobody holds the memory administrator or security auditor role",
    ru: "Ни у кого нет роли администратора памяти или аудитора безопасности",
  },
  noAdministratorsToCheckForWebauthn: {
    en: "No administrators to check for WebAuthn keys",
    ru: "Нет администраторов, чьи ключи безопасности WebAuthn можно проверить",
  },
  directoryLinkIsUnverified: {
    en: "{login}: directory link is unverified",
    ru: "{login}: связь с каталогом не подтверждена",
  },
  holdsBothRoles: {
    en: "{login}: holds both roles",
    ru: "{login}: у человека обе роли",
  },
  missingFromTheAnchors: {
    en: "{login}: missing from the anchors",
    ru: "{login}: нет в якорях",
  },
  administratorTableIssuesFound: {
    en: "Administrator table: issues found",
    ru: "Таблица администраторов: найдены проблемы",
  },
  administratorsAndAuditorsWithVerifiedDirectory: {
    en: "Administrators and auditors: {adminsCount}, with verified directory links",
    ru: "Администраторов и аудиторов: {adminsCount}, связь с каталогом подтверждена",
  },
  usableForSignIn: {
    en: ", {usable_keys} usable for sign-in",
    ru: ", из них годных для входа: {usable_keys}",
  },
  eachAdministratorNeedsAtLeastWebauthn: {
    en: "Each administrator needs at least {minKeys} WebAuthn keys",
    ru: "У каждого администратора должно быть не меньше {minKeys} ключей безопасности WebAuthn",
  },
  eachAdministratorHasAtLeastWebauthn: {
    en: "Each administrator has at least {minKeys} WebAuthn keys",
    ru: "У каждого администратора не меньше {minKeys} ключей безопасности WebAuthn",
  },
  signersWithKeys: {
    en: "Signers with keys: {signers}",
    ru: "Подписантов с ключами: {signers}",
  },
  withoutAKeySigningDoesNot: {
    en: "Without a key, signing does not require a touch: {noKeys}",
    ru: "Без ключа подпись не требует касания: {noKeys}",
  },
  aSecondSignatureRequiresTwoDifferent: {
    en: "A second signature requires two different signers with keys",
    ru: "Для второй подписи нужны два разных подписанта с ключами",
  },
  currentCount: {
    en: "Current count: {signers}",
    ru: "Сейчас: {signers}",
  },
  noActiveSystemKeys: {
    en: "No active system keys",
    ru: "Действующих системных ключей нет",
  },
  activeSystemKeysStrictModeWill: {
    en: "Active system keys: {n}. Strict mode will revoke them",
    ru: "Действующих системных ключей: {n}. Строгий режим их отзовёт",
  },
  lastUsedUtc: {
    en: "Last used: {replace} UTC{value}",
    ru: "Последнее использование: {replace} UTC{value}",
  },
  neverUsed: {
    en: "Never used",
    ru: "Не использовались",
  },
  theScopedModelArbiterKeysCould: {
    en: "The scoped model arbiter keys could not be read",
    ru: "Узкие ключи арбитра моделей прочитать не удалось",
  },
  noScopedModelArbiterKeyIs: {
    en: "No scoped model arbiter key is available. Strict mode will revoke the system keys, leaving the model arbiter without access to the gate",
    ru: "Узкого ключа арбитра моделей нет. Строгий режим отзовёт системные ключи, и арбитр моделей останется без доступа к воротам",
  },
  useAServiceKeyWithLlm: {
    en: "Use a service key with llm_gate as its only operation, with a network restriction or through the admin listener socket only",
    ru: "Используйте ключ службы, у которого единственная операция — llm_gate, с ограничением по сети или только через сокет слушателя администратора",
  },
  lastRequestUtc: {
    en: "last request {replace} UTC{value}",
    ru: "последний запрос {replace} UTC{value}",
  },
  neverUsed2: {
    en: "never used",
    ru: "не использовались",
  },
  servicesNetworkRestrictedKeysOfThe: {
    en: "Services: {value}. Network-restricted keys: {bound} of {gkCount} (the others can be used only through the socket); {value2}",
    ru: "Службы: {value}. Ключей с ограничением по сети: {bound} из {gkCount} (остальными можно пользоваться только через сокет); {value2}",
  },
  scopedModelArbiterKeysStrictMode: {
    en: "Scoped model arbiter keys: {gkCount}. Strict mode leaves them active",
    ru: "Узких ключей арбитра моделей: {gkCount}. Строгий режим оставляет их действующими",
  },
  scopedModelArbiterKeysTheyAlso: {
    en: "Scoped model arbiter keys: {gkCount}. They also work in basic mode. Switch the arbiter to these keys before selecting advanced",
    ru: "Узких ключей арбитра моделей: {gkCount}. Они работают и в basic. Переведите арбитра на эти ключи до выбора advanced",
  },
  keyHalvesFileIsMissing: {
    en: "key halves file is missing",
    ru: "файла половин ключа нет",
  },
  keyHalvesFileIsUnreadable: {
    en: "key halves file is unreadable",
    ru: "файл половин ключа не читается",
  },
  emergencyAccessIsReadyTheKey: {
    en: "Emergency access is ready. The key halves file is present and the bastion addresses are configured",
    ru: "Аварийный доступ готов. Файл половин ключа на месте, адреса бастиона заданы",
  },
  emergencyAccessIsNotReady: {
    en: "Emergency access is not ready",
    ru: "Аварийный доступ не готов",
  },
  adminBastionCidrsIsEmpty: {
    en: "admin.bastion_cidrs is empty",
    ru: "admin.bastion_cidrs пуст",
  },
  alertEMailIsNotBeing: {
    en: "Alert e-mail is not being sent",
    ru: "Письма с тревогами не отправляются",
  },
  alertEMailIsBeingSent: {
    en: "Alert e-mail is being sent",
    ru: "Письма с тревогами отправляются",
  },
  lastSent: {
    en: "Last sent: {at}",
    ru: "Последнее письмо: {at}",
  },
  alertEMailHasBeenSent: {
    en: "Alert e-mail has been sent, but the current mail transport has yet to send a high alert",
    ru: "Письма с тревогами отправлялись, но через нынешний почтовый транспорт высокая тревога ещё не уходила",
  },
  lastSent2: {
    en: "Last sent: {at}. {transport}",
    ru: "Последнее письмо: {at}. {transport}",
  },
  recipientsAndMailAreConfiguredBut: {
    en: "Recipients and mail are configured, but no alert e-mail has been sent",
    ru: "Получатели и почта настроены, но ни одно письмо с тревогой не отправлено",
  },
  externalAuditLogForwardingIsOff: {
    en: "External audit log forwarding is off",
    ru: "Отправка журнала аудита наружу выключена",
  },
  observabilityAuditShipModeOff: {
    en: "observability.audit_ship_mode = off",
    ru: "observability.audit_ship_mode = off",
  },
  externalAuditLogForwardingThisChange: {
    en: "External audit log forwarding ({shipMode}): this change switches the mode. Forwarding has not been checked",
    ru: "Отправка журнала аудита наружу ({shipMode}): это изменение переключает режим. Отправка не проверена",
  },
  couldNotReadExternalAuditLog: {
    en: "Could not read external audit log forwarding status ({shipMode})",
    ru: "Не удалось прочитать состояние отправки журнала аудита наружу ({shipMode})",
  },
  checkTheGatewayPoolSAccess: {
    en: "Check the gateway pool’s access to audit_ship_state and the database connection",
    ru: "Проверьте доступ пула шлюза к audit_ship_state и подключение к базе данных",
  },
  auditLogForwardingFailed: {
    en: "Audit log forwarding failed",
    ru: "Отправка журнала аудита не удалась",
  },
  externalAuditLogForwardingCouldNot: {
    en: "External audit log forwarding ({shipMode}): could not read the backlog",
    ru: "Отправка журнала аудита наружу ({shipMode}): не удалось прочитать очередь",
  },
  theMemoryAuditReaderRoleCannot: {
    en: "The memory_audit_reader role cannot read the audit log",
    ru: "Роль memory_audit_reader не может читать журнал аудита",
  },
  externalAuditLogForwardingTheOldest: {
    en: "External audit log forwarding ({shipMode}): the oldest unsent event has been waiting {round} min",
    ru: "Отправка журнала аудита наружу ({shipMode}): самое старое неотправленное событие ждёт {round} мин",
  },
  externalAuditLogForwardingTheReceiver: {
    en: "External audit log forwarding ({shipMode}): the receiver has accepted nothing for more than 10 minutes",
    ru: "Отправка журнала аудита наружу ({shipMode}): приёмник больше 10 минут ничего не принимал",
  },
  externalAuditLogForwardingIsWorking: {
    en: "External audit log forwarding is working ({shipMode}), but reconciliation for {String} found a mismatch",
    ru: "Отправка журнала аудита наружу работает ({shipMode}), но сверка за {String} нашла расхождение",
  },
  externalAuditLogForwardingIsWorking2: {
    en: "External audit log forwarding is working ({shipMode})",
    ru: "Отправка журнала аудита наружу работает ({shipMode})",
  },
  pinnedByAnchors: {
    en: " (pinned by anchors)",
    ru: " (закреплено якорями)",
  },
  theAdminPanelIsAccessibleOnly: {
    en: "The admin panel is accessible only from the configured networks{value}: {netsCount}",
    ru: "Панель администратора доступна только из заданных сетей{value}: {netsCount}",
  },
  theAnchorsLackAdminPanelNetworks: {
    en: "The anchors lack admin panel networks. Once the anchors take effect, nobody can sign in",
    ru: "В якорях нет сетей панели администратора. Когда якоря вступят в силу, войти не сможет никто",
  },
  signTheAnchorsAgainWithAdmin: {
    en: "Sign the anchors again with admin.networks",
    ru: "Подпишите якоря заново с admin.networks",
  },
  noAdminPanelNetworksAreConfigured: {
    en: "No admin panel networks are configured. The admin panel is accessible from any network",
    ru: "Сети панели администратора не заданы. Панель доступна из любой сети",
  },
  adminNetworksAdministratorNetworksCidr: {
    en: "admin.networks: administrator networks (CIDR)",
    ru: "admin.networks: сети администраторов (CIDR)",
  },
  theAnchorsDisabledMarkerRemovedThe: {
    en: "The anchors-disabled marker removed the anchors. Settings now come from the database even though anchors were previously applied",
    ru: "Метка отключения якорей сняла якоря. Настройки теперь берутся из базы данных, хотя раньше якоря применялись",
  },
  restoreTheAnchorsFilesOrSign: {
    en: "Restore the anchors files or sign them again. Use the marker only during recovery",
    ru: "Верните файлы якорей или подпишите их заново. Метку используйте только при восстановлении",
  },
  anchorsAreInactiveSettingsComeFrom: {
    en: "Anchors are inactive. Settings come from the database (legacy)",
    ru: "Якоря не действуют. Настройки берутся из базы данных (прежний порядок)",
  },
  signerFileAnchorSignersPubIs: {
    en: "Signer file anchor-signers.pub is missing",
    ru: "Нет файла подписантов anchor-signers.pub",
  },
  anchorsAreInEffectSerialBut: {
    en: "Anchors are in effect (serial {serial}), but the settings policy file does not match. Settings changes are blocked",
    ru: "Якоря в силе (серийный номер {serial}), но файл политики настроек не совпадает. Изменение настроек закрыто",
  },
  anchorsAreInEffectSerialBut2: {
    en: "Anchors are in effect (serial {serial}), but the pinned open check does not match. Open writes are blocked",
    ru: "Якоря в силе (серийный номер {serial}), но закреплённая проверка открытого не совпадает. Запись в открытое закрыта",
  },
  anchorsAreInEffectSerialUnpinned: {
    en: "Anchors are in effect (serial {serial}). Unpinned or nonmatching keys are treated as unset",
    ru: "Якоря в силе (серийный номер {serial}). Незакреплённые или не совпавшие ключи считаются незаданными",
  },
  anchorsAreInEffectSerialAnd: {
    en: "Anchors are in effect, serial {serial}, and the policy matches",
    ru: "Якоря в силе, серийный номер {serial}, политика совпадает",
  },
  servicesServiceKeysReadsInThe: {
    en: "Services: {n}, service keys: {keys}. Reads in the last 30 days: {n2}, people: {people}. Mode: {oboMode}",
    ru: "Служб: {n}, ключей служб: {keys}. Чтений за последние 30 дней: {n2}, людей: {people}. Режим: {oboMode}",
  },
  servicesReadOnBehalfOfPeople: {
    en: "Services read on behalf of people without their consent (legacy mode)",
    ru: "Службы читают от имени людей без их согласия (прежний режим)",
  },
  inventoryOfReadsOnBehalfOf: {
    en: "Inventory of reads “on behalf of” people",
    ru: "Учёт чтений «от имени» людей",
  },
  servicesServiceKeysModeReadsOn: {
    en: "Services: {n}, service keys: {keys}. Mode: {oboMode}. Reads on behalf of people in the last 30 days: no data. {auditUnreadableDetail}",
    ru: "Служб: {n}, ключей служб: {keys}. Режим: {oboMode}. Чтения от имени людей за последние 30 дней: нет данных. {auditUnreadableDetail}",
  },
  readsOnBehalfOfPeopleNo: {
    en: "Reads on behalf of people: no data for the last 30 days — the audit log could not be read",
    ru: "Чтения от имени людей: нет данных за последние 30 дней — журнал аудита прочитать не удалось",
  },
  someFlagsDoNotUseStrict: {
    en: "Some flags do not use strict settings",
    ru: "Часть флагов не имеет строгих значений",
  },
  flagsUseStrictSettings: {
    en: "Flags use strict settings",
    ru: "У флагов строгие значения",
  },
  setupModeIsOpen: {
    en: "Setup mode is open",
    ru: "Режим настройки открыт",
  },
  untilCloseItWhenTheInitial: {
    en: "Until {setupUntil}. Close it when the initial configuration is finished (“Security mode” page or the command setup-mode close).{windowAlerts}",
    ru: "До {setupUntil}. Закройте его, когда первичная настройка закончится (страница «Режим безопасности» или команда setup-mode close).{windowAlerts}",
  },
  setupModeIsClosed: {
    en: "Setup mode is closed",
    ru: "Режим настройки закрыт",
  },
  noRecentHeartbeat: {
    en: "; no recent heartbeat: {quiet}",
    ru: "; свежего сигнала жизни нет: {quiet}",
  },
  serviceRunModeNoExternalPerimeter: {
    en: "Service run mode: no external perimeter services",
    ru: "Режим запуска служб: служб внешнего контура нет",
  },
  servicesRunInUserModeExternal: {
    en: "Services run in user mode. External flags cannot be enabled (run_mode_user)",
    ru: "Службы запущены в пользовательском режиме. Флаги внешнего доступа включить нельзя (run_mode_user)",
  },
  theServiceRunModeIsSystem: {
    en: "The service run mode is system or container",
    ru: "Режим запуска служб — системный или в контейнерах",
  },
  externalAccessIsOnWhileSecond: {
    en: "External access is on while second signatures are off",
    ru: "Внешний доступ включён, а вторые подписи выключены",
  },
  secondSignaturesAreOn: {
    en: "Second signatures are on",
    ru: "Вторые подписи включены",
  },
  externalAccessIsOff: {
    en: "External access is off",
    ru: "Внешний доступ выключен",
  },
  actionsThatWouldNeedASecond: {
    en: "Actions that would need a second signature in the last 30 days: no data — the audit log could not be read",
    ru: "Действия, которым понадобилась бы вторая подпись, за последние 30 дней: нет данных — журнал аудита прочитать не удалось",
  },
  actionsThatWouldHaveWaitedFor: {
    en: "Actions that would have waited for a second signature in the last 30 days: {n}",
    ru: "Действия, которые ждали бы второй подписи, за последние 30 дней: {n}",
  },
  noActionsRequiredASecondSignature: {
    en: "No actions required a second signature in the last 30 days",
    ru: "За последние 30 дней ни одному действию не требовалась вторая подпись",
  },
  secondSignaturesAreWiredUpFor: {
    en: "Second signatures are wired up for all conditional actions",
    ru: "Вторые подписи подключены для всех условных действий",
  },
  secondSignaturesAreStillUnavailableFor: {
    en: "Second signatures are still unavailable for conditional actions. With second signatures on, those actions and saving settings return “not enabled” (501)",
    ru: "Вторые подписи для условных действий пока недоступны. При включённых вторых подписях эти действия и сохранение настроек вернут «не включено» (501)",
  },
  waitForTheReleaseThatSupports: {
    en: "Wait for the release that supports second signatures for conditional actions before enabling second signatures and strict mode",
    ru: "Дождитесь выпуска, который поддерживает вторые подписи для условных действий, и только потом включайте вторые подписи и строгий режим",
  },
  memoryAdministratorsWithKeys: {
    en: "Memory administrators with keys: {withKeys}",
    ru: "Администраторов памяти с ключами: {withKeys}",
  },
  returningToBasicRequiresTwoMemory: {
    en: "Returning to basic requires two memory administrators with keys. There are only {withKeys}",
    ru: "Для возврата в basic нужны два администратора памяти с ключами. Сейчас их {withKeys}",
  },
  registerKeysForASecondAdministrator: {
    en: "Register keys for a second administrator; without one, the only option is the “retirement document”",
    ru: "Зарегистрируйте ключи второму администратору; без него остаётся только «документ ухода»",
  },
  sessionCookiesAreSecureWhenThe: {
    en: "Session cookies are Secure when the web service has {variable}=https://… or the proxy sends X-Forwarded-Proto: https",
    ru: "Куки сессий получают признак Secure, когда у веб-службы задано {variable}=https://… или прокси передаёт X-Forwarded-Proto: https",
  },
  noPublicAddressIsSetHttps: {
    en: "No public address is set: HTTPS of the workplace and the agents' address cannot be confirmed",
    ru: "Публичный адрес не задан: HTTPS рабочего места и адрес агентов подтвердить нельзя",
  },
  setTheAgentsAddressOneOf: {
    en: "Set {keys} (the agents' address: one of the last two) to https:// addresses. {cookies}",
    ru: "Задайте адреса https:// в {keys} (адрес агентов — один из двух последних). {cookies}",
  },
  anAddressOfTheWorkplaceOr: {
    en: "An address of the workplace or of the agents is not HTTPS",
    ru: "Адрес рабочего места или агентов не использует HTTPS",
  },
  signInSessionCookiesAndAgent: {
    en: "{plain}. Sign-in, session cookies and agent keys travel in clear text over it. {cookies}",
    ru: "{plain}. Вход, куки сессий и ключи агентов идут по нему открытым текстом. {cookies}",
  },
  notSet: {
    en: "Not set: {unset}.",
    ru: "Не задано: {unset}.",
  },
  plainHttpOnThisComputerOnly: {
    en: "Plain HTTP on this computer only: {local}.",
    ru: "Обычный HTTP только на этом компьютере: {local}.",
  },
  noWorkplaceOrAgentsAddressUses: {
    en: "No workplace or agents' address uses plain HTTP outside this computer",
    ru: "Ни один адрес рабочего места или агентов не использует обычный HTTP вне этого компьютера",
  },
  theWorkplaceAndTheAgentsAddresses: {
    en: "The workplace and the agents' addresses are HTTPS",
    ru: "Адреса рабочего места и агентов используют HTTPS",
  },
  directoryGroupsNoDataTheGroup: {
    en: "Directory groups: no data — the group bindings could not be read",
    ru: "Группы каталога: нет данных — привязки групп прочитать не удалось",
  },
  noDirectoryGroupsAreBoundTo: {
    en: "No directory groups are bound to spaces",
    ru: "Группы каталога к пространствам не привязаны",
  },
  groupMembershipNeverExpiresPeriodicSync: {
    en: "Group membership never expires: periodic sync is off",
    ru: "Участие по группам никогда не истекает: периодическая сверка выключена",
  },
  ldapGroupSyncMinutesGroupBinding: {
    en: "ldap.group_sync_minutes = 0: {bindings} group binding(s) are verified only by the button and at sign-in, and ldap.group_stale_hours does not apply — a person removed from a group keeps the membership until someone syncs. Set a sync period to let membership expire without verification",
    ru: "ldap.group_sync_minutes = 0: привязки групп ({bindings}) проверяются только кнопкой и при входе, а ldap.group_stale_hours не действует — человек, которого убрали из группы, сохраняет участие, пока кто-нибудь не запустит сверку. Задайте период сверки, чтобы участие истекало без проверки",
  },
  groupMembershipNeverExpiresLdapGroup: {
    en: "Group membership never expires: ldap.group_stale_hours = 0",
    ru: "Участие по группам никогда не истекает: ldap.group_stale_hours = 0",
  },
  groupBindingSAPersonRemoved: {
    en: "{bindings} group binding(s): a person removed from a group keeps the membership while the directory cannot verify it (directory unreachable or switched off, group deleted)",
    ru: "Привязок групп: {bindings}. Человек, которого убрали из группы, сохраняет участие, пока каталог не может это проверить (каталог недоступен или выключен, группа удалена)",
  },
  directoryGroupsNotVerifiedForMore: {
    en: "Directory groups not verified for more than {hours} h: {stale}",
    ru: "Группы каталога, не проверенные больше {hours} ч: {stale}",
  },
  theirMembersLostTheMembershipThey: {
    en: "Their members lost the membership they have through these groups until the directory answers — see the group sync state in \"Sign-in and LDAP\" (\"Sync groups now\" verifies at once) and the space pages",
    ru: "Их участники потеряли участие, которое имели через эти группы, до ответа каталога — см. состояние сверки групп в разделе «Вход и LDAP» (кнопка «Сверить группы сейчас» проверяет сразу) и страницы пространств",
  },
  directoryGroupsOverTheSizeLimit: {
    en: "Directory groups over the size limit without members: {frozenEmpty}",
    ru: "Группы каталога сверх предельного размера, без участников: {frozenEmpty}",
  },
  theseGroupsGiveNobodyAMembership: {
    en: "These groups give nobody a membership: the expiry removed their members, or none were known; a sync does not refill a group over ldap.group_max_members — raise the limit and sync the groups, or unbind the group (space card)",
    ru: "Эти группы никому не дают участия: срок истёк и убрал их участников, либо участников не знали; сверка не наполняет группу сверх ldap.group_max_members — поднимите предел и сверьте группы или отвяжите группу (карточка пространства)",
  },
  directoryGroupMembershipExpiresHAfter: {
    en: "Directory group membership expires {hours} h after the last successful verification",
    ru: "Участие по группам каталога истекает через {hours} ч после последней успешной проверки",
  },
  groupBindings: {
    en: "group bindings: {bindings}",
    ru: "привязок групп: {bindings}",
  },
  administratorNameFormat: {
    en: "Administrator name format: {form}",
    ru: "Форма имени администратора: {form}",
  },
  adminOidcUsernameFormMustUse: {
    en: "admin.oidc_username_form must use one form (account or upn)",
    ru: "admin.oidc_username_form должна быть одной формы (account или upn)",
  },
  currentValue: {
    en: "Current value: {form}",
    ru: "Сейчас: {form}",
  },
  externalConnectionQuotasUseEnforce: {
    en: "External connection quotas use enforce",
    ru: "Квоты внешних подключений работают в режиме enforce",
  },
  edgeQuotaModeEnforce: {
    en: "edge.quota_mode — enforce",
    ru: "edge.quota_mode — enforce",
  },
  currentValue2: {
    en: "Current value: {quota}",
    ru: "Сейчас: {quota}",
  },
  theBridgeAddressEdgeBridgeUrl: {
    en: "The bridge address edge.bridge_url is unset or could not be parsed",
    ru: "Адрес моста edge.bridge_url не задан или не разобран",
  },
  setTheBridgeVmAddressHttps: {
    en: "Set the bridge server address (https://…:8445) after the bridge has been moved to its own server",
    ru: "Задайте адрес сервера моста (https://…:8445) после переноса моста на отдельный сервер",
  },
  theBridgeRunsOnThisVm: {
    en: "The bridge runs on this server. edge.bridge_url points to memory-relay, bridge or a loopback address",
    ru: "Мост работает на этом сервере. edge.bridge_url указывает на memory-relay, bridge или адрес loopback",
  },
  bridgeHostInAdvancedTheBridge: {
    en: "Bridge host: {host}. In advanced the bridge runs on its own server in a separate network segment: move it there, then use the new address",
    ru: "Хост моста: {host}. В advanced мост работает на отдельном сервере в своём сегменте сети: перенесите его туда и затем используйте новый адрес",
  },
  itHasNotConfirmedThatThe: {
    en: "IT has not confirmed that the bridge server is in a separate network segment",
    ru: "ИТ не подтвердили, что сервер моста в отдельном сегменте сети",
  },
  confirmBridgeVmForTheBridge: {
    en: "Confirm bridge_vm for the bridge server host after the bridge has been moved to its own server",
    ru: "Подтвердите bridge_vm для хоста сервера моста после переноса моста на отдельный сервер",
  },
  theBridgeAddressDoesNotMatch: {
    en: "The bridge address does not match the host IT confirmed",
    ru: "Адрес моста не совпадает с хостом, который подтвердили ИТ",
  },
  hostInEdgeBridgeUrlConfirmed: {
    en: "Host in edge.bridge_url: {host}. Confirmed: {value}. Confirm bridge_vm for the bridge server host, which must match the host in the address",
    ru: "Хост в edge.bridge_url: {host}. Подтверждено: {value}. Подтвердите bridge_vm для хоста сервера моста, он должен совпадать с хостом в адресе",
  },
  itConfirmedTheBridgeVmIs: {
    en: "IT confirmed the bridge server is in a separate network segment",
    ru: "ИТ подтвердили, что сервер моста в отдельном сегменте сети",
  },
  bridgeHostHostFactsAreStale: {
    en: "Bridge host: {host}. No usable recent host report was available for this check",
    ru: "Хост моста: {host}. Для этой проверки не было пригодного свежего отчёта о хосте",
  },
  bridgeAddressIsAnAddressOf: {
    en: "bridge address {host} is an address of this server (host_addrs)",
    ru: "адрес моста {host} — адрес этого сервера (host_addrs)",
  },
  memoryRelayIsConfiguredAndRunning: {
    en: "memory-relay is configured and running on this server (relay_local)",
    ru: "memory-relay настроен и работает на этом сервере (relay_local)",
  },
  theBridgeEgressRuleIsOn: {
    en: "the bridge egress rule is on this server (relay_egress_rule)",
    ru: "правило выхода моста — на этом сервере (relay_egress_rule)",
  },
  theBridgeKeyDirectoryIsOn: {
    en: "the bridge key directory is on this server (relay_credentials)",
    ru: "каталог ключей моста — на этом сервере (relay_credentials)",
  },
  theHostFactsContradictTheConfirmation: {
    en: "The reported host facts conflict with the confirmation",
    ru: "Сообщённые факты о хосте противоречат подтверждению",
  },
  itConfirmedTheBridgeVmIs2: {
    en: "IT confirmed the bridge server is in a separate network segment. No conflicting bridge evidence was found in the available host facts",
    ru: "ИТ подтвердили, что сервер моста в отдельном сегменте сети. В имеющихся фактах о хосте нет ничего, что этому противоречит",
  },
  bridgeHostHostFactsAsOf: {
    en: "Bridge host: {host}. Host facts as of {at}",
    ru: "Хост моста: {host}. Факты о хосте на {at}",
  },
  itConfirmedTheDedicatedEdgeProxy: {
    en: "IT confirmed the dedicated edge proxy. The main host name points to it",
    ru: "ИТ подтвердили отдельный прокси ребра. Основное имя указывает на него",
  },
  theDedicatedEdgeProxyHasNot: {
    en: "The dedicated edge proxy has not been confirmed. Point the main host name to the dedicated edge proxy first",
    ru: "Отдельный прокси ребра не подтверждён. Сначала направьте основное имя на отдельный прокси ребра",
  },
  getEdgeProxyDedicatedConfirmationFrom: {
    en: "Get edge_proxy_dedicated confirmation from IT after switching the main hostname to the dedicated edge proxy",
    ru: "Получите от ИТ подтверждение edge_proxy_dedicated после переключения основного имени на отдельный прокси ребра",
  },
  readinessChecksFailed: {
    en: "“Readiness” checks 1–9 failed",
    ru: "Проверки «Готовности» 1–9 не пройдены",
  },
  readinessChecksPassed: {
    en: "“Readiness” checks 1–9 passed",
    ru: "Проверки «Готовности» 1–9 пройдены",
  },
  noAdminPanelNetworksAreConfigured2: {
    en: "No admin panel networks are configured",
    ru: "Сети панели администратора не заданы",
  },
  keyModelIsOnTheList: {
    en: " (key model is on the list. The attestation signature is not verified)",
    ru: " (модель ключа есть в списке. Подпись аттестации не проверена)",
  },
  atLeastTwoAdministratorsMustEach: {
    en: "At least two administrators must each have at least {minKeys} device-bound keys",
    ru: "Не менее двух администраторов должны иметь по {minKeys} и более ключей безопасности, привязанных к устройству",
  },
  keysWithTheBeFlagSyncable: {
    en: "; keys with the BE flag (syncable keys) do not count",
    ru: "; ключи с флагом BE (синхронизируемые) не считаются",
  },
  currentCount2: {
    en: "Current count: {boundAdminsCount}{value}",
    ru: "Сейчас: {boundAdminsCount}{value}",
  },
  keyBindingToDevicesHasNot: {
    en: "Key binding to devices has not been checked",
    ru: "Привязка ключей к устройствам не проверена",
  },
  missingDeviceBindingConfirmation: {
    en: "Missing device_binding confirmation: {unverified}",
    ru: "Нет подтверждения device_binding: {unverified}",
  },
  administratorsWithDeviceBoundKeys: {
    en: "Administrators with device-bound keys: {boundAdminsCount}",
    ru: "Администраторов с ключами, привязанными к устройству: {boundAdminsCount}",
  },
  fewerThanTwoSigners: {
    en: "Fewer than two signers",
    ru: "Подписантов меньше двух",
  },
  unconfirmedKeysWeakerThanTheBaseline: {
    en: "Unconfirmed keys weaker than the baseline: {unconfirmedCount}",
    ru: "Неподтверждённых ключей слабее эталона: {unconfirmedCount}",
  },
  confirmedKeysWeakerThanTheBaseline: {
    en: "Confirmed keys weaker than the baseline: {weakCount}",
    ru: "Подтверждённых ключей слабее эталона: {weakCount}",
  },
  theProfileMeetsOrExceedsThe: {
    en: "The profile meets or exceeds the baseline",
    ru: "Профиль не слабее эталона",
  },
  noEmergencyAccessDrillInDays: {
    en: "No emergency access drill in {BREAKGLASS_DRILL_DAYS} days",
    ru: "Учений по аварийному доступу не было {BREAKGLASS_DRILL_DAYS} дней",
  },
  openAndCloseTheWindowWith: {
    en: "Open and close the window with reason drill",
    ru: "Откройте и закройте окно с причиной drill",
  },
  emergencyAccessIsReadyTheDrill: {
    en: "Emergency access is ready. The drill is complete",
    ru: "Аварийный доступ готов. Учения проведены",
  },
  lastDrill: {
    en: "Last drill: {iso}",
    ru: "Последние учения: {iso}",
  },
  noHighAlertHasBeenSent: {
    en: "No high alert has been sent through the current mail transport in {ALERT_MAIL_FRESH_DAYS} days",
    ru: "Через нынешний почтовый транспорт высокая тревога не уходила {ALERT_MAIL_FRESH_DAYS} дней",
  },
  messagesFromBeforeTheMemoryUpdate: {
    en: "Messages from before the memory update or through the previous mail server do not count. Send a test alert (“Alerts” → “Send test alerts”) and check your e-mail",
    ru: "Письма до обновления памяти и через прежний почтовый сервер не считаются. Отправьте тестовую тревогу («Оповещения» → «Отправить тестовые тревоги») и проверьте почту",
  },
  theTimeOfTheLastMail: {
    en: "The time of the last mail server change could not be read",
    ru: "Время последней смены почтового сервера прочитать не удалось",
  },
  theAlertEMailCannotVerify: {
    en: "The alert e-mail cannot verify delivery until the last mail change is known. Try again later",
    ru: "Письма с тревогами не могут подтвердить доставку, пока неизвестна последняя смена почты. Повторите позже",
  },
  noHighAlertHasBeenSent2: {
    en: "No high alert has been sent since the mail server changed",
    ru: "С момента смены почтового сервера высокая тревога не уходила",
  },
  mailChangedLastHighAlertSend: {
    en: "Mail changed: {iso}. Last high alert: {iso2}. Send a test alert and wait for the e-mail",
    ru: "Почта изменена: {iso}. Последняя высокая тревога: {iso2}. Отправьте тестовую тревогу и дождитесь письма",
  },
  lastHighAlert: {
    en: "Last high alert: {iso}",
    ru: "Последняя высокая тревога: {iso}",
  },
  externalAuditLogForwardingMustUse: {
    en: "External audit log forwarding must use only syslog_tls",
    ru: "Отправка журнала аудита наружу должна идти только по syslog_tls",
  },
  currentValue3: {
    en: "Current value: {ship}",
    ru: "Сейчас: {ship}",
  },
  auditLogReconciliationWithTheReceiver: {
    en: "Audit log reconciliation with the receiver was at least a day ago or ended with an error",
    ru: "Сверка журнала аудита с приёмником была больше суток назад или закончилась ошибкой",
  },
  theAuditLogIsForwardedThrough: {
    en: "The audit log is forwarded through syslog_tls and reconciliation is recent",
    ru: "Журнал аудита отправляется по syslog_tls, сверка свежая",
  },
  authcheckIsNotReportingAHeartbeat: {
    en: "authcheck is not reporting a heartbeat",
    ru: "authcheck не присылает сигнал жизни",
  },
  authcheckIsNotReportingItsMode: {
    en: "authcheck is not reporting its mode (detail.security_mode)",
    ru: "authcheck не сообщает свой режим (detail.security_mode)",
  },
  theServiceModeDiffersFromThe: {
    en: "the service mode differs from the database mode ({modeNow}): {otherMode}",
    ru: "режим службы отличается от режима в базе данных ({modeNow}): {otherMode}",
  },
  noServicesHaveARecentHeartbeat: {
    en: "No services have a recent heartbeat. The run mode has not been checked",
    ru: "Ни у одной службы нет свежего сигнала жизни. Режим запуска не проверен",
  },
  noLongerReporting: {
    en: "No longer reporting: {stale}",
    ru: "Больше не присылают сигнал: {stale}",
  },
  noRecentServiceHeartbeatsSecurityAnd: {
    en: "No recent service heartbeats. Security and run modes have not been checked",
    ru: "Свежих сигналов жизни служб нет. Режимы безопасности и запуска не проверены",
  },
  someServicesAreNotRunningIn: {
    en: "Some services are not running in containers",
    ru: "Часть служб запущена не в контейнерах",
  },
  theServicesReportDifferentModes: {
    en: "The services report different modes",
    ru: "Службы сообщают разные режимы",
  },
  allServicesAreRunningInContainers: {
    en: "All {hbCount} services are running in containers with the same mode: {modeNow}",
    ru: "Все службы ({hbCount}) запущены в контейнерах в одном режиме: {modeNow}",
  },
  theScopedArbiterKeyWasUsed: {
    en: "The scoped arbiter key was used in the last day",
    ru: "Узким ключом арбитра пользовались за последние сутки",
  },
  lastModelGateAction: {
    en: "Last model gate action: {iso}",
    ru: "Последнее действие у ворот моделей: {iso}",
  },
  theScopedArbiterKeyWasNot: {
    en: "The scoped arbiter key was not used in the last day",
    ru: "Узким ключом арбитра не пользовались за последние сутки",
  },
  noScopedArbiterKeyIsAvailable: {
    en: "No scoped arbiter key is available",
    ru: "Узкого ключа арбитра нет",
  },
  switchTheModelArbiterToA: {
    en: "Switch the model arbiter to a scoped key before pressing the button. The key also works in basic mode",
    ru: "Переведите арбитра моделей на узкий ключ до нажатия кнопки. Ключ работает и в basic",
  },
  releaseByActivationIsOffMemory: {
    en: "Release by activation is off (MEMORY_RELEASE_UPLOAD)",
    ru: "Выпуск по активации выключен (MEMORY_RELEASE_UPLOAD)",
  },
  theSystemKeyWasUsedIn: {
    en: "The system key was used in the last day",
    ru: "Системным ключом пользовались за последние сутки",
  },
  lastUsed: {
    en: "Last used: {iso}",
    ru: "Последнее использование: {iso}",
  },
  releaseByActivationIsOnThe: {
    en: "Release by activation is on. The system key was not used in the last day",
    ru: "Выпуск по активации включён. Системным ключом за последние сутки не пользовались",
  },
  theDecisionAboutToolSessionsHas: {
    en: "The decision about tool sessions has been recorded",
    ru: "Решение о сессиях инструментов записано",
  },
  recordedThroughAnSsoSessionOn: {
    en: "Recorded through an SSO session on {iso}; the month of its event has moved to the audit archive",
    ru: "Записано через сессию единого входа {iso}; месяц с этим событием перенесён в архив журнала аудита",
  },
  theDecisionAboutToolSessionsHas2: {
    en: "The decision about tool sessions has not been recorded",
    ru: "Решение о сессиях инструментов не записано",
  },
  aPersonMustChangeAdminTool: {
    en: "A person must change admin.tool_sessions in the admin panel",
    ru: "Человек должен изменить admin.tool_sessions в панели администратора",
  },
  itConfirmedTheDockerUserFilter: {
    en: "IT confirmed the DOCKER-USER filter",
    ru: "ИТ подтвердили фильтр DOCKER-USER",
  },
  theDockerUserFilterHasNot: {
    en: "The DOCKER-USER filter has not been confirmed",
    ru: "Фильтр DOCKER-USER не подтверждён",
  },
  confirmDockerUserFilter: {
    en: "Confirm docker_user_filter",
    ru: "Подтвердите docker_user_filter",
  },
  itStepsItInstructions: {
    en: "IT: confirmation that the installation steps on its side are done",
    ru: "ИТ: подтверждение, что шаги установки на их стороне выполнены",
  },
  gitlabProtectedBranchWithApprovalFrom: {
    en: "CI system: protected branch with approval from someone other than the author",
    ru: "Система CI: защищённая ветка с одобрением не автора",
  },
  fingerprintsOfThreeHumanSignersHuman: {
    en: "fingerprints of three human signers (human_signer)",
    ru: "отпечатки трёх подписантов-людей (human_signer)",
  },
  someConfirmationsFromPeopleAreMissing: {
    en: "Some confirmations from people are missing",
    ru: "Не хватает части подтверждений от людей",
  },
  confirmationsFromPeopleArePresent: {
    en: "Confirmations from people are present",
    ru: "Подтверждения от людей есть",
  },
  cannotSwitchOnTheReadinessChecks: {
    en: "Cannot switch on: the “Readiness” checks did not pass",
    ru: "Включить нельзя: проверки «Готовности» не пройдены",
  },
  alertMailTransport: {
    en: "The sign-in and write gates for external access count only high alerts sent via the current mail server, port, encryption, account and sender. Messages from before the memory update or sent through the previous mail transport do not count. Send a high test alert",
    ru: "Ворота входа и записи извне считают только высокие тревоги, отправленные через нынешний почтовый сервер, порт, шифрование, учётную запись и отправителя. Письма до обновления памяти или через прежний почтовый транспорт не считаются. Отправьте тестовую высокую тревогу",
  },
  selectCheckProviderUnderSingleSign: {
    en: "Select “Check provider” under “Single sign-on”",
    ru: "Нажмите «Проверить провайдера» в разделе «Единый вход»",
  },
  errorCodeSuffix: {
    en: " (error {code})",
    ru: " (ошибка {code})",
  },
  closedAtSuffix: {
    en: ", closed {at}",
    ru: ", закрыт {at}",
  },
  answerYes: {
    en: "yes",
    ru: "да",
  },
  answerNo: {
    en: "no",
    ru: "нет",
  },
  directoryResult: {
    en: "Directory: {result}",
    ru: "Каталог: {result}",
  },
  adminKeyCount: {
    en: plural({ one: "{login}: {count} key", other: "{login}: {count} keys" }),
    ru: plural({ one: "{login}: {count} ключ", few: "{login}: {count} ключа", many: "{login}: {count} ключей", other: "{login}: {count} ключей" }),
  },
  addressSuffix: {
    en: ", address {ip}",
    ru: ", адрес {ip}",
  },
  forwardingErrorCode: {
    en: "Code: {code}",
    ru: "Код: {code}",
  },
  forwardingBacklog: {
    en: "Backlog: {seconds} s",
    ru: "Отставание: {seconds} с",
  },
  reconciledOn: {
    en: "Reconciled: {day}",
    ru: "Сверено: {day}",
  },
  currentSettingsLdapTlsModeEdgeAnswer: {
    en: "Current settings: ldap.tls_mode = {channelWords}, edge.ldap_require_ldaps = {value}. Use ldaps and {yes}. Needed from IT: LDAPS on the domain controllers, port 636 from the memory host, and the CA chain",
    ru: "Сейчас: ldap.tls_mode = {channelWords}, edge.ldap_require_ldaps = {value}. Нужны ldaps и {yes}. От ИТ требуется: LDAPS на контроллерах домена, порт 636 с хоста памяти и цепочка сертификатов центра сертификации",
  },
  auditArchiveOff: {
    en: "The audit archive is off: months older than the retention stay in the audit log",
    ru: "Архив аудита выключен: месяцы старше срока хранения остаются в журнале аудита",
  },
  auditArchiveUnreadable: {
    en: "The state of the audit archive could not be read",
    ru: "Состояние архива аудита прочитать не удалось",
  },
  auditArchiveReaderSilent: {
    en: "The audit log did not answer for memory_audit_reader ({code})",
    ru: "Журнал аудита не ответил для memory_audit_reader ({code})",
  },
  auditArchiveKeepsMonths: {
    en: plural({ one: "the archive keeps a month {count} month after it leaves the log", other: "the archive keeps a month {count} months after it leaves the log" }),
    ru: plural({ one: "архив хранит месяц {count} месяц после того, как он покинул журнал", few: "архив хранит месяц {count} месяца после того, как он покинул журнал", many: "архив хранит месяц {count} месяцев после того, как он покинул журнал", other: "архив хранит месяц {count} месяца после того, как он покинул журнал" }),
  },
  auditArchiveKeptForever: {
    en: "the archive is kept forever",
    ru: "архив хранится вечно",
  },
  auditArchiveNoStorage: {
    en: "The storage for closed data is not configured: the audit archive does not run",
    ru: "Хранилище закрытых данных не настроено: архив аудита не работает",
  },
  auditArchiveNoStorageWaiting: {
    en: plural({ one: "{count} month older than the retention ({months} months) waits for the archive; set up storage.* for the closed class", other: "{count} months older than the retention ({months} months) wait for the archive; set up storage.* for the closed class" }),
    ru: plural({ one: "{count} месяц старше срока хранения ({months} мес.) ждёт архива; настройте storage.* для закрытого класса", few: "{count} месяца старше срока хранения ({months} мес.) ждут архива; настройте storage.* для закрытого класса", many: "{count} месяцев старше срока хранения ({months} мес.) ждут архива; настройте storage.* для закрытого класса", other: "{count} месяца старше срока хранения ({months} мес.) ждут архива; настройте storage.* для закрытого класса" }),
  },
  auditArchiveOverdue: {
    en: plural({ one: "{count} audit log month has waited more than {days} days for the archive", other: "{count} audit log months have waited more than {days} days for the archive" }),
    ru: plural({ one: "{count} месяц журнала аудита ждёт архива дольше {days} дн.", few: "{count} месяца журнала аудита ждут архива дольше {days} дн.", many: "{count} месяцев журнала аудита ждут архива дольше {days} дн.", other: "{count} месяца журнала аудита ждут архива дольше {days} дн." }),
  },
  auditArchiveLastFailedWithError: {
    en: "the last attempt failed ({error})",
    ru: "последняя попытка не удалась ({error})",
  },
  auditArchiveLastFailed: {
    en: "the last attempt failed",
    ru: "последняя попытка не удалась",
  },
  auditArchiveStatusIs: {
    en: "its archive is {status}",
    ru: "его архив в состоянии {status}",
  },
  auditArchiveNotExported: {
    en: "not exported yet",
    ru: "ещё не экспортирован",
  },
  auditArchiveOldest: {
    en: "Oldest: {partition}, since {since}, {state}. Mode {mode}; the state of every month is in audit_archive_runs of the audit database",
    ru: "Самый старый: {partition}, с {since}, {state}. Режим {mode}; состояние каждого месяца — в audit_archive_runs базы аудита",
  },
  auditArchiveExpireFailed: {
    en: plural({ one: "The archive retention could not remove {count} month from the storage", other: "The archive retention could not remove {count} months from the storage" }),
    ru: plural({ one: "Срок хранения архива не позволил удалить из хранилища {count} месяц", few: "Срок хранения архива не позволил удалить из хранилища {count} месяца", many: "Срок хранения архива не позволил удалить из хранилища {count} месяцев", other: "Срок хранения архива не позволил удалить из хранилища {count} месяца" }),
  },
  auditArchiveExpireRetry: {
    en: "The job audit_archive retries every hour; the error is in audit_archive_runs",
    ru: "Задача audit_archive повторяется каждый час; ошибка — в audit_archive_runs",
  },
  auditArchiveReady: {
    en: "Audit archive ({mode}): {verified} exported months in the log, {dropped} only in the archive, {expired} expired",
    ru: "Архив аудита ({mode}): экспортировано месяцев, ещё лежащих в журнале, — {verified}, только в архиве — {dropped}, с истёкшим сроком — {expired}",
  },
  auditArchiveReadyDetail: {
    en: "Retention {months} months in the log; {kept}; {waiting}",
    ru: "Срок хранения в журнале — {months} мес.; {kept}; {waiting}",
  },
  auditArchiveWaiting: {
    en: plural({ one: "{count} month waits for the archive", other: "{count} months wait for the archive" }),
    ru: plural({ one: "{count} месяц ждёт архива", few: "{count} месяца ждут архива", many: "{count} месяцев ждут архива", other: "{count} месяца ждут архива" }),
  },
  changedThroughIdentityProvider: {
    en: "personal session through the identity provider",
    ru: "личная сессия через провайдера единого входа",
  },
  changedThroughEmergencyAccess: {
    en: "emergency access",
    ru: "аварийный доступ",
  },
  changedThroughLocalSignIn: {
    en: "admin@local sign-in",
    ru: "вход admin@local",
  },
  changedThroughToolSession: {
    en: "tool session",
    ru: "сессия инструмента",
  },
  changedThroughSystemKey: {
    en: "system key",
    ru: "системный ключ",
  },
  changedThroughLegacySession: {
    en: "legacy admin panel session",
    ru: "сессия прежней админ-панели",
  },
  changedThroughAuditorKey: {
    en: "auditor key",
    ru: "ключ аудитора",
  },
  changedThroughWorkspace: {
    en: "workspace",
    ru: "рабочее место",
  },
  changedThroughServiceOrCommandLine: {
    en: "service or command line",
    ru: "служба или командная строка",
  },
  changedByLogin: {
    en: "{login} — {how}",
    ru: "{login} — {how}",
  },
  checkDidNotPass: {
    en: "Check {id} did not pass",
    ru: "Проверка {id} не пройдена",
  },
  localSystemKeyNote: {
    en: " The system key still opens the admin API without a second factor while admin.system_key_admin is on.",
    ru: " Системный ключ по-прежнему открывает админ-API без второго фактора, пока включена admin.system_key_admin.",
  },
  localFactorRequiredNoSetup: {
    en: "A second factor is required, but local administrators cannot set one up in this version",
    ru: "Второй фактор обязателен, но локальные администраторы не могут его настроить в этой версии",
  },
  localFactorRequiredNoSetupDetail: {
    en: "An account without a factor cannot sign in with its password: turn admin.local_totp_required off.{systemKey}",
    ru: "Учётная запись без фактора не сможет войти по паролю: выключите admin.local_totp_required.{systemKey}",
  },
  localSignInOff: {
    en: "Local administrator sign-in is off",
    ru: "Вход локальных администраторов выключен",
  },
  localSignInOffDetail: {
    en: "No password sign-in to protect.{systemKey}",
    ru: "Входа по паролю нет, защищать нечего.{systemKey}",
  },
  localFactorNoSetup: {
    en: "Local administrators cannot set up a second factor in this version",
    ru: "Локальные администраторы не могут настроить второй фактор в этой версии",
  },
  localFactorNoSetupDetail: {
    en: "For a local administrator a password alone signs in.{systemKey}",
    ru: "Локальный администратор входит одним паролем.{systemKey}",
  },
  localFactorUnreadable: {
    en: "Second factor of local administrators could not be checked",
    ru: "Не удалось проверить второй фактор локальных администраторов",
  },
  localFactorUnreadableDetail: {
    en: "The table of factors is not readable.{systemKey}",
    ru: "Таблица факторов не читается.{systemKey}",
  },
  localNoAccount: {
    en: "No local administrator account",
    ru: "Нет учётной записи локального администратора",
  },
  localNoAccountDetail: {
    en: "Nothing to protect yet.{systemKey}",
    ru: "Пока защищать нечего.{systemKey}",
  },
  localAllHaveFactor: {
    en: "Every local administrator has a second factor",
    ru: "У каждого локального администратора есть второй фактор",
  },
  localAllHaveFactorDetail: {
    en: "Accounts: {count}.{systemKey}",
    ru: "Учётных записей: {count}.{systemKey}",
  },
  workplaceFactorNoAccounts: {
    en: "No one signs in to the workspace with an e-mail and a password",
    ru: "Никто не входит в рабочее место по почте и паролю",
  },
  workplaceFactorAll: {
    en: "Everyone who signs in to the workspace with an e-mail and a password has a second factor",
    ru: "У всех, кто входит в рабочее место по почте и паролю, есть второй фактор",
  },
  workplaceFactorAllDetail: {
    en: "Accounts: {count}.",
    ru: "Учётных записей: {count}.",
  },
  workplaceFactorWithout: {
    en: "Without a second factor: {count} of {accounts} who sign in to the workspace with an e-mail and a password",
    ru: "Без второго фактора: {count} из {accounts}, кто входит в рабочее место по почте и паролю",
  },
  workplaceFactorWithoutOn: {
    en: "A second factor is required (access.local_totp_required): they set one up at their next sign-in.",
    ru: "Второй фактор обязателен (access.local_totp_required): его подключат при следующем входе.",
  },
  workplaceFactorWithoutOff: {
    en: "A second factor is not required (access.local_totp_required is off): they sign in with the password alone.",
    ru: "Второй фактор не обязателен (access.local_totp_required выключена): они входят только по паролю.",
  },
  workplaceFactorUnreadable: {
    en: "Could not count who has a second factor for the e-mail-and-password sign-in",
    ru: "Не удалось посчитать, у кого есть второй фактор для входа по почте и паролю",
  },
  localWithoutFactor: {
    en: "Local administrator without a second factor: {count} of {admins}",
    ru: "Локальные администраторы без второго фактора: {count} из {admins}",
  },
  localWithoutFactorDetail: {
    en: "{named}: a password alone signs in. Each of these accounts should set up an authenticator app as its second factor in the panel, page \"Two-step sign-in\" (/admin/factor-local).{systemKey}",
    ru: "{named}: войти можно одним паролем. Каждой из этих учётных записей нужно настроить приложение-аутентификатор как второй фактор в панели, на странице «Двухшаговый вход» (/admin/factor-local).{systemKey}",
  },
  localNamedMore: {
    en: " and {count} more",
    ru: " и ещё {count}",
  },
  localWithoutFactorHealth: {
    en: "local administrators without a second factor: {count} of {admins}",
    ru: "локальные администраторы без второго фактора: {count} из {admins}",
  },
  /** The value of a PEM setting in the gate profile: {count} certificates, {list} — "subject (SHA-256 fingerprint)" of each, joined by "; " (a trailing "; …" when cut). */
  profileCertificates: {
    en: "certificates: {count}; {list}",
    ru: "сертификатов: {count}; {list}",
  },
  /** The same when the text is not PEM: {sha} — the SHA-256 of the text. */
  profileNotPem: {
    en: "could not be parsed as PEM. SHA-256 of the text: {sha}",
    ru: "не удалось разобрать как PEM. SHA-256 текста: {sha}",
  },
  passwordSourceMismatchAlert: {
    en: "The password for the sign-in from outside is named differently: the sign-in check says {heartbeat}, the gateway's edge anchors say {document}, the applied edge anchors say {applied}. Sign-in from outside is not ready until they agree",
    ru: "Пароль для входа извне назван по-разному: служба проверки входа — {heartbeat}, якоря ребра шлюза — {document}, применённые якоря ребра — {applied}. Вход извне не готов, пока они не совпадут",
  },
  ldapsNoDirectory: {
    en: "Without a directory the sign-in from outside uses the password for agents: there is no directory channel to protect",
    ru: "Без каталога вход извне идёт по паролю для агентов: защищать канал к каталогу не нужно",
  },
});
