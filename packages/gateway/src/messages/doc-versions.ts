// Texts of document versions.
import { defineMessages } from "./define.ts";

export const DOC_VERSION = defineMessages("gateway.doc-versions", {
  bad_id: {
    en: "replaces: the id of the document this file is a new version of (a record id)",
    ru: "replaces: идентификатор документа, новой версией которого является этот файл (идентификатор записи)",
  },
  not_versionable: {
    en: "Only an uploaded document can get a new version: meetings, notes, derived records, directory cards, work profiles and space guides cannot",
    ru: "Новую версию можно загрузить только для загруженного документа: для встреч, заметок, производных записей, карточек справочника, рабочих профилей и карт пространств нельзя",
  },
  not_current: {
    en: "This is not the current version of the document: upload the new version with replaces set to the current one",
    ru: "Это не текущая версия документа: загрузите новую версию, указав в replaces текущую",
  },
  version_denied: {
    en: "Only the author of the document can upload a new version of it",
    ru: "Загрузить новую версию документа может только его автор",
  },
  version_denied_key: {
    en: "Only the author of the document can upload a new version of it with a key; the owner of the space can replace somebody else's document in the workspace",
    ru: "Загрузить новую версию документа по ключу может только его автор; владелец пространства может заменить чужой документ в рабочем месте",
  },
  version_space: {
    en: "A new version stays in the space of the document: leave space out or name the document's own space",
    ru: "Новая версия остаётся в пространстве документа: не указывайте space или укажите собственное пространство документа",
  },
  version_format_org: {
    en: "In Company knowledge a PDF or office file cannot become a new version yet: upload the text (.md, .txt) as the new version, or upload the file as a separate document",
    ru: "В «Общих знаниях компании» PDF или офисный файл пока нельзя сделать новой версией: загрузите текст (.md, .txt) как новую версию или загрузите файл отдельным документом",
  },
  original_not_stored: {
    en: "The file could not be stored, so it cannot be processed as a new version: try again later",
    ru: "Файл не удалось сохранить, поэтому его нельзя обработать как новую версию: повторите позже",
  },
  read_only: {
    en: "This space is read-only for you: a new version cannot be uploaded here",
    ru: "Это пространство для вас только для чтения: загрузить сюда новую версию нельзя",
  },
  open_check_hint: {
    en: "The document is visible to agents, so its new version must pass the secrets check. Remove these details from the file, or hide the document from agents (“Hide from agents”) and then upload the new version",
    ru: "Документ виден агентам, поэтому его новая версия должна пройти проверку на секреты. Уберите эти данные из файла или скройте документ от агентов («Скрыть от агентов»), а затем загрузите новую версию",
  },
  same_bytes: {
    en: "This file is already the current version of the document",
    ru: "Этот файл уже является текущей версией документа",
  },
  /** {n} — the version the bytes belong to, {m} — the current version, {id} — the id of the current version. */
  older_version: {
    en: "These bytes are version {n} of this document; the current version is {m}. To bring them back, upload the file with replaces={id}",
    ru: "Это содержимое — версия {n} этого документа, а текущая версия — {m}. Чтобы вернуть его, загрузите файл с replaces={id}",
  },
  /** The same, for a key that does not read the document's class: it cannot upload the version itself. */
  older_version_workspace: {
    en: "These bytes are version {n} of this document; the current version is {m}. To bring them back, upload the file as a new version of the document in the workspace",
    ru: "Это содержимое — версия {n} этого документа, а текущая версия — {m}. Чтобы вернуть его, загрузите файл в рабочем месте как новую версию документа",
  },
  /** Text of a repeat that resolved to an older version; {note} — older_version. */
  known_older: {
    en: "This file is already in memory: {path} · {note}",
    ru: "Этот файл уже есть в памяти: {path} · {note}",
  },
  head_converting: {
    en: "The current version of this document is still being processed: try again in a minute",
    ru: "Текущая версия этого документа ещё обрабатывается: повторите через минуту",
  },
  head_not_converted: {
    en: "The current version of this document could not be processed, so it cannot get a new version: upload the file as a separate document",
    ru: "Текущую версию этого документа не удалось обработать, поэтому новую версию загрузить нельзя: загрузите файл отдельным документом",
  },
  placements_dropped: {
    en: "The new version is not shown in {count} other space(s) where the previous version was placed: you cannot write there any more",
    ru: "Новая версия не показана в других пространствах, где стояла прежняя версия (их {count}): писать туда вам больше нельзя",
  },
  accepted: {
    en: "New version {v} of the document accepted: {path} · class {cls} · indexing started; the previous version stays readable by id",
    ru: "Новая версия {v} документа принята: {path} · класс {cls} · индексирование началось; прежняя версия остаётся доступной для чтения по идентификатору",
  },
  /** A PDF or office file as a new version: it replaces the current version only after conversion and the checks. */
  accepted_pending: {
    en: "New version {v} of the document accepted: {path} · class {cls} · it replaces the current version once it is converted and checked; until then search finds the current version",
    ru: "Новая версия {v} документа принята: {path} · класс {cls} · она заменит текущую версию, когда будет преобразована и проверена; до этого поиск находит текущую версию",
  },
  pending_same_bytes: {
    en: "This file is already being processed as new version {v} of the document",
    ru: "Этот файл уже обрабатывается как новая версия {v} документа",
  },
  placements_dropped_pending: {
    en: "Once processed, the new version will not be shown in {count} other space(s) where the previous version is placed: you cannot write there any more",
    ru: "После обработки новая версия не будет показана в других пространствах, где стоит прежняя версия (их {count}): писать туда вам больше нельзя",
  },
  /** Why a pending version did not replace the current one (history, the record page). */
  pending_conversion_failed: {
    en: "The new version could not be converted, so the previous version is still the current one",
    ru: "Новую версию не удалось преобразовать, поэтому текущей остаётся прежняя версия",
  },
  pending_open_check: {
    en: "The new version did not pass the secrets check, so the previous version is still the current one",
    ru: "Новая версия не прошла проверку на секреты, поэтому текущей остаётся прежняя версия",
  },
  pending_head_gone: {
    en: "The document was deleted while this file was being processed as its new version: the file was not added and only you can see it. Delete it, or upload it as a separate document",
    ru: "Документ удалили, пока этот файл обрабатывался как его новая версия: файл не добавлен, и его видите только вы. Удалите его или загрузите отдельным документом",
  },
  pending_head_moved: {
    en: "The document was moved to another space, or hidden from or shown to agents, while this file was being processed as its new version: the file was not added and only you can see it. Upload it again as a new version of the document where it is now, or delete it",
    ru: "Документ перенесли в другое пространство, скрыли от агентов или показали им, пока этот файл обрабатывался как его новая версия: файл не добавлен, и его видите только вы. Загрузите его заново как новую версию документа там, где он теперь, или удалите",
  },
  pending_head_changed: {
    en: "The document's owner or audience changed while this file was being processed as its new version: the file was not added and only you can see it. Upload it again as a new version, or delete it",
    ru: "У документа сменился владелец или аудитория, пока этот файл обрабатывался как его новая версия: файл не добавлен, и его видите только вы. Загрузите его заново как новую версию или удалите",
  },
  pending_head_newer: {
    en: "A newer version of the document was added after this file failed to process, so the file was not added and only you can see it. Upload it again as a new version if it is still needed, or delete it",
    ru: "Пока этот файл не удавалось обработать, была добавлена более новая версия документа, поэтому файл не добавлен, и его видите только вы. Если он ещё нужен, загрузите его заново как новую версию или удалите",
  },
});
