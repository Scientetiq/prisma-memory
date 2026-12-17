// Backup reporting in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";

const daysText = (n: number): string => `${formatCount(n)} ${pluralOf("es", n, { one: "día", other: "días" })}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralOf("es", n, { one: "copia de seguridad", other: "copias de seguridad" })}`;

export const backupText: Messages<typeof en.backupText> = {
  retention: (days: number): string => `Plazo de conservación configurado actualmente: ${daysText(days)}. Para cambiar el plazo de conservación, ve a la sección «Almacenamiento» de «Configuración» y cambia el valor de «Días de conservación de las copias de seguridad del servidor».`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Última limpieza de copias antiguas: ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual}. Al inicio había ${copiesText(copies)}`;
    return nothing ? `${head}. No se eliminó ninguna.` : removed ? `${head}. Copias eliminadas: ${formatCount(removed)} (antigüedad superior a ${daysText(retention)}). Espacio liberado: ${freed}. Copias conservadas: ${formatCount(kept)}. Copias válidas: ${formatCount(consistent)}.` : `${head}. No se comunicó ninguna eliminación. Copias válidas: ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `Según el último informe de limpieza, no había ninguna copia válida suficientemente reciente, por lo que se conservaron las copias antiguas. Plazo de conservación configurado actualmente: ${daysText(retention)}. Crea una copia nueva y verifícala.`,
  unverified: (count: number): string => `El informe incluye ${copiesText(count)} sin manifiesto de contenido.`,
  waiting: (count: number, bytes: string): string => `${copiesText(count)} sin manifiesto (${bytes}) ${count === 1 ? "ha superado" : "han superado"} el plazo de conservación. Según el informe, ${count === 1 ? "espera" : "esperan"} a que haya tres copias verificadas más recientes.`,
  oldestOverdue: (days: number): string => `La antigüedad comunicada de la copia más antigua conservada en la limpieza es de ${daysText(days)}, más que el plazo de conservación configurado actualmente. Revisa esa copia en el servidor.`,
  oldest: (days: number): string => `Antigüedad de la copia más antigua conservada en el momento de la limpieza: ${daysText(days)}.`,
  stale: (freshDays: number, age: number | null): string => `Según el informe de limpieza, no había ninguna copia válida con menos de ${daysText(freshDays)} de antigüedad.${age === null ? " No se dispone de una fecha válida para la copia válida más reciente." : ` La copia válida más reciente del informe tiene ahora ${daysText(age)} de antigüedad.`} Crea una copia de seguridad.`,
  unknownCount: (count: number): string => `El informe incluye ${copiesText(count)} de antigüedad desconocida. ${count === 1 ? "Revísala" : "Revísalas"} en el servidor.`,
  failedCount: (count: number): string => `Según el informe, no se pudo completar la eliminación de ${copiesText(count)}. ${count === 1 ? "Revísala" : "Revísalas"} en el servidor.`,
  unreadableCount: (count: number): string => `El informe indica ${formatCount(count)} ${pluralOf("es", count, { one: "registro ilegible", other: "registros ilegibles" })} en la carpeta de copias de seguridad. Comprueba los permisos de la carpeta y el disco en el servidor.`,
  markedCount: (count: number): string => `Según el informe, ${copiesText(count)} ${count === 1 ? "tiene" : "tienen"} la marca «keep».`,
  skippedOverdue: (count: number, retention: number): string => `Entradas intactas que el informe indica como vencidas: ${formatCount(count)}. Plazo de conservación configurado actualmente: ${daysText(retention)}. ${count === 1 ? "Revisa esta entrada" : "Revisa estas entradas"} en el servidor antes de decidir si ${count === 1 ? "la eliminas" : "las eliminas"}.`,
  migrationOverdue: (retention: number): string => `El informe indica que los archivos que dejó la migración de la base de datos están vencidos. Plazo de conservación configurado actualmente: ${daysText(retention)}. Verifica la migración y revisa esos archivos antes de decidir qué se puede eliminar.`,
  dailyFailed: (at: string, reason: string): string => `La copia nocturna (${at}) ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Crea otra copia de seguridad.`,
  todayAt: (value1: string | number): string => `hoy, ${value1}`,
  yesterdayAt: (value1: string | number): string => `ayer, ${value1}`,
  at: (value1: string | number, value2: string | number): string => `${value1}, ${value2}`,
  couldNotReadBackupInformationOpenThe: "No se pudo leer la información sobre las copias de seguridad. Abre el informe más tarde.",
  noUsableBackupReport: "No hay ningún informe utilizable sobre la limpieza ni sobre la copia nocturna. Puede haber copias de seguridad. Consulta cómo crearlas en docs/backup.md.",
  oldBackupsHaveNotBeenPrunedYet: "No hay ningún informe de limpieza utilizable.",
  theBackupRetentionPeriodInTheDatabase: "Según el último informe de limpieza, el plazo de conservación no estaba definido o no era válido. Revísalo en la sección «Almacenamiento» de «Configuración».",
  backupPruningIsHeldByAMarker: "El último informe indica que la limpieza estaba en pausa. Comprueba en el servidor por qué se suspendió la limpieza antes de eliminar copias de seguridad.",
  pruningHasNotRunForOverTwo: "El último informe de limpieza tiene más de dos días. Comprueba el servidor.",
  latestValidBackup: (value1: string | number): string => `Última copia de seguridad válida: ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Entradas sin modificar en el informe: ${value1}.`,
  databaseMigrationLeftoversRemainOnTheServer: "El informe indica que en el servidor quedan archivos de la migración de la base de datos.",
  nightlyBackupCreated: (value1: string | number): string => `Fecha de creación de la copia nocturna: ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "La copia nocturna figura como no cifrada. Comprueba cómo se almacena y protege.",
  noNightlyBackupHasBeenCreatedFor: "El último informe de la copia nocturna tiene más de dos días. Comprueba el servidor.",
  noNightlyBackupHasBeenCreatedYet: "No hay ningún informe utilizable de la copia nocturna.",
  unknownAge: "Antigüedad desconocida",
  couldNotDelete: "Error de eliminación",
  unreadable: "No se puede leer",
  markedKeep: "Con marca «keep»",
  awaitingThreeVerifiedBackups: "A la espera de tres copias verificadas",
  untouched: "Sin modificar",
};

export const BY_TEXT: Messages<typeof en.BY_TEXT> = { "db-dump": "justo después de una copia de seguridad", deploy: "durante el despliegue", daily: "según la programación nocturna", manual: "de forma manual" };

export const TIMER_OFF: Messages<typeof en.TIMER_OFF> = {
  disabled: "El último informe de limpieza indica que la programación nocturna estaba desactivada. Revisa la configuración del servidor.",
  missing: "El último informe de limpieza indica que faltaba la programación nocturna. Revisa la configuración del servidor.",
};

export const DAILY_SKIP: Messages<typeof en.DAILY_SKIP> = {
  deploy_busy: "no se creó porque el despliegue duró más de una hora",
  disk_low: "no se creó por falta de espacio en disco. Libera espacio en el servidor",
  dump_failed: "no se completó",
};
