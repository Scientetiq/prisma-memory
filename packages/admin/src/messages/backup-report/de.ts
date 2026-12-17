// The server backup report texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
const daysText = (n: number): string => `${formatCount(n)} ${pluralOf("de", n, { one: "Tag", other: "Tage" })}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralOf("de", n, { one: "Sicherung", other: "Sicherungen" })}`;

export const backupText: Messages<typeof en.backupText> = {
  retention: (days: number): string => `Aktuelle Einstellung der Aufbewahrungsfrist – ${daysText(days)}. Die Aufbewahrungsfrist ändern Sie unter „Einstellungen“, „Speicher“ („Aufbewahrung der Serversicherungen, Tage“).`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Letzte Bereinigung – ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual}: Ausgangslage ${copiesText(copies)}`;
    return nothing ? `${head}; nichts gelöscht.` : removed ? `${head}; ${formatCount(removed)} gelöscht, die älter als ${daysText(retention)} waren (freigegeben ${freed}); ${formatCount(kept)} behalten. Die Übersicht zeigt ${pluralOf("de", consistent, { one: `${formatCount(consistent)} gültige Sicherung`, other: `${formatCount(consistent)} gültige Sicherungen` })}.` : `${head}; keine Löschungen gemeldet. Gültige Sicherungen – ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `Laut letztem Bereinigungsbericht gab es keine ausreichend aktuelle gültige Sicherung; alte Sicherungen blieben deshalb erhalten. Aktuelle Einstellung der Aufbewahrungsfrist – ${daysText(retention)}. Legen Sie eine frische Sicherung an und prüfen Sie sie.`,
  unverified: (count: number): string => `Der Bericht führt ${copiesText(count)} ohne Inhaltsverzeichnis auf.`,
  waiting: (count: number, bytes: string): string => count === 1
    ? `${copiesText(count)} ohne Inhaltsverzeichnis, über die Aufbewahrungsfrist hinaus (${bytes}): Laut Bericht wartet sie auf drei neuere geprüfte Sicherungen.`
    : `${copiesText(count)} ohne Inhaltsverzeichnis, über die Aufbewahrungsfrist hinaus (${bytes}): Laut Bericht warten sie auf drei neuere geprüfte Sicherungen.`,
  oldestOverdue: (days: number): string => `Das gemeldete Alter der ältesten bei der Bereinigung behaltenen Sicherung beträgt ${daysText(days)}, mehr als die aktuell eingestellte Aufbewahrungsfrist. Prüfen Sie diese Sicherung auf dem Server.`,
  oldest: (days: number): string => `Alter der ältesten behaltenen Sicherung zum Zeitpunkt der Bereinigung – ${daysText(days)}.`,
  stale: (freshDays: number, age: number | null): string => `Laut Bereinigungsbericht gab es keine gültige Sicherung, die jünger als ${daysText(freshDays)} war.${age === null ? " Für die neueste gültige Sicherung liegt kein verwertbares Datum vor." : ` Die neueste gültige Sicherung im Bericht ist jetzt ${daysText(age)} alt.`} Legen Sie eine Sicherung an.`,
  unknownCount: (count: number): string => count === 1
    ? `Der Bericht führt ${copiesText(count)} mit unbekanntem Alter auf. Prüfen Sie diese Sicherung auf dem Server.`
    : `Der Bericht führt ${copiesText(count)} mit unbekanntem Alter auf. Prüfen Sie diese Sicherungen auf dem Server.`,
  failedCount: (count: number): string => count === 1
    ? `Laut Bericht konnte ${copiesText(count)} nicht gelöscht werden. Prüfen Sie diese Sicherung auf dem Server.`
    : `Laut Bericht konnten ${copiesText(count)} nicht gelöscht werden. Prüfen Sie diese Sicherungen auf dem Server.`,
  unreadableCount: (count: number): string => count === 1
    ? `Laut Bericht lässt sich ${formatCount(count)} Eintrag im Sicherungsverzeichnis nicht lesen. Prüfen Sie die Berechtigungen des Verzeichnisses und den Datenträger auf dem Server.`
    : `Laut Bericht lassen sich ${formatCount(count)} Einträge im Sicherungsverzeichnis nicht lesen. Prüfen Sie die Berechtigungen des Verzeichnisses und den Datenträger auf dem Server.`,
  markedCount: (count: number): string => count === 1
    ? `Laut Bericht ist ${copiesText(count)} mit „behalten“ markiert.`
    : `Laut Bericht sind ${copiesText(count)} mit „behalten“ markiert.`,
  skippedOverdue: (count: number, retention: number): string => count === 1
    ? `Als überfällig gemeldete unberührte Einträge – ${formatCount(count)}. Aktuelle Einstellung der Aufbewahrungsfrist – ${daysText(retention)}. Prüfen Sie diesen Eintrag auf dem Server, bevor Sie über das Löschen entscheiden.`
    : `Als überfällig gemeldete unberührte Einträge – ${formatCount(count)}. Aktuelle Einstellung der Aufbewahrungsfrist – ${daysText(retention)}. Prüfen Sie diese Einträge auf dem Server, bevor Sie über das Löschen entscheiden.`,
  migrationOverdue: (retention: number): string => `Laut Bericht sind Reste der Datenbankmigration überfällig. Aktuelle Einstellung der Aufbewahrungsfrist – ${daysText(retention)}. Prüfen Sie die Migration und sehen Sie sich diese Dateien an, bevor Sie entscheiden, was entfernt werden kann.`,
  dailyFailed: (at: string, reason: string): string => `Nächtliche Sicherung ${at} ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Legen Sie eine weitere Sicherung an.`,
  todayAt: (value1: string | number): string => `heute um ${value1}`,
  yesterdayAt: (value1: string | number): string => `gestern um ${value1}`,
  at: (value1: string | number, value2: string | number): string => `${value1} um ${value2}`,
  couldNotReadBackupInformationOpenThe: "Informationen zu den Sicherungen konnten nicht gelesen werden – öffnen Sie den Bericht später erneut.",
  noUsableBackupReport: "Es liegt kein verwertbarer Bericht zur Bereinigung oder zur nächtlichen Sicherung vor. Sicherungen können vorhanden sein. Wie Sie Sicherungen erstellen, steht in docs/backup.md.",
  oldBackupsHaveNotBeenPrunedYet: "Es liegt kein verwertbarer Bereinigungsbericht vor.",
  theBackupRetentionPeriodInTheDatabase: "Laut letztem Bereinigungsbericht fehlte die Aufbewahrungsfrist oder war ungültig. Prüfen Sie sie unter „Einstellungen“, „Speicher“.",
  backupPruningIsHeldByAMarker: "Laut letztem Bericht war die Bereinigung ausgesetzt. Prüfen Sie auf dem Server, warum die Bereinigung ausgesetzt wurde, bevor Sie Sicherungen löschen.",
  pruningHasNotRunForOverTwo: "Der letzte Bereinigungsbericht ist über zwei Tage alt. Prüfen Sie den Server.",
  latestValidBackup: (value1: string | number): string => `Neueste gültige Sicherung – ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Unberührte Einträge im Bericht – ${value1}.`,
  databaseMigrationLeftoversRemainOnTheServer: "Laut Bericht liegen Reste der Datenbankmigration auf dem Server.",
  nightlyBackupCreated: (value1: string | number): string => `Nächtliche Sicherung angelegt ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "Die nächtliche Sicherung wurde als unverschlüsselt gemeldet. Prüfen Sie, wie sie gespeichert und geschützt wird.",
  noNightlyBackupHasBeenCreatedFor: "Der letzte Bericht zur nächtlichen Sicherung ist über zwei Tage alt. Prüfen Sie den Server.",
  noNightlyBackupHasBeenCreatedYet: "Es liegt kein verwertbarer Bericht zur nächtlichen Sicherung vor.",
  unknownAge: "Unbekanntes Alter",
  couldNotDelete: "Nicht löschbar",
  unreadable: "Nicht lesbar",
  markedKeep: "Mit „behalten“ markiert",
  awaitingThreeVerifiedBackups: "Wartet auf drei geprüfte Sicherungen",
  untouched: "Unberührt",
};

export const BY_TEXT: Messages<typeof en.BY_TEXT> = { "db-dump": "sofort nach der Sicherung", deploy: "bei der Bereitstellung", daily: "nach dem nächtlichen Zeitplan", manual: "von Hand" };

export const TIMER_OFF: Messages<typeof en.TIMER_OFF> = {
  disabled: "Laut letztem Bereinigungsbericht war der nächtliche Zeitplan deaktiviert. Prüfen Sie die Serverkonfiguration.",
  missing: "Laut letztem Bereinigungsbericht fehlte der nächtliche Zeitplan. Prüfen Sie die Serverkonfiguration.",
};

export const DAILY_SKIP: Messages<typeof en.DAILY_SKIP> = {
  deploy_busy: "wurde nicht angelegt: Die Bereitstellung hat über eine Stunde gedauert",
  disk_low: "wurde nicht angelegt: zu wenig Speicherplatz – geben Sie Platz auf dem Server frei",
  dump_failed: "ist fehlgeschlagen",
};
