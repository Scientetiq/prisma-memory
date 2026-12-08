// The refusal of a write into the open class (gateway/src/open-check.ts): the lead, the reason and the hint.
// Rendered for the caller by the one rule of request-locale.ts: a person in the web app reads the reader's language, an
// agent-side key the agent language (locale.mcp_language; at the default English, byte for byte as before the table
// existed), the system key the installation language.
import { defineMessages } from "./define.ts";

export const OPEN_CHECK_REFUSAL = defineMessages("gateway.open-check", {
  /** The first part of a refusal, by the way of the write (lead_<via>); a refusal reads "{lead}: {why}". */
  lead_remember: {
    en: "The record was not accepted into the open class",
    ru: "Запись не принята в открытый класс",
  },
  lead_upload: {
    en: "The document was not accepted into the open class",
    ru: "Документ не принят в открытый класс",
  },
  lead_promote: {
    en: "The record was not moved because it is in the open class",
    ru: "Запись не перенесена, потому что она в открытом классе",
  },
  lead_open: {
    en: "This record cannot be shown to agents",
    ru: "Эту запись нельзя показать агентам",
  },
  lead_space: {
    en: "The space was not saved",
    ru: "Пространство не сохранено",
  },
  lead_open_word: {
    en: "A person’s confirmation cannot make this record open",
    ru: "Подтверждение человека не может сделать эту запись открытой",
  },
  lead_link: {
    en: "The link was not added. The quote or rationale failed the open check",
    ru: "Связь не добавлена. Цитата или обоснование не прошли проверку открытого",
  },
  lead_correct: {
    en: "The correction was not accepted into the open class",
    ru: "Исправление не принято в открытый класс",
  },
  lead_handover: {
    en: "The decision was not handed over to the project",
    ru: "Решение не передано в проект",
  },
  /** Personal open, a refusal without findings: nothing is saved. */
  personalLead_remember: {
    en: "The note was not saved",
    ru: "Заметка не сохранена",
  },
  personalLead_upload: {
    en: "The document was not saved",
    ru: "Документ не сохранён",
  },
  personalLead_correct: {
    en: "The note was not replaced",
    ru: "Заметка не заменена",
  },
  /** {lead} — a lead_* or personalLead_* entry; {why} — neverWhy, appearsToContain (joined by "; "), an unchecked reason or hiddenFindings. */
  refusal: {
    en: "{lead}: {why}",
    ru: "{lead} — {why}",
  },
  /** {reasons} — the reasons of the "never open" rules, joined by ", ". */
  neverWhy: {
    en: "“never open” rule: {reasons}",
    ru: "правило «никогда не открывать»: {reasons}",
  },
  /** {reasons} — the rule reasons (shared table open-check, reason_*), joined by ", ". */
  appearsToContain: {
    en: "appears to contain {reasons}",
    ru: "похоже, содержит {reasons}",
  },
  hiddenFindings: {
    en: "the record contains information agents cannot see. The author can see the details",
    ru: "в записи есть сведения, которые агентам видеть нельзя. Подробности видит автор",
  },
  hiddenFindingsHint: {
    en: "The record stayed where it was. Ask the author to remove the information or move the record themselves",
    ru: "Запись осталась на месте. Попросите автора убрать эти сведения или перенести запись самому",
  },
  spaceHint: {
    en: "Cloud agents for space members can see the space title, description and identifier. The identifier also appears in repository files (CLAUDE.md, AGENTS.md). Remove this information from those fields. For clients on the strict NDA list, use the project code name",
    ru: "Облачные агенты участников пространства видят название, описание и идентификатор пространства. Идентификатор есть и в файлах репозитория (CLAUDE.md, AGENTS.md). Уберите эти сведения из этих полей. Для заказчиков из списка строгого NDA используйте кодовое название проекта",
  },
  spaceReadmeHint: {
    en: "Cloud agents for members can read “About this space”. Remove this information and save again; use the project code name for clients on the strict NDA list",
    ru: "Облачные агенты участников могут читать «Подробнее о пространстве». Уберите эти сведения и сохраните снова; для заказчиков из списка строгого NDA используйте кодовое название проекта",
  },
  spaceHintWithReadme: {
    en: "Cloud agents for members can see the space title, description, “About this space” and identifier, and the identifier also appears in repository files (CLAUDE.md, AGENTS.md). Remove this information from those fields; use the project code name for clients on the strict NDA list",
    ru: "Облачные агенты участников видят название, описание, «Подробнее о пространстве» и идентификатор пространства, а идентификатор есть и в файлах репозитория (CLAUDE.md, AGENTS.md). Уберите эти сведения из этих полей; для заказчиков из списка строгого NDA используйте кодовое название проекта",
  },
  /** {spaceHint} — spaceHint. */
  spaceTimeout: {
    en: "Shorten the description. {spaceHint}",
    ru: "Сократите описание. {spaceHint}",
  },
  nothingSaved: {
    en: "the record was saved in neither the open nor the closed class",
    ru: "запись не сохранена ни в открытом, ни в закрытом классе",
  },
  /** {nothingSaved} — nothingSaved. */
  personalBusy: {
    en: "The check server was busy or ran out of time. Try again in a minute with the same text: {nothingSaved}",
    ru: "Сервер проверки был занят или не успел. Повторите через минуту с тем же текстом: {nothingSaved}",
  },
  personalFailed: {
    en: "The check failed. Try again later with the same text: {nothingSaved}",
    ru: "Проверка не удалась. Повторите позже с тем же текстом: {nothingSaved}",
  },
  humanOpenHint: {
    en: "The record stays closed: agents cannot see it, people in the workspace can. If agents need it, select “Make available to agents” on the record page. The memory will show its findings and ask for your confirmation",
    ru: "Запись остаётся закрытой: агенты её не видят, люди в рабочем месте видят. Если она нужна агентам, нажмите «Сделать доступным агентам» на странице записи. Память покажет, что нашла, и попросит вашего подтверждения",
  },
  humanOpenUncheckedHint: {
    en: "The record stays closed: agents cannot see it, people in the workspace can. Put what agents need in a new text note",
    ru: "Запись остаётся закрытой: агенты её не видят, люди в рабочем месте видят. Нужное агентам запишите в новую текстовую заметку",
  },
  humanOpenScansHint: {
    en: "The record stays closed: agents cannot see it, people in the workspace can. If agents need it, select “Make available to agents” on the record page. Agents will only get the extracted text the memory checked. The file and scanned pages stay visible only to people",
    ru: "Запись остаётся закрытой: агенты её не видят, люди в рабочем месте видят. Если она нужна агентам, нажмите «Сделать доступным агентам» на странице записи. Агенты получат только извлечённый текст, проверенный памятью. Файл и отсканированные страницы останутся видны только людям",
  },
  humanOpenOffHint: {
    en: "The record stays closed: agents cannot see it, people in the workspace can. Put what agents need in a new note without this information",
    ru: "Запись остаётся закрытой: агенты её не видят, люди в рабочем месте видят. Нужное агентам запишите в новую заметку без этих сведений",
  },
  /** Fills {closed} of the upload hints. */
  humanUploadClosed: {
    en: "only people can see it there",
    ru: "там её видят только люди",
  },
  /** Fills {format} of textLaterNameHint. */
  textLaterPdf: {
    en: "PDF",
    ru: "файла PDF",
  },
  textLaterWord: {
    en: "a Word document",
    ru: "документа Word",
  },
  textLaterPowerpoint: {
    en: "a PowerPoint presentation",
    ru: "презентации PowerPoint",
  },
  textLaterExcel: {
    en: "an Excel spreadsheet",
    ru: "таблицы Excel",
  },
  textLaterCsv: {
    en: "a CSV spreadsheet",
    ru: "таблицы CSV",
  },
  textLaterDocument: {
    en: "document",
    ru: "документа",
  },
  /** {format} — textLater*; {closed} — humanUploadClosed. */
  textLaterNameHint: {
    en: "The text of {format} is checked only after processing, so a file with this information in its title cannot be saved here. Remove it from the title and file name, then upload the file again. You can also upload it to a closed team space: {closed}",
    ru: "Текст {format} проверяется только после обработки, поэтому файл с такими сведениями в названии сохранить здесь нельзя. Уберите их из названия и имени файла и загрузите файл заново. Можно также загрузить его в закрытое командное пространство: {closed}",
  },
  treeTooLarge: {
    en: "Put what agents need in a new note. The check cannot read the whole record when its edit history is this long",
    ru: "Нужное агентам запишите в новую заметку. Проверка не может прочитать запись целиком, когда история её правок так длинна",
  },
  conversionPending: {
    en: "Wait for conversion (stage converted), then open the record again",
    ru: "Дождитесь преобразования (этап converted) и откройте запись снова",
  },
  /** {how} — hideOnRecordPage for a person, the tool name memory_close for an agent. */
  promotePartial: {
    en: "Only the document’s text is visible to agents, and consent was for its current audience. To move it, first hide it from agents ({how}). Move it, then show it again. The memory will ask who can see it",
    ru: "Агентам виден только текст документа, и согласие давалось для его нынешней аудитории. Чтобы перенести документ, сначала скройте его от агентов ({how}). Перенесите и покажите снова. Память спросит, кто может его видеть",
  },
  hideOnRecordPage: {
    en: "“Hide from agents” on the record page",
    ru: "«Скрыть от агентов» на странице записи",
  },
  uploadPartial: {
    en: "Agents already see this file text only in another space, and consent was for that audience. To place it here, the author can hide it from agents, upload it here and show it again. You can also upload it to a closed team space: {closed}",
    ru: "Текст этого файла агенты уже видят только в другом пространстве, и согласие давалось для той аудитории. Чтобы поместить его сюда, автор может скрыть его от агентов, загрузить сюда и показать снова. Можно также загрузить его в закрытое командное пространство: {closed}",
  },
  tryMinute: {
    en: "Try again in a minute",
    ru: "Повторите через минуту",
  },
  tryMinutes: {
    en: "Try again in a few minutes",
    ru: "Повторите через несколько минут",
  },
  closedUnchecked: {
    en: "The record stays closed. T0 services and people in the workspace can read it. Put what agents need in a new text note",
    ru: "Запись остаётся закрытой. Службы T0 и люди в рабочем месте могут её читать. Нужное агентам запишите в новую текстовую заметку",
  },
  openStaysClosed: {
    en: "The record stays closed. T0 services and people in the workspace can read it. Put what agents need in a new note without this information",
    ru: "Запись остаётся закрытой. Службы T0 и люди в рабочем месте могут её читать. Нужное агентам запишите в новую заметку без этих сведений",
  },
  promoteHint: {
    en: "The record stays open in its current location. To move it, first close it (memory_close). A closed record can be moved without this check. You can also put what you need in a new note without this information",
    ru: "Запись остаётся открытой на прежнем месте. Чтобы перенести её, сначала закройте её (memory_close). Закрытую запись можно переносить без этой проверки. Можно также записать нужное в новую заметку без этих сведений",
  },
  linkHint: {
    en: "Remove this from the justification. A quote must match an excerpt of the record exactly. If either record is closed, the link quotes are stored in the closed database",
    ru: "Уберите это из обоснования. Цитата должна точно совпадать с фрагментом записи. Если одна из записей закрыта, цитаты связи хранятся в закрытой базе данных",
  },
  correctUnchecked: {
    en: "Try again in a minute with the same text. Nothing was saved",
    ru: "Повторите через минуту с тем же текстом. Ничего не сохранено",
  },
  correctFound: {
    en: "The correction goes alongside the corrected record in the open class. Rewrite it without personal data, contract numbers or secrets. Nothing was saved",
    ru: "Исправление ложится рядом с исправляемой записью в открытый класс. Перепишите его без персональных данных, номеров договоров и секретов. Ничего не сохранено",
  },
  handoverUnchecked: {
    en: "Try again in a minute with the same text. Nothing was sent to the project",
    ru: "Повторите через минуту с тем же текстом. В проект ничего не отправлено",
  },
  handoverFound: {
    en: "Remove this from the text and send it again. Only this text goes to the project, and the meeting stays closed",
    ru: "Уберите это из текста и отправьте снова. В проект уходит только этот текст, а встреча остаётся закрытой",
  },
  /** Fills {action} of uploadHuman. */
  shortenFile: {
    en: "Shorten the file",
    ru: "Сократите файл",
  },
  removeFromFile: {
    en: "Remove this from the file",
    ru: "Уберите это из файла",
  },
  /** {action} — shortenFile or removeFromFile; {closed} — humanUploadClosed. */
  uploadHuman: {
    en: "{action} or upload it to a closed team space: {closed}",
    ru: "{action} или загрузите его в закрытое командное пространство: {closed}",
  },
  /** Fills {action} of saveClosed. */
  shortenOrSave: {
    en: "Shorten the text or save it",
    ru: "Сократите текст или сохраните его",
  },
  removeOrSave: {
    en: "Remove this from the text or save it",
    ru: "Уберите это из текста или сохраните его",
  },
  /** {action} — shortenOrSave or removeOrSave; {spaces} — closedSpaces or empty. */
  saveClosed: {
    en: "{action} to a closed team space{spaces}. Agents using personal keys cannot read closed records. T0 services and people in the workspace can read them",
    ru: "{action} в закрытое командное пространство{spaces}. Агенты с личными ключами не могут читать закрытые записи. Службы T0 и люди в рабочем месте могут их читать",
  },
  /** Fills {spaces} of saveClosed; {list} — space identifiers joined by ", ". Keep the leading space. */
  closedSpaces: {
    en: " (space: {list})",
    ru: " (пространство: {list})",
  },
  /** Appended to a hint; keep the leading ". ". */
  tailCustomRules: {
    en: ". If this happens with every record, ask the administrator to check the custom rules in “Open check” in the admin panel",
    ru: ". Если так происходит с каждой записью, попросите администратора проверить собственные правила в разделе «Проверка открытого» панели администратора",
  },
  /** Appended to a hint; keep the leading ". ". */
  tailBusyUpload: {
    en: ". If this keeps happening, tell the memory administrator",
    ru: ". Если это повторяется, сообщите администратору памяти",
  },
  /** Appended to a hint; keep the leading ". ". */
  tailBusy: {
    en: ". If this keeps happening, tell the administrator. The status of the check workers is on the admin panel’s “Overview” page (open check for records) and at /api/v1/health",
    ru: ". Если это повторяется, сообщите администратору. Состояние рабочих процессов проверки — на странице «Обзор» панели администратора (проверка записи в открытый класс) и по адресу /api/v1/health",
  },
  /** Opening on a person's word; {why} — appearsToContain. */
  wordNever: {
    en: "This record cannot be made open even with your confirmation: {why}",
    ru: "Эту запись нельзя сделать открытой даже с вашим подтверждением: {why}",
  },
  wordNeverHint: {
    en: "Remove this and save the record again. Agents cannot make secrets, clients on the strict NDA list or information barred by the administrator’s custom rules available",
    ru: "Уберите это и сохраните запись снова. Агентам нельзя сделать доступными секреты, заказчиков из списка строгого NDA и сведения, запрещённые собственными правилами администратора",
  },
  wordMore: {
    en: "This confirmation cannot make the record open. The new check found more: {why}",
    ru: "Это подтверждение не может сделать запись открытой. Новая проверка нашла больше: {why}",
  },
  /** {where} — the address of the record in the workspace. */
  wordMoreHint: {
    en: "The person did not approve this finding. They can show the record to agents by selecting “Make available to agents” in the workspace: {where}. Do not open the link or select the button on their behalf",
    ru: "Человек не одобрил эту находку. Показать запись агентам он может, нажав «Сделать доступным агентам» в рабочем месте: {where}. Не открывайте ссылку и не нажимайте кнопку вместо него",
  },
});
