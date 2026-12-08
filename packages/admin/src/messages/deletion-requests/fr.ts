// Meeting deletion requests in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DELETION_REASON_TITLES: Messages<typeof en.DELETION_REASON_TITLES> = { by_mistake: "enregistrée par erreur", private: "conversation privée", no_consent: "n’a pas consenti à l’enregistrement", other: "autre" };
export const DELETION_REQUESTS_TEXT: Messages<typeof en.DELETION_REQUESTS_TEXT> = {
    askDeleteConfirm: "Demander la suppression de cette réunion ? La personne qui l’organise et l’équipe d’administration de la mémoire verront la demande et recevront un e-mail si l’envoi d’e-mails est configuré. Vous ne pouvez pas supprimer la réunion vous-même ; elles peuvent la placer dans la corbeille.",
    keepConfirm: "Conserver cette réunion ? La personne à l’origine de la demande verra que vous l’avez conservée. L’équipe d’administration de la mémoire prendra la décision finale sur sa demande. Si cette personne n’a pas assisté à la réunion, retirez-la de la liste des personnes qui y participent. La réunion sera conservée.",
    keptByAdmin: "L’équipe d’administration de la mémoire a conservé la réunion. Vous ne pouvez plus demander sa suppression.",
};
export const REQUESTER_GONE: Messages<typeof en.REQUESTER_GONE> = { left: "a quitté la réunion de son propre chef", removed: "ne participe plus à la réunion" };
export const DELETION_REQUESTS_MESSAGES: Messages<typeof en.DELETION_REQUESTS_MESSAGES> = {
    askDeleteHint: "La personne qui organise la réunion ou l’équipe d’administration de la mémoire peuvent la supprimer. Si elle ne doit pas figurer dans la mémoire, demandez sa suppression.",
    adminKeepConfirm: "Conserver cette réunion dans la mémoire ? Toutes les demandes de suppression seront closes. Les personnes à l’origine des demandes verront « L’équipe d’administration a conservé la réunion » et recevront un e-mail si l’envoi d’e-mails est activé. Elles ne pourront plus demander la suppression de cette réunion.",
    adminDeleteConfirm: "Supprimer cette réunion à la demande de l’une des personnes qui y participent ? La réunion, son compte rendu et ses événements seront placés dans la corbeille de la personne qui en est propriétaire, pour la durée de conservation de la corbeille. Cette personne pourra la restaurer jusqu’à la fin de cette durée ; ensuite, la réunion sera supprimée définitivement.",
};
