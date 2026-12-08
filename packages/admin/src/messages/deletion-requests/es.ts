// Deletion request messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { DeletionReason } from "../../lib/deletion-requests";

export const DELETION_REASON_TITLES: Messages<typeof en.DELETION_REASON_TITLES> = { by_mistake: "grabada por error", private: "conversación privada", no_consent: "no di mi consentimiento para la grabación", other: "otro motivo" };

export const DELETION_REQUESTS_TEXT: Messages<typeof en.DELETION_REQUESTS_TEXT> = {
    askDeleteConfirm: "¿Solicitar la eliminación de esta reunión? Quien organiza la reunión y la administración de la memoria verán la solicitud y recibirán un correo si el correo electrónico está configurado. Tú no puedes eliminar la reunión. Quien la organiza o la administración puede moverla a la papelera.",
    keepConfirm: "¿Conservar esta reunión? La persona participante verá que la has conservado. La administración de la memoria tomará la decisión final sobre su solicitud. Si esta persona no asistió, quítala de la lista de participantes. La reunión se conservará.",
    keptByAdmin: "La administración de la memoria ha conservado la reunión. Ya no puedes volver a solicitar su eliminación.",
};

export const REQUESTER_GONE: Messages<typeof en.REQUESTER_GONE> = { left: "salió por su cuenta de la lista de participantes", removed: "ya no participa en la reunión" };

export const DELETION_REQUESTS_MESSAGES: Messages<typeof en.DELETION_REQUESTS_MESSAGES> = {
    askDeleteHint: "Quien organiza una reunión o la administración de la memoria pueden eliminarla. Si la reunión no debería estar en la memoria, solicita su eliminación.",
    adminKeepConfirm: "¿Conservar esta reunión en la memoria? Se cerrarán todas las solicitudes de eliminación. Quienes las presentaron verán «La administración de la memoria ha conservado la reunión» y recibirán un correo si el correo electrónico está activado. Ya no podrán volver a solicitar la eliminación de esta reunión.",
    adminDeleteConfirm: "¿Eliminar esta reunión a solicitud de una persona participante? La reunión, su resumen y sus eventos pasarán a la papelera de la persona titular durante el plazo de conservación de la papelera. La persona titular puede restaurar la reunión antes de que venza el plazo. Después se eliminará definitivamente.",
};
