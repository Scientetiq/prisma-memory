import { pluralRu, type Messages } from "../../i18n/core";
import type * as en from "./en";

export const VERSIONS_TEXT: Messages<typeof en.VERSIONS_TEXT> = {
  title: "Версии",
  hint: "Новая версия заменяет прежнюю в поиске и для агентов. Прежние версии сохраняются: откройте любую, чтобы прочитать её или скачать её файл.",
  version: (n: number): string => `Версия ${n}`,
  current: "текущая",
  thisPage: "вы здесь",
  open: "Открыть",
  by: (who: string): string => `автор: ${who}`,
  unknownSize: "размер неизвестен",
  processing: "обрабатывается",
  notAccepted: "не принята",
  olderNotice: "Это прежняя версия документа. Поиск и агенты используют текущую версию.",
  openCurrent: "Открыть текущую версию",

  /** The page of a converted new version that the worker has not finished yet. */
  pendingLead: "Новая версия, обрабатывается.",
  pendingText: "Она заменит текущую версию, когда файл будет преобразован и проверен. До тех пор поиск и агенты используют текущую версию.",
  /** A converted new version that did not replace the current one. */
  refusedLead: "Эта новая версия не принята.",
  refusedFallback: "Текущей остаётся прежняя версия.",
  forDocument: "Открыть документ",

  upload: {
    button: "Загрузить новую версию",
    summary: "Загрузить новую версию",
    hint: "Выберите обновлённый файл. Он заменит этот документ в поиске; текущая версия останется в истории. Чтобы вернуть прежнюю версию, скачайте её и загрузите сюда.",
    file: "Файл",
    busy: "Загружаем…",
    noFile: "Сначала выберите файл",
    accepted: (n: number): string => `Версия ${n} загружена и теперь текущая.`,
    acceptedPending: (n: number): string => `Версия ${n} загружена. Она станет текущей, когда файл будет обработан; до тех пор используется текущая версия.`,
    same: "Этот файл уже является текущей версией документа.",
    samePending: (n: number): string => `Этот файл уже обрабатывается как версия ${n}. Она станет текущей, когда обработка закончится; до тех пор используется прежняя версия.`,
    failed: "Новая версия не загружена.",
    notCurrent: "У этого документа есть более новая версия. Откройте текущую версию и загрузите файл там.",
    network: "Загрузка не дошла до памяти. Проверьте соединение и попробуйте ещё раз.",
  },

  /** "My records": a document with earlier versions, and a converted new version still waiting. */
  badge: (n: number): string => `${n} ${pluralRu(n, ["версия", "версии", "версий"])}`,
  badgeTitle: "У этого документа есть прежние версии: они перечислены на его странице",
  badgePending: "Новая версия · обрабатывается",
  badgeRefused: "Новая версия · не принята",

  /** Delete of a document with earlier versions: the whole chain goes to the trash and comes back together. */
  deleteConfirm: (n: number): string =>
    `Удалить этот документ вместе с ${n === 1 ? "прежней версией" : `${n} ${pluralRu(n, ["прежней версией", "прежними версиями", "прежними версиями"])}`}? Они сразу исчезнут из поиска и чтения и вместе попадут в корзину; вернуть их можно тоже вместе, пока не истечёт срок хранения в корзине (30 дней).`,

  /** Delete on the page of a new version still being processed or not accepted: only this upload goes, not the document. */
  deletePendingConfirm: "Удалить эту загруженную новую версию? В корзину попадёт только эта загрузка; документ и его версии останутся как есть. Вернуть её можно, пока не истечёт срок хранения в корзине (30 дней).",

  /** Stage hints of the worker's finisher (codes `version_wait:*` and `version_refused`). */
  stageWait: { title: "ждёт текущую версию документа", advice: "Делать ничего не нужно: попытки не расходуются; новая версия завершится, как только документ освободится." },
  stageRefused: { title: "новая версия не добавлена к документу", advice: "Повтор даст тот же результат. Откройте запись: там сказано, почему и что делать с файлом." },

  badId: "Неизвестный документ: откройте документ и загрузите новую версию с его страницы",
};
