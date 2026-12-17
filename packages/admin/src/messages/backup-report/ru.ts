import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";
import { pluralRu } from "../../i18n/core";
const daysText = (n: number): string => `${formatCount(n)} ${pluralRu(n, ["день", "дня", "дней"])}`;
const daysGen = (n: number): string => `${formatCount(n)} ${pluralRu(n, ["дня", "дней", "дней"])}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralRu(n, ["копия", "копии", "копий"])}`;

export const backupText: Messages<typeof en.backupText> = {
  retention: (days: number): string => `Текущая настройка срока хранения — ${daysText(days)}. Срок меняется в настройках, раздел «Хранилище» («Сколько дней хранить резервные копии на сервере»).`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Последняя чистка — ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual}: было ${copiesText(copies)}`;
    return nothing ? `${head}, ничего не удалено.` : removed ? `${head}, удалено ${formatCount(removed)} старше ${daysGen(retention)} (освобождено ${freed}), осталось ${formatCount(kept)}. Годных копий — ${formatCount(consistent)}.` : `${head}, сведений об удалении копий нет. Годных копий — ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `По последнему отчёту о чистке свежей годной копии не нашлось, поэтому старые копии оставлены. Текущая настройка срока хранения — ${daysText(retention)}. Снимите свежую копию и проверьте, что она годна.`,
  unverified: (count: number): string => `По отчёту копий без описи содержимого — ${formatCount(count)}.`,
  waiting: (count: number, bytes: string): string => `${copiesText(count)} без описи старше срока (${bytes}): по отчёту ${count === 1 ? "она ждёт" : "они ждут"} трёх проверенных копий новее себя.`,
  oldestOverdue: (days: number): string => `По отчёту возраст самой старой копии, оставленной при чистке, — ${daysText(days)}, дольше текущей настройки срока хранения. Проверьте эту копию на сервере.`,
  oldest: (days: number): string => `Возраст самой старой оставленной копии на момент чистки — ${daysText(days)}.`,
  stale: (freshDays: number, age: number | null): string => `По отчёту о чистке годной копии моложе ${daysGen(freshDays)} не было.${age === null ? " Нет достоверных сведений о дате самой свежей годной копии." : ` Самой свежей годной копии из отчёта сейчас ${daysText(age)}.`} Снимите копию.`,
  unknownCount: (count: number): string => `По отчёту у ${formatCount(count)} ${pluralRu(count, ["копии", "копий", "копий"])} возраст не известен. Проверьте ${count === 1 ? "её" : "их"} на сервере.`,
  failedCount: (count: number): string => `По отчёту копий, которые не удалось удалить, — ${formatCount(count)}. Проверьте ${count === 1 ? "эту копию" : "эти копии"} на сервере.`,
  unreadableCount: (count: number): string => `По отчёту в каталоге копий ${formatCount(count)} ${pluralRu(count, ["нечитаемая запись", "нечитаемые записи", "нечитаемых записей"])}. Проверьте на сервере права на каталог копий и диск.`,
  markedCount: (count: number): string => `По отчёту ${copiesText(count)} ${pluralRu(count, ["помечена", "помечены", "помечены"])} «держать».`,
  skippedOverdue: (count: number, retention: number): string => `Не тронутых чисткой записей, отмеченных в отчёте как просроченные, — ${formatCount(count)}. Текущая настройка срока хранения — ${daysText(retention)}. Проверьте ${count === 1 ? "эту запись" : "эти записи"} на сервере, прежде чем решать, удалять ли ${count === 1 ? "её" : "их"}.`,
  migrationOverdue: (retention: number): string => `В отчёте следы переезда баз на новую установку отмечены как просроченные. Текущая настройка срока хранения — ${daysText(retention)}. Сверьте переезд и проверьте эти файлы, прежде чем решать, что можно удалить.`,
  dailyFailed: (at: string, reason: string): string => `Ночная копия ${at} ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Копию нужно снять заново.`,
  todayAt: (value1: string | number): string => `сегодня в ${value1}`,
  yesterdayAt: (value1: string | number): string => `вчера в ${value1}`,
  at: (value1: string | number, value2: string | number): string => `${value1} в ${value2}`,
  couldNotReadBackupInformationOpenThe: "Сведения о резервных копиях сейчас не прочитались — откройте отчёт позже.",
  noUsableBackupReport: "Нет пригодных для показа сведений о чистке и ночной копии. Резервные копии могут существовать. Как их сделать, описано в руководстве по резервному копированию и восстановлению.",
  oldBackupsHaveNotBeenPrunedYet: "Нет пригодных для показа сведений о чистке.",
  theBackupRetentionPeriodInTheDatabase: "По последнему отчёту о чистке срок хранения копий не задан или задан неверно. Проверьте его в настройках, раздел «Хранилище».",
  backupPruningIsHeldByAMarker: "По последнему отчёту чистка приостановлена. Прежде чем удалять копии, проверьте на сервере, почему чистка приостановлена.",
  pruningHasNotRunForOverTwo: "Последнему отчёту о чистке больше двух суток. Проверьте сервер.",
  latestValidBackup: (value1: string | number): string => `Самая свежая годная копия — ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Не тронутых чисткой записей в отчёте — ${value1}.`,
  databaseMigrationLeftoversRemainOnTheServer: "По отчёту на сервере лежат следы переезда баз на новую установку.",
  nightlyBackupCreated: (value1: string | number): string => `Ночная копия снята ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "По отчёту ночная копия не зашифрована. Проверьте, как она хранится и защищена.",
  noNightlyBackupHasBeenCreatedFor: "Последнему отчёту о ночной копии больше двух суток. Проверьте сервер.",
  noNightlyBackupHasBeenCreatedYet: "Нет пригодных для показа сведений о ночной копии.",
  unknownAge: "Возраст не известен",
  couldNotDelete: "Не удалось удалить",
  unreadable: "Не читается",
  markedKeep: "Помечены «держать»",
  awaitingThreeVerifiedBackups: "Ждут трёх проверенных",
  untouched: "Не тронуто",
};

export const BY_TEXT: Messages<typeof en.BY_TEXT> = { "db-dump": "сразу после снятия копии", deploy: "при выкладке", daily: "ночью по расписанию", manual: "вручную" };

export const TIMER_OFF: Messages<typeof en.TIMER_OFF> = {
  disabled: "По последнему отчёту о чистке ночное расписание отключено. Проверьте настройки сервера.",
  missing: "По последнему отчёту о чистке ночное расписание отсутствует. Проверьте настройки сервера.",
};

export const DAILY_SKIP: Messages<typeof en.DAILY_SKIP> = {
  deploy_busy: "не снималась: выкладка шла дольше часа",
  disk_low: "не снималась: места на диске не хватило бы — освободите место на сервере",
  dump_failed: "не получилась",
};
