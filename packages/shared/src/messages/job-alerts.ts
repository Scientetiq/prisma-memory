// Summaries of the alerts the background jobs and the shared code (anchors) raise (admin_alerts.summary): stored when
// raised and shown later on the "Alerts" page, so they render in the installation language (trInstance). Partition
// names, codes, receivers and service names in the placeholders stay as written. Entries whose ru equals en are not
// translated yet.
import { plural } from "@memory/i18n";
import { defineMessages } from "./define.ts";

export const JOB_ALERT = defineMessages("shared.job-alerts", {
  auditReconcileMismatch: {
    en: "Audit log reconciliation for {day}: {inDb} in the database, {sent} sent. Missing events will be resent",
    ru: "Сверка журнала аудита за {day}: в базе {inDb}, отправлено {sent}. Недостающие события будут отправлены повторно",
  },
  archiveWaiting: {
    en: plural({ one: "{count} audit log month older than the retention has waited more than {days} days for the archive: the oldest, {partition}, since {since}; {why}", other: "{count} audit log months older than the retention have waited more than {days} days for the archive: the oldest, {partition}, since {since}; {why}" }),
    ru: plural({ one: "{count} месяц журнала аудита старше срока хранения ждёт архива дольше {days} дн.: самый старый, {partition}, с {since}; {why}", few: "{count} месяца журнала аудита старше срока хранения ждут архива дольше {days} дн.: самый старый, {partition}, с {since}; {why}", many: "{count} месяцев журнала аудита старше срока хранения ждут архива дольше {days} дн.: самый старый, {partition}, с {since}; {why}", other: "{count} месяца журнала аудита старше срока хранения ждут архива дольше {days} дн.: самый старый, {partition}, с {since}; {why}" }),
  },
  archiveHoldWindow: {
    en: "the drop waits for the night window",
    ru: "удаление ждёт ночного окна",
  },
  archiveHoldShipCursor: {
    en: "the drop waits for audit shipping to pass the month",
    ru: "удаление ждёт, пока отправка аудита пройдёт этот месяц",
  },
  archiveHoldHistoryCursor: {
    en: "the drop waits for the running \"send history\" of audit shipping",
    ru: "удаление ждёт завершения идущей «отправки истории» аудита",
  },
  archiveHoldLockTimeout: {
    en: "the drop could not take the lock of the audit log",
    ru: "удалению не удалось получить блокировку журнала аудита",
  },
  archiveHoldLockConflict: {
    en: "the drop met a lock conflict",
    ru: "удаление столкнулось с конфликтом блокировок",
  },
  archiveHoldNoStorage: {
    en: "the storage for closed data is not configured",
    ru: "хранилище закрытых данных не настроено",
  },
  archiveHoldFacts: {
    en: "facts of the month could not be copied to the control database",
    ru: "факты месяца не удалось скопировать в управляющую базу",
  },
  archiveLastFailed: {
    en: "the last attempt failed ({error})",
    ru: "последняя попытка не удалась ({error})",
  },
  archiveStatusIs: {
    en: "its archive is {status}",
    ru: "его архив в состоянии {status}",
  },
  archiveNotExported: {
    en: "it is not exported yet",
    ru: "он ещё не экспортирован",
  },
  archiveFailed: {
    en: "The audit archive of {partition} failed ({error}); the month stays in the audit log and is exported again later",
    ru: "Архив аудита за {partition} не удался ({error}); месяц остаётся в журнале аудита и будет экспортирован позже",
  },
  auditWritesFailed: {
    en: "Audit log writes failed: {count} event(s) waited in the audit outbox ({source}); they are moved when the log answers",
    ru: "Записи в журнал аудита не удались: событий, ждавших в исходящей очереди аудита ({source}), — {count}; они будут перенесены, когда журнал ответит",
  },
  auditJournalConflict: {
    en: "The audit log already held a row under the id and replay time of {count} waiting event(s) that could not be confirmed as the event (journal_conflict); the events were not dropped: they were stored under a new time or stay in audit_outbox marked rejected. Check who writes to audit_events",
    ru: "В журнале аудита уже была строка с идентификатором и временем повтора у {count} ожидавших событий, и подтвердить, что это то же событие, не удалось (journal_conflict); события не потеряны: они сохранены с новым временем либо остаются в audit_outbox с пометкой rejected. Проверьте, кто пишет в audit_events",
  },
  auditOutboxRefused: {
    en: "The audit log refused {count} event(s) from the audit outbox ({code}); they stay in audit_outbox marked rejected",
    ru: "Журнал аудита отклонил события из исходящей очереди аудита: {count} ({code}); они остаются в audit_outbox с пометкой rejected",
  },
  auditShipFailed: {
    en: "The audit log has not been sent for {minutes} min. Receiver {sink}, code {code}",
    ru: "Журнал аудита не отправляется уже {minutes} мин. Получатель {sink}, код {code}",
  },
  auditShipLag: {
    en: "Audit log delivery is {minutes} min behind. Receiver {sink}",
    ru: "Доставка журнала аудита отстаёт на {minutes} мин. Получатель {sink}",
  },
  instanceExportStarted: {
    en: "Memory export started by a server job (the whole instance or one space): records of both classes are being written to a file on the server",
    ru: "Серверная задача начала экспорт памяти (всей установки или одного пространства): записи обоих классов записываются в файл на сервере",
  },
  mailOnHold: {
    en: "Mail is on hold: {what} ({code}). Letters wait in the queue ({held} in this pass); next try in {minutes} min, at once after new mail settings or a successful test letter",
    ru: "Почта приостановлена: {what} ({code}). Письма ждут в очереди (в этом проходе — {held}); следующая попытка через {minutes} мин, сразу после новых настроек почты или успешного тестового письма",
  },
  mailLoginRefused: {
    en: "the mail server refused the login of the mail account",
    ru: "почтовый сервер отклонил вход учётной записи почты",
  },
  mailNoEncryption: {
    en: "encryption with the mail server (STARTTLS or TLS) was not established",
    ru: "шифрование соединения с почтовым сервером (STARTTLS или TLS) не установлено",
  },
  readOnBehalfOfMany: {
    en: "Service “{service}” read on behalf of {people} different people in one day (threshold {limit})",
    ru: "Служба «{service}» за сутки читала от имени {people} разных людей (порог {limit})",
  },
  pinMismatch: {
    en: "Anchor pins do not match the database settings. Treating {count} keys as unset",
    ru: "Закрепления якорей не совпадают с настройками в базе данных. Ключей, считающихся незаданными: {count}",
  },
  floorButton: {
    en: "Only “Enable advanced” under “Readiness” changes the mode in the database. It revokes the agents’ system key and active sessions",
    ru: "Режим в базе данных меняет только кнопка «Включить advanced» в «Готовности». Она отзывает системный ключ агентов и действующие сессии",
  },
  floorMismatchDatabase: {
    en: "The database is in basic mode and the signed internal anchors require advanced, so advanced is in effect. {button} — add the advanced security floor to the anchors after using the button",
    ru: "База данных в режиме basic, а подписанные внутренние якоря требуют advanced, поэтому действует advanced. {button} — после нажатия кнопки добавьте в якоря нижнюю планку безопасности advanced",
  },
  innerRowMismatch: {
    en: "Internal anchor row {serial} differs from the signed document. The workers did not confirm it, so it cannot remove the security floor. It was written outside the gateway loader. Check who wrote to the database",
    ru: "Строка внутренних якорей {serial} отличается от подписанного документа. Рабочие процессы её не подтвердили, поэтому она не может снять нижнюю планку безопасности. Её записали в обход загрузчика шлюза. Проверьте, кто писал в базу данных",
  },
  edgeAnchorsRejected: {
    en: "The gateway rejected the edge anchors in its directory ({code}). Their MFA minimum was not applied, so the previous row is still in effect",
    ru: "Шлюз отклонил якоря ребра в своём каталоге ({code}). Их минимум по MFA не применён, поэтому действует прежняя строка",
  },
  edgeAnchorsAppliedMode: {
    en: "Edge trust anchors applied, serial {serial} (minimum second-factor mode: {mode})",
    ru: "Якоря доверия ребра применены, серийный номер {serial} (минимальный режим второго фактора: {mode})",
  },
  anchorsKindInner: {
    en: "inner",
    ru: "внутренний",
  },
  anchorsKindEdge: {
    en: "edge",
    ru: "ребро",
  },
  anchorsSerialTaken: {
    en: "Serial {serial} for the {kind} anchors already belongs to a different document in the database with a different sha256. The document was not applied and the previous anchors remain in effect. Check who wrote to the database, then use a new 2-of-3 document with a higher serial",
    ru: "Серийный номер {serial} якорей типа «{kind}» уже принадлежит другому документу в базе данных с другим sha256. Документ не применён, прежние якоря остаются в силе. Проверьте, кто писал в базу данных, затем используйте новый документ 2 из 3 с большим серийным номером",
  },
  anchorsRowDiffers: {
    en: "The {kind} anchor row with serial {serial} in the database differs from the signed document: after a security mode rollback, a new 2-of-3 document or the anchors-disabled marker is needed",
    ru: "Строка якорей типа «{kind}» с серийным номером {serial} в базе данных отличается от подписанного документа: после отката режима безопасности нужен новый документ 2 из 3 или метка отключения якорей",
  },
  anchorsApplied: {
    en: "Trust anchors applied: {kind}, serial {serial}",
    ru: "Якоря доверия применены: тип «{kind}», серийный номер {serial}",
  },
  policyMismatch: {
    en: "The settings policy file does not match the anchors. Settings changes are blocked until the anchors are signed again",
    ru: "Файл политики настроек не соответствует якорям. Изменение настроек заблокировано, пока якоря не подписаны заново",
  },
  anchorsRetired: {
    en: "The internal anchor retirement document was applied, serial {serial}. The internal anchors are retired. Legacy behavior applies with no security floor",
    ru: "Применён документ о выводе внутренних якорей из действия, серийный номер {serial}. Внутренние якоря выведены. Действует прежнее поведение без пола безопасности",
  },
  edgeAnchorsApplied: {
    en: "Edge trust anchors applied, serial {serial}",
    ru: "Якоря доверия ребра применены, серийный номер {serial}",
  },
  anchorsDisabled: {
    en: "Trust anchors disabled by the {file} marker (last serial {serial}). Legacy behavior applies and pins are inactive",
    ru: "Якоря доверия отключены меткой {file} (последний серийный номер {serial}). Действует прежнее поведение, закрепления не действуют",
  },
  anchorsRejected: {
    en: "The new trust anchors were rejected ({reason}). The previous anchors remain in effect",
    ru: "Новые якоря доверия отклонены ({reason}). Прежние якоря остаются в силе",
  },
  modeWatchReadFailed: {
    en: "The security mode monitor could not read these values from the database: {list}. It applied the stricter mode and will check again in an hour",
    ru: "Монитор режима безопасности не смог прочитать из базы данных эти значения: {list}. Он применил более строгий режим и проверит снова через час",
  },
  downgradePendingSigned: {
    en: "A request to return to basic is pending (signed): it can be applied no earlier than {at} UTC. Cancel it if you did not request it",
    ru: "Ожидает запрос на возврат в basic (подписан): применить его можно не раньше {at} UTC. Отмените его, если вы его не запрашивали",
  },
  downgradePendingUnsigned: {
    en: "A request to return to basic is pending a signature: it can be applied no earlier than {at} UTC. Cancel it if you did not request it",
    ru: "Запрос на возврат в basic ждёт подписи: применить его можно не раньше {at} UTC. Отмените его, если вы его не запрашивали",
  },
  floorMismatchSetting: {
    en: "The database shows basic, but the signed internal anchors require advanced. The active mode is advanced. {button} — check who changed the mode outside the normal procedure and how",
    ru: "В базе данных указан basic, но подписанные внутренние якоря требуют advanced. Действующий режим — advanced. {button} — выясните, кто и как изменил режим в обход обычной процедуры",
  },
  floorMismatchSql: {
    en: "The signed internal anchors require advanced, but the database shows a basic floor. The anchor row is missing or has lost its floor. The active mode is advanced. {button}",
    ru: "Подписанные внутренние якоря требуют advanced, но в базе данных указана нижняя планка basic. Строка якорей отсутствует или потеряла нижнюю планку. Действующий режим — advanced. {button}",
  },
  adminsShort: {
    en: "In advanced mode, fewer than two memory administrators have keys ({count}). No one can sign the return to basic",
    ru: "В режиме advanced ключи есть менее чем у двух администраторов памяти ({count}). Подписать возврат в basic некому",
  },
  completionPendingSinceUnknown: {
    en: "The active mode is advanced and “Completion” is pending: {missing}. Could not read when the mode was enabled",
    ru: "Действует режим advanced, «Завершение» не выполнено: {missing}. Не удалось прочитать, когда режим был включён",
  },
  completionPendingDays: {
    en: "The memory switched to advanced mode {days} days ago and “Completion” is pending: {missing}",
    ru: "Память перешла в режим advanced {days} дн. назад, «Завершение» не выполнено: {missing}",
  },
  serviceSilent: {
    en: "Service {service} is unresponsive: last heartbeat {minutes} min ago",
    ru: "Служба «{service}» не отвечает: последний сигнал {minutes} мин назад",
  },
  serviceCertExpires: {
    en: "Certificate for service {service} expires in {days} days.",
    ru: "Сертификат службы «{service}» истекает через {days} дн.",
  },
  trustRootChanged: {
    en: "The anchor trust root changed for {service}: {before}… → {after}…",
    ru: "Корень доверия якорей изменился для службы «{service}»: {before}… → {after}…",
  },
  bridgeCertNotPresented: {
    en: "A bridge client certificate mismatch was reported for {service}. Check the running service",
    ru: "Для службы «{service}» сообщено о несовпадении клиентского сертификата моста. Проверьте работающую службу",
  },
  certDateUnreadable: {
    en: "The expiration date for certificate {label} can no longer be read ({word}). Last known date: {date}",
    ru: "Срок действия сертификата {label} больше не удаётся прочитать ({word}). Последняя известная дата: {date}",
  },
  certDateNotRead: {
    en: "No usable expiration date for certificate {label} after the waiting period{why}",
    ru: "После времени ожидания нет пригодного срока действия сертификата {label}{why}",
  },
  certWhyNoRootsRow: {
    en: ": no usable expiration date for this root",
    ru: ": нет пригодных данных о сроке действия этого корневого сертификата",
  },
  certWhyNoFile: {
    en: ": no file was reported",
    ru: ": о файле не сообщалось",
  },
  certExpires: {
    en: "Certificate {label} expires in {days} days (level {step}){pre}",
    ru: "Сертификат {label} истекает через {days} дн. (уровень {step}){pre}",
  },
  certDateFromFile: {
    en: " — expiration date from the file, not yet confirmed by the running service",
    ru: " — срок действия взят из файла, работающая служба его ещё не подтвердила",
  },
  certStillPrevious: {
    en: "Certificate {label}: a mismatch was reported. Check the installed certificate and the one in use",
    ru: "Сертификат {label}: сообщено о несовпадении. Проверьте установленный и используемый сертификаты",
  },
  certNotYetVerifiable: {
    en: "Certificate {label}: the reported file date has no confirmation",
    ru: "Сертификат {label}: срок действия из файла не подтверждён",
  },
  edgeCertsUnconfirmed: {
    en: "Edge certificate confirmation is incomplete or outdated. Last check: {at}",
    ru: "Подтверждение сертификатов ребра неполное или устарело. Последняя проверка: {at}",
  },
  edgeCertsUnread: {
    en: "No usable edge certificate expiration dates were available after the 24-hour wait",
    ru: "За 24 часа ожидания не появилось пригодных данных о сроках действия сертификатов ребра",
  },
  logpumpSilent: {
    en: "The edge kernel log processor (edge-logpump) has been unresponsive for {minutes} min. Outbound network attempts from the edge are not currently visible",
    ru: "Обработчик журнала ядра ребра (edge-logpump) не отвечает уже {minutes} мин. Попытки исходящих сетевых соединений с ребра сейчас не видны",
  },
  mfaModeChanged: {
    en: "Second-factor mode for external sign-in: {from} → {to}",
    ru: "Режим второго фактора для внешнего входа: {from} → {to}",
  },
  manyNewConnections: {
    en: "A person made {count} new external connections in one day (threshold {limit})",
    ru: "Человек сделал {count} новых внешних подключений за сутки (порог {limit})",
  },
  newNetworkConnection: {
    en: "External connection came from a new network {prefix}",
    ru: "Внешнее подключение пришло из новой сети {prefix}",
  },
  anchorsRejectedAtStart: {
    en: "Trust anchors rejected at startup ({reason}). Process {process} will not start",
    ru: "Якоря доверия отклонены при запуске ({reason}). Процесс {process} не запустится",
  },
});
