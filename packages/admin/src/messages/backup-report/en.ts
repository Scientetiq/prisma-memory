import { formatCount } from "../../i18n/format";
import { pluralEn } from "../../i18n/core";
const daysText = (n: number): string => `${formatCount(n)} ${pluralEn(n, "day", "days")}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralEn(n, "backup", "backups")}`;

export const backupText = {
  retention: (days: number): string => `Current retention setting — ${daysText(days)}. Change the retention period in Settings, “Storage” (“Server backup retention, days”).`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Last pruning — ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual}: started with ${copiesText(copies)}`;
    return nothing ? `${head}; nothing deleted.` : removed ? `${head}; deleted ${formatCount(removed)} older than ${daysText(retention)} (freed ${freed}); kept ${formatCount(kept)}. Valid backups — ${formatCount(consistent)}.` : `${head}; no deletions reported. Valid backups — ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `The last pruning report recorded no sufficiently recent valid backup, so old backups were kept. Current retention setting — ${daysText(retention)}. Create a fresh backup and verify it.`,
  unverified: (count: number): string => `The report lists ${copiesText(count)} without a content manifest.`,
  waiting: (count: number, bytes: string): string => `${copiesText(count)} without a manifest, beyond retention (${bytes}): the report lists ${count === 1 ? "it" : "them"} as awaiting three newer verified backups.`,
  oldestOverdue: (days: number): string => `The reported age of the oldest backup kept at pruning is ${daysText(days)}, longer than the current retention setting. Check this backup on the server.`,
  oldest: (days: number): string => `Age of the oldest backup kept at the time of pruning — ${daysText(days)}.`,
  stale: (freshDays: number, age: number | null): string => `The pruning report flags a lack of valid backups less than ${daysText(freshDays)} old.${age === null ? " No usable date is available for the latest valid backup." : ` The latest valid backup in that report is now ${daysText(age)} old.`} Create a backup.`,
  unknownCount: (count: number): string => `The report lists ${copiesText(count)} with an unknown age. Check ${count === 1 ? "it" : "them"} on the server.`,
  failedCount: (count: number): string => `The report lists ${copiesText(count)} that could not be deleted. Check ${count === 1 ? "it" : "them"} on the server.`,
  unreadableCount: (count: number): string => `The report lists ${formatCount(count)} unreadable ${pluralEn(count, "entry", "entries")} in the backup directory. Check the directory permissions and the disk on the server.`,
  markedCount: (count: number): string => `The report lists ${copiesText(count)} marked “keep”.`,
  skippedOverdue: (count: number, retention: number): string => `Untouched entries reported as overdue — ${formatCount(count)}. Current retention setting — ${daysText(retention)}. Review ${count === 1 ? "this entry" : "these entries"} on the server before deciding whether to delete ${count === 1 ? "it" : "them"}.`,
  migrationOverdue: (retention: number): string => `The report flags database migration files as overdue. Current retention setting — ${daysText(retention)}. Verify the migration and inspect the files before deciding what can be removed.`,
  dailyFailed: (at: string, reason: string): string => `Nightly backup ${at} ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Create another backup.`,
  todayAt: (value1: string | number): string => `today at ${value1}`,
  yesterdayAt: (value1: string | number): string => `yesterday at ${value1}`,
  at: (value1: string | number, value2: string | number): string => `${value1} at ${value2}`,
  couldNotReadBackupInformationOpenThe: "Could not read backup information — open the report later.",
  noUsableBackupReport: "No usable pruning or nightly backup report is available. Backups may exist. See docs/backup.md for instructions on making backups.",
  oldBackupsHaveNotBeenPrunedYet: "No usable pruning report is available.",
  theBackupRetentionPeriodInTheDatabase: "The last pruning report listed the retention setting as missing or invalid. Check it in Settings, “Storage”.",
  backupPruningIsHeldByAMarker: "The last report indicated that pruning was on hold. Check the hold on the server before deleting any backups.",
  pruningHasNotRunForOverTwo: "The last pruning report is over two days old. Check the server.",
  latestValidBackup: (value1: string | number): string => `Latest valid backup — ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Untouched entries in the report — ${value1}.`,
  databaseMigrationLeftoversRemainOnTheServer: "The report lists database migration files on the server.",
  nightlyBackupCreated: (value1: string | number): string => `Nightly backup created ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "The nightly backup was reported as unencrypted. Check how it is stored and protected.",
  noNightlyBackupHasBeenCreatedFor: "The last nightly backup report is over two days old. Check the server.",
  noNightlyBackupHasBeenCreatedYet: "No usable nightly backup report is available.",
  unknownAge: "Unknown age",
  couldNotDelete: "Could not delete",
  unreadable: "Unreadable",
  markedKeep: "Marked “keep”",
  awaitingThreeVerifiedBackups: "Awaiting three verified backups",
  untouched: "Untouched",
};

export const BY_TEXT: Record<string, string> = { "db-dump": "immediately after backup", deploy: "during deployment", daily: "on the nightly schedule", manual: "manually" };

export const TIMER_OFF: Record<string, string> = {
  disabled: "The last pruning report listed the nightly schedule as disabled. Check the server configuration.",
  missing: "The last pruning report listed the nightly schedule as missing. Check the server configuration.",
};

export const DAILY_SKIP: Record<string, string> = {
  deploy_busy: "was not created: deployment took over an hour",
  disk_low: "was not created: insufficient disk space — free space on the server",
  dump_failed: "failed",
};
