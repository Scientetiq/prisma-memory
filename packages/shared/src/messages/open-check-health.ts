// The open check's line in the health of the memory (openCheckHealth of open-check-runner.ts), shown by the panel's
// health check: rendered when shown, in the reader's language (the health is cached per language). {lanes} lists the
// lanes by their code names (short, long), which stay as they are; {at} is the time of the last failure as recorded.
import { defineMessages } from "./define.ts";

export const OPEN_CHECK_HEALTH = defineMessages("shared.open-check-health", {
  /** One failing lane: {lane} — short or long; {at} — its last failure. Lanes are joined by ", ". */
  lane_failure: {
    en: "{lane} — last failure {at}",
    ru: "{lane} — последний сбой {at}",
  },
  /** {lanes} — lane_failure of each lane; {sec} — seconds to the next startup try. */
  paused: {
    en: "open check thread could not start (lanes: {lanes}). Writes to the open class are refused with “check server is busy”. The next write will retry the startup after {sec} s. Closed writes, reads and search still work",
    ru: "поток проверки записи в открытый класс не удалось запустить (очереди: {lanes}). Записи в открытый класс отклоняются с ответом «сервер проверки занят». Следующая запись повторит запуск через {sec} с. Закрытые записи, чтение и поиск работают",
  },
  /** {lanes} — lane_failure of each lane. Follows paused after "; " when both apply. */
  retry: {
    en: "the check thread failed to start last time. The next write will try again (lanes: {lanes})",
    ru: "в прошлый раз поток проверки не запустился. Следующая запись попробует снова (очереди: {lanes})",
  },
  /** {threads} — each lane "short 2/2", joined by ", "; {busy}, {timeouts} — counts since startup. */
  running: {
    en: "threads running: {threads}; queue full: {busy} refused, {timeouts} timed out (since startup)",
    ru: "потоки работают: {threads}; очередь полна: отклонено {busy}, не дождались {timeouts} (с запуска)",
  },
  /** After running when the lane of “Test text” failed to start. */
  test_failing: {
    en: "“Test text” in the admin panel: the thread failed to start last time. The next check will try again (records are unaffected)",
    ru: "«Проверить текст» в панели администратора: в прошлый раз поток не запустился. Следующая проверка попробует снова (записи это не затрагивает)",
  },
});
