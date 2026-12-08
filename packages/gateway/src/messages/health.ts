// Texts of the health checks (health.ts and health-*.ts): the detail of each check as the overview of the admin panel
// shows it after the check's name. Rendered when the state is computed, in the reader's language (the health cache keeps
// one state per language). Setting keys, environment variable names, codes and commands stay as written. Entries whose
// ru equals en are not translated yet.
import { plural } from "@memory/i18n";
import { defineMessages } from "./define.ts";

export const H = defineMessages("gateway.health", {
  requiredSettingsAreMissing: {
    en: "required settings are missing: {missing}",
    ru: "не заданы обязательные настройки: {missing}",
  },
  notSet: {
    en: "not set",
    ru: "не задано",
  },
  theGatewayRoleCanPermanentlyDelete: {
    en: "the gateway role can permanently delete records",
    ru: "роль шлюза может удалять записи насовсем",
  },
  theGatewayRoleCanReadOr: {
    en: "the gateway role can read or modify the audit log",
    ru: "роль шлюза может читать или менять журнал аудита",
  },
  theGatewayRoleCanSetThe: {
    en: "the gateway role can set the time of audit events: apply the schema (08-audit-extras.sql)",
    ru: "роль шлюза может задавать время событий аудита: примените схему (08-audit-extras.sql)",
  },
  activeEmbeddersOneAtMost: {
    en: "active embedders: {rowCount} (one at most)",
    ru: "действующих эмбеддеров: {rowCount} (должен быть не больше одного)",
  },
  couldNotReadTheSemanticSearch: {
    en: "could not read the semantic search model: {message}",
    ru: "не удалось прочитать модель поиска по смыслу: {message}",
  },
  fullTextStateNotReadable: {
    en: "full-text state not readable: {message}",
    ru: "состояние поиска по словам не читается: {message}",
  },
  theReEmbeddingStateIsNot: {
    en: "the re-embedding state is not readable: {message}",
    ru: "состояние переподготовки поиска по смыслу не читается: {message}",
  },
  gatewayCheck: {
    en: "gateway check",
    ru: "проверка шлюза",
  },
  storageCheck: {
    en: "storage check",
    ru: "проверка хранилища",
  },
  storageIsolationWasNotCheckedThe: {
    en: "storage isolation was not checked: the storage check failed or did not finish",
    ru: "разделение хранилища не проверено: проверка хранилища не прошла или не закончилась",
  },
  accessOriginAllowlistContainsAnyBrowser: {
    en: "access.origin_allowlist contains “*”: any browser Origin is accepted and DNS rebinding protection is off. Narrow or clear the list (an empty list rejects browser Origin headers and accepts requests without Origin)",
    ru: "access.origin_allowlist содержит «*»: принимается любой Origin браузера, защита от подмены DNS выключена. Сузьте список или очистите его (пустой список отклоняет заголовки Origin браузера и принимает запросы без Origin)",
  },
  allowedOriginValues: {
    en: "allowed Origin values: {originsCount}",
    ru: "разрешённых значений Origin: {originsCount}",
  },
  browserOriginHeadersAreRejectedRequests: {
    en: "browser Origin headers are rejected; requests without Origin are accepted",
    ru: "заголовки Origin браузера отклоняются; запросы без Origin принимаются",
  },
  theDataClassReconcilerHasNot: {
    en: "the data class reconciler has not run yet",
    ru: "сверка классов данных ещё не запускалась",
  },
  rowsFoundOnlyInTheWrong: {
    en: "rows found only in the wrong class database: {orphans}. Retry failed moves in the admin panel under “Processing”; run {at}",
    ru: "строки найдены только в базе не того класса: {orphans}. Повторите неудавшиеся переносы в панели администратора, раздел «Обработка»; запуск {at}",
  },
  runLeftoverRowsRemoved: {
    en: "run {at}: leftover rows removed: {Number}",
    ru: "запуск {at}: удалено лишних строк: {Number}",
  },
  directorySignInIsNotSet: {
    en: "directory sign-in is not set up (ldap.enabled = false): nobody can sign in to the workspace. The administrator can view it under “Preview”",
    ru: "вход через каталог не настроен (ldap.enabled = false): в рабочее место не войдёт никто. Администратор может посмотреть его в разделе «Смотреть как»",
  },
  directorySettingsErrors: {
    en: "directory settings errors: {problems}",
    ru: "ошибки настроек каталога: {problems}",
  },
  directoryCheck: {
    en: "directory check",
    ru: "проверка каталога",
  },
  theNameDoesNotResolve: {
    en: "{host}: the name does not resolve ({error})",
    ru: "{host}: имя не разрешается ({error})",
  },
  directoryControllersAreUnavailable: {
    en: "directory controllers are unavailable: {value}",
    ru: "контроллеры каталога недоступны: {value}",
  },
  directorySignInIsUnencryptedPasswords: {
    en: "directory sign-in is unencrypted: passwords travel over the network in plain text (ldap.insecure_ack). Enable LDAPS or StartTLS",
    ru: "вход через каталог без шифрования: пароли идут по сети открытым текстом (ldap.insecure_ack). Включите LDAPS или StartTLS",
  },
  controllersResponding: {
    en: "controllers responding: {value}{value2}",
    ru: "контроллеры отвечают: {value}{value2}",
  },
  couldNotReadTheGroupReconciliation: {
    en: "could not read the group reconciliation results: {message}",
    ru: "не удалось прочитать итоги сверки групп: {message}",
  },
  signInThroughTheIdentityProvider: {
    en: "sign-in through the identity provider is not set up (oidc.enabled = false)",
    ru: "вход через провайдера единого входа не настроен (oidc.enabled = false)",
  },
  singleSignOnSettingsErrors: {
    en: "single sign-on settings errors: {problems}",
    ru: "ошибки настроек единого входа: {problems}",
  },
  identityProviderCheck: {
    en: "identity provider check",
    ru: "проверка провайдера единого входа",
  },
  identityProviderMetadataCannotBeUsed: {
    en: "identity provider metadata cannot be used for sign-in: {bad}",
    ru: "описание провайдера единого входа непригодно для входа: {bad}",
  },
  identityProviderIsResponding: {
    en: "identity provider is responding: {issuer}",
    ru: "провайдер единого входа отвечает: {issuer}",
  },
  identityProviderUnavailable: {
    en: "identity provider unavailable: {value}",
    ru: "провайдер единого входа недоступен: {value}",
  },
  couldNotReadSignInStatus: {
    en: "could not read sign-in status for outside connections: {message}",
    ru: "не удалось прочитать состояние входа для подключений извне: {message}",
  },
  couldNotReadTheEMail: {
    en: "could not read the e-mail queue: {message}",
    ru: "не удалось прочитать очередь писем: {message}",
  },
  couldNotReadModelStatus: {
    en: "could not read model status: {message}",
    ru: "не удалось прочитать состояние моделей: {message}",
  },
  couldNotReadConverterStatus: {
    en: "could not read converter status: {message}",
    ru: "не удалось прочитать состояние конвертера: {message}",
  },
  couldNotReadEdgeExportStatus: {
    en: "could not read edge export status",
    ru: "не удалось прочитать состояние выгрузки на ребро",
  },
  couldNotCheckDiskSpace: {
    en: "could not check disk space: {message}",
    ru: "не удалось проверить свободное место на диске: {message}",
  },
  theAuditOutboxIsNotReadable: {
    en: "the audit outbox is not readable: {message}",
    ru: "очередь отправки аудита не читается: {message}",
  },
  theRecordOfTheAppliedSchema: {
    en: "the record of the applied schema is not readable: {message}",
    ru: "запись о применённой схеме не читается: {message}",
  },
  memoryLlmStubTheModelIs: {
    en: "MEMORY_LLM_STUB: the model is disabled and returns canned responses",
    ru: "MEMORY_LLM_STUB: модель отключена и отвечает заготовками",
  },
  accessTestSessionsPasswordlessWorkspaceSessions: {
    en: "access.test_sessions: passwordless workspace sessions for test accounts",
    ru: "access.test_sessions: сессии рабочего места без пароля для тестовых учётных записей",
  },
  processingLinksTestHookLinksUse: {
    en: "processing.links_test_hook: links use the test intake path",
    ru: "processing.links_test_hook: ссылки идут тестовым путём приёма",
  },
  integrationsConverterOfficeTestHookOffice: {
    en: "integrations.converter_office_test_hook: office documents enabled for test accounts ahead of general rollout",
    ru: "integrations.converter_office_test_hook: документы офиса включены для тестовых учётных записей до общего запуска",
  },
  testHookEnabled: {
    en: "test hook enabled: {hooks}",
    ru: "включены тестовые хуки: {hooks}",
  },
  theProxyIsConfiguredAccessTrusted: {
    en: "The proxy is configured (access.trusted_proxies), but the external hostname for agents is missing (access.external_hosts). If the name is in access.agent_hosts, requests to it are treated as agent traffic rather than external traffic. Specify the hostname",
    ru: "Прокси настроен (access.trusted_proxies), но внешнее имя для агентов не задано (access.external_hosts). Если имя есть в access.agent_hosts, запросы к нему считаются трафиком агентов, а не внешним. Укажите имя",
  },
  theProxyIsConfiguredAccessTrusted2: {
    en: "The proxy is configured (access.trusted_proxies), but agent hostnames are missing (access.agent_hosts). All requests through the proxy are treated as external, so extended keys, T0 service keys and “on behalf of” service keys are rejected. Specify the hostnames",
    ru: "Прокси настроен (access.trusted_proxies), но имена агентов не заданы (access.agent_hosts). Все запросы через прокси считаются внешними, поэтому расширенные ключи, ключи служб T0 и ключи служб «от имени» отклоняются. Укажите имена",
  },
  hostNamesReceivedThroughTheProxy: {
    en: "Host names received through the proxy in the last hour: {seen}",
    ru: "Имена хостов, пришедшие через прокси за последний час: {seen}",
  },
  noRequestsCameThroughTheProxy: {
    en: "no requests came through the proxy in the last hour",
    ru: "за последний час через прокси не пришло ни одного запроса",
  },
  requestsCameThroughTheProxyFor: {
    en: "Requests came through the proxy for hostnames outside access.external_hosts and access.agent_hosts ({unknown}). These requests are treated as external. For an agent hostname, add the name to access.agent_hosts; if the proxy substitutes the gateway address for the name, ask IT to preserve Host",
    ru: "Через прокси приходили запросы к именам вне access.external_hosts и access.agent_hosts ({unknown}). Такие запросы считаются внешними. Для имени агентов добавьте его в access.agent_hosts; если прокси подставляет вместо имени адрес шлюза, попросите ИТ сохранять Host",
  },
  externalHostnamesAgentHostnames: {
    en: "external hostnames: {value}, agent hostnames: {value2}; {hosts}{local}",
    ru: "внешних имён: {value}, имён агентов: {value2}; {hosts}{local}",
  },
  anAddressThatIs: {
    en: "an address that is",
    ru: "адрес, которого",
  },
  addressesThatAre: {
    en: "addresses that are",
    ru: "адреса, которых",
  },
  proxyIsNotTrustedClientAddresses: {
    en: "Proxy is not trusted: client addresses are lost and every client shares the limits before the key. Requests for the public address arrive from {seen} — {value} not in access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Add the proxy's address there and make the proxy send X-Forwarded-For with the client address.",
    ru: "Прокси не доверенный: адреса клиентов теряются, и все клиенты делят пределы до проверки ключа. Запросы к публичному адресу приходят с {seen} — {value} нет в access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Добавьте адрес прокси туда и настройте прокси так, чтобы он передавал X-Forwarded-For с адресом клиента.",
  },
  keywordOnlyNoEmbeddingModelConfigured: {
    en: "keyword-only: no embedding model configured",
    ru: "только поиск по словам: модель поиска по смыслу не настроена",
  },
  noActiveEmbeddingServiceSeeThe: {
    en: "no active embedding service (see the “Embedding service” check)",
    ru: "нет действующего эмбеддера (см. проверку «эмбеддер»)",
  },
  theModelIsRecordedWhenThe: {
    en: "the model is recorded when the first document is prepared for semantic search",
    ru: "модель запишется, когда первый документ будет подготовлен к поиску по смыслу",
  },
  modelPreparesRecordsForSemanticSearch: {
    en: "model “{was}” prepares records for semantic search",
    ru: "записи для поиска по смыслу готовит модель «{was}»",
  },
  modelPreparesRecordsForSemanticSearch2: {
    en: "model “{value}” prepares records for semantic search (dedicated embedding service connection {embedderId})",
    ru: "записи для поиска по смыслу готовит модель «{value}» (отдельное подключение эмбеддера {embedderId})",
  },
  semanticSearchIsDegradedOldRecords: {
    en: "semantic search is degraded: old records were prepared with “{was}”, but the configured model is “{now}”. Restore the previous model (“Settings” → Retrieval, embeddings_model); set up a new model on another embedding service connection ({nextModelKeys}). It gets its own vectors, and search switches to it once they are ready",
    ru: "поиск по смыслу ослаблен: старые записи подготовлены моделью «{was}», а настроена «{now}». Верните прежнюю модель («Настройки» → «Поиск», embeddings_model) или настройте новую модель на другом подключении эмбеддера ({nextModelKeys}). Она получит свои векторы, и поиск переключится на неё, когда они будут готовы",
  },
  auditEventSWaitInThe: {
    en: "{pending} audit event(s) wait in the outbox, the oldest for {round} min — the audit log or the worker job audit_outbox_drain does not move them",
    ru: "событий аудита в очереди отправки: {pending}, самое старое ждёт {round} мин — журнал аудита или задача воркера audit_outbox_drain их не двигает",
  },
  auditEventSRefusedByThe: {
    en: "{rejected} audit event(s) refused by the log stay in audit_outbox marked rejected",
    ru: "событий аудита, отвергнутых журналом, остаётся в audit_outbox с пометкой rejected: {rejected}",
  },
  auditEventSLostByThis: {
    en: "{total} audit event(s) lost by this process since start (neither the log nor the outbox took them), the last {max} min ago",
    ru: "событий аудита, потерянных этим процессом с запуска (их не приняли ни журнал, ни очередь): {total}, последнее {max} мин назад",
  },
  auditEventSWaitInThe2: {
    en: "{pending} audit event(s) wait in the outbox, the oldest for {age} s",
    ru: "событий аудита в очереди отправки: {pending}, самое старое ждёт {age} с",
  },
  theAuditOutboxIsEmpty: {
    en: "the audit outbox is empty",
    ru: "очередь отправки аудита пуста",
  },
  membershipFromThemIsRemovedH: {
    en: "membership from them is removed {staleHours} h after the last successful verification (ldap.group_stale_hours)",
    ru: "участие по ним снимается через {staleHours} ч после последней успешной проверки (ldap.group_stale_hours)",
  },
  theDirectoryIsOffLdapEnabled: {
    en: "the directory is off (ldap.enabled = false) while directory groups are bound to spaces: {n} — {expiry}. Switch the directory on (\"Sign-in and LDAP\") or unbind the groups (space cards)",
    ru: "каталог выключен (ldap.enabled = false), а группы каталога привязаны к пространствам: {n} — {expiry}. Включите каталог («Вход и LDAP») или отвяжите группы (карточки пространств)",
  },
  theDirectoryIsDisabledLdapEnabled: {
    en: "the directory is disabled (ldap.enabled = false), but {n} directory groups are linked to spaces. Membership from these groups is frozen, so people who leave a group keep their access. Enable the directory (“Sign-in and LDAP”) or unlink the groups (in the space profiles)",
    ru: "каталог выключен (ldap.enabled = false), но к пространствам привязано групп каталога: {n}. Участие по этим группам заморожено, поэтому люди, вышедшие из группы, сохраняют доступ. Включите каталог («Вход и LDAP») или отвяжите группы (в профилях пространств)",
  },
  theDirectoryIsNotConnectedMembership: {
    en: "the directory is not connected. Membership through directory groups is unavailable",
    ru: "каталог не подключён. Участие через группы каталога недоступно",
  },
  noDirectoryGroupsAreLinkedTo: {
    en: "no directory groups are linked to spaces",
    ru: "группы каталога к пространствам не привязаны",
  },
  boundGroupsNoFullReconciliationHas: {
    en: "bound groups: {n}. No full reconciliation has run for more than three intervals (ldap.group_sync_minutes = {minutes})",
    ru: "привязанных групп: {n}. Полной сверки не было больше трёх периодов (ldap.group_sync_minutes = {minutes})",
  },
  boundGroupsNoFullReconciliationHas2: {
    en: "bound groups: {n}; no full reconciliation has run yet",
    ru: "привязанных групп: {n}; полной сверки ещё не было",
  },
  directoryFailure: {
    en: "directory failure",
    ru: "сбой каталога",
  },
  theLastGroupSyncFailedWhile: {
    en: "the last group sync ({at}) failed: {value} — while the directory does not answer, {expiry} (see \"Sign-in and LDAP\")",
    ru: "последняя сверка групп ({at}) не удалась: {value} — пока каталог не отвечает, {expiry} (см. «Вход и LDAP»)",
  },
  directoryError: {
    en: "directory error",
    ru: "ошибка каталога",
  },
  theLastGroupReconciliationFailedGroup: {
    en: "the last group reconciliation ({at}) failed: {value}. Group-based membership is frozen while the directory is unavailable (see “Sign-in and LDAP”)",
    ru: "последняя сверка групп ({at}) не удалась: {value}. Участие по группам заморожено, пока каталог недоступен (см. «Вход и LDAP»)",
  },
  theLastGroupReconciliationWasMore: {
    en: "the last group reconciliation was {at}, more than three intervals ago (ldap.group_sync_minutes = {minutes}). Group-based membership is not being updated",
    ru: "последняя сверка групп была {at}, больше трёх периодов назад (ldap.group_sync_minutes = {minutes}). Участие по группам не обновляется",
  },
  boundGroupsLastReconciliation: {
    en: "bound groups: {n}; last reconciliation {at}",
    ru: "привязанных групп: {n}; последняя сверка {at}",
  },
  seeTheModelsCheck: {
    en: "see the models check: {value}",
    ru: "см. проверку моделей: {value}",
  },
  theSameAsTheModelsCheck: {
    en: "the same as the models check",
    ru: "то же, что в проверке моделей",
  },
  modelsMissingFromTheGateway: {
    en: "models missing from the gateway: {missing}",
    ru: "моделей нет на шлюзе: {missing}",
  },
  notIncludedChunks: {
    en: "not included: {not_included} chunks",
    ru: "не включено фрагментов: {not_included}",
  },
  waitingForAClassMoveChunks: {
    en: "waiting for a class move: {waiting} chunks",
    ru: "ждут переноса класса фрагментов: {waiting}",
  },
  vectorsOfAnOldSourceNot: {
    en: "vectors of an old source, not recomputed: {stale} chunks",
    ru: "векторы старого источника, не пересчитаны: фрагментов {stale}",
  },
  vectorIndexMissing: {
    en: "vector index missing",
    ru: "векторного индекса нет",
  },
  toRecomputeThemPressRecomputeVectors: {
    en: "to recompute them, press «Recompute vectors» on the admin page; until the page has it, set retrieval.reembed.recompute_stale to true (once: it turns itself off when those of current, visible records are recomputed)",
    ru: "чтобы пересчитать их, нажмите «Пересчитать векторы» на странице администратора; пока там этой кнопки нет, задайте retrieval.reembed.recompute_stale = true (один раз: настройка сама выключится, когда векторы нынешних видимых записей будут пересчитаны)",
  },
  ifItWasNotSetRetrieval: {
    en: "if it was not, set retrieval.reembed.adoption_seen to true to hide this line",
    ru: "если этого не было, задайте retrieval.reembed.adoption_seen = true, чтобы скрыть эту строку",
  },
  sinceUtc: {
    en: " since {replace} UTC",
    ru: " с {replace} UTC",
  },
  anUnknownNumberOfVectors: {
    en: "an unknown number of vectors",
    ru: "неизвестное число векторов",
  },
  theBackfillRecomputesThem: {
    en: "the backfill recomputes them",
    ru: "их пересчитает дозаполнение",
  },
  theyAreNotRecomputedAutomatically: {
    en: "they are not recomputed automatically: {LEVER}",
    ru: "автоматически они не пересчитываются: {LEVER}",
  },
  theVectorSourceOfChangedAddress: {
    en: "the vector source of {id} changed{at} (address, model, space or a recompute): {n} to recompute — search uses only vectors of the new source meanwhile, the other chunks are found by keyword; {value}",
    ru: "источник векторов {id} изменился{at} (адрес, модель, пространство или пересчёт): пересчитать {n} — пока поиск использует только векторы нового источника, остальные фрагменты находятся по словам; {value}",
  },
  vectorsOfStoredBeforeThisVersion: {
    en: "{value} vectors of {id} stored before this version were taken as made by its current embeddings connection; if that connection was changed before this upgrade without a recomputation, {LEVER}; {SEEN}",
    ru: "{value} векторов {id}, сохранённых до этой версии, приняты за сделанные нынешним подключением эмбеддера; если подключение меняли до этого обновления без пересчёта, {LEVER}; {SEEN}",
  },
  reEmbeddingStopped: {
    en: "re-embedding stopped — {text}",
    ru: "переподготовка остановлена — {text}",
  },
  reEmbeddingPaused: {
    en: "re-embedding paused — {text}",
    ru: "переподготовка приостановлена — {text}",
  },
  reEmbeddingSearchStaysOnUntil: {
    en: "re-embedding {value} → {id}{value2}; search stays on {value3} until the switch",
    ru: "переподготовка {value} → {id}{value2}; до переключения поиск остаётся на {value3}",
  },
  keywordOnlyForPartOfThe: {
    en: "keyword-only for part of the records: {counts}",
    ru: "часть записей находится только по словам: {counts}",
  },
  fillingVectorsOf: {
    en: "filling vectors of {id}: {counts}",
    ru: "заполнение векторов {id}: {counts}",
  },
  chunksHaveOnlyItsVectors: {
    en: "{chunks} chunks have only its vectors",
    ru: "фрагментов, у которых есть только его векторы: {chunks}",
  },
  thereIsNoSearchModel: {
    en: "there is no search model",
    ru: "модели поиска нет",
  },
  thePreviousModelIsKeptPast: {
    en: "the previous model {id} is kept past its retention: {value} and no switch confirmed leaving them keyword-only",
    ru: "прежняя модель {id} хранится дольше срока: {value}, и ни одно переключение не подтверждено, поэтому они находятся только по словам",
  },
  theSwitchToWaitsForAn: {
    en: "the switch to {id} waits for an administrator's confirmation: {left} chunks would stay keyword-only (not included or parked); the panel has no control for it yet",
    ru: "переключение на {id} ждёт подтверждения администратора: фрагментов, которые остались бы только по словам (не включены или отложены): {left}; в панели для этого пока нет кнопки",
  },
  recordWaits: {
    en: "record waits",
    ru: "запись ждёт",
  },
  recordsWait: {
    en: "records wait",
    ru: "записи ждут",
  },
  longForAClassMoveIndex: {
    en: "{heldLong} {value} long for a class move (index_held_long): not prepared for search until the move settles",
    ru: "{value} слишком долго окончания переноса класса (index_held_long), всего: {heldLong}; пока перенос не закончится, поиск по смыслу их не находит",
  },
  inputsCutToTheInputLimit: {
    en: "{truncated} inputs cut to the input limit of {id}",
    ru: "входных текстов, обрезанных до предела модели {id}: {truncated}",
  },
  freeSpaceNotCheckedProcessingRebuild: {
    en: "free space not checked (processing.rebuild_disk = skip)",
    ru: "свободное место не проверяется (processing.rebuild_disk = skip)",
  },
  freeSpaceNotCheckedTheGateway: {
    en: "free space not checked: the gateway guards no disk path (MEMORY_DISK_GUARD_PATHS is empty)",
    ru: "свободное место не проверяется: шлюз не охраняет ни одного пути диска (MEMORY_DISK_GUARD_PATHS пуст)",
  },
  noModel: {
    en: "no model",
    ru: "нет модели",
  },
  isTheSearchModelThePrevious: {
    en: "{value} is the search model; the previous model {id} is kept{until} (rollback possible)",
    ru: "{value} — модель поиска; прежняя модель {id} хранится{until} (возможен откат)",
  },
  noEmbeddingModelKeywordSearchOnly: {
    en: "no embedding model: keyword search only",
    ru: "модели поиска по смыслу нет: только поиск по словам",
  },
  noReEmbeddingInProgress: {
    en: "{id}: no re-embedding in progress",
    ru: "{id}: переподготовка не идёт",
  },
  theSchemaFilesOfThisRelease: {
    en: "the schema files of this release are not readable, the applied schema cannot be compared: {SCHEMA_UPGRADE_HINT}",
    ru: "файлы схемы этого выпуска не читаются, применённую схему сравнить нельзя: {SCHEMA_UPGRADE_HINT}",
  },
  theRecordOfTheAppliedSchema2: {
    en: "the record of the applied schema has no fingerprint: {SCHEMA_UPGRADE_HINT}",
    ru: "в записи о применённой схеме нет отпечатка: {SCHEMA_UPGRADE_HINT}",
  },
  appliedThisRelease: {
    en: "{SCHEMA_UPGRADE_HINT} (applied {applied}, this release {mine})",
    ru: "{SCHEMA_UPGRADE_HINT} (применена {applied}, этот выпуск {mine})",
  },
  schemaOfThisRelease: {
    en: "schema {mine} of this release{value}{value2}",
    ru: "схема {mine} этого выпуска{value}{value2}",
  },
  aiIsOffFullTextSearch: {
    en: "AI is off: full-text search only",
    ru: "ИИ выключен: только поиск по словам",
  },
  stubModeCannedAnswersNoModel: {
    en: "stub mode: canned answers, no model is called",
    ru: "режим заглушки: готовые ответы, модель не вызывается",
  },
  switchedOffModelsProviderIsNone: {
    en: "switched off (models.{role}_provider is none)",
    ru: "выключено (models.{role}_provider = none)",
  },
  anchorsInForceNotPinnedEvery: {
    en: "anchors in force: {keys} not pinned — every call is refused until the anchors are signed again",
    ru: "якоря в силе: не закреплено {keys} — каждый вызов отклоняется, пока якоря не подпишут заново",
  },
  notConfiguredRequiredByModelsHealth: {
    en: "not configured, required by models.health_strict: set {baseUrl} or {provider}",
    ru: "не настроено, а models.health_strict требует: задайте {baseUrl} или {provider}",
  },
  notConfigured: {
    en: "not configured",
    ru: "не настроено",
  },
  noRerankerModel: {
    en: "no reranker model",
    ru: "модели реранкера нет",
  },
  noEmbeddingsModel: {
    en: "no embeddings model",
    ru: "модели поиска по смыслу нет",
  },
  noAdapterForProviderYet: {
    en: "no {role} adapter for provider {provider} yet",
    ru: "для провайдера {provider} адаптера {role} пока нет",
  },
  theModelGatewayDoesNotServe: {
    en: "the model gateway does not serve {model}",
    ru: "шлюз моделей не обслуживает {model}",
  },
  mayReceiveNoRecordsAddThe: {
    en: "{endpoint} · {model} may receive no records: add the pair to models.allow_closed, or to models.allow_open for open records only",
    ru: "{endpoint} · {model} не получит записей: добавьте пару в models.allow_closed или, только для открытых записей, в models.allow_open",
  },
  noAnswer: {
    en: "no answer",
    ru: "нет ответа",
  },
  theModelGatewayDoesNotAnswer: {
    en: "the model gateway does not answer: {value}",
    ru: "шлюз моделей не отвечает: {value}",
  },
  openRecordsOnly: {
    en: ", open records only",
    ru: ", только открытые записи",
  },
  notAValidAddress: {
    en: "(not a valid address)",
    ru: "(не адрес)",
  },
  ofTodayUtc: {
    en: "{amount} of {daily} {currency} today (UTC)",
    ru: "{amount} из {daily} {currency} за сегодня (UTC)",
  },
  ofThisMonthUtc: {
    en: "{amount} of {monthly} {currency} this month (UTC)",
    ru: "{amount} из {monthly} {currency} за этот месяц (UTC)",
  },
  moneyBudgetTheLimitIsSpent: {
    en: "money budget: the {exhausted} limit is spent, {of}; model calls wait",
    ru: "денежный бюджет: предел {exhausted} исчерпан, {of}; вызовы модели ждут",
  },
  moneyBudgetNotEnforcedTheSpent: {
    en: "money budget: not enforced — the spent amount cannot be read from model_usage_daily, model calls are not stopped",
    ru: "денежный бюджет: не соблюдается — потраченную сумму не прочитать из model_usage_daily, вызовы модели не останавливаются",
  },
  moneyBudgetNotEnforcedTheUsage: {
    en: "money budget: not enforced — the usage table model_usage_daily is missing, model calls are not counted",
    ru: "денежный бюджет: не соблюдается — нет таблицы учёта model_usage_daily, вызовы модели не считаются",
  },
  moneyBudget: {
    en: "money budget: {of}",
    ru: "денежный бюджет: {of}",
  },
  noEndpoint: {
    en: "no endpoint",
    ru: "нет адреса",
  },
  closedDataMayGoTo: {
    en: "closed data may go to: {closedText}",
    ru: "закрытые данные могут уходить сюда: {closedText}",
  },
  rebuildTo: {
    en: " (rebuild to {pending})",
    ru: " (пересборка до {pending})",
  },
  noFullTextConfigurationIsApplied: {
    en: "{cls}: no full-text configuration is applied (retrieval_config has no row)",
    ru: "{cls}: настройка поиска по словам не применена (в retrieval_config нет строки)",
  },
  orMore: {
    en: "{MISSING_CAP} or more",
    ru: "{MISSING_CAP} и больше",
  },
  passagesHaveNoFullTextIndex: {
    en: "{cls}: {value} passages have no full-text index",
    ru: "{cls}: у отрывков нет индекса поиска по словам: {value}",
  },
  searchFtsConfigsNotApplied: {
    en: "{cls}: search.fts_configs not applied — {value}",
    ru: "{cls}: search.fts_configs не применена — {value}",
  },
  chatModel: {
    en: "chat model",
    ru: "модель чата",
  },
  embeddingModel: {
    en: "embedding model",
    ru: "модель поиска по смыслу",
  },
  overHttp: {
    en: "{label} over HTTP ({key})",
    ru: "{label} по HTTP ({key})",
  },
  modelGatewayOverHttpModelsGateway: {
    en: "model gateway over HTTP (models.gateway_base_url)",
    ru: "шлюз моделей по HTTP (models.gateway_base_url)",
  },
  embeddingModelOverHttpModelsEmbeddings: {
    en: "embedding model over HTTP (models.embeddings_b_base_url)",
    ru: "модель поиска по смыслу по HTTP (models.embeddings_b_base_url)",
  },
  documentConverterOverHttpIntegrationsConverter: {
    en: "document converter over HTTP (integrations.converter_url)",
    ru: "конвертер документов по HTTP (integrations.converter_url)",
  },
  eMailWithoutTlsSmtpSecurity: {
    en: "e-mail without TLS (smtp.security = none)",
    ru: "почта без TLS (smtp.security = none)",
  },
  directoryUsingStarttlsInsteadOfLdaps: {
    en: "directory using StartTLS instead of LDAPS (ldap.tls_mode)",
    ru: "каталог по StartTLS вместо LDAPS (ldap.tls_mode)",
  },
  unencryptedDirectoryConnectionLdapTlsMode: {
    en: "unencrypted directory connection (ldap.tls_mode = none)",
    ru: "подключение к каталогу без шифрования (ldap.tls_mode = none)",
  },
  gatewayHasNoHttpsOfIts: {
    en: "gateway has no HTTPS of its own (access.https_port, keys https.crt and https.key). In basic mode, TLS terminates at the shared proxy",
    ru: "у шлюза нет собственного HTTPS (access.https_port, ключи https.crt и https.key). В basic TLS заканчивается на общем прокси",
  },
  gatewayHttpsCertificateHasExpired: {
    en: "gateway HTTPS certificate has expired",
    ru: "сертификат HTTPS шлюза истёк",
  },
  gatewayHttpsCertificateExpiresInDays: {
    en: "gateway HTTPS certificate expires in {d} days.",
    ru: "сертификат HTTPS шлюза истекает через {d} дн.",
  },
  gatewayHttpsCertificateCouldNotBe: {
    en: "gateway HTTPS certificate could not be read",
    ru: "сертификат HTTPS шлюза не удалось прочитать",
  },
  connectionsWithoutTls: {
    en: "connections without TLS: {links}",
    ru: "подключения без TLS: {links}",
  },
  allGatewayConnectionsUseTls: {
    en: "all gateway connections use TLS",
    ru: "все подключения шлюза используют TLS",
  },
  secretsSourceNotChecked: {
    en: "secrets source not checked",
    ru: "источник секретов не проверен",
  },
  secretsModeFilesNotFromOwn: {
    en: "secrets mode files; not from own files yet: {legacy}",
    ru: "режим секретов — files; не из собственных файлов пока: {legacy}",
  },
  secretsModeFilesEveryKeyComes: {
    en: "secrets mode files: every key comes from its own file",
    ru: "режим секретов — files: каждый ключ берётся из своего файла",
  },
  legacyDerivationFromTheApplicationSecret: {
    en: "legacy derivation (from the application secret or a setting): {legacy}",
    ru: "прежний вывод (из секрета приложения или настройки): {legacy}",
  },
  everyKeyComesFromItsOwn: {
    en: "every key comes from its own file",
    ru: "каждый ключ берётся из своего файла",
  },
  vectorCount: {
    en: plural({ one: "{count} vector", other: "{count} vectors" }),
    ru: plural({ one: "{count} вектор", few: "{count} вектора", many: "{count} векторов", other: "{count} векторов" }),
  },
  vectorsOfStoredBeforeThisVersionCount: {
    en: plural({ one: "{count} vector of {id} stored before this version was taken as made by its current embeddings connection; if that connection was changed before this upgrade without a recomputation, {LEVER}; {SEEN}", other: "{count} vectors of {id} stored before this version were taken as made by its current embeddings connection; if that connection was changed before this upgrade without a recomputation, {LEVER}; {SEEN}" }),
    ru: plural({ one: "{count} вектор {id}, сохранённый до этой версии, принят за сделанный нынешним подключением эмбеддера; если подключение меняли до этого обновления без пересчёта, {LEVER}; {SEEN}", few: "{count} вектора {id}, сохранённых до этой версии, приняты за сделанные нынешним подключением эмбеддера; если подключение меняли до этого обновления без пересчёта, {LEVER}; {SEEN}", many: "{count} векторов {id}, сохранённых до этой версии, приняты за сделанные нынешним подключением эмбеддера; если подключение меняли до этого обновления без пересчёта, {LEVER}; {SEEN}", other: "{count} векторов {id}, сохранённых до этой версии, приняты за сделанные нынешним подключением эмбеддера; если подключение меняли до этого обновления без пересчёта, {LEVER}; {SEEN}" }),
  },
  theVectorsOfStoredBeforeThisVersion: {
    en: "the vectors of {id} stored before this version were taken as made by its current embeddings connection; if that connection was changed before this upgrade without a recomputation, {LEVER}; {SEEN}",
    ru: "векторы {id}, сохранённые до этой версии, приняты за сделанные нынешним подключением эмбеддера; если подключение меняли до этого обновления без пересчёта, {LEVER}; {SEEN}",
  },
  noModelInParentheses: {
    en: "(none)",
    ru: "(нет)",
  },
  keywordSearchOnly: {
    en: "keyword",
    ru: "поиске по словам",
  },
  countsSuffix: {
    en: ": {counts}",
    ru: ": {counts}",
  },
  parkedChunks: {
    en: "parked: {count}",
    ru: "отложено: {count}",
  },
  untilDate: {
    en: " until {date}",
    ru: " до {date}",
  },
  noFullTextConfiguration: {
    en: "none",
    ru: "нет",
  },
  commitSuffix: {
    en: ", commit {commit}",
    ru: ", коммит {commit}",
  },
  appliedSuffix: {
    en: ", applied {at}",
    ru: ", применена {at}",
  },
  t1Providers: {
    en: "T1 providers: {count}",
    ru: "поставщиков T1: {count}",
  },
  t1GateClosed: {
    en: "closed",
    ru: "закрыт",
  },
  unavailableSuffix: {
    en: "; unavailable: {list}",
    ru: "; недоступны: {list}",
  },
  refusedSettings: {
    en: "refused {keys}",
    ru: "отклонено: {keys}",
  },
  setSettingsSuffix: {
    en: "; set {keys}",
    ru: "; задайте: {keys}",
  },
  budgetDaily: {
    en: "daily",
    ru: "дневной",
  },
  budgetMonthly: {
    en: "monthly",
    ru: "месячный",
  },
  schemaUpgradeHint: {
    en: "the schema is from another release: run `setup upgrade`",
    ru: "схема от другого выпуска: выполните `setup upgrade`",
  },
  recordsWaitLongForAClassMove: {
    en: plural({ one: "{count} record waits long for a class move (index_held_long): not prepared for search until the move settles", other: "{count} records wait long for a class move (index_held_long): not prepared for search until the move settles" }),
    ru: plural({ one: "{count} запись долго ждёт переноса класса (index_held_long): для поиска не подготовлена, пока перенос не завершится", few: "{count} записи долго ждут переноса класса (index_held_long): для поиска не подготовлены, пока перенос не завершится", many: "{count} записей долго ждут переноса класса (index_held_long): для поиска не подготовлены, пока перенос не завершится", other: "{count} записей долго ждут переноса класса (index_held_long): для поиска не подготовлены, пока перенос не завершится" }),
  },
  proxyIsNotTrustedClientAddressesCount: {
    en: plural({ one: "Proxy is not trusted: client addresses are lost and every client shares the limits before the key. Requests for the public address arrive from {seen} — an address that is not in access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Add the proxy's address there and make the proxy send X-Forwarded-For with the client address.", other: "Proxy is not trusted: client addresses are lost and every client shares the limits before the key. Requests for the public address arrive from {seen} — addresses that are not in access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Add the proxy's address there and make the proxy send X-Forwarded-For with the client address." }),
    ru: plural({ one: "Прокси не доверенный: адреса клиентов теряются, и все клиенты делят пределы до ключа. Запросы к публичному адресу приходят с {seen} — адреса, которого нет в access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Добавьте адрес прокси туда и настройте прокси так, чтобы он передавал X-Forwarded-For с адресом клиента.", few: "Прокси не доверенный: адреса клиентов теряются, и все клиенты делят пределы до ключа. Запросы к публичному адресу приходят с {seen} — адресов, которых нет в access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Добавьте адрес прокси туда и настройте прокси так, чтобы он передавал X-Forwarded-For с адресом клиента.", many: "Прокси не доверенный: адреса клиентов теряются, и все клиенты делят пределы до ключа. Запросы к публичному адресу приходят с {seen} — адресов, которых нет в access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Добавьте адрес прокси туда и настройте прокси так, чтобы он передавал X-Forwarded-For с адресом клиента.", other: "Прокси не доверенный: адреса клиентов теряются, и все клиенты делят пределы до ключа. Запросы к публичному адресу приходят с {seen} — адресов, которых нет в access.trusted_proxies / MEMORY_TRUSTED_PROXIES. Добавьте адрес прокси туда и настройте прокси так, чтобы он передавал X-Forwarded-For с адресом клиента." }),
  },
  notIncludedChunksCount: {
    en: plural({ one: "not included: {count} chunk", other: "not included: {count} chunks" }),
    ru: plural({ one: "не включён: {count} фрагмент", few: "не включено: {count} фрагмента", many: "не включено: {count} фрагментов", other: "не включено: {count} фрагментов" }),
  },
  waitingForAClassMoveChunksCount: {
    en: plural({ one: "waiting for a class move: {count} chunk", other: "waiting for a class move: {count} chunks" }),
    ru: plural({ one: "ждёт переноса класса: {count} фрагмент", few: "ждут переноса класса: {count} фрагмента", many: "ждут переноса класса: {count} фрагментов", other: "ждут переноса класса: {count} фрагментов" }),
  },
  vectorsOfAnOldSourceNotCount: {
    en: plural({ one: "vectors of an old source, not recomputed: {count} chunk", other: "vectors of an old source, not recomputed: {count} chunks" }),
    ru: plural({ one: "векторы старого источника, не пересчитаны: {count} фрагмент", few: "векторы старого источника, не пересчитаны: {count} фрагмента", many: "векторы старого источника, не пересчитаны: {count} фрагментов", other: "векторы старого источника, не пересчитаны: {count} фрагментов" }),
  },
  chunksHaveOnlyItsVectorsCount: {
    en: plural({ one: "{count} chunk has only its vectors", other: "{count} chunks have only its vectors" }),
    ru: plural({ one: "у {count} фрагмента есть только его векторы", few: "у {count} фрагментов есть только его векторы", many: "у {count} фрагментов есть только его векторы", other: "у {count} фрагментов есть только его векторы" }),
  },
  theSwitchToWaitsForAnCount: {
    en: plural({ one: "the switch to {id} waits for an administrator's confirmation: {count} chunk would stay keyword-only (not included or parked); the panel has no control for it yet", other: "the switch to {id} waits for an administrator's confirmation: {count} chunks would stay keyword-only (not included or parked); the panel has no control for it yet" }),
    ru: plural({ one: "переключение на {id} ждёт подтверждения администратора: {count} фрагмент останется только по словам (не включён или отложен); в панели для этого пока нет кнопки", few: "переключение на {id} ждёт подтверждения администратора: {count} фрагмента останутся только по словам (не включён или отложен); в панели для этого пока нет кнопки", many: "переключение на {id} ждёт подтверждения администратора: {count} фрагментов останутся только по словам (не включён или отложен); в панели для этого пока нет кнопки", other: "переключение на {id} ждёт подтверждения администратора: {count} фрагментов останутся только по словам (не включён или отложен); в панели для этого пока нет кнопки" }),
  },
  inputsCutToTheInputLimitCount: {
    en: plural({ one: "{count} input cut to the input limit of {id}", other: "{count} inputs cut to the input limit of {id}" }),
    ru: plural({ one: "{count} входной текст обрезан до предела ввода {id}", few: "{count} входных текста обрезаны до предела ввода {id}", many: "{count} входных текстов обрезаны до предела ввода {id}", other: "{count} входных текстов обрезаны до предела ввода {id}" }),
  },
  gatewayHttpsCertificateExpiresInDaysCount: {
    en: plural({ one: "gateway HTTPS certificate expires in {count} day.", other: "gateway HTTPS certificate expires in {count} days." }),
    ru: plural({ one: "сертификат HTTPS шлюза истекает через {count} день.", few: "сертификат HTTPS шлюза истекает через {count} дня.", many: "сертификат HTTPS шлюза истекает через {count} дней.", other: "сертификат HTTPS шлюза истекает через {count} дней." }),
  },
  /** The data class open where a check names it (“open: english”). */
  classOpen: {
    en: "open",
    ru: "открытый",
  },
  /** The data class closed where a check names it. */
  classClosed: {
    en: "closed",
    ru: "закрытый",
  },
  /** The reranker role in the links without TLS (as chatModel, embeddingModel). */
  rerankerModel: {
    en: "reranker",
    ru: "модель реранкера",
  },
  /** The embedder check while no model is active: {notes} — the stored notes of the worker's last reconciliation, as written. */
  keywordOnlyNotes: {
    en: "keyword-only: {notes}",
    ru: "только поиск по словам: {notes}",
  },
  /** External_channel in the internet profile without MEMORY_PUBLIC_URL. */
  localOnlyNote: {
    en: "Local only: MEMORY_PUBLIC_URL is not set; every request on the main listener is external unless it comes from loopback.",
    ru: "Только локально: MEMORY_PUBLIC_URL не задан; каждый запрос к основному слушателю считается внешним, если он не пришёл с loopback.",
  },
  /** Oauth, agent_auth.mode = off. */
  agentSignInOff: {
    en: "agent sign-in in the browser is off (agent_auth.mode = off): personal keys only",
    ru: "вход агентов через браузер выключен (agent_auth.mode = off): только личные ключи",
  },
  /** Disk_guard without MEMORY_DISK_GUARD_PATHS. */
  diskGuardNotConfigured: {
    en: "the disk space guard is not configured: MEMORY_DISK_GUARD_PATHS is empty. The memory will keep accepting files if the disk fills up",
    ru: "охрана свободного места на диске не настроена: MEMORY_DISK_GUARD_PATHS пуст. Память продолжит принимать файлы, даже если диск заполнится",
  },
  /** Disk_guard, one path: {n} — its number, {state} — diskFree, diskPathInvalid or diskPathUnreadable; paths joined by “; ”. */
  diskPath: {
    en: "path {n}: {state}",
    ru: "путь {n}: {state}",
  },
  /** {percent} — whole percent of free space. */
  diskFree: {
    en: "{percent} % free",
    ru: "свободно {percent} %",
  },
  /** A path that does not start with “/”. */
  diskPathInvalid: {
    en: "invalid (path must start with “/”)",
    ru: "неверный (путь должен начинаться с «/»)",
  },
  /** Statfs did not answer for the path. */
  diskPathUnreadable: {
    en: "could not read",
    ru: "не удалось прочитать",
  },
  /** Disk_guard, uploads stopped: {why} — one of the three below, {paths} — diskPath of every path. */
  diskBlocked: {
    en: "file uploads are blocked — {why}; reading and search still work ({paths})",
    ru: "загрузка файлов остановлена — {why}; чтение и поиск работают ({paths})",
  },
  /** Why: a path is invalid. */
  diskWhyInvalid: {
    en: "path in MEMORY_DISK_GUARD_PATHS is invalid",
    ru: "путь в MEMORY_DISK_GUARD_PATHS неверен",
  },
  /** Why: a path could not be read. */
  diskWhyUnreadable: {
    en: "could not read the path",
    ru: "не удалось прочитать путь",
  },
  /** Why: {percent} — the floor of free space. */
  diskWhyLow: {
    en: "less than {percent} % free",
    ru: "свободно меньше {percent} %",
  },
  /** The `calls` listener of the gateway (edge-calls/state.ts): not opened. */
  callsLaneOff: {
    en: "calls from outside: not configured",
    ru: "вызовы извне: не настроены",
  },
  /** The `calls` listener of the gateway is open on a unix socket and holds the token verifier. */
  callsLaneOn: {
    en: "calls from outside: the socket is open for the executor",
    ru: "вызовы извне: сокет открыт для исполнителя",
  },
});
