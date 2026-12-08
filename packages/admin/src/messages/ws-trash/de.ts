// The trash page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const WS_TRASH_MESSAGES: Messages<typeof en.WS_TRASH_MESSAGES> = {
    closedRecordTitleHidden: "geschlossener Eintrag – Titel verborgen",
    untitled: "ohne Titel",
    archived: "archiviert",
    author: "verfasst von {value1}",
    created: "erstellt {value1}",
    deleted: "gelöscht {value1}",
    restore: "Wiederherstellen",
    cancel: "Abbrechen",
    deletePermanently: "Endgültig löschen",
    moreDetails: "Mehr Details",
    deletedRecords: "Gelöschte Einträge",
    trash: "Papierkorb",
    backToTheStartOf: "Zurück zum Anfang des Papierkorbs",
    nothingMoreHere: "Hier ist nichts mehr.",
    trashIsEmptyThereAre: "Der Papierkorb ist leer: Es gibt keine gelöschten Einträge.",
    pages: "Seiten",
    shown: "angezeigt: {value1}",
    backToStart: "← zurück zum Anfang",
    next: "weiter →",
};
