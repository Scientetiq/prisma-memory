// Texts of the memory export that people read: the README inside every archive, the note of an incomplete archive and
// the refusals of the export routes. {reason}, {last}, {records} and {limit} are filled by the code.
import { defineMessages } from "./define.ts";

export const EXPORT_TEXT = defineMessages("shared.export", {
  readme: {
    en: "# Memory export\n\nThis archive is an export of company memory in open formats (format `prisma-memory-export/1`).\n\n- `spaces/<slug>/space.json` describes a space: name, kind, default class, description, owner and what was exported.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.md` is a record: YAML front matter, then the text in Markdown.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.json` holds the full metadata of the same record.\n- `spaces/<slug>/originals/<id>/<file name>` is the original file, byte for byte as it was stored.\n- `index.jsonl` lists every record with its path and the SHA-256 of its Markdown file and of its original.\n- `manifest.json` is the last entry: what was exported, by whom, when, the counts and what was skipped.\n\nThe path of a record in this archive is the path agents cite (`/spaces/<slug>/<type>/<yyyy>/<mm>/<id>`), so a\ncitation resolves to a file here. Previous versions of a record are included with `is_current: false`; the trash\nis not. Search indexes, embeddings and access-control internals are not part of the export.\n\n**An archive without `manifest.json` is incomplete**: the export stopped early, and `EXPORT-INCOMPLETE.txt` says why.\n\nThe archive is plain data: anyone who holds the file can read every record in it, including those that were hidden\nfrom AI agents. Store it like the database itself.\n",
    ru: "# Экспорт памяти\n\nЭтот архив — экспорт памяти компании в открытых форматах (формат `prisma-memory-export/1`).\n\n- `spaces/<slug>/space.json` описывает пространство: название, вид, класс по умолчанию, описание, владельца и то, что было выгружено.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.md` — запись: YAML-заголовок, затем текст в Markdown.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.json` содержит все метаданные той же записи.\n- `spaces/<slug>/originals/<id>/<имя файла>` — исходный файл байт в байт, каким он хранился.\n- `index.jsonl` перечисляет все записи с их путём и SHA-256 их Markdown-файла и оригинала.\n- `manifest.json` — последняя запись: что выгружено, кем, когда, количества и что пропущено.\n\nПуть записи в этом архиве — тот, на который ссылаются агенты (`/spaces/<slug>/<type>/<yyyy>/<mm>/<id>`), поэтому ссылка находит файл здесь. Прежние версии записи включены с `is_current: false`; корзина не включена. Поисковые индексы, эмбеддинги и внутренности управления доступом в экспорт не входят.\n\n**Архив без `manifest.json` неполный**: экспорт остановился раньше времени, а `EXPORT-INCOMPLETE.txt` объясняет почему.\n\nАрхив — обычные данные: любой, у кого есть этот файл, может прочитать все записи в нём, в том числе скрытые от ИИ-агентов. Храните его так же бережно, как саму базу данных.\n",
  },
  incomplete: {
    en: "This export is INCOMPLETE: it stopped before the end, and manifest.json was not written.\nReason: {reason}\nLast record written: {last}\nRecords written: {records}\nRun the export again to get a complete archive.\n",
    ru: "Этот экспорт НЕПОЛНЫЙ: он остановился раньше конца, и manifest.json не записан.\nПричина: {reason}\nПоследняя записанная запись: {last}\nЗаписано записей: {records}\nЗапустите экспорт заново, чтобы получить полный архив.\n",
  },
  disabled: {
    en: "Export of spaces is switched off by the administrator",
    ru: "Экспорт пространств выключен администратором",
  },
  humanOnly: {
    en: "Only a person in the workplace can export a space",
    ru: "Экспортировать пространство может только человек в рабочем месте",
  },
  roleOwner: {
    en: "Only the owner of this space can export it",
    ru: "Экспортировать это пространство может только его владелец",
  },
  roleMember: {
    en: "Only the owner or a member of this space can export it",
    ru: "Экспортировать это пространство может только его владелец или участник",
  },
  personalOwner: {
    en: "Only the owner of a personal space can export it",
    ru: "Экспортировать личное пространство может только его владелец",
  },
  dailyLimit: {
    en: "You have reached the number of exports allowed per day ({limit}); try again later",
    ru: "Вы достигли числа экспортов, разрешённого в сутки ({limit}); повторите позже",
  },
  busyPerson: {
    en: "An export of yours is already running; wait for it to finish",
    ru: "Ваш экспорт уже выполняется; дождитесь его завершения",
  },
  busyTotal: {
    en: "Too many exports are running right now; try again in a minute",
    ru: "Сейчас выполняется слишком много экспортов; повторите через минуту",
  },
  auditUnavailable: {
    en: "The audit log is unavailable, so the export cannot start; try again later",
    ru: "Журнал аудита недоступен, поэтому экспорт не может начаться; повторите позже",
  },
});
