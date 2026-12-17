// The server backup report texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
const daysText = (n: number): string => `${formatCount(n)} ${pluralOf("fr", n, { one: "jour", other: "jours" })}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralOf("fr", n, { one: "sauvegarde", other: "sauvegardes" })}`;
const sg = (count: number, one: string, many: string): string => (count === 1 ? one : many);

export const backupText: Messages<typeof en.backupText> = {
  retention: (days: number): string => `Durée de conservation actuellement réglée : ${daysText(days)}. Modifiez la durée de conservation dans les paramètres, rubrique « Stockage » (« Jours de conservation des sauvegardes du serveur »).`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Dernière purge : ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual} ; au départ : ${copiesText(copies)}`;
    return nothing ? `${head} ; rien n’a été supprimé.` : removed ? `${head} ; supprimées : ${formatCount(removed)}, plus anciennes que ${daysText(retention)} (${freed} libérés) ; conservées : ${formatCount(kept)}. Sauvegardes valides : ${formatCount(consistent)}.` : `${head} ; aucune suppression signalée. Sauvegardes valides : ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `D’après le dernier rapport de purge, aucune sauvegarde valide n’était assez récente ; les anciennes ont donc été conservées. Durée de conservation actuellement réglée : ${daysText(retention)}. Créez une sauvegarde récente et vérifiez-la.`,
  unverified: (count: number): string => `Le rapport mentionne ${copiesText(count)} sans manifeste de contenu.`,
  waiting: (count: number, bytes: string): string => `${copiesText(count)} sans manifeste, au-delà de la durée de conservation (${bytes}) : d’après le rapport, ${sg(count, "elle attend", "elles attendent")} trois sauvegardes vérifiées plus récentes.`,
  oldestOverdue: (days: number): string => `L’âge signalé de la plus ancienne sauvegarde conservée lors de la purge est de ${daysText(days)}, plus que la durée de conservation actuellement réglée. Vérifiez cette sauvegarde sur le serveur.`,
  oldest: (days: number): string => `Âge de la plus ancienne sauvegarde conservée au moment de la purge : ${daysText(days)}.`,
  stale: (freshDays: number, age: number | null): string => `D’après le rapport de purge, aucune sauvegarde valide ne datait de moins de ${daysText(freshDays)}.${age === null ? " La date de la dernière sauvegarde valide n’est pas utilisable." : ` La dernière sauvegarde valide du rapport date maintenant de ${daysText(age)}.`} Créez une sauvegarde.`,
  unknownCount: (count: number): string => `Le rapport mentionne ${copiesText(count)} d’âge inconnu. Vérifiez-${sg(count, "la", "les")} sur le serveur.`,
  failedCount: (count: number): string => `D’après le rapport, ${copiesText(count)} n’${sg(count, "a", "ont")} pas pu être ${sg(count, "supprimée", "supprimées")}. Vérifiez-${sg(count, "la", "les")} sur le serveur.`,
  unreadableCount: (count: number): string => `Le rapport signale ${formatCount(count)} ${pluralOf("fr", count, { one: "élément illisible", other: "éléments illisibles" })} dans le répertoire des sauvegardes. Vérifiez les droits du répertoire et le disque sur le serveur.`,
  markedCount: (count: number): string => `D’après le rapport, ${copiesText(count)} ${sg(count, "est marquée", "sont marquées")} « à conserver ».`,
  skippedOverdue: (count: number, retention: number): string => `Éléments non touchés signalés avec un délai dépassé : ${formatCount(count)}. Durée de conservation actuellement réglée : ${daysText(retention)}. Examinez ${sg(count, "cet élément", "ces éléments")} sur le serveur avant de décider de ${sg(count, "le", "les")} supprimer.`,
  migrationOverdue: (retention: number): string => `Le rapport signale des restes de migration de base de données avec un délai dépassé. Durée de conservation actuellement réglée : ${daysText(retention)}. Vérifiez la migration et examinez ces fichiers avant de décider de ce qui peut être supprimé.`,
  dailyFailed: (at: string, reason: string): string => `Sauvegarde de nuit ${at} : ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Créez une autre sauvegarde.`,
  todayAt: (value1: string | number): string => `aujourd’hui à ${value1}`,
  yesterdayAt: (value1: string | number): string => `hier à ${value1}`,
  at: (value1: string | number, value2: string | number): string => `le ${value1} à ${value2}`,
  couldNotReadBackupInformationOpenThe: "Impossible de lire les informations de sauvegarde : rouvrez le rapport plus tard.",
  noUsableBackupReport: "Aucun rapport utilisable sur la purge ou la sauvegarde de nuit n’est disponible. Des sauvegardes peuvent exister. Consultez docs/backup.md pour savoir comment en créer.",
  oldBackupsHaveNotBeenPrunedYet: "Aucun rapport de purge utilisable n’est disponible.",
  theBackupRetentionPeriodInTheDatabase: "D’après le dernier rapport de purge, la durée de conservation était absente ou non valide. Vérifiez-la dans les paramètres, rubrique « Stockage ».",
  backupPruningIsHeldByAMarker: "Le dernier rapport indique que la purge était suspendue. Vérifiez sur le serveur pourquoi la purge a été suspendue avant de supprimer des sauvegardes.",
  pruningHasNotRunForOverTwo: "Le dernier rapport de purge date de plus de deux jours. Vérifiez le serveur.",
  latestValidBackup: (value1: string | number): string => `Dernière sauvegarde valide : ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Éléments non touchés dans le rapport : ${value1}.`,
  databaseMigrationLeftoversRemainOnTheServer: "Le rapport signale des restes de migration de base de données sur le serveur.",
  nightlyBackupCreated: (value1: string | number): string => `Sauvegarde de nuit créée ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "La sauvegarde de nuit a été signalée comme non chiffrée. Vérifiez son stockage et sa protection.",
  noNightlyBackupHasBeenCreatedFor: "Le dernier rapport de sauvegarde de nuit date de plus de deux jours. Vérifiez le serveur.",
  noNightlyBackupHasBeenCreatedYet: "Aucun rapport utilisable sur la sauvegarde de nuit n’est disponible.",
  unknownAge: "Âge inconnu",
  couldNotDelete: "Suppression impossible",
  unreadable: "Illisible",
  markedKeep: "Marquées « à conserver »",
  awaitingThreeVerifiedBackups: "En attente de trois sauvegardes vérifiées",
  untouched: "Non touchées",
};

export const BY_TEXT: Messages<typeof en.BY_TEXT> = { "db-dump": "juste après la sauvegarde", deploy: "pendant le déploiement", daily: "selon la planification de nuit", manual: "manuellement" };

export const TIMER_OFF: Messages<typeof en.TIMER_OFF> = {
  disabled: "Le dernier rapport de purge indique que la planification de nuit était désactivée. Vérifiez la configuration du serveur.",
  missing: "Le dernier rapport de purge indique que la planification de nuit était absente. Vérifiez la configuration du serveur.",
};

export const DAILY_SKIP: Messages<typeof en.DAILY_SKIP> = {
  deploy_busy: "non créée, le déploiement a duré plus d’une heure",
  disk_low: "non créée, espace disque insuffisant (libérez de l’espace sur le serveur)",
  dump_failed: "échec",
};
