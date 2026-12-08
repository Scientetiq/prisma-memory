// Texts of converter-admin.ts that people read in the admin panel or the workplace: check details, states and refusals. Rendered in the
// reader's language when shown (stored texts: in the installation language). Setting keys, codes and commands stay as
// written. Entries whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const CONV = defineMessages("gateway.converter-admin", {
  theConverterIsNotConfiguredIn: {
    en: "The converter is not configured: memory accepts text and Markdown. PDF and office files need a document converter service of the kind this release supports, which is not publicly available in this release. If you have one, provide its address, account and password in “Settings”, under integrations.",
    ru: "Конвертер не настроен: память принимает текст и Markdown. Для PDF и офисных файлов нужен сервис-конвертер документов того вида, который поддерживает этот выпуск; в открытом доступе такого сервиса в этом выпуске нет. Если он у вас есть, укажите его адрес, учётную запись и пароль в «Настройках», в разделе интеграций.",
  },
  theConverterAccountChangedTheNew: {
    en: "The converter account changed. The new account cannot see documents sent by the old one, so new copies are not created. If the change was intentional, select “account changed intentionally” and choose “Check connection” to resend the documents.",
    ru: "Учётная запись у конвертера сменилась. Новая учётная запись не видит документы, отправленные прежней, поэтому новые копии не создаются. Если смена намеренная, отметьте «учётная запись сменена намеренно» и нажмите «Проверить подключение» — документы отправятся заново.",
  },
  theConverterIsNotConfiguredEnter: {
    en: "The converter is not configured. Enter its address, account and password in “Settings” and choose “Check connection”.",
    ru: "Конвертер не настроен. Введите его адрес, учётную запись и пароль в «Настройках» и нажмите «Проверить подключение».",
  },
  theConverterDeniedAccessToThe: {
    en: "The converter denied access to the memory’s account. Check the login and password in “Settings” and choose “Check connection”. Documents are waiting.",
    ru: "Конвертер не пустил учётную запись памяти. Проверьте логин и пароль в «Настройках» и нажмите «Проверить подключение». Документы ждут.",
  },
  signInsAreBlockedUntil: {
    en: " — sign-ins are blocked until {hhmm}",
    ru: " — входы заблокированы до {hhmm}",
  },
  theConverterTemporarilyLockedTheMemory: {
    en: "The converter temporarily locked the memory’s account after failed sign-ins{value}. Documents are waiting.",
    ru: "Конвертер временно заблокировал учётную запись памяти после неудачных входов{value}. Документы ждут.",
  },
  theConverterWasNotRespondingWe: {
    en: "The converter was not responding. We are checking whether it responds now. Documents are waiting and will resume automatically.",
    ru: "Конвертер не отвечал. Проверяем, отвечает ли он сейчас. Документы ждут и продолжатся сами.",
  },
  nextCheckAt: {
    en: "; next check at {hhmm}",
    ru: "; следующая проверка в {hhmm}",
  },
  theConverterHasNotRespondedDocuments: {
    en: "The converter has not responded{value}. Documents are waiting and will resume automatically{value2}.",
    ru: "Конвертер не отвечает{value}. Документы ждут и продолжатся сами{value2}.",
  },
  anAdministratorPausedAllConversionSelect: {
    en: "An administrator paused all conversion. Select “Resume” to continue.",
    ru: "Администратор приостановил всю конвертацию. Чтобы продолжить, нажмите «Возобновить».",
  },
  anAdministratorPausedNewDocumentsDocuments: {
    en: "An administrator paused new documents. Documents already sent to the converter will finish processing. Select “Resume” to lift the pause.",
    ru: "Администратор приостановил новые документы. Документы, уже отправленные конвертеру, дообработаются. Чтобы снять паузу, нажмите «Возобновить».",
  },
  newDocumentsArePausedBecauseThe: {
    en: "New documents are paused because the converter returned unexpected responses several times in a row. It may have been updated. Documents already sent will finish processing. Check the converter and select “Resume”.",
    ru: "Новые документы приостановлены: конвертер несколько раз подряд дал неожиданные ответы. Возможно, его обновили. Уже отправленные документы дообработаются. Проверьте конвертер и нажмите «Возобновить».",
  },
  newDocumentsArePausedBecauseThe2: {
    en: "New documents are paused because the converter has returned no results for more than 3 hours. Select “Resume” to lift the pause for 3 hours.",
    ru: "Новые документы приостановлены: конвертер больше 3 часов не отдаёт результатов. Нажмите «Возобновить», чтобы снять паузу на 3 часа.",
  },
  runningAgainTheConverterIsResponding: {
    en: "Running again. The converter is responding and will receive documents one at a time until the first is ready.",
    ru: "Работа возобновлена. Конвертер отвечает и будет получать документы по одному, пока не будет готов первый.",
  },
  theDocumentConverterIsNotConfigured: {
    en: "the document converter is not configured",
    ru: "конвертер документов не настроен",
  },
  theConverterAccountChangedAndNeeds: {
    en: "the converter account changed and needs administrator confirmation (“Processing”, “Check connection”){waitTail}",
    ru: "учётная запись у конвертера сменилась, нужно подтверждение администратора («Обработка», «Проверить подключение»){waitTail}",
  },
  theConverterDeniedAccessToThe2: {
    en: "the converter denied access to the memory’s account. Check the settings and select “Check connection”{waitTail}",
    ru: "конвертер не пустил учётную запись памяти. Проверьте настройки и нажмите «Проверить подключение»{waitTail}",
  },
  theConverterLockedTheMemoryS: {
    en: "the converter locked the memory’s account{value}{waitTail}",
    ru: "конвертер заблокировал учётную запись памяти{value}{waitTail}",
  },
  newDocumentsAreOnHoldBecause: {
    en: "new documents are on hold because the converter returned an unexpected response. Check it and select “Resume”{waitTail}",
    ru: "новые документы приостановлены: конвертер дал неожиданный ответ. Проверьте его и нажмите «Возобновить»{waitTail}",
  },
  theConverterHasBeenUnresponsiveFor: {
    en: "the converter has been unresponsive for more than {GATE_ALERT_AFTER_HOURS} hours (since {hhmm}){waitTail}",
    ru: "конвертер не отвечает больше {GATE_ALERT_AFTER_HOURS} ч (с {hhmm}){waitTail}",
  },
  aDocumentHasBeenWaitingFor: {
    en: "a document has been waiting for the converter for more than a day{waitTail}",
    ru: "документ ждёт конвертер больше суток{waitTail}",
  },
  theDocumentConverterIsNotConfigured2: {
    en: "the document converter is not configured{waitTail}",
    ru: "конвертер документов не настроен{waitTail}",
  },
  theConverterHasBeenUnresponsiveDocuments: {
    en: "the converter has been unresponsive{value}. Documents are waiting{waitTail}",
    ru: "конвертер не отвечает{value}. Документы ждут{waitTail}",
  },
  aDocumentHasBeenWaitingFor2: {
    en: "a document has been waiting for the converter for more than {CONVERTER_WAIT_WARN_HOURS} hours{waitTail}",
    ru: "документ ждёт конвертер больше {CONVERTER_WAIT_WARN_HOURS} ч{waitTail}",
  },
  theConverterHasReturnedNoResults: {
    en: "the converter has returned no results for more than {value} hours{waitTail}",
    ru: "конвертер больше {value} ч не отдаёт результатов{waitTail}",
  },
  documentsAcceptedByTheConverterBut: {
    en: "documents accepted by the converter but waiting too long to start: {suspect}{waitTail}",
    ru: "документы приняты конвертером, но слишком долго не начинаются: {suspect}{waitTail}",
  },
  anAdministratorPausedConversion: {
    en: "an administrator paused conversion",
    ru: "администратор приостановил конвертацию",
  },
  anAdministratorPausedNewDocuments: {
    en: "an administrator paused new documents",
    ru: "администратор приостановил новые документы",
  },
  runningWaiting: {
    en: "running; waiting: {waiting}",
    ru: "работает; ждут: {waiting}",
  },
  theRequestBodyIsNotJson: {
    en: "The request body is not JSON",
    ru: "Тело запроса — не JSON",
  },
  theRequestBodyMustBeA: {
    en: "The request body must be a JSON object",
    ru: "Тело запроса должно быть объектом JSON",
  },
  theDatabaseDoesNotContainProcessing: {
    en: "The database does not contain processing.converter_holds",
    ru: "В базе нет processing.converter_holds",
  },
  liveOr: {
    en: "live: 0 or 1",
    ru: "live: 0 или 1",
  },
  scopeNewNewDocumentsWaitAnd: {
    en: "scope: new (new documents wait, and sent documents finish) or all (all processing stops)",
    ru: "scope: new (новые документы ждут, отправленные дообрабатываются) или all (вся обработка останавливается)",
  },
  recordIdRecordUuid: {
    en: "record_id: record UUID",
    ru: "record_id: UUID записи",
  },
  confirmNewPrincipalTrueOrFalse: {
    en: "confirm_new_principal: true or false",
    ru: "confirm_new_principal: true или false",
  },
  theDocumentConverterIsNotConfigured3: {
    en: "The document converter is not configured. Set integrations.converter_url",
    ru: "Конвертер документов не настроен. Задайте integrations.converter_url",
  },
  sinceTime: {
    en: " since {hhmm}",
    ru: " с {hhmm}",
  },
  untilTime: {
    en: " until {hhmm}",
    ru: " до {hhmm}",
  },
  waitingSuffix: {
    en: "; waiting: {waiting}",
    ru: "; ждут: {waiting}",
  },
  runningSentence: {
    en: "Running.",
    ru: "Работает.",
  },
  runningWord: {
    en: "running",
    ru: "работает",
  },
  /** Titles of the kinds of waiting at the converter (the Unprocessed page). */
  waitKind_queue: {
    en: "queued",
    ru: "в очереди",
  },
  waitKind_at_converter: {
    en: "at the converter",
    ru: "у конвертера",
  },
  waitKind_doc_error: {
    en: "the converter has not returned the result for this document yet",
    ru: "конвертер ещё не вернул результат по этому документу",
  },
  waitKind_unavailable: {
    en: "converter unavailable",
    ru: "конвертер недоступен",
  },
  waitKind_config: {
    en: "the converter denied access to the memory’s account",
    ru: "конвертер отказал в доступе учётной записи памяти",
  },
  waitKind_hold: {
    en: "paused by an administrator",
    ru: "пауза администратора",
  },
  waitKind_ocr_rerun: {
    en: "retrying recognition",
    ru: "повторное распознавание",
  },
  waitKind_shaky: {
    en: "the converter is intermittent",
    ru: "конвертер работает с перебоями",
  },
  waitKind_storage: {
    en: "storage unavailable",
    ru: "хранилище недоступно",
  },
  waitKind_other: {
    en: "other",
    ru: "другое",
  },
  /** The text of a connection check's outcome (not_configured). */
  probe_not_configured: {
    en: "The converter is not configured. Enter its address, account and password in “Settings”.",
    ru: "Конвертер не настроен. Укажите его адрес, учётную запись и пароль в разделе «Настройки».",
  },
  /** The text of a connection check's outcome (unavailable). */
  probe_unavailable: {
    en: "The converter is not responding. The connection check without sign-in failed. Documents are waiting and will resume automatically when it responds.",
    ru: "Конвертер не отвечает: проверка соединения без входа не удалась. Документы ждут и продолжат обрабатываться автоматически, когда он ответит.",
  },
  /** The text of a connection check's outcome (rejected). */
  probe_rejected: {
    en: "The converter denied access to the memory’s account. Check the login and password in “Settings”.",
    ru: "Конвертер отказал в доступе учётной записи памяти. Проверьте логин и пароль в разделе «Настройки».",
  },
  /** The text of a connection check's outcome (locked). */
  probe_locked: {
    en: "The converter temporarily locked the memory’s account after failed sign-ins. Try again later.",
    ru: "Конвертер временно заблокировал учётную запись памяти после неудачных входов. Повторите позже.",
  },
  /** The text of a connection check's outcome (failed). */
  probe_failed: {
    en: "The connection check failed. The converter returned an unexpected response.",
    ru: "Проверка соединения не удалась: конвертер вернул неожиданный ответ.",
  },
  /** The text of a connection check's outcome (needs_confirm). */
  probe_needs_confirm: {
    en: "Sign-in succeeded, but the converter account changed and cannot see documents sent by the previous account. If the change was intentional, select “account changed intentionally” and check again to resend the documents.",
    ru: "Вход выполнен, но учётная запись у конвертера изменилась и не видит документы, отправленные прежней. Если смена намеренная, отметьте «учётная запись сменена намеренно» и проверьте соединение снова, чтобы документы отправились заново.",
  },
  /** The text of a connection check's outcome (ok). */
  probe_ok: {
    en: "The connection works.",
    ru: "Соединение работает.",
  },
});
