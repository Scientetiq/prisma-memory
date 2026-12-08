// The trash page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const WS_TRASH_MESSAGES: Messages<typeof en.WS_TRASH_MESSAGES> = {
    closedRecordTitleHidden: "fiche fermée : titre masqué",
    untitled: "sans titre",
    archived: "en archive",
    author: "créée par {value1}",
    created: "création : {value1}",
    deleted: "suppression : {value1}",
    restore: "Restaurer",
    cancel: "Annuler",
    deletePermanently: "Supprimer définitivement",
    moreDetails: "Plus de détails",
    deletedRecords: "Fiches supprimées",
    trash: "corbeille",
    backToTheStartOf: "Retour au début de la corbeille",
    nothingMoreHere: "Rien de plus ici.",
    trashIsEmptyThereAre: "La corbeille est vide : aucune fiche supprimée.",
    pages: "Pages",
    shown: "affichées : {value1}",
    backToStart: "← retour au début",
    next: "suivante →",
};
