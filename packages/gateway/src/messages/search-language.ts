// Texts about a change of the keyword search language: the health line of its state, the refusals of a start, and the
// sentence of a defect that only a backup repairs. Why a change stopped and which stored facts do not agree are the
// texts of the catalogue of rebuild stops in @memory/shared; {text} takes one of them, without a final full stop.
// {cls} — the data class in the reader's language; {applied}, {expected}, {target}, {wish} — names of text search
// configurations joined with " + ".
import { defineMessages } from "./define.ts";

export const SEARCH_LANGUAGE = defineMessages("gateway.search-language", {
  /** The installation holds passages, and what a database applies is not the list of the installation's language. */
  languageDiffers: {
    en: "{cls}: keyword search uses {applied}; the language of the installation would give {expected}. To change the search language, open Settings, section Search, in the panel, or in the security mode basic run memory-admin search-language set {names} on the server. To keep {applied} and end this note, save it as search.fts_configs",
    ru: "{cls}: поиск по словам использует {applied}; языку установки соответствует {expected}. Чтобы сменить язык поиска, откройте в панели «Настройки», раздел «Поиск», или в режиме безопасности basic выполните на сервере memory-admin search-language set {names}. Чтобы оставить {applied} и убрать это замечание, сохраните этот список в search.fts_configs",
  },
  accepted: {
    en: "a rebuild to {target} is accepted and waits for the worker",
    ru: "пересборка до {target} принята и ждёт воркера",
  },
  recovering: {
    en: "an interrupted rebuild is being picked up; look again in a minute",
    ru: "прерванная пересборка подхватывается; посмотрите ещё раз через минуту",
  },
  changing: {
    en: "the state is changing; read it again",
    ru: "состояние меняется; прочитайте его ещё раз",
  },
  busy: {
    en: "This could not be done right now. Try again",
    ru: "Сейчас это сделать не удалось. Повторите попытку",
  },
  usePanel: {
    en: "You can check here; start it in the panel",
    ru: "Здесь можно только проверить; запустите в панели",
  },
  stopped: {
    en: "stopped: {text}. The work goes on by itself when the cause is gone",
    ru: "остановлено: {text}. Работа продолжится сама, когда причина исчезнет",
  },
  /** A stop that never clears by itself, or of which that is not known; its own text says what to do. */
  stoppedForGood: {
    en: "stopped: {text}",
    ru: "остановлено: {text}",
  },
  notRecorded: {
    en: "The start could not be recorded, so nothing was changed. Try again",
    ru: "Запуск не удалось записать, поэтому ничего не изменено. Повторите попытку",
  },
  defect: {
    en: "the stored search language settings do not agree: {text}. No new change can start until this is repaired",
    ru: "сохранённые настройки языка поиска не согласуются: {text}. Пока это не исправлено, новую смену языка начать нельзя",
  },
  /** The reason of a defect found after the databases were switched: nothing written by hand can repair it. */
  defectRestore: {
    en: "{text}. Restore the installation from a backup; do not write the settings row by hand",
    ru: "{text}. Восстановите установку из резервной копии; не записывайте строку настроек вручную",
  },
  preferenceChanged: {
    en: "the installation asks for {wish} as the search language, but the open rebuild goes to {target}; look again when it has ended",
    ru: "установка запрашивает язык поиска {wish}, а открытая пересборка идёт до {target}; посмотрите ещё раз, когда она закончится",
  },
});
