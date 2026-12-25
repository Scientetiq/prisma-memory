// Descriptions of the integrations.* settings (the document converter and outside services), as the settings listing shows them: the key of an entry is
// the settings key. Read through settingDescription (../setting-description.ts). The texts are literal: braces in
// them are examples of values, never parameters.
import { defineMessages } from "./define.ts";

export const M = defineMessages("shared.settings-integrations", {
  converter_url: {
    en: "Document converter (base URL without /api/v1, for example http://converter.example.com); empty — Markdown, plain text, PDF and CSV are accepted, and the memory reads the text layer of a PDF and the table of a CSV itself. Recognising scans and reading Word, PowerPoint and Excel files need a converter service of the kind this release supports, which is not publicly available in this release",
    ru: "Конвертер документов (базовый URL без /api/v1, например http://converter.example.com); пусто — принимаются markdown, текст, PDF и CSV, а текстовый слой PDF и таблицу CSV память читает сама. Для распознавания сканов и чтения файлов Word, PowerPoint и Excel нужен сервис-конвертер того вида, который поддерживает этот выпуск; в открытом доступе такого сервиса в этом выпуске нет",
  },
  converter_login: {
    en: "Login of the converter's service account; it needs the roles admin_upload and export_manager (check with the “Check connection” button in the panel)",
    ru: "Логин сервисной учётной записи конвертера; нужны роли admin_upload и export_manager (проверка — кнопка «Проверить подключение» в панели)",
  },
  converter_password: {
    en: "Password of the converter's service account (stored encrypted)",
    ru: "Пароль сервисной учётной записи конвертера (хранится зашифрованным)",
  },
  converter_profile: {
    en: "Processing profile of the converter — fast-extraction only: a quick draft without full verification; other values are not saved. The memory picks the export profile itself from the outcome of the run",
    ru: "Профиль обработки конвертера — только fast-extraction: быстрый черновик без полной проверки, другие значения не сохраняются. Профиль выгрузки память выбирает сама по итогу прогона",
  },
  converter_classification: {
    en: "Data class label a document carries to the converter (the converter's own marking, not the class of the record in memory)",
    ru: "Метка класса данных, с которой документ уходит в конвертер (его собственная маркировка, не класс памяти)",
  },
  converter_timeout_sec: {
    en: "How long to wait for a converter run, seconds; after that the converted stage fails and is retried",
    ru: "Сколько ждать прогон конвертера, секунд; по истечении — стадия converted failed с повтором",
  },
  converter_poll_sec: {
    en: "How often the state of a run and of an export is polled, seconds",
    ru: "Период опроса состояния прогона и выгрузки, секунд",
  },
  converter_request_timeout_sec: {
    en: "How long to wait for ONE request to the converter (sign-in, an upload part, a poll, the archive download), seconds",
    ru: "Сколько ждать ОДИН запрос к конвертеру (вход, часть загрузки, опрос, скачивание архива), секунд",
  },
  converter_result_max_bytes: {
    en: "How many bytes of the converter's answer with the finished text the memory reads (128 MiB by default): the answer may carry the document's images too. A larger answer is fetched as an archive; a larger archive makes the document “too large to convert to text”. From 1 MiB to 1 GiB",
    ru: "Сколько байт ответа конвертера с готовым текстом память читает (128 МиБ): в ответе бывают и картинки документа. Ответ больше — текст забирается архивом; архив больше — документ «слишком большой для перевода в текст». От 1 МиБ до 1 ГиБ",
  },
  converter_text_max_bytes: {
    en: "Largest document text the memory takes from the converter, bytes; larger — the document is “too large”. 0 — twice the upload size limit",
    ru: "Наибольший размер текста документа, который память берёт у конвертера, байт; больше — документ «слишком большой». 0 — вдвое больше предела размера загружаемого файла",
  },
  converter_max_reruns: {
    en: "How many times to ask the converter to process a document again after its temporary failure before showing “Failed” (0–5); the “Retry” button starts the count again",
    ru: "Сколько раз просить конвертер обработать документ заново после его временного сбоя, прежде чем показать «С ошибкой» (от 0 до 5); кнопка «Повторить» начинает счёт заново",
  },
  converter_window: {
    en: "How many documents are given to the converter at once (1–8); the rest wait their turn, round-robin between authors. Raise it above 1 only if the converter has more than one worker",
    ru: "Сколько документов одновременно отдавать конвертеру (от 1 до 8); следующие ждут своей очереди по кругу между авторами. У конвертера один обработчик на всех его пользователей: больше 1 имеет смысл, только если у него появятся дополнительные",
  },
  converter_run_deadline_hours: {
    en: "How many hours to wait for one converter run before starting it again or showing “Failed” (9–72: the converter itself cancels a run after 8 hours)",
    ru: "Сколько часов ждать одну обработку документа конвертером, прежде чем запустить её заново или показать «С ошибкой» (от 9 до 72: конвертер сам снимает обработку через 8 часов)",
  },
  converter_accepted_suspect_min: {
    en: "After how many minutes a document the converter accepted but never started processing counts as stuck: it stops holding a place in the queue and the administrator gets a warning (5–720)",
    ru: "Через сколько минут документ, который конвертер принял, но так и не начал обрабатывать, считается застрявшим: он перестаёт занимать место в очереди, администратор получает предупреждение (от 5 до 720)",
  },
  converter_accepted_rerun_min: {
    en: "After how many minutes a document stuck this way is sent for processing again (10–1440, later than the moment it counts as stuck)",
    ru: "Через сколько минут застрявший так документ отправляется на обработку заново (от 10 до 1440, позже, чем он считается застрявшим)",
  },
  converter_ocr_rerun_delay_min: {
    en: "After how many minutes to repeat, once, the recognition of pages the converter could not read (1–1440); after the repeat the document is processed as it is",
    ru: "Через сколько минут один раз повторить распознавание страниц, которые конвертер не смог прочитать (от 1 до 1440); после повтора документ обрабатывается как есть",
  },
  converter_doc_error_max: {
    en: "How many times in a row to wait for a document whose result the converter does not return although it is working (8 is about 2–3 hours) before showing “Failed” (1–50); other documents keep going meanwhile",
    ru: "Сколько раз подряд ждать документ, результат которого конвертер не отдаёт, хотя сам работает (8 — около 2–3 часов), прежде чем показать «С ошибкой» (от 1 до 50); остальные документы при этом идут",
  },
  converter_patience_hours: {
    en: "How many hours a document waits for an unavailable converter before showing “Failed” — the administrator can then retry (0–720). 0 — wait without limit: attempts are not spent, and after 4 hours of unavailability the administrator gets a warning",
    ru: "Сколько часов документ ждёт недоступный конвертер, прежде чем показать «С ошибкой» — тогда администратор может повторить (от 0 до 720). 0 — ждать без предела: попытки не тратятся, а через 4 часа недоступности администратор получает предупреждение",
  },
  converter_dedup: {
    en: "Before sending a document to the converter, look for an already sent file with the same content: \"document\" — the found document of the same class is processed again at the converter without a second copy (each record gets its own run, results of other records are never reused); \"off\" — every file is sent anew",
    ru: "Перед отправкой документа в конвертер искать, не отправлен ли уже файл с тем же содержимым: \"document\" — найденный документ своего класса обрабатывается заново у конвертера без второй копии (у каждой записи — своя обработка, чужие результаты не берутся); \"off\" — каждый файл отправляется заново",
  },
  converter_formats: {
    en: "Which documents are accepted for conversion to text: a list of pdf, docx, doc, odt, rtf, pptx, ppt, odp, xlsx, ods, csv. The list matters for office files: PDF is always accepted; without a converter CSV is accepted too, whatever the list says, and the memory reads both itself. With a converter, a CSV is accepted when csv is in the list and the converter supports fast conversion of office files; the converter then reads it. Word, PowerPoint and Excel files are accepted only when a connected converter supports fast conversion of office files; until then the memory does not take them. Office files with macros or a password and legacy .xls spreadsheets are never accepted",
    ru: "Какие документы принимать на перевод в текст: список из pdf, docx, doc, odt, rtf, pptx, ppt, odp, xlsx, ods, csv. Список важен для офисных файлов: PDF принимается всегда; без конвертера принимается и CSV, что бы ни стояло в списке, и оба память читает сама. С конвертером CSV принимается, когда csv есть в списке и конвертер умеет быстрый перевод офисных файлов; тогда его читает конвертер. Word, PowerPoint и Excel начинают приниматься, только когда подключённый конвертер умеет быстрый перевод офисных файлов, — до этого память сама их не берёт. Офисные файлы с макросами или под паролем и старые таблицы .xls не принимаются никогда",
  },
  converter_office_test_hook: {
    en: "For testing only: Word, PowerPoint and Excel files are accepted from test people (attrs.test, a test domain, not a demo persona, no directory link) before they are enabled for everyone — for a live check of the converter. Works only when the converter supports fast conversion of office files; everyone else follows the format list. While on, health is degraded",
    ru: "Только для проверок: Word, PowerPoint и Excel принимаются у тестовых людей (attrs.test, тестовый домен, не демо, без связи с AD) ещё до того, как их включат всем, — для живой проверки конвертера. Действует, только когда конвертер умеет быстрый перевод офисных файлов; остальным людям — как в списке форматов. Пока включено, health — degraded",
  },
  connectors_daily_items: {
    en: "Default daily limit of items one connector delivers (1 to 100000). The daily upload budget of the person records are written as (limits.upload_daily) is shared and still applies",
    ru: "Суточный предел по умолчанию для числа элементов, которые доставляет один коннектор (от 1 до 100000). Суточный бюджет загрузки человека, от имени которого пишутся записи (limits.upload_daily), общий и по-прежнему действует",
  },
  connectors_daily_mb: {
    en: "Default daily limit of data one connector delivers, MiB (1 to 102400). The daily upload budget of the person records are written as is shared and still applies",
    ru: "Суточный предел по умолчанию для объёма данных, которые доставляет один коннектор, МиБ (от 1 до 102400). Суточный бюджет загрузки человека, от имени которого пишутся записи, общий и по-прежнему действует",
  },
  connectors_enabled: {
    en: "Connectors run: scheduled syncs, webhook items and their delivery into memory. With no connector added nothing happens; false stops every connector without deleting it",
    ru: "Работа коннекторов: синхронизации по расписанию, элементы из вебхуков и их доставка в память. Пока не добавлен ни один коннектор, ничего не происходит; false останавливает все коннекторы, не удаляя их",
  },
  connectors_folder_roots: {
    en: "Directories a folder connector may read: absolute paths mounted read-only into the workers. A folder outside them is refused; /, /proc, /sys, /dev, /etc and /run are never allowed",
    ru: "Каталоги, которые может читать коннектор папки: абсолютные пути, подключённые к воркерам только для чтения. Папка вне них отклоняется; /, /proc, /sys, /dev, /etc и /run не разрешаются никогда",
  },
  connectors_max_failures: {
    en: "Failed runs in a row after which a connector stops with the status error until an administrator resumes it (1 to 100)",
    ru: "Сколько неудачных запусков подряд, после которых коннектор останавливается со статусом error, пока администратор его не возобновит (от 1 до 100)",
  },
  connectors_packs: {
    en: "Optional presets to load, such as a regional pack: ids of the packs this build has. Empty: only the built-in connectors",
    ru: "Необязательные наборы, которые нужно загрузить, например региональный: идентификаторы наборов, которые есть в этой сборке. Пусто — только встроенные коннекторы",
  },
  connectors_private_networks: {
    en: "Networks inside the private ranges that connectors may reach (an address or a CIDR each, such as an internal registry server). Empty: connectors reach public addresses only; loopback, link-local and cloud metadata addresses are never reachable",
    ru: "Сети внутри частных диапазонов, к которым коннекторы могут обращаться (адрес или CIDR в каждом элементе, например внутренний сервер реестра). Пусто — коннекторы обращаются только к публичным адресам; loopback, link-local и адреса метаданных облака недоступны никогда",
  },
  connectors_sync_concurrency: {
    en: "How many connector runs one worker process runs at the same time (1 to 8)",
    ru: "Сколько запусков коннекторов один процесс-воркер выполняет одновременно (от 1 до 8)",
  },
  zoom_client_id: {
    en: "Client ID of the Zoom application the organisation registered for meeting transcripts (a General app, user-managed, in the organisation's own Zoom account; its redirect address is the workspace address followed by /auth/sources/callback). With the client secret and access.workplace_url set and connectors not switched off (integrations.connectors_enabled), the Zoom kind is offered on “My sources”, where people of the Zoom account that registered the app can connect their own account; a person of another Zoom account may not be able to. Empty — the Zoom kind is not available",
    ru: "Client ID приложения Zoom, которое организация зарегистрировала для стенограмм встреч (General app, user-managed, в собственном аккаунте Zoom организации; адрес возврата — адрес рабочего места и /auth/sources/callback). Когда заданы секрет клиента и access.workplace_url и коннекторы не выключены (integrations.connectors_enabled), вид Zoom предлагается на странице «Мои источники»: там свой аккаунт могут подключить люди того аккаунта Zoom, в котором зарегистрировано приложение; человеку из другого аккаунта Zoom это может не удаться. Пусто — вид Zoom недоступен",
  },
  zoom_client_secret: {
    en: "Client secret of that Zoom application (stored encrypted). Empty — the Zoom kind is not available",
    ru: "Секрет клиента этого приложения Zoom (хранится зашифрованным). Пусто — вид Zoom недоступен",
  },
  google_client_id: {
    en: "Client ID of the Google OAuth client the organisation registered for meeting transcripts (type Web application, user type Internal, with the Google Meet REST API enabled; its redirect address is the workspace address followed by /auth/sources/callback, which Google accepts only with https and a host name under a public top-level domain, not an IP address or a name like memory.internal). With the client secret and access.workplace_url set and connectors not switched off (integrations.connectors_enabled), the Google Meet kind is offered on “My sources”, where only accounts of the organisation that owns the client can connect. Empty — the Google Meet kind is not available",
    ru: "Client ID клиента OAuth Google, который организация зарегистрировала для стенограмм встреч (тип Web application, тип пользователей Internal, с включённым Google Meet REST API; адрес возврата — адрес рабочего места и /auth/sources/callback, и Google принимает его только с https и именем хоста в публичном домене верхнего уровня, не с IP-адресом и не с именем вроде memory.internal). Когда заданы секрет клиента и access.workplace_url и коннекторы не выключены (integrations.connectors_enabled), вид Google Meet предлагается на странице «Мои источники»: подключить можно только аккаунты организации, которой принадлежит клиент. Пусто — вид Google Meet недоступен",
  },
  google_client_secret: {
    en: "Client secret of that Google OAuth client (stored encrypted). Empty — the Google Meet kind is not available",
    ru: "Секрет клиента этого клиента OAuth Google (хранится зашифрованным). Пусто — вид Google Meet недоступен",
  },
  webhooks_enabled: {
    en: "Accept deliveries from external systems at /api/v1/hooks/<connector id> (signed webhooks of connectors). Off: the address answers 404 as if it did not exist",
    ru: "Принимать доставки от внешних систем по адресу /api/v1/hooks/<connector id> (подписанные вебхуки коннекторов). Выключено — адрес отвечает 404, как будто его нет",
  },
  webhooks_max_body_mb: {
    en: "Largest body of one webhook request, MiB (1 to 32); a larger request is refused before it is read",
    ru: "Наибольшее тело одного запроса вебхука, МиБ (от 1 до 32); более крупный запрос отклоняется до чтения",
  },
  webhooks_shared_secret_enabled: {
    en: "Also accept a bearer push token instead of a signature, for tools that cannot sign. The body is then not proven authentic; repeated deliveries are cut only by item keys",
    ru: "Принимать также токен отправки bearer вместо подписи — для инструментов, которые не умеют подписывать. Подлинность тела при этом не доказана; повторные доставки отсекаются только по ключам элементов",
  },
  webhooks_tolerance_sec: {
    en: "Allowed difference between the signed time of a webhook and the clock of this server, seconds (60 to 900); an older or a later delivery is refused as a possible replay",
    ru: "Допустимая разница между подписанным временем вебхука и часами этого сервера, секунды (от 60 до 900); более ранняя или более поздняя доставка отклоняется как возможный повтор",
  },
});
