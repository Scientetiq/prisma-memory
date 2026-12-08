// Backup reporting in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";

const daysText = (n: number): string => `${formatCount(n)} ${pluralOf("es", n, { one: "día", other: "días" })}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralOf("es", n, { one: "copia de seguridad", other: "copias de seguridad" })}`;

export const backupText: Messages<typeof en.backupText> = {
  retention: (days: number): string => `Las copias de seguridad de la base de datos del servidor se conservan durante ${daysText(days)} y después se eliminan. Siempre se conservan las tres copias válidas más recientes. Para cambiar el plazo de conservación, ve a la sección «Almacenamiento» de «Configuración» y cambia el valor de «Días de conservación de las copias de seguridad del servidor».`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Última limpieza de copias antiguas: ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual}. Al inicio había ${copiesText(copies)}`;
    return nothing ? `${head}. No se eliminó ninguna.` : removed ? `${head}. Copias eliminadas: ${formatCount(removed)} (antigüedad superior a ${daysText(retention)}). Espacio liberado: ${freed}. Copias conservadas: ${formatCount(kept)}. Copias válidas entre las conservadas: ${formatCount(consistent)}.` : `${head}. No había copias de más de ${daysText(retention)}, así que no se eliminó ninguna. Copias válidas: ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `No hay ninguna copia de seguridad válida con menos de ${daysText(retention)} de antigüedad. Es posible que las copias hayan dejado de funcionar. Se conservan las copias antiguas para que el servidor no se quede sin ninguna. Crea una copia nueva y verifícala. La siguiente limpieza eliminará las copias antiguas.`,
  unverified: (count: number): string => `${copiesText(count)} sin manifiesto de contenido ${count === 1 ? "se creó" : "se crearon"} con el método anterior y ${count === 1 ? "sigue sin verificar" : "siguen sin verificar"}. Una copia de este tipo solo se considera válida si el servidor no tiene ninguna copia verificada.`,
  waiting: (count: number, bytes: string): string => `${copiesText(count)} sin manifiesto (${bytes}) ${count === 1 ? "ha superado" : "han superado"} el plazo de conservación. Cuando haya tres copias verificadas más recientes, se eliminarán automáticamente las copias pendientes. Las copias nocturnas ya incluyen un manifiesto. La espera suele ser de unas tres noches.`,
  oldestOverdue: (days: number): string => `La copia de seguridad más antigua del servidor tiene ${daysText(days)} de antigüedad y ya ha superado el plazo de conservación. Se conserva por ser una de las tres últimas copias válidas, por tener la marca «keep» o porque carece de manifiesto y se esperan tres copias verificadas. Sigue conteniendo datos que las personas han eliminado hasta que haya copias válidas nuevas o se quite la marca.`,
  oldest: (days: number): string => `La copia de seguridad más antigua del servidor tiene ${daysText(days)} de antigüedad.`,
  stale: (freshDays: number, age: number | null): string => `No hay ninguna copia de seguridad válida con menos de ${daysText(freshDays)} de antigüedad${age === null ? ". El servidor no tiene ninguna copia válida" : `. La más reciente tiene ${daysText(age)} de antigüedad`}. Crea una copia de seguridad.`,
  unknownCount: (count: number): string => `${copiesText(count)} ${count === 1 ? "tiene" : "tienen"} una antigüedad desconocida. La limpieza ${count === 1 ? "la deja intacta" : "las deja intactas"}. Decide manualmente si ${count === 1 ? "hace falta" : "hacen falta"}.`,
  failedCount: (count: number): string => `No se pudo completar la eliminación de ${copiesText(count)}. Aún ${count === 1 ? "ocupa" : "ocupan"} espacio en disco. Comprueba los permisos del servidor en la carpeta de copias de seguridad.`,
  unreadableCount: (count: number): string => `No se han podido leer ${formatCount(count)} ${pluralOf("es", count, { one: "registro", other: "registros" })} de la carpeta de copias de seguridad. La limpieza ${count === 1 ? "lo deja intacto" : "los deja intactos"} y el plan de limpieza está incompleto. Comprueba los permisos de la carpeta y el disco según el manual operativo.`,
  markedCount: (count: number): string => `${copiesText(count)} ${count === 1 ? "tiene" : "tienen"} la marca «keep». La limpieza ${count === 1 ? "la conserva" : "las conserva"}. Quita la marca cuando la copia ya no haga falta.`,
  skippedOverdue: (count: number, retention: number): string => `De las copias que quedaron intactas, ${copiesText(count)} ${count === 1 ? "lleva" : "llevan"} más de ${daysText(retention)} en el servidor. Todavía ${count === 1 ? "contiene" : "contienen"} datos que las personas han eliminado. ${count === 1 ? "Elimínala" : "Elimínalas"} manualmente del servidor según el manual operativo.`,
  migrationOverdue: (retention: number): string => `Los archivos que dejó la migración de la base de datos se conservan desde hace más de ${daysText(retention)}. Contienen una copia completa de la base de datos sin cifrar. Tras verificar la migración, elimínalos manualmente según el manual operativo.`,
  dailyFailed: (at: string, reason: string): string => `La copia nocturna (${at}) ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Crea otra copia de seguridad.`,
  todayAt: (value1: string | number): string => `hoy, ${value1}`,
  yesterdayAt: (value1: string | number): string => `ayer, ${value1}`,
  at: (value1: string | number, value2: string | number): string => `${value1}, ${value2}`,
  couldNotReadBackupInformationOpenThe: "No se pudo leer la información sobre las copias de seguridad. Abre el informe más tarde.",
  oldBackupsHaveNotBeenPrunedYet: "Aún no se ha ejecutado la limpieza de copias de seguridad antiguas. La limpieza se ejecuta después de cada copia, durante el despliegue y una vez por noche.",
  theBackupRetentionPeriodInTheDatabase: "El plazo de conservación de las copias de seguridad en la base de datos no se ha definido o no es válido. Por eso se conservan las copias antiguas. Vuelve a definirlo en la sección «Almacenamiento» de «Configuración».",
  backupPruningIsHeldByAMarker: "Una marca en el servidor impide la limpieza de copias antiguas. No se elimina nada hasta que se quite. Esto sucede en la primera limpieza (durante el despliegue, después de una copia, de noche o de forma manual, antes de que exista state/backup-prune.reviewed) o durante la recuperación. Revisa el plan de limpieza, decide qué hacer con las copias de antigüedad desconocida y quita la marca según el manual operativo.",
  pruningHasNotRunForOverTwo: "La limpieza no se ha ejecutado en más de dos días. Es posible que la tarea nocturna programada se haya detenido. Compruébala según el manual operativo.",
  latestValidBackup: (value1: string | number): string => `Última copia de seguridad válida: ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Sin modificar (${value1}): la limpieza excluye los enlaces, las copias de seguridad de otra cuenta y las copias del servicio de copias de seguridad.`,
  databaseMigrationLeftoversRemainOnTheServer: "En el servidor quedan archivos de la migración de la base de datos. Elimínalos manualmente tras verificar la migración. La limpieza no los elimina.",
  nightlyBackupCreated: (value1: string | number): string => `Fecha de creación de la copia nocturna: ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "La copia nocturna está sin cifrar porque el servidor no tiene una clave de cifrado para las copias de seguridad. Cualquiera que tenga acceso al disco del servidor o a sus instantáneas puede leerla. Configura la clave según el manual operativo.",
  noNightlyBackupHasBeenCreatedFor: "No se ha creado ninguna copia nocturna en más de dos días. Comprueba la programación nocturna del servidor.",
  noNightlyBackupHasBeenCreatedYet: "Aún no se ha creado ninguna copia nocturna. El servidor no ha indicado si la tarea está activada. Si al llegar la mañana no hay ninguna copia, comprueba la programación según el manual operativo.",
  unknownAge: "Antigüedad desconocida",
  couldNotDelete: "Error de eliminación",
  unreadable: "No se puede leer",
  markedKeep: "Con marca «keep»",
  awaitingThreeVerifiedBackups: "A la espera de tres copias verificadas",
  untouched: "Sin modificar",
};

export const BY_TEXT: Messages<typeof en.BY_TEXT> = { "db-dump": "justo después de una copia de seguridad", deploy: "durante el despliegue", daily: "según la programación nocturna", manual: "de forma manual" };

export const TIMER_OFF: Messages<typeof en.TIMER_OFF> = {
  disabled: "La tarea nocturna de copias de seguridad del servidor está desactivada. De noche no se crean copias ni se ejecuta la limpieza. Actívala según el manual operativo. El próximo despliegue también la activará.",
  missing: "La tarea nocturna de copias de seguridad del servidor no está instalada. De noche no se crean copias ni se ejecuta la limpieza. El despliegue instala esta tarea. Comprueba el resultado del despliegue según el manual operativo.",
};

export const DAILY_SKIP: Messages<typeof en.DAILY_SKIP> = {
  deploy_busy: "no se creó porque el despliegue duró más de una hora",
  disk_low: "no se creó por falta de espacio en disco. Libera espacio en el servidor",
  dump_failed: "no se completó. Consulta el registro del servidor para conocer el motivo",
};
