// The server backup report texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
const daysText = (n: number): string => `${formatCount(n)} ${pluralOf("fr", n, { one: "jour", other: "jours" })}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralOf("fr", n, { one: "sauvegarde", other: "sauvegardes" })}`;
const sg = (count: number, one: string, many: string): string => (count === 1 ? one : many);

export const backupText: Messages<typeof en.backupText> = {
  retention: (days: number): string => `Les sauvegardes de la base de données du serveur sont conservées pendant ${daysText(days)}, puis supprimées. Les trois dernières sauvegardes valides sont toujours conservées. Modifiez la durée de conservation dans les paramètres, rubrique « Stockage » (« Jours de conservation des sauvegardes du serveur »).`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Dernière purge : ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual} ; au départ : ${copiesText(copies)}`;
    return nothing ? `${head} ; rien n’a été supprimé.` : removed ? `${head} ; supprimées : ${formatCount(removed)}, plus anciennes que ${daysText(retention)} (${freed} libérés) ; conservées : ${formatCount(kept)}, dont ${formatCount(consistent)} valides.` : `${head} ; aucune sauvegarde de plus de ${daysText(retention)}, donc rien n’a été supprimé. Sauvegardes valides : ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `Aucune sauvegarde valide de moins de ${daysText(retention)} ; les sauvegardes ont peut-être cessé de fonctionner. Les anciennes sont conservées pour que le serveur n’en soit pas privé. Créez et vérifiez une sauvegarde récente ; la prochaine purge supprimera les anciennes.`,
  unverified: (count: number): string => `${copiesText(count)} sans manifeste de contenu ${sg(count, "a été créée", "ont été créées")} avec l’ancienne méthode et ${sg(count, "n’est pas vérifiée", "ne sont pas vérifiées")}. ${sg(count, "Elle ne compte", "Elles ne comptent")} comme ${sg(count, "valide", "valides")} que tant que le serveur n’a aucune sauvegarde vérifiée.`,
  waiting: (count: number, bytes: string): string => `${copiesText(count)} sans manifeste, au-delà de la durée de conservation (${bytes}), ${sg(count, "attend", "attendent")} trois sauvegardes vérifiées plus récentes et ${sg(count, "sera supprimée", "seront supprimées")} automatiquement. Les sauvegardes de nuit comportent désormais un manifeste ; cela prend en général environ trois nuits.`,
  oldestOverdue: (days: number): string => `La plus ancienne sauvegarde du serveur date de ${daysText(days)}, au-delà de la durée de conservation. Elle est conservée parce qu’elle fait partie des trois dernières sauvegardes valides, qu’elle est marquée « à conserver », ou qu’elle attend trois sauvegardes vérifiées faute de manifeste. Elle contient encore des données supprimées par des personnes, jusqu’à l’arrivée de sauvegardes valides récentes ou la levée du marqueur.`,
  oldest: (days: number): string => `La plus ancienne sauvegarde du serveur date de ${daysText(days)}.`,
  stale: (freshDays: number, age: number | null): string => `Aucune sauvegarde valide de moins de ${daysText(freshDays)}${age === null ? " : aucune sauvegarde valide n’existe sur le serveur" : ` : la dernière date de ${daysText(age)}`}. Créez une sauvegarde.`,
  unknownCount: (count: number): string => `${copiesText(count)} ${sg(count, "a un âge inconnu", "ont un âge inconnu")}. La purge ne ${sg(count, "la", "les")} touche pas. Décidez à la main ${sg(count, "si elle est nécessaire", "si elles sont nécessaires")}.`,
  failedCount: (count: number): string => `Impossible de supprimer ${copiesText(count)} ; ${sg(count, "elle occupe encore", "elles occupent encore")} de l’espace disque. Vérifiez les droits du serveur sur le répertoire des sauvegardes.`,
  unreadableCount: (count: number): string => `Impossible de lire ${formatCount(count)} ${pluralOf("fr", count, { one: "élément", other: "éléments" })} du répertoire des sauvegardes. La purge ne touche pas à ${sg(count, "cet élément", "ces éléments")}, et son plan est incomplet. Vérifiez les droits du répertoire et le disque en suivant le guide d’exploitation.`,
  markedCount: (count: number): string => `${copiesText(count)} ${sg(count, "est marquée", "sont marquées")} « à conserver » ; la purge ne ${sg(count, "la", "les")} supprime pas. Levez le marqueur quand la sauvegarde n’est plus nécessaire.`,
  skippedOverdue: (count: number, retention: number): string => `Parmi les sauvegardes non touchées, ${copiesText(count)} ${sg(count, "est restée", "sont restées")} plus de ${daysText(retention)}. Les données supprimées par des personnes y restent. Supprimez-${sg(count, "la", "les")} à la main sur le serveur en suivant le guide d’exploitation.`,
  migrationOverdue: (retention: number): string => `Des restes de migration de base de données sont conservés depuis plus de ${daysText(retention)}. Ils contiennent une copie complète non chiffrée de la base. Après avoir vérifié la migration, supprimez-les à la main en suivant le guide d’exploitation.`,
  dailyFailed: (at: string, reason: string): string => `Sauvegarde de nuit ${at} : ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Créez une autre sauvegarde.`,
  todayAt: (value1: string | number): string => `aujourd’hui à ${value1}`,
  yesterdayAt: (value1: string | number): string => `hier à ${value1}`,
  at: (value1: string | number, value2: string | number): string => `le ${value1} à ${value2}`,
  couldNotReadBackupInformationOpenThe: "Impossible de lire les informations de sauvegarde : rouvrez le rapport plus tard.",
  oldBackupsHaveNotBeenPrunedYet: "Les anciennes sauvegardes n’ont pas encore été purgées. La purge s’exécute après chaque sauvegarde, pendant le déploiement et chaque nuit.",
  theBackupRetentionPeriodInTheDatabase: "La durée de conservation des sauvegardes dans la base de données est absente ou non valide ; les anciennes sauvegardes sont donc conservées. Définissez-la de nouveau dans les paramètres, rubrique « Stockage ».",
  backupPruningIsHeldByAMarker: "La purge des sauvegardes est bloquée par un marqueur sur le serveur. Rien n’est supprimé tant qu’il n’est pas levé. Cela se produit à la première purge (déploiement, sauvegarde, nuit ou purge manuelle, avant que state/backup-prune.reviewed existe) ou pendant une récupération. Examinez le plan de purge, décidez du sort des sauvegardes d’âge inconnu, puis levez le marqueur en suivant le guide d’exploitation.",
  pruningHasNotRunForOverTwo: "La purge ne s’est pas exécutée depuis plus de deux jours ; la planification de nuit s’est peut-être arrêtée. Vérifiez-la en suivant le guide d’exploitation.",
  latestValidBackup: (value1: string | number): string => `Dernière sauvegarde valide : ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Non touchées : ${value1}. Les liens, les sauvegardes appartenant à une autre personne et les copies du service de sauvegarde sont exclus de la purge.`,
  databaseMigrationLeftoversRemainOnTheServer: "Des restes de migration de base de données subsistent sur le serveur. Supprimez-les à la main après vérification ; la purge n’y touche pas.",
  nightlyBackupCreated: (value1: string | number): string => `Sauvegarde de nuit créée ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "La sauvegarde de nuit n’est pas chiffrée : aucune clé de chiffrement des sauvegardes n’est définie sur le serveur. Toute personne ayant accès au disque du serveur ou à ses instantanés peut la lire. Définissez la clé en suivant le guide d’exploitation.",
  noNightlyBackupHasBeenCreatedFor: "Aucune sauvegarde de nuit n’a été créée depuis plus de deux jours. Vérifiez la planification de nuit du serveur.",
  noNightlyBackupHasBeenCreatedYet: "Aucune sauvegarde de nuit n’a encore été créée. Le serveur n’a pas indiqué si la planification est activée. S’il n’y a pas de sauvegarde au matin, vérifiez la planification en suivant le guide d’exploitation.",
  unknownAge: "Âge inconnu",
  couldNotDelete: "Suppression impossible",
  unreadable: "Illisible",
  markedKeep: "Marquées « à conserver »",
  awaitingThreeVerifiedBackups: "En attente de trois sauvegardes vérifiées",
  untouched: "Non touchées",
};

export const BY_TEXT: Messages<typeof en.BY_TEXT> = { "db-dump": "juste après la sauvegarde", deploy: "pendant le déploiement", daily: "selon la planification de nuit", manual: "manuellement" };

export const TIMER_OFF: Messages<typeof en.TIMER_OFF> = {
  disabled: "La planification de nuit des sauvegardes du serveur est désactivée ; ni les sauvegardes ni la purge ne s’exécutent la nuit. Activez-la en suivant le guide d’exploitation (le prochain déploiement l’activera aussi).",
  missing: "La planification de nuit des sauvegardes du serveur n’est pas installée ; ni les sauvegardes ni la purge ne s’exécutent la nuit. Le déploiement l’installe ; vérifiez sa sortie en suivant le guide d’exploitation.",
};

export const DAILY_SKIP: Messages<typeof en.DAILY_SKIP> = {
  deploy_busy: "non créée, le déploiement a duré plus d’une heure",
  disk_low: "non créée, espace disque insuffisant (libérez de l’espace sur le serveur)",
  dump_failed: "échec, consultez le journal du serveur pour connaître le motif",
};
