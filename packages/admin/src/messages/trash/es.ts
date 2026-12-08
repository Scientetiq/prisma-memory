// The trash messages in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { ConfirmSpec } from "../../components/confirm-dialog";

export const TRASH_TEXT: Messages<typeof en.TRASH_TEXT> = {
    deleteConfirm: "¿Eliminar este registro? Pasará a la papelera de inmediato, dejará de aparecer en la búsqueda y ya no se podrá leer. Podrás restaurarlo hasta que termine el plazo de conservación (30 días).",
};
export const PURGE_SPEC: Messages<typeof en.PURGE_SPEC> = {
    question: "¿Eliminar este registro definitivamente?",
    change: "El registro, sus registros derivados y el archivo original se borrarán en la próxima limpieza automática.",
    undo: "No será posible recuperarlos.",
    danger: true,
    ack: { name: "confirm", label: "No será posible recuperarlos" },
};
export const TRASH_MESSAGES: Messages<typeof en.TRASH_MESSAGES> = {
    purgeConfirm: "¿Eliminar definitivamente? El registro, sus registros derivados y el archivo original se borrarán en la próxima limpieza automática. No será posible recuperarlos.",
    trashHeld: "se mantiene mientras se conserven los registros de quien organizó la reunión antes de dejar la empresa",
    trashHeldNote: "Una persona que dejó la empresa te confió esta reunión. No se puede eliminar definitivamente mientras se conserven sus registros, pero sí puedes restaurarla.",
    trashHint: "Aquí aparecen tus registros eliminados y los de los espacios de los que eres titular. También aparecen los registros que tú hayas eliminado. Quien creó un registro y la persona titular del espacio tienen los mismos derechos: pueden verlo aquí, restaurarlo o eliminarlo definitivamente. Cuando termine el plazo de conservación, se eliminarán definitivamente el registro y su archivo original.",
    deletedRecordsAreKeptHere: "Los registros eliminados se conservan aquí hasta que termine el plazo de conservación de la papelera. Puedes restaurarlos antes.",
    personal: "Espacio personal",
    unnamedSpace: "espacio sin nombre",
    deletedByYou: "Eliminado por ti",
    spaceOwner: " (titular del espacio)",
    deletedBy: (value1: string | number, value2: string | number): string => `Eliminado por ${value1}${value2}`,
    deletedByAnAdministratorAt: "Eliminado por la administración a petición de una persona participante en la reunión",
    deletedAutomatically: "Eliminado automáticamente",
    willBeDeletedToday: "se eliminará hoy",
    willBeDeletedTomorrow: "se eliminará mañana",
    appliesToEveryRecordOn: (value1: string | number): string => `${value1} (se aplica a todos los registros de esta página)`,
    permanentlyDelete: (value1: string | number): string => `¿Eliminar «${value1}» definitivamente?`,
    permanentlyDeleteThisRecord: (value1: string | number, value2: string | number): string => `¿Eliminar este registro definitivamente (${value1}, fecha de eliminación: ${value2})?`,
    recoveryWillBeImpossibleThe: "Se eliminarán el registro, sus registros derivados y el archivo original. No será posible recuperarlos.",
    open: "Abrir",
    undo: "Deshacer",
    recordReturnedToTrash: "Registro devuelto a la papelera",
    itCanBeFoundIn: "Vuelve a aparecer en la búsqueda y se puede leer de nuevo.",
    itWasRestoredAsClosed: "Se restauró como registro cerrado. La administración ha desactivado la opción de mostrar registros a los agentes en equipos y proyectos, por lo que los agentes no lo encontrarán.",
    itWasRestoredHiddenFrom: "Al restaurarse, el registro quedó oculto para los agentes porque contenía el nombre de un cliente de la lista ampliada de clientes con NDA. Las personas pueden seguir viéndolo como siempre.",
    itWasRestoredHiddenFrom2: "Al restaurarse, el registro quedó oculto para los agentes. Quien organizó la reunión decidió mostrarlo a los agentes, pero esa decisión no se aplica ahora que el registro se te ha confiado. Las personas pueden verlo como siempre. Puedes mostrarlo a los agentes con el botón habitual.",
    deleteThisMeeting: "¿Eliminar esta reunión?",
    youCanRestoreItFrom: "Puedes restaurarla desde la papelera hasta que termine el plazo de conservación (30 días).",
    deleteMeeting: "Eliminar reunión",
    deletedRecordsAreKeptHere2: (n: number): string => `Los registros eliminados se conservan aquí durante ${n} ${pluralOf("es", n, { one: "día", other: "días" })}. Puedes restaurarlos durante ese plazo.`,
    willBeDeletedIn: (n: number): string => `se eliminará dentro de ${n} ${pluralOf("es", n, { one: "día", other: "días" })}`,
    keptFor: (n: number, normal: number, automatic: boolean): string => `Se conserva durante ${n} ${pluralOf("es", n, { one: "día", other: "días" })} en lugar de ${normal}: ${automatic ? "la limpieza automática aplica un plazo de conservación más corto" : "este plazo de conservación se fijó al eliminar el registro"}`,
    appliesTo: (note: string, n: number): string => `${note} (se aplica a ${n} ${pluralOf("es", n, { one: "registro", other: "registros" })} de esta página)`,
    derivedPart: (type: string, n: number): string => {
        const forms: Record<string, readonly [
            string,
            string
        ]> = {
            summary: ["un resumen", "resúmenes"],
            event: ["una decisión o tarea", "decisiones y tareas"],
            note: ["una nota", "notas"],
            document: ["un documento", "documentos"],
            transcript: ["una reunión", "reuniones"],
            profile: ["un perfil", "perfiles"],
        };
        const f = forms[type] ?? ["un registro", "registros"];
        return n === 1 ? f[0] : `${n} ${f[1]}`;
    },
    derivedRecords: (n: number): string => `${n} ${pluralOf("es", n, { one: "registro derivado", other: "registros derivados" })}`,
    derivedList: (parts: readonly string[]): string => `junto con ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}` : parts[0]}`,
    restoreDone: (title: string | null, n: number): string => `Registro restaurado${title ? `: «${title}»` : ""}${n > 1 ? ` junto con sus registros derivados (${n} en total)` : ""}`,
    restoreWhere: (title: string | null, n: number, space: {
        name: string;
        kind: string;
    }): string => `${title ? `«${title}»` : "El registro"} está de nuevo en «${space.kind === "personal" ? "Espacio personal" : space.name}»${n > 1 ? ` junto con sus registros derivados (${n} en total)` : ""}`,
    meetingChange: (summary: boolean, decisions: number): string => {
        const parts = ["la transcripción", ...(summary ? ["el resumen"] : []), ...(decisions ? [`todas las decisiones y tareas (${decisions})`] : [])];
        const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}` : parts[0];
        return `Todo lo siguiente pasará a la papelera: ${list}. La reunión desaparecerá de inmediato de la búsqueda.`;
    },
    meetingWho: (ps: readonly string[] | null, space: {
        name: string | null;
    } | null): string => {
        const names = ps ? ps.slice(0, 5).join(", ") + (ps.length > 5 ? ` y ${ps.length - 5} más` : "") : "";
        const inSpace = space ? `todas las personas que pueden ver la reunión en el espacio${space.name ? ` «${space.name}»` : ""}` : null;
        return ps === null ? `Las personas participantes en la reunión${inSpace ? ` y ${inSpace}` : ""} perderán el acceso de inmediato.` : ps.length ? `Las personas participantes perderán el acceso de inmediato: ${names}.${inSpace ? ` Esto también se aplica a ${inSpace}.` : ""}` : inSpace ? `${inSpace[0]!.toUpperCase()}${inSpace.slice(1)} perderán el acceso de inmediato.` : "No hay más personas participantes en esta reunión.";
    },
};
