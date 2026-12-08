// The trash page in German. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { ConfirmSpec } from "../../components/confirm-dialog";
export const TRASH_TEXT: Messages<typeof en.TRASH_TEXT> = {
    deleteConfirm: "Diesen Eintrag löschen? Er verschwindet sofort aus Suche und Ansicht und wandert in den Papierkorb. Bis zum Ende der Aufbewahrungsfrist des Papierkorbs (30 Tage) können Sie ihn wiederherstellen.",
};
export const PURGE_SPEC: Messages<typeof en.PURGE_SPEC> = {
    question: "Diesen Eintrag endgültig löschen?",
    change: "Der Eintrag, die daraus abgeleiteten Einträge und die Originaldatei werden beim nächsten Bereinigungslauf entfernt.",
    undo: "Eine Wiederherstellung ist nicht möglich.",
    danger: true,
    ack: { name: "confirm", label: "Eine Wiederherstellung ist nicht möglich" },
};
export const TRASH_MESSAGES: Messages<typeof en.TRASH_MESSAGES> = {
    purgeConfirm: "Endgültig löschen? Der Eintrag, die daraus abgeleiteten Einträge und die Originaldatei werden beim nächsten Bereinigungslauf entfernt. Eine Wiederherstellung ist nicht möglich.",
    trashHeld: "bleibt erhalten, solange die Einträge der früheren Besprechungsleitung aufbewahrt werden",
    trashHeldNote: "Diese Besprechung wurde Ihnen von einer ausgeschiedenen Person übergeben. Sie kann nicht endgültig gelöscht werden, solange deren Einträge aufbewahrt werden, aber Sie können sie wiederherstellen.",
    trashHint: "Hier erscheinen Einträge, die Sie gelöscht haben, Ihre eigenen Einträge und Einträge aus Bereichen, für die Sie verantwortlich sind. Die Person, die einen Eintrag verfasst hat, und die für den Bereich verantwortliche Person haben gleiche Rechte: Beide sehen ihn hier, können ihn wiederherstellen oder endgültig löschen. Am Ende der Aufbewahrungsfrist werden der Eintrag und seine Originaldatei endgültig gelöscht.",
    deletedRecordsAreKeptHere: "Gelöschte Einträge bleiben hier, bis die Aufbewahrungsfrist des Papierkorbs endet. Bis dahin können Sie sie wiederherstellen.",
    personal: "Persönlich",
    unnamedSpace: "Bereich ohne Namen",
    deletedByYou: "Gelöscht von: Ihnen",
    spaceOwner: " (verantwortliche Person des Bereichs)",
    deletedBy: (value1: string | number, value2: string | number): string => `Gelöscht von: ${value1}${value2}`,
    deletedByAnAdministratorAt: "Auf Wunsch einer teilnehmenden Person von der Administration gelöscht",
    deletedAutomatically: "Automatisch gelöscht",
    willBeDeletedToday: "wird heute gelöscht",
    willBeDeletedTomorrow: "wird morgen gelöscht",
    appliesToEveryRecordOn: (value1: string | number): string => `${value1} – gilt für jeden Eintrag auf dieser Seite`,
    permanentlyDelete: (value1: string | number): string => `„${value1}“ endgültig löschen?`,
    permanentlyDeleteThisRecord: (value1: string | number, value2: string | number): string => `Diesen Eintrag endgültig löschen (${value1}, gelöscht ${value2})?`,
    recoveryWillBeImpossibleThe: "Eine Wiederherstellung ist nicht möglich: Der Eintrag, die daraus abgeleiteten Einträge und die Originaldatei werden gelöscht.",
    open: "Öffnen",
    undo: "Rückgängig",
    recordReturnedToTrash: "Eintrag wieder im Papierkorb",
    itCanBeFoundIn: "Er ist wieder auffindbar und lesbar.",
    itWasRestoredAsClosed: "Er wurde als geschlossen wiederhergestellt. Die Administration hat das Teilen mit Agenten in Teams und Projekten ausgeschaltet, daher finden Agenten ihn nicht.",
    itWasRestoredHiddenFrom: "Er wurde vor Agenten verborgen wiederhergestellt: Darin wurde ein Kundenname aus der erweiterten NDA-Liste gefunden. Menschen können ihn weiterhin wie gewohnt sehen.",
    itWasRestoredHiddenFrom2: "Er wurde vor Agenten verborgen wiederhergestellt. Die frühere Besprechungsleitung hatte entschieden, ihn mit Agenten zu teilen, und diese Entscheidung geht nicht auf Sie über. Menschen können ihn wie gewohnt sehen. Mit der üblichen Schaltfläche können Sie ihn Agenten zeigen.",
    deleteThisMeeting: "Diese Besprechung löschen?",
    youCanRestoreItFrom: "Sie können sie bis zum Ende der Aufbewahrungsfrist (30 Tage) aus dem Papierkorb wiederherstellen.",
    deleteMeeting: "Besprechung löschen",
    deletedRecordsAreKeptHere2: (n: number): string => `Gelöschte Einträge werden hier ${pluralOf("de", n, { one: `${n} Tag`, other: `${n} Tage` })} aufbewahrt – Sie können sie wiederherstellen.`,
    willBeDeletedIn: (n: number): string => pluralOf("de", n, { one: `wird in ${n} Tag gelöscht`, other: `wird in ${n} Tagen gelöscht` }),
    keptFor: (n: number, normal: number, automatic: boolean): string => `Aufbewahrt für ${pluralOf("de", n, { one: `${n} Tag`, other: `${n} Tage` })} statt ${normal}: ${automatic ? "die automatische Bereinigung verwendet eine kürzere Aufbewahrungsfrist" : "diese Aufbewahrungsfrist wurde beim Löschen festgelegt"}`,
    appliesTo: (note: string, n: number): string => `${note} – gilt für ${pluralOf("de", n, { one: `${n} Eintrag`, other: `${n} Einträge` })} auf dieser Seite`,
    derivedPart: (type: string, n: number): string => {
        // Dative, after "zusammen mit" (see derivedList).
        const forms: Record<string, readonly [
            string,
            string
        ]> = { summary: ["einer Zusammenfassung", "Zusammenfassungen"], event: ["einer Entscheidung oder Aufgabe", "Entscheidungen und Aufgaben"], note: ["einer Notiz", "Notizen"], document: ["einem Dokument", "Dokumenten"], transcript: ["einer Besprechung", "Besprechungen"], profile: ["einem Profil", "Profilen"] };
        const f = forms[type] ?? ["einem Eintrag", "Einträgen"];
        return n === 1 ? f[0] : `${n} ${f[1]}`;
    },
    derivedRecords: (n: number): string => pluralOf("de", n, { one: `${n} abgeleiteter Eintrag`, other: `${n} abgeleitete Einträge` }),
    derivedList: (parts: readonly string[]): string => `zusammen mit ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} und ${parts[parts.length - 1]}` : parts[0]}`,
    restoreDone: (title: string | null, n: number): string => `Wiederhergestellt${title ? `: „${title}“` : ""}${n > 1 ? ` zusammen mit abgeleiteten Einträgen (insgesamt ${n})` : ""}`,
    restoreWhere: (title: string | null, n: number, space: {
        name: string;
        kind: string;
    }): string => `${title ? `„${title}“` : "Eintrag"} ist wieder in „${space.kind === "personal" ? "Persönlich" : space.name}“${n > 1 ? ` zusammen mit abgeleiteten Einträgen (insgesamt ${n})` : ""}`,
    meetingChange: (summary: boolean, decisions: number): string => { const parts = ["das Transkript", ...(summary ? ["die Zusammenfassung"] : []), ...(decisions ? [`alle Entscheidungen und Aufgaben (${decisions})`] : [])]; const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} und ${parts[parts.length - 1]}` : parts[0]; return `Folgendes wandert gemeinsam in den Papierkorb: ${list}. Die Besprechung verschwindet sofort aus der Suche.`; },
    meetingWho: (ps: readonly string[] | null, space: {
        name: string | null;
    } | null): string => { const names = ps ? ps.slice(0, 5).join(", ") + (ps.length > 5 ? ` und ${ps.length - 5} weitere` : "") : ""; const inSpace = space ? `alle, die sie im Bereich${space.name ? ` „${space.name}“` : ""} sehen können` : null; return ps === null ? `Teilnehmende der Besprechung${inSpace ? ` und ${inSpace}` : ""} verlieren sofort den Zugriff.` : ps.length ? `Teilnehmende verlieren sofort den Zugriff: ${names}.${inSpace ? ` Das betrifft auch ${inSpace}.` : ""}` : inSpace ? `${inSpace[0]!.toUpperCase()}${inSpace.slice(1)} verlieren sofort den Zugriff.` : "An dieser Besprechung nehmen keine weiteren Personen teil."; },
};
