// Meeting deletion requests in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { DeletionReason } from "../../lib/deletion-requests";
export const DELETION_REASON_TITLES: Messages<typeof en.DELETION_REASON_TITLES> = { by_mistake: "irrtümlich aufgezeichnet", private: "privates Gespräch", no_consent: "ohne Einwilligung in die Aufzeichnung", other: "Sonstiges" };
export const DELETION_REQUESTS_TEXT: Messages<typeof en.DELETION_REQUESTS_TEXT> = {
    askDeleteConfirm: "Löschung dieser Besprechung beantragen? Die Besprechungsleitung und die Administration sehen den Antrag und erhalten eine E-Mail, wenn E-Mail eingerichtet ist. Sie können die Besprechung nicht selbst löschen; die Besprechungsleitung oder die Administration kann sie in den Papierkorb verschieben.",
    keepConfirm: "Diese Besprechung behalten? Die teilnehmende Person sieht, dass Sie sie behalten haben. Die endgültige Entscheidung über ihren Antrag trifft die Administration. Hat die Person nicht an der Besprechung teilgenommen, entfernen Sie sie aus den Teilnehmenden. Die Besprechung bleibt bestehen.",
    keptByAdmin: "Die Administration hat die Besprechung behalten. Sie können die Löschung nicht erneut beantragen.",
};
export const REQUESTER_GONE: Messages<typeof en.REQUESTER_GONE> = { left: "hat die Besprechung selbst verlassen", removed: "nimmt nicht mehr an der Besprechung teil" };
export const DELETION_REQUESTS_MESSAGES: Messages<typeof en.DELETION_REQUESTS_MESSAGES> = {
    askDeleteHint: "Die Besprechungsleitung oder die Administration kann eine Besprechung löschen. Soll sie nicht im Gedächtnis sein, beantragen Sie die Löschung.",
    adminKeepConfirm: "Diese Besprechung im Gedächtnis behalten? Alle Löschanträge werden geschlossen. Antragstellende sehen „Administration hat die Besprechung behalten“ und erhalten eine E-Mail, wenn E-Mail eingeschaltet ist. Sie können die Löschung dieser Besprechung nicht erneut beantragen.",
    adminDeleteConfirm: "Diese Besprechung auf Antrag einer teilnehmenden Person löschen? Besprechung, Zusammenfassung und Ereignisse werden für die Aufbewahrungsfrist des Papierkorbs in den Papierkorb der Besprechungsleitung verschoben. Die Besprechungsleitung kann sie bis zum Ende dieser Frist wiederherstellen, danach wird sie endgültig gelöscht.",
};
