// Refusal texts of reading a former colleague's records; the workspace shows them by details.reason.
import { defineMessages } from "./define.ts";

export const CUSTODY_READ = defineMessages("gateway.custody-read", {
  off: {
    en: "Nobody can currently read former colleagues’ personal records, as configured by the memory administrator. The records are kept.",
    ru: "Личные записи ушедших сотрудников сейчас не читает никто — так настроил администратор памяти. Они хранятся.",
  },
  notCopyable: {
    en: "You can copy a note or decision. For a document, download the file; for a meeting, read it here.",
    ru: "Скопировать можно заметку или решение. Документ — скачайте файл, встречу — прочитайте здесь.",
  },
  tooBig: {
    en: "This record is too large to copy. Download the file or save the parts you need.",
    ru: "Запись слишком большая для копии — скачайте файл или перепишите нужное.",
  },
  confirm: {
    en: "Confirm before copying this closed record.",
    ru: "Подтвердите, прежде чем копировать эту закрытую запись.",
  },
  empty: {
    en: "This record has no text to copy.",
    ru: "В записи нет текста — копировать нечего.",
  },
  activeAgain: {
    en: "{name} is back with the company. These records belong to them again.",
    ru: "{name} снова в компании. Эти записи опять принадлежат этому человеку.",
  },
});
