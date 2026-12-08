// Bulk change plan messages in Spanish.
import { pluralOf } from "../../i18n/core";
import type { PlanOp, PlanSummary, PlanApplyResult } from "../../lib/types";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PLAN_OP_TITLES: Messages<typeof en.PLAN_OP_TITLES> = {
    delete: "Mover a la papelera", close: "Ocultar a los agentes", promote: "Mover registros",
    move_space: "Mover entre espacios", purge: "Eliminar definitivamente",
    correct_bulk: "Corregir la asignación en registros extraídos de reuniones",
    open: "Mostrar a los agentes",
} as const;
export const PLAN_STATUS_TITLES: Messages<typeof en.PLAN_STATUS_TITLES> = {
    pending: "Pendiente de decisión", applying: "En aplicación", applied: "Aplicado", partially_applied: "Aplicado en parte",
    expired: "Caducado", cancelled: "Cancelado",
} as const;
export const PLAN_ITEM_TITLES: Messages<typeof en.PLAN_ITEM_TITLES> = { pending: "En la lista", excluded: "Fuera de la lista", done: "Cambio aplicado", skipped: "Sin cambios" } as const;
export const PLAN_ITEM_BUTTONS: Messages<typeof en.PLAN_ITEM_BUTTONS> = { exclude: "Dejar sin cambios", include: "Volver a incluir" } as const;
export const PLAN_REASON_TITLES: Messages<typeof en.PLAN_REASON_TITLES> = {
    changed: "El registro cambió después de que vieras la lista, así que se dejó tal como estaba", no_rights: "Ya no tienes permiso para acceder a este registro", gone: "El registro ya no está disponible",
    in_progress: "El registro se está moviendo. Inténtalo de nuevo más tarde", open_check: "El registro contiene algo que no se puede mostrar a los agentes, como un número de teléfono",
    never_open: "Una regla de la administración impide mostrar estos registros a los agentes en cualquier circunstancia", expired: "El plan caducó antes de que se pudiera aplicar este cambio",
    failed: "No se pudo aplicar el cambio. Pide a tu agente que cree otro plan",
    archived: "Espacio archivado", not_found: "Registro no disponible", derived: "Se incluye con el registro de origen",
    already_deleted: "Ya está en la papelera", same_space: "Ya está en este espacio", not_current: "Esta es una versión anterior del registro",
    not_applicable: "Los perfiles de colegas se gestionan en el directorio y no se pueden mover",
    extended_open: "Un agente que lee registros cerrados necesita permiso de la administración de la memoria para cambiar qué registros pueden ver los agentes",
    derived_wider: "Si mueves esta reformulación, podrán verla personas que no tienen acceso a sus fuentes. Usa «Mover» en la página del registro",
};
export const PLAN_APPLY_REASONS: Messages<typeof en.PLAN_APPLY_REASONS> = {
    over_threshold: "La lista incluye muchos registros y solo tú puedes confirmarla", many_spaces: "La lista incluye registros de varios espacios y solo tú puedes confirmarla",
    workplace_only_op: "Solo tú puedes confirmar la eliminación definitiva", created_in_workplace: "Esta lista se creó aquí, en el portal",
    script_key: "La lista la creó un script y solo tú puedes confirmarla", preview_key: "Esta lista se creó en la vista previa",
};
export const PLANS_MORE: Messages<typeof en.PLANS_MORE> = [
    "Tu agente puede aplicar los cambios de una lista corta en un solo espacio (normalmente hasta 20 registros), pero solo si los confirmas en la conversación.",
    "Solo tú puedes aplicar desde esta página los cambios de listas largas o que abarcan varios espacios, los de las listas que creaste y las eliminaciones definitivas.",
    "Solo se aplican los cambios de la lista guardada. No se añadirán nuevos registros y los que hayan cambiado desde que se mostró la lista se dejarán intactos.",
] as const;
export const PLANS_EMPTY: Messages<typeof en.PLANS_EMPTY> = {
    pending: "Ahora mismo no hay nada pendiente de tu decisión.",
    all: "Aún no hay planes de cambios.",
    steps: [
        "Pide a tu agente en una conversación que proponga cambios para muchos registros a la vez.",
        "Revisa la lista para ver exactamente qué cambiará en cada registro.",
        "Confirma o cancela. Nada cambia hasta que decidas.",
    ],
    example: "«Busca mis notas de septiembre sobre la prueba piloto y propón moverlas a la papelera»",
} as const;
export const PLAN_ITEM_CORRECTION: Messages<typeof en.PLAN_ITEM_CORRECTION> = { applied: "corrección aplicada", proposed: "propuesta enviada para confirmación" } as const;
export const PLAN_REASON_CORRECT_BULK: Messages<typeof en.PLAN_REASON_CORRECT_BULK> = {
    not_applicable: "Esa persona no está asignada a este registro extraído de la reunión",
    failed: "No se pudo aplicar el cambio. Vuelve a crear el plan en la página de la reunión",
};
export const PLANS_MESSAGES: Messages<typeof en.PLANS_MESSAGES> = {
    plansLead: "Aquí puedes ver las listas de cambios que tu agente propone para varios registros. Revisa qué cambiará y decide.",
    planDueTitle: "Plazo para decidir",
    planPageTitle: "Plan de cambios masivos",
    planPurgeConfirm: "La eliminación será irreversible",
    planCorrectProposeNotice: "Si no participas en la reunión ni eres titular del espacio, se enviará a las personas participantes una propuesta por cada registro extraído de la reunión en lugar de aplicar la corrección.",
    planEmptyApply: "Cerrar plan sin cambios",
    planEmptyApplyHint: "Ya no queda ningún registro en la lista. El plan se cerrará sin modificar ningún registro.",
    thisPlanIsUnavailable: "Este plan no está disponible",
    aWeekHasPassedSince: "Ya pasó una semana desde que venció el plazo, el enlace pertenece a otra persona o la dirección no es válida. Pide a tu agente que cree otro plan.",
    onlyYouCanConfirmCorrections: "Solo tú puedes confirmar correcciones en varios registros extraídos de la reunión",
    sentForConfirmation: "Se ha enviado para confirmación",
    youInTheWorkspace: "Tú, en el portal",
    yourAgentKeyNoLonger: "Tu agente (clave ya no disponible)",
    count: (op: PlanOp, n: number): string => `${n} ${op === "correct_bulk" ? pluralOf("es", n, { one: "registro extraído", other: "registros extraídos" }) : pluralOf("es", n, { one: "registro", other: "registros" })}`,
    title: (op: PlanOp, n: number, target: PlanSummary["target"]): string => { const into = !target ? "" : target.kind === "personal" ? " al espacio personal" : ` a «${target.name}»`; const head = op === "promote" && target?.kind === "personal" ? "Devolver al espacio personal" : `${PLAN_OP_TITLES[op]}${op === "promote" || op === "move_space" ? into : ""}`; return `${head} · ${`${n} ${op === "correct_bulk" ? pluralOf("es", n, { one: "registro extraído", other: "registros extraídos" }) : pluralOf("es", n, { one: "registro", other: "registros" })}`}`; },
    applyLabel: (op: PlanOp, n: number, continuing: boolean, target: PlanSummary["target"]): string => {
        const count = `${n} ${op === "correct_bulk" ? pluralOf("es", n, { one: "registro extraído", other: "registros extraídos" }) : pluralOf("es", n, { one: "registro", other: "registros" })}`;
        if (continuing)
            return `Continuar (${count} por aplicar)`;
        if (!n)
            return "Cerrar plan sin cambios";
        const into = !target ? "" : target.kind === "personal" ? " al espacio personal" : ` a «${target.name}»`;
        switch (op) {
            case "delete": return `Mover ${count} a la papelera`;
            case "close": return `Ocultar ${count} a los agentes`;
            case "purge": return `Eliminar ${count} definitivamente`;
            case "correct_bulk": return `Corregir la asignación de ${count}`;
            case "promote": return target?.kind === "personal" ? `Devolver ${count} al espacio personal` : `Mover ${count}${into}`;
            case "move_space": return `Mover ${count}${into}`;
            case "open": return `Mostrar ${count} a los agentes`;
        }
    },
    progress: (r: Pick<PlanApplyResult, "status" | "done" | "skipped" | "excluded" | "remaining">): string => `${r.status === "applying" ? "Aplicando cambios…" : "Aplicación finalizada"}. Cambios aplicados: ${r.done}. Cambios omitidos: ${r.skipped}. Exclusiones a petición tuya: ${r.excluded}${r.remaining ? `. Pendientes: ${r.remaining}` : ""}.`,
    sharedMoveReason: "Solo tú puedes confirmar si se comparte un registro con un equipo, un proyecto o toda la empresa",
    confirmation: (one: boolean, name: string | null): string => { const where = name ? `«${name}»` : "un espacio compartido"; return `Tu agente solicita mover ${one ? "este registro" : "estos registros"} a ${where}. Cualquier persona de ese espacio podrá ${one ? "leerlo" : "leerlos"}. No se moverá nada hasta que pulses «Aplicar».`; },
};
