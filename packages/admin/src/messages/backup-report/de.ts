// The server backup report texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
const daysText = (n: number): string => `${formatCount(n)} ${pluralOf("de", n, { one: "Tag", other: "Tage" })}`;
const copiesText = (n: number): string => `${formatCount(n)} ${pluralOf("de", n, { one: "Sicherung", other: "Sicherungen" })}`;

export const backupText: Messages<typeof en.backupText> = {
  retention: (days: number): string => `Sicherungen der Serverdatenbank werden ${daysText(days)} aufbewahrt und dann gelöscht. Die drei neuesten gültigen Sicherungen bleiben immer erhalten. Die Aufbewahrungsfrist ändern Sie unter „Einstellungen“, „Speicher“ („Aufbewahrung der Serversicherungen, Tage“).`,
  pruneSummary: (at: string, by: string, copies: number, retention: number, removed: number, freed: string, kept: number, consistent: number, nothing: boolean): string => { const head = `Letzte Bereinigung – ${at}, ${BY_TEXT[by] ?? BY_TEXT.manual}: Ausgangslage ${copiesText(copies)}`;
    return nothing ? `${head}; nichts gelöscht.` : removed ? `${head}; ${formatCount(removed)} gelöscht, die älter als ${daysText(retention)} waren (freigegeben ${freed}); behalten ${formatCount(kept)}, darunter ${pluralOf("de", consistent, { one: `${formatCount(consistent)} gültige Sicherung`, other: `${formatCount(consistent)} gültige Sicherungen` })}.` : `${head}; keine Sicherungen älter als ${daysText(retention)}, daher nichts gelöscht. Gültige Sicherungen – ${formatCount(consistent)}.`; },
  noFresh: (retention: number): string => `Keine gültige Sicherung ist neuer als ${daysText(retention)}; die Sicherungen funktionieren möglicherweise nicht mehr. Alte Sicherungen bleiben erhalten, damit der Server nicht ganz ohne Sicherung dasteht. Legen Sie eine frische Sicherung an und prüfen Sie sie; der nächste Bereinigungslauf entfernt die alten.`,
  unverified: (count: number): string => count === 1
    ? `${copiesText(count)} ohne Inhaltsverzeichnis wurde mit dem alten Verfahren angelegt und ist ungeprüft. Sie gilt nur so lange als gültig, wie der Server keine geprüften Sicherungen hat.`
    : `${copiesText(count)} ohne Inhaltsverzeichnis wurden mit dem alten Verfahren angelegt und sind ungeprüft. Sie gelten nur so lange als gültig, wie der Server keine geprüften Sicherungen hat.`,
  waiting: (count: number, bytes: string): string => count === 1
    ? `${copiesText(count)} ohne Inhaltsverzeichnis, über die Aufbewahrungsfrist hinaus (${bytes}), wartet auf drei neuere geprüfte Sicherungen und wird dann automatisch gelöscht. Nächtliche Sicherungen enthalten jetzt ein Inhaltsverzeichnis; das dauert meist etwa drei Nächte.`
    : `${copiesText(count)} ohne Inhaltsverzeichnis, über die Aufbewahrungsfrist hinaus (${bytes}), warten auf drei neuere geprüfte Sicherungen und werden dann automatisch gelöscht. Nächtliche Sicherungen enthalten jetzt ein Inhaltsverzeichnis; das dauert meist etwa drei Nächte.`,
  oldestOverdue: (days: number): string => `Die älteste Serversicherung ist ${daysText(days)} alt, über die Aufbewahrungsfrist hinaus. Sie bleibt erhalten, weil sie zu den drei neuesten gültigen Sicherungen gehört, mit „behalten“ markiert ist oder wegen des fehlenden Inhaltsverzeichnisses auf drei geprüfte Sicherungen wartet. Sie enthält noch Daten, die Personen gelöscht haben, bis frische gültige Sicherungen vorliegen oder die Markierung aufgehoben wird.`,
  oldest: (days: number): string => `Die älteste Serversicherung ist ${daysText(days)} alt.`,
  stale: (freshDays: number, age: number | null): string => `Keine gültige Sicherung ist neuer als ${daysText(freshDays)}${age === null ? " – auf dem Server gibt es keine gültigen Sicherungen" : ` – die neueste ist ${daysText(age)} alt`}. Legen Sie eine Sicherung an.`,
  unknownCount: (count: number): string => count === 1
    ? `${copiesText(count)} hat ein unbekanntes Alter. Die Bereinigung lässt sie unberührt. Entscheiden Sie von Hand, ob sie gebraucht wird.`
    : `${copiesText(count)} haben ein unbekanntes Alter. Die Bereinigung lässt sie unberührt. Entscheiden Sie von Hand, ob sie gebraucht werden.`,
  failedCount: (count: number): string => count === 1
    ? `${copiesText(count)} konnte nicht gelöscht werden; sie belegt weiterhin Speicherplatz. Prüfen Sie die Berechtigungen des Servers für das Sicherungsverzeichnis.`
    : `${copiesText(count)} konnten nicht gelöscht werden; sie belegen weiterhin Speicherplatz. Prüfen Sie die Berechtigungen des Servers für das Sicherungsverzeichnis.`,
  unreadableCount: (count: number): string => count === 1
    ? `${formatCount(count)} Eintrag im Sicherungsverzeichnis lässt sich nicht lesen. Die Bereinigung lässt ihn unberührt, und ihr Plan ist unvollständig. Prüfen Sie die Berechtigungen des Verzeichnisses und den Datenträger gemäß Runbook.`
    : `${formatCount(count)} Einträge im Sicherungsverzeichnis lassen sich nicht lesen. Die Bereinigung lässt sie unberührt, und ihr Plan ist unvollständig. Prüfen Sie die Berechtigungen des Verzeichnisses und den Datenträger gemäß Runbook.`,
  markedCount: (count: number): string => count === 1
    ? `${copiesText(count)} ist mit „behalten“ markiert; die Bereinigung löscht sie nicht. Heben Sie die Markierung auf, wenn die Sicherung nicht mehr gebraucht wird.`
    : `${copiesText(count)} sind mit „behalten“ markiert; die Bereinigung löscht sie nicht. Heben Sie die Markierung auf, wenn die Sicherungen nicht mehr gebraucht werden.`,
  skippedOverdue: (count: number, retention: number): string => count === 1
    ? `Von den unberührten Sicherungen liegt ${copiesText(count)} länger als ${daysText(retention)} zurück. Von Personen gelöschte Daten sind darin weiterhin enthalten. Löschen Sie sie gemäß Runbook von Hand auf dem Server.`
    : `Von den unberührten Sicherungen liegen ${copiesText(count)} länger als ${daysText(retention)} zurück. Von Personen gelöschte Daten sind darin weiterhin enthalten. Löschen Sie sie gemäß Runbook von Hand auf dem Server.`,
  migrationOverdue: (retention: number): string => `Reste der Datenbankmigration liegen länger als ${daysText(retention)} auf dem Server. Sie enthalten eine vollständige unverschlüsselte Kopie der Datenbank. Löschen Sie sie nach der Überprüfung der Migration gemäß Runbook von Hand.`,
  dailyFailed: (at: string, reason: string): string => `Nächtliche Sicherung ${at} ${DAILY_SKIP[reason] ?? DAILY_SKIP.dump_failed}. Legen Sie eine weitere Sicherung an.`,
  todayAt: (value1: string | number): string => `heute um ${value1}`,
  yesterdayAt: (value1: string | number): string => `gestern um ${value1}`,
  at: (value1: string | number, value2: string | number): string => `${value1} um ${value2}`,
  couldNotReadBackupInformationOpenThe: "Informationen zu den Sicherungen konnten nicht gelesen werden – öffnen Sie den Bericht später erneut.",
  oldBackupsHaveNotBeenPrunedYet: "Alte Sicherungen wurden noch nicht bereinigt. Die Bereinigung läuft nach jeder Sicherung, bei einer Bereitstellung und einmal jede Nacht.",
  theBackupRetentionPeriodInTheDatabase: "Die Aufbewahrungsfrist der Sicherungen fehlt in der Datenbank oder ist ungültig, daher bleiben alte Sicherungen erhalten. Legen Sie sie unter „Einstellungen“, „Speicher“ neu fest.",
  backupPruningIsHeldByAMarker: "Die Bereinigung der Sicherungen wird durch eine Markierung auf dem Server angehalten. Bis sie aufgehoben ist, wird nichts gelöscht. Das geschieht beim ersten Bereinigungslauf (Bereitstellung, Sicherung, nächtlich oder von Hand, solange state/backup-prune.reviewed noch nicht existiert) oder bei einer Wiederherstellung. Prüfen Sie den Bereinigungsplan, entscheiden Sie, was mit Sicherungen unbekannten Alters geschehen soll, und heben Sie dann die Markierung gemäß Runbook auf.",
  pruningHasNotRunForOverTwo: "Die Bereinigung ist seit über zwei Tagen nicht gelaufen; der nächtliche Zeitplan ist möglicherweise ausgefallen. Prüfen Sie ihn gemäß Runbook.",
  latestValidBackup: (value1: string | number): string => `Neueste gültige Sicherung – ${value1}.`,
  leftUntouchedLinksBackupsOwnedBySomeone: (value1: string | number): string => `Unberührt gelassen – ${value1}: Links, Sicherungen anderer Eigentümer und Kopien des Sicherungsdienstes sind von der Bereinigung ausgenommen.`,
  databaseMigrationLeftoversRemainOnTheServer: "Reste der Datenbankmigration liegen noch auf dem Server. Löschen Sie sie nach der Überprüfung von Hand; die Bereinigung lässt sie unberührt.",
  nightlyBackupCreated: (value1: string | number): string => `Nächtliche Sicherung angelegt ${value1}.`,
  theNightlyBackupIsUnencryptedNoBackup: "Die nächtliche Sicherung ist unverschlüsselt: Auf dem Server ist kein Schlüssel für die Sicherungsverschlüsselung festgelegt. Jede Person mit Zugriff auf den Datenträger des Servers oder dessen Snapshots kann sie lesen. Legen Sie den Schlüssel gemäß Runbook fest.",
  noNightlyBackupHasBeenCreatedFor: "Seit über zwei Tagen wurde keine nächtliche Sicherung angelegt. Prüfen Sie den nächtlichen Zeitplan des Servers.",
  noNightlyBackupHasBeenCreatedYet: "Es wurde noch keine nächtliche Sicherung angelegt. Der Server hat nicht gemeldet, ob der Zeitplan eingeschaltet ist. Gibt es bis zum Morgen keine Sicherung, prüfen Sie den Zeitplan gemäß Runbook.",
  unknownAge: "Unbekanntes Alter",
  couldNotDelete: "Nicht löschbar",
  unreadable: "Nicht lesbar",
  markedKeep: "Mit „behalten“ markiert",
  awaitingThreeVerifiedBackups: "Wartet auf drei geprüfte Sicherungen",
  untouched: "Unberührt",
};

export const BY_TEXT: Messages<typeof en.BY_TEXT> = { "db-dump": "sofort nach der Sicherung", deploy: "bei der Bereitstellung", daily: "nach dem nächtlichen Zeitplan", manual: "von Hand" };

export const TIMER_OFF: Messages<typeof en.TIMER_OFF> = {
  disabled: "Der nächtliche Sicherungszeitplan des Servers ist ausgeschaltet; nachts laufen weder Sicherungen noch Bereinigung. Schalten Sie ihn gemäß Runbook ein (die nächste Bereitstellung schaltet ihn ebenfalls ein).",
  missing: "Der nächtliche Sicherungszeitplan des Servers ist nicht installiert; nachts laufen weder Sicherungen noch Bereinigung. Die Bereitstellung installiert ihn; prüfen Sie deren Ausgabe gemäß Runbook.",
};

export const DAILY_SKIP: Messages<typeof en.DAILY_SKIP> = {
  deploy_busy: "wurde nicht angelegt: Die Bereitstellung hat über eine Stunde gedauert",
  disk_low: "wurde nicht angelegt: zu wenig Speicherplatz – geben Sie Platz auf dem Server frei",
  dump_failed: "ist fehlgeschlagen – den Grund finden Sie im Serverprotokoll",
};
