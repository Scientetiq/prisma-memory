// Texts of the security modes and of the gates of the external perimeter (../security-mode.ts): the conditions a flag
// needs, why it stays closed and the warnings, as the "Readiness" and "Security mode" pages of the admin panel show them.
// Rendered when read, in the reader's language. Setting keys, codes and file names in the texts stay as written. Entries
// whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const SM = defineMessages("shared.security-mode", {
  noEncryption: {
    en: "no encryption",
    ru: "без шифрования",
  },
  theDirectoryConnectionDoesNotUse: {
    en: "the directory connection does not use LDAPS, but “Verify external sign-in passwords only over LDAPS” is enabled (edge.ldap_require_ldaps). Set ldap.tls_mode = ldaps before enabling the flag, or turn it off",
    ru: "подключение к каталогу не использует LDAPS, а включено «Проверять пароли входа извне только по LDAPS» (edge.ldap_require_ldaps). Задайте ldap.tls_mode = ldaps до включения флага или выключите его",
  },
  theDirectoryConnectionIsUnencryptedAnd: {
    en: "the directory connection is unencrypted and “I understand: without encryption…” is unchecked (ldap.tls_mode = none without ldap.insecure_ack)",
    ru: "подключение к каталогу не зашифровано, а отметка «Понимаю: без шифрования…» не стоит (ldap.tls_mode = none без ldap.insecure_ack)",
  },
  advancedModeDisallowsAnUnencryptedDirectory: {
    en: "advanced mode disallows an unencrypted directory connection (ldap.tls_mode = none)",
    ru: "режим advanced не допускает подключения к каталогу без шифрования (ldap.tls_mode = none)",
  },
  alertEMailIsEnabledSmtp: {
    en: "alert e-mail is enabled (smtp.enabled)",
    ru: "отправка писем-оповещений включена (smtp.enabled)",
  },
  alertRecipientsAreSetAdminAlert: {
    en: "alert recipients are set (admin.alert_recipients)",
    ru: "получатели оповещений заданы (admin.alert_recipients)",
  },
  directoryUsesLdapsOnlyLdapTls: {
    en: "directory uses LDAPS only (ldap.tls_mode = ldaps)",
    ru: "каталог работает только по LDAPS (ldap.tls_mode = ldaps)",
  },
  externalSignInRequiresLdapsEdge: {
    en: "external sign-in requires LDAPS (edge.ldap_require_ldaps)",
    ru: "вход извне требует LDAPS (edge.ldap_require_ldaps)",
  },
  theDirectoryChannelIsAllowedBy: {
    en: "the directory channel is allowed by the mode (ldap.tls_mode, ldap.insecure_ack, edge.ldap_require_ldaps)",
    ru: "канал связи с каталогом разрешён режимом (ldap.tls_mode, ldap.insecure_ack, edge.ldap_require_ldaps)",
  },
  theModeDoesNotAllowThe: {
    en: "the mode does not allow the directory connection",
    ru: "режим не допускает такого подключения к каталогу",
  },
  adLockoutThresholdIsSetEdge: {
    en: "AD lockout threshold is set (edge.ad_lockout_threshold)",
    ru: "порог блокировки учётной записи в AD задан (edge.ad_lockout_threshold)",
  },
  adLockoutWindowIsSetEdge: {
    en: "AD lockout window is set (edge.ad_lockout_window_min)",
    ru: "окно блокировки в AD задано (edge.ad_lockout_window_min)",
  },
  pdcIsSetAndMatchesA: {
    en: "PDC is set and matches a controller in ldap.servers (edge.ad_pdc)",
    ru: "PDC задан и совпадает с одним из контроллеров в ldap.servers (edge.ad_pdc)",
  },
  pdcEdgeAdPdcDoesNot: {
    en: "PDC (edge.ad_pdc) does not match a controller in ldap.servers (same name or IP). The sign-in check will not contact it and will refuse everyone",
    ru: "PDC (edge.ad_pdc) не совпадает ни с одним контроллером в ldap.servers (то же имя или IP). Служба проверки входа не станет к нему обращаться и откажет всем",
  },
  pdcIsSetEdgeAdPdc: {
    en: "PDC is set (edge.ad_pdc)",
    ru: "PDC задан (edge.ad_pdc)",
  },
  automaticPauseOnPasswordSprayingIs: {
    en: "automatic pause on password spraying is enabled (edge.spray_auto_pause)",
    ru: "автоматическая пауза при переборе паролей по многим учётным записям включена (edge.spray_auto_pause)",
  },
  adAdministratorsCannotSignInFrom: {
    en: "AD administrators cannot sign in from outside (edge.deny_admin_count)",
    ru: "администраторы AD не могут входить извне (edge.deny_admin_count)",
  },
  signInGroupsAreSetEdge: {
    en: "sign-in groups are set (edge.login_groups)",
    ru: "группы для входа заданы (edge.login_groups)",
  },
  singleSignOnIsEnabledFor: {
    en: "Single sign-on is enabled for administrators (admin.sso_login_enabled)",
    ru: "единый вход для администраторов включён (admin.sso_login_enabled)",
  },
  signInCheckServiceReportsConnection: {
    en: "sign-in check service reports connection: {said}",
    ru: "служба проверки входа сообщает о подключении: {said}",
  },
  signInCheckServiceReportsConnection2: {
    en: "sign-in check service reports connection {value}, but the settings specify {value2}. It has not applied the settings yet (it reloads them once a minute) or could not reload them",
    ru: "служба проверки входа сообщает о подключении {value}, а в настройках указано {value2}. Она ещё не применила настройки (перечитывает их раз в минуту) или не смогла их перечитать",
  },
  theSignInCheckHasNot: {
    en: "the sign-in check has not confirmed the PDC emulator and budgets (pdc_emulator, budgets_ok in the memory-authcheck heartbeat)",
    ru: "служба проверки входа не подтвердила PDC-эмулятор и бюджеты (pdc_emulator, budgets_ok в сигнале состояния memory-authcheck)",
  },
  theSignInCheckSPdc: {
    en: "the sign-in check’s PDC role response is over 10 minutes old or has no age (pdc_checked_age_sec in the memory-authcheck heartbeat plus the row’s age). The directory is not responding, the check took too long or the service is unresponsive",
    ru: "ответ службы проверки входа о роли PDC старше 10 минут или без возраста (pdc_checked_age_sec в сигнале состояния memory-authcheck плюс возраст строки). Каталог не отвечает, проверка шла слишком долго или служба не отвечает",
  },
  theSignInCheckReportsOn: {
    en: "the sign-in check reports on the directory connection for another security mode or reports no mode (security_mode in the memory-authcheck heartbeat). It has not reloaded the settings yet",
    ru: "служба проверки входа сообщает о подключении к каталогу для другого режима безопасности или не сообщает режим (security_mode в сигнале состояния memory-authcheck). Она ещё не перечитала настройки",
  },
  thisBatchAlsoChangesDirectoryPdc: {
    en: "this batch also changes directory, PDC or budget settings. Save them first, wait for the sign-in check to apply them (up to a minute and a half), then enable sign-in",
    ru: "в этой пачке меняются и настройки каталога, PDC или бюджетов. Сначала сохраните их, дождитесь, пока служба проверки входа их применит (до полутора минут), и затем включайте вход",
  },
  theSignInCheckHasNot2: {
    en: "the sign-in check has not applied the current directory, PDC or budget settings yet (settings_digest in the memory-authcheck heartbeat differs from the settings fingerprint)",
    ru: "служба проверки входа ещё не применила текущие настройки каталога, PDC или бюджетов (settings_digest в сигнале состояния memory-authcheck отличается от отпечатка настроек)",
  },
  servicesAreOutsideTheContainerOr: {
    en: "services are outside the container or unresponsive: {notContainer}",
    ru: "службы вне контейнера или не отвечают: {notContainer}",
  },
  exporterHasNotConfirmedTheCurrent: {
    en: "exporter has not confirmed the current anchors (anchors_serial in the heartbeat must be at least the applied serial)",
    ru: "экспортёр не подтвердил текущие якоря (anchors_serial в сигнале состояния должен быть не ниже применённого серийного номера)",
  },
  edgeAndBridgeHaveNotConfirmed: {
    en: "edge and bridge have not confirmed the current anchors (heartbeats need recent rows for {side} and anchors_serial at least as high as the applied serial)",
    ru: "ребро и мост не подтвердили текущие якоря (в сигналах состояния нужны свежие строки для {side}, а anchors_serial — не ниже применённого серийного номера)",
  },
  theLatestEdgeReconciliationDidNot: {
    en: "the latest edge reconciliation did not pass cleanly",
    ru: "последняя сверка ребра прошла не чисто",
  },
  noHighAlertEMailWas: {
    en: "no high alert e-mail was delivered successfully in the last 7 days",
    ru: "за последние 7 дней не доставлено ни одного письма с оповещением высокого уровня",
  },
  theAdminListenerIsNotIsolated: {
    en: "the admin listener is not isolated on a Unix socket (MEMORY_ADMIN_LISTEN)",
    ru: "административный слушатель не изолирован на сокете Unix (MEMORY_ADMIN_LISTEN)",
  },
  internalAnchorsWithAnAdvancedSecurity: {
    en: "Internal anchors with an advanced security floor are applied",
    ru: "Применены якоря внутреннего контура с нижней планкой безопасности advanced",
  },
  securityFloorInTheAnchors: {
    en: "security floor in the anchors",
    ru: "нижняя планка безопасности в якорях",
  },
  ofInternalAnchorsWithAnAdvanced: {
    en: "2-of-3 internal anchors with an advanced security floor have not been applied",
    ru: "Якоря внутреннего контура «2 из 3» с нижней планкой безопасности advanced не применены",
  },
  signTheDocumentOnTheInner: {
    en: "Sign the document on the inner perimeter with security_mode_min: advanced (memory-admin-cli anchors draft --floor advanced) and apply it",
    ru: "Подпишите документ на внутреннем контуре с security_mode_min: advanced (memory-admin-cli anchors draft --floor advanced) и примените его",
  },
  theTrustRootsForTheEdge: {
    en: "The trust roots for the edge, bridge, authcheck and edge-sync use human-held keys",
    ru: "Корни доверия ребра, моста, authcheck и edge-sync держатся на ключах, которые хранят люди",
  },
  trustRoots: {
    en: "trust roots",
    ru: "корни доверия",
  },
  trustRootsHaveNotSwitchedTo: {
    en: "Trust roots have not switched to human-held keys",
    ru: "Корни доверия не перешли на ключи, которые хранят люди",
  },
  servicesReportingARootFingerprintOf: {
    en: "Services reporting a root fingerprint: {reportedCount} of {ROOT_SERVICES_MIN}",
    ru: "Служб, сообщивших отпечаток корня: {reportedCount} из {ROOT_SERVICES_MIN}",
  },
  basicMachineKeysDestroyed: {
    en: "Basic machine keys destroyed",
    ru: "Машинные ключи режима basic уничтожены",
  },
  basicMachineKeys: {
    en: "basic machine keys",
    ru: "машинные ключи режима basic",
  },
  destructionOfTheBasicMachineKeys: {
    en: "Destruction of the basic machine keys has not been confirmed",
    ru: "Уничтожение машинных ключей режима basic не подтверждено",
  },
  accountsHaveBeenRemovedFromDocker: {
    en: "Accounts have been removed from docker and sudo, and the server has no deployment runner",
    ru: "Учётные записи убраны из docker и sudo, на сервере нет исполнителя выкладки",
  },
  hostAccounts: {
    en: "host accounts",
    ru: "учётные записи хоста",
  },
  itHasNotConfirmedRemovalOf: {
    en: "IT has not confirmed removal of the accounts from docker and sudo",
    ru: "ИТ не подтвердил, что учётные записи убраны из docker и sudo",
  },
  releasesAreSignedWithHumanHeld: {
    en: "Releases are signed with human-held keys, and machine release signatures are rejected",
    ru: "Выпуски подписаны ключами, которые хранят люди, а машинные подписи выпусков отклоняются",
  },
  humanHeldReleaseKey: {
    en: "human-held release key",
    ru: "ключ выпуска у человека",
  },
  switchingReleaseSigningToHumanHeld: {
    en: "Switching release signing to human-held keys has not been confirmed",
    ru: "Переход подписи выпусков на ключи у людей не подтверждён",
  },
  followTheReleaseSignersStepIn: {
    en: "Switch release signing to people’s keys and verify that the old machine signature is rejected. Then confirm release_signers_human",
    ru: "Переведите подпись выпусков на ключи людей и убедитесь, что прежняя машинная подпись отклоняется. Затем подтвердите release_signers_human",
  },
  /** Readiness of writing from outside (edge.c2_enabled, contracts/edge/calls.md 12.2). */
  c2NeedsLoginAndExport: {
    en: "writing from outside needs sign-in from outside and sending records to the edge on (edge.login_enabled, edge.export_enabled)",
    ru: "для записи снаружи нужны включённые вход извне и отправка записей на ребро (edge.login_enabled, edge.export_enabled)",
  },
  c2NeedsQuotaEnforce: {
    en: "daily limits from outside refuse calls over the limit (edge.quota_mode = enforce)",
    ru: "дневные лимиты снаружи отклоняют вызовы сверх лимита (edge.quota_mode = enforce)",
  },
  c2NeedsActions: {
    en: "at least one action is allowed from outside (edge.c2_actions)",
    ru: "снаружи разрешено хотя бы одно действие (edge.c2_actions)",
  },
  c2NeedsPause: {
    en: "all four pause thresholds of writing from outside are set (edge.c2_pause)",
    ru: "заданы все четыре порога паузы записи снаружи (edge.c2_pause)",
  },
  /** Advice of a gate in basic (security-mode.ts gateAdvice): what is weaker, what that means, where to change it. */
  adviceQuotaObserve: {
    en: "Daily quotas from outside only count searches, reads and lists (edge.quota_mode = observe): such a call over its quota is still carried out; writing from outside keeps its own daily limits in either mode. To refuse such calls, set edge.quota_mode to enforce.",
    ru: "Суточные квоты извне только считают поиск, чтение и списки (edge.quota_mode = observe): такой вызов сверх квоты всё равно выполняется; у записи извне свои суточные пределы в любом режиме. Чтобы такие вызовы получали отказ, задайте edge.quota_mode = enforce.",
  },
  adviceC2PauseIncomplete: {
    en: "Not every pause threshold of writing from outside is set (edge.c2_pause): for a missing one the product's own threshold applies. Set all four thresholds of writing from outside.",
    ru: "Заданы не все пороги паузы записи извне (edge.c2_pause): для недостающего действует порог продукта. Задайте все четыре порога записи извне.",
  },
  adviceSprayAutoPauseOff: {
    en: "The automatic pause on password spraying is off (edge.spray_auto_pause): when the passwords of many people are tried at once, sign-in from outside is not paused, only an alert goes out. To pause it automatically, turn edge.spray_auto_pause on.",
    ru: "Автоматическая пауза при переборе паролей выключена (edge.spray_auto_pause): когда пароли многих людей подбирают одновременно, вход извне не приостанавливается, уходит только оповещение. Чтобы он приостанавливался сам, включите edge.spray_auto_pause.",
  },
  adviceProfileUnconfirmed: {
    en: "Settings weaker than their default that nobody has confirmed since they were last changed: {keys}. Confirm them on the page “Readiness”, or set them back.",
    ru: "Настройки слабее умолчания, которые никто не подтвердил после последнего изменения: {keys}. Подтвердите их на странице «Готовность» или верните прежние значения.",
  },
  c2CallexecNotReady: {
    en: "the call executor (memory-callexec) has not confirmed a key for calls and the signing keys of the edge",
    ru: "исполнитель вызовов (memory-callexec) не подтвердил ключ для вызовов и ключи подписи ребра",
  },
  c2CallexecAnchorsOld: {
    en: "the call executor (memory-callexec) has not confirmed the current anchors of the edge",
    ru: "исполнитель вызовов (memory-callexec) не подтвердил текущие якоря ребра",
  },
  c2CallsListenerClosed: {
    en: "the gateway has not opened the socket for calls from outside, or has no token for it",
    ru: "шлюз не открыл сокет для вызовов снаружи или не имеет для него токена",
  },
  /** The gate warning in basic while alert e-mail does not work (mail off, no recipient, no high alert letter delivered). */
  alertMailWarning: {
    en: "Alert e-mail is not working: alerts are shown only in the panel. Set up e-mail and alert recipients so that administrators learn about them in time.",
    ru: "Почта оповещений не работает: оповещения видны только в панели. Настройте почту и получателей оповещений, чтобы администраторы узнавали о них вовремя.",
  },
  /** Gate warnings in basic (sign-in from outside with a directory that is not LDAPS). */
  ldapPlainWarning: {
    en: "sign-in passwords from outside go to the domain controller unencrypted",
    ru: "пароли входа извне уходят на контроллер домена без шифрования",
  },
  ldapStarttlsWarning: {
    en: "sign-in passwords from outside go to the domain controller over StartTLS, not LDAPS: “LDAPS only” (edge.ldap_require_ldaps) is off",
    ru: "пароли входа извне уходят на контроллер домена по StartTLS, а не по LDAPS: выключено «Проверять пароли входа извне только по LDAPS» (edge.ldap_require_ldaps)",
  },
  /** The sign-in check service reports an unencrypted channel although the settings require encryption. */
  ldapReportedPlainWarning: {
    en: "the sign-in check service reports: sign-in passwords from outside go to the domain controller unencrypted, although the settings require encryption",
    ru: "служба проверки входа сообщает: пароли входа извне уходят на контроллер домена без шифрования, хотя настройки требуют шифрования",
  },
  /** The sign-in check service reports StartTLS although the settings say LDAPS. */
  ldapReportedStarttlsWarning: {
    en: "the sign-in check service reports: sign-in passwords from outside go to the domain controller over StartTLS, although the settings say LDAPS",
    ru: "служба проверки входа сообщает: пароли входа извне уходят на контроллер домена по StartTLS, хотя в настройках указан LDAPS",
  },
  /** The channel the sign-in check service reported, when it is none of LDAPS, StartTLS, no encryption. */
  channelUnrecognized: {
    en: "unrecognized",
    ru: "не распознан",
  },
  /** The risk shown next to ldap.tls_mode = none in the gate profile of the "Readiness" page. */
  ldapPlainRisk: {
    en: "Without encryption, the memory server sends an employee’s external sign-in password to the domain controller as plain text, so anyone who sees traffic on that part of the internal network can read it. Without TLS, the memory also cannot verify that the controller is genuine. The same person could substitute a “password correct” response and sign in from outside as another employee because the second factor is off in basic mode. The only protection is only encryption to the directory: LDAPS or StartTLS.",
    ru: "Без шифрования сервер памяти отправляет внешний пароль входа сотрудника на контроллер домена открытым текстом, поэтому его может прочитать любой, кто видит трафик на этом участке внутренней сети. Без TLS память также не может проверить, что контроллер настоящий. Тот же человек мог бы подставить ответ «пароль верен» и войти извне под другим сотрудником, потому что в режиме basic второй фактор выключен. Единственная защита — шифрование соединения с каталогом: LDAPS или StartTLS.",
  },
  passwordSourceDisagrees: {
    en: "the sign-in check, the gateway's edge anchors and the applied edge anchors do not name the same password for outside (password_source: the password of the directory or the password for agents). Install the same signed edge anchors on both servers and restart the sign-in check",
    ru: "служба проверки входа, якоря ребра шлюза и применённые якоря ребра называют разный пароль для входа извне (password_source: пароль каталога или пароль для агентов). Установите одинаковые подписанные якоря ребра на оба сервера и перезапустите службу проверки входа",
  },
  noPersonalAdmin: {
    en: "Nobody is confirmed as a personal administrator yet: without one, nothing that only a person may change can be changed in the panel. On the server run: memory-admin personal-admin confirm --login <panel login>",
    ru: "Пока никто не подтверждён личным администратором: без него в панели нельзя изменить ничего из того, что может менять только человек. На сервере выполните: memory-admin personal-admin confirm --login <вход панели>",
  },
});
