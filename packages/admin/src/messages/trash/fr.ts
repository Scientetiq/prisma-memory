import { pluralOf } from "../../i18n/core";
// French messages for this area. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { ConfirmSpec } from "../../components/confirm-dialog";
export const TRASH_TEXT: Messages<typeof en.TRASH_TEXT> = {
    deleteConfirm: "Supprimer cette fiche ? Elle disparaîtra aussitôt de la recherche et de la lecture, et ira dans la corbeille. Vous pouvez la restaurer jusqu’à la fin de la durée de conservation de la corbeille (30 jours).",
};
export const PURGE_SPEC: Messages<typeof en.PURGE_SPEC> = {
    question: "Supprimer définitivement cette fiche ?",
    change: "La fiche, les fiches qui en sont dérivées et le fichier d’origine seront effacés lors du prochain nettoyage automatique.",
    undo: "Aucune récupération ne sera possible.",
    danger: true,
    ack: { name: "confirm", label: "Aucune récupération ne sera possible" },
};
export const TRASH_MESSAGES: Messages<typeof en.TRASH_MESSAGES> = {
    purgeConfirm: "Supprimer définitivement ? La fiche, ses fiches dérivées et le fichier d’origine seront effacés lors du prochain nettoyage automatique. Aucune récupération ne sera possible.",
    trashHeld: "conservée tant que les fiches de la personne qui a quitté l’entreprise sont conservées",
    trashHeldNote: "Cette réunion vous a été confiée par une personne qui a quitté l’entreprise. Elle ne peut pas être supprimée définitivement tant que les fiches de cette personne sont conservées, mais vous pouvez la restaurer.",
    trashHint: "Les fiches que vous avez supprimées apparaissent ici, qu’elles soient les vôtres ou celles d’espaces dont vous êtes propriétaire. La personne qui a créé une fiche et la personne propriétaire de l’espace ont les mêmes droits : toutes deux peuvent la voir ici, la restaurer ou la supprimer définitivement. À la fin de la durée de conservation, la fiche et son fichier d’origine sont supprimés définitivement.",
    deletedRecordsAreKeptHere: "Les fiches supprimées sont conservées ici jusqu’à la fin de la durée de conservation de la corbeille. Vous pouvez les restaurer d’ici là.",
    personal: "Espace personnel",
    unnamedSpace: "espace sans nom",
    deletedByYou: "Supprimée par vous",
    spaceOwner: " (propriétaire de l’espace)",
    deletedBy: (value1: string | number, value2: string | number): string => `Supprimée par ${value1}${value2}`,
    deletedByAnAdministratorAt: "Supprimée par l’équipe d’administration, à la demande d’une personne qui participait à la réunion",
    deletedAutomatically: "Supprimée automatiquement",
    willBeDeletedToday: "sera supprimée aujourd’hui",
    willBeDeletedTomorrow: "sera supprimée demain",
    appliesToEveryRecordOn: (value1: string | number): string => `${value1} : s’applique à toutes les fiches de cette page`,
    permanentlyDelete: (value1: string | number): string => `Supprimer définitivement « ${value1} » ?`,
    permanentlyDeleteThisRecord: (value1: string | number, value2: string | number): string => `Supprimer définitivement cette fiche (${value1}, suppression : ${value2}) ?`,
    recoveryWillBeImpossibleThe: "Aucune récupération ne sera possible : la fiche, ses fiches dérivées et le fichier d’origine seront supprimés.",
    open: "Ouvrir",
    undo: "Annuler",
    recordReturnedToTrash: "Fiche remise dans la corbeille",
    itCanBeFoundIn: "Elle peut de nouveau être trouvée par la recherche et lue.",
    itWasRestoredAsClosed: "Elle a été restaurée comme fiche fermée. L’équipe d’administration a désactivé le partage avec les agents dans les équipes et les projets : les agents ne la trouveront pas.",
    itWasRestoredHiddenFrom: "Elle a été restaurée masquée aux agents : le nom d’un client de la liste NDA étendue y a été trouvé. Les personnes peuvent toujours la voir comme d’habitude.",
    itWasRestoredHiddenFrom2: "Elle a été restaurée masquée aux agents. La personne qui a quitté l’entreprise avait choisi de la montrer aux agents, et sa décision ne vous est pas transférée. Les personnes peuvent la voir comme d’habitude. Vous pouvez la montrer aux agents avec le bouton habituel.",
    deleteThisMeeting: "Supprimer cette réunion ?",
    youCanRestoreItFrom: "Vous pouvez la restaurer depuis la corbeille jusqu’à la fin de la durée de conservation (30 jours).",
    deleteMeeting: "Supprimer la réunion",
    deletedRecordsAreKeptHere2: (n: number): string => `Les fiches supprimées sont conservées ici pendant ${n} ${pluralOf("fr", n, { one: "jour", other: "jours" })} : vous pouvez les restaurer.`,
    willBeDeletedIn: (n: number): string => `sera supprimée dans ${n} ${pluralOf("fr", n, { one: "jour", other: "jours" })}`,
    keptFor: (n: number, normal: number, automatic: boolean): string => `Conservée pendant ${n} ${pluralOf("fr", n, { one: "jour", other: "jours" })} au lieu de ${normal} ${pluralOf("fr", normal, { one: "jour", other: "jours" })} : ${automatic ? "le nettoyage automatique applique une durée de conservation plus courte" : "cette durée de conservation a été définie lors de la suppression"}`,
    appliesTo: (note: string, n: number): string => `${note} : s’applique à ${n} ${pluralOf("fr", n, { one: "fiche", other: "fiches" })} de cette page`,
    derivedPart: (type: string, n: number): string => {
        const forms: Record<string, readonly [
            string,
            string
        ]> = { summary: ["un compte rendu", "comptes rendus"], event: ["une décision ou une tâche", "décisions et tâches"], note: ["une note", "notes"], document: ["un document", "documents"], transcript: ["une réunion", "réunions"], profile: ["un profil", "profils"] };
        const f = forms[type] ?? ["une fiche", "fiches"];
        return n === 1 ? f[0] : `${n} ${f[1]}`;
    },
    derivedRecords: (n: number): string => `${n} ${pluralOf("fr", n, { one: "fiche dérivée", other: "fiches dérivées" })}`,
    derivedList: (parts: readonly string[]): string => `avec ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}` : parts[0]}`,
    restoreDone: (title: string | null, n: number): string => `Restauration effectuée${title ? ` : « ${title} »` : ""}${n > 1 ? ` avec les fiches dérivées (total ${n})` : ""}`,
    restoreWhere: (title: string | null, n: number, space: {
        name: string;
        kind: string;
    }): string => `${title ? `« ${title} »` : "La fiche"} est de retour dans « ${space.kind === "personal" ? "Espace personnel" : space.name} »${n > 1 ? ` avec les fiches dérivées (total ${n})` : ""}`,
    meetingChange: (summary: boolean, decisions: number): string => { const parts = ["la transcription", ...(summary ? ["le compte rendu"] : []), ...(decisions ? [`toutes les décisions et tâches (${decisions})`] : [])]; const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}` : parts[0]; return `Ces éléments iront ensemble à la corbeille : ${list}. La réunion disparaîtra aussitôt de la recherche.`; },
    meetingWho: (ps: readonly string[] | null, space: {
        name: string | null;
    } | null): string => { const names = ps ? ps.slice(0, 5).join(", ") + (ps.length > 5 ? ` et ${ps.length - 5} ${pluralOf("fr", ps.length - 5, { one: "autre", other: "autres" })}` : "") : ""; const inSpace = space ? `toutes les personnes qui peuvent la voir dans l’espace${space.name ? ` « ${space.name} »` : ""}` : null; return ps === null ? `Les personnes qui participent à la réunion${inSpace ? ` et ${inSpace}` : ""} perdront aussitôt l’accès.` : ps.length ? `Les personnes qui participent perdront aussitôt l’accès : ${names}.${inSpace ? ` Cela concerne aussi ${inSpace}.` : ""}` : inSpace ? `${inSpace[0]!.toUpperCase()}${inSpace.slice(1)} perdront aussitôt l’accès.` : "Aucune autre personne ne participe à cette réunion."; },
};
