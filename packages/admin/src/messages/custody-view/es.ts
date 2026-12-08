// Custody messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { pluralOf } from "../../i18n/core";

export const CUSTODY_PANEL: Messages<typeof en.CUSTODY_PANEL> = {
    title: "Espacio personal y reuniones",
    hint: "La jefatura directa custodia los registros personales de quien dejó la empresa. Las reuniones con otras personas participantes se confían a la persona depositaria, que pasa a organizarlas.",
    hintDelete: "Los registros personales de quien dejó la empresa se eliminan al vencer el plazo de conservación configurado (access.dismissed_retention_days). Hasta entonces los custodia su jefatura directa. Si el traspaso de reuniones está activado, las reuniones con otras personas participantes se confían a la persona depositaria.",
    hintTest: "Los registros personales de una cuenta de prueba se eliminan tras el plazo de conservación configurado (access.dismissed_retention_days), igual que antes. No se asigna una persona depositaria.",
    kept: "Se conservan indefinidamente.",
    custodian: (name: string, basis: string, day: string | null) => `Persona depositaria: ${name} (${basis})${day ? `, desde ${day}` : ""}.`,
    meetingsLater: (day: string) => `Las reuniones se confiarán a la persona depositaria el ${day}.`,
    meetingsMoved: (n: number) => `Reuniones confiadas: ${n}.`,
    meetingsWait: "Las reuniones siguen vinculadas a quien dejó la empresa, igual que antes. Quienes participan pueden verlas, pero ahora nadie las organiza.",
    waiting: (k: number) => `Reuniones pendientes de confiar: ${k}. Esto puede ocurrir si la persona depositaria ya tiene una grabación de la misma reunión (pídele que elimine el duplicado) o si la reunión se está trasladando.`,
    none: "No hay persona depositaria: la tabla organizativa no indica una jefatura directa activa y el departamento no tiene jefatura. Hasta que se asigne una persona depositaria, nadie organizará las reuniones de quien dejó la empresa ni podrá leer sus registros personales. Asigna una persona depositaria.",
    noneLate: "No hay persona depositaria: la dirección de correo de la jefatura directa que figura en la tabla organizativa no estaba en la memoria en la fecha en que la persona dejó la empresa. El departamento tampoco tiene jefatura. Hasta que se asigne una persona depositaria, nadie organizará las reuniones ni podrá leer los registros personales. Asigna una persona depositaria.",
    lateManager: (email: string, name: string | null) => `Correo de la jefatura directa según la tabla organizativa: ${email}. Ahora el correo pertenece a ${name ?? "una persona sin nombre en su perfil"}. Se añadió al perfil después de la salida, por lo que no se asignó la custodia automáticamente. Si es la jefatura directa, asígnale la custodia aquí.`,
    nothing: "El espacio personal está vacío y no hay reuniones organizadas por quien dejó la empresa. No hace falta asignar una persona depositaria.",
    deleted: (n: number) => `Los registros personales se eliminan al vencer el plazo de conservación: ${n} ${pluralOf("es", n, { one: "día", other: "días" })} después de que la persona deje la empresa (ajuste «Espacio personal de quien dejó la empresa»).`,
    deletedTest: (n: number) => `Los registros personales de una cuenta de prueba se eliminan al vencer el plazo de conservación: ${n} ${pluralOf("es", n, { one: "día", other: "días" })} después de desactivar la cuenta (ajuste access.dismissed_retention_days).`,
    neverDeleted: "Los registros personales se conservan indefinidamente: el plazo de eliminación configurado es 0.",
    fieldCustodian: "Persona depositaria",
    fieldReason: "Motivo",
    reasonHint: "Obligatorio si se asigna a alguien distinto de la jefatura directa de la tabla organizativa, por ejemplo, a quien asuma el puesto o a la misma persona si vuelve con un perfil nuevo",
    assign: "Asignar",
    toRule: "Volver a aplicar la regla",
    toRuleHint: "Se volverá a elegir a la persona depositaria según la tabla organizativa. Se elegirá a la jefatura directa. Si no hay una activa, se elegirá a la jefatura de departamento",
    holds: (names: string[]) => `Custodia los registros personales de quienes dejaron la empresa: ${names.join(", ")}.`,
    closedOpened: (n: number) => `La persona depositaria abrió registros cerrados ${n} ${pluralOf("es", n, { one: "vez", other: "veces" })}. Consulta el historial de auditoría`,
} as const;

export const DISMISSED_REPORT: Messages<typeof en.DISMISSED_REPORT> = {
    withoutTitle: "Personas que dejaron la empresa sin custodia asignada",
    withoutHint: "Nadie organiza sus reuniones ni puede leer sus registros personales. Asigna una persona depositaria en el perfil correspondiente.",
    manualTitle: "Personas depositarias asignadas al margen de la regla de la tabla organizativa",
    manualHint: "Comprueba que la asignación sea intencional. La persona depositaria puede leer los registros cerrados de quien dejó la empresa.",
    stuckTitle: "Reuniones pendientes de confiar a una persona depositaria",
    stuckHint: "La persona depositaria ya tiene una grabación de la misma reunión o el traslado lleva un día en curso.",
    operatorTitle: "Custodia asignada a la administración de la memoria",
    operatorHint: "La regla asignó la custodia a quien subió la tabla organizativa desde la administración de la memoria. Esa persona puede leer los registros cerrados de quien dejó la empresa. Comprueba que sea su jefatura directa. Si no lo es, asigna una persona depositaria en el perfil de quien dejó la empresa.",
    colPerson: "Colega", colCustodian: "Persona depositaria", colReason: "Motivo", colWhen: "Cuándo", colWaiting: "En espera", colPasses: "Ejecuciones consecutivas",
    colUpload: "Subida por",
    colSince: "Fecha de salida",
} as const;

export const CUSTODY_VIEW_MESSAGES: Messages<typeof en.CUSTODY_VIEW_MESSAGES> = {
    reactivationAckOneText: "Sí, es la misma persona: devolverle sus registros y reuniones",
    assignedByAnAdministrator: (value1: string | number): string => `asignación por la administración: ${value1}`,
    assignedByAnAdministrator2: "asignación por la administración",
    departmentHead: "jefatura de departamento",
    managerSManagerInThe: "jefatura de la jefatura directa según la tabla organizativa",
    managerInTheOrgTable: "jefatura directa según la tabla organizativa",
    assignedByAnAdministrator3: "asignación por la administración",
    ifThisIsTheSame: (value1: string | number): string => `Si es la misma persona, selecciona «${value1}» y vuelve a seleccionar «Activar».`,
    thisPersonIsActiveAgain: "Esta persona vuelve a estar activa. Se ha restaurado su pertenencia a los espacios según la tabla organizativa y se ha desbloqueado su espacio personal. Las reuniones que se confiaron a la persona depositaria se devolverán en unos minutos. La persona depositaria conserva las copias que haya hecho.",
    yesTheseAreTheSame: "Sí, son las mismas personas: devolverles sus registros y reuniones",
    activate2: "Activar",
    theFollowingExistingProfilesWill: (value1: string | number): string => `Se activarán los siguientes perfiles existentes: ${value1}. Se devolverán sus registros personales y reuniones.`,
    theOtherRowsHaveBeen: "Se han aplicado los cambios de las demás filas.",
    nothingHasChanged: "Nada ha cambiado.",
    ifThisIsANew2: (value1: string | number): string => `Si se trata de otra persona con la misma dirección de correo electrónico, no actives el perfil anterior. Elimina la fila o indica un ID de personal. ${value1}`,
    reactivationMessage: (n: number): string => `Se requiere confirmación: ${n} ${pluralOf("es", n, { one: "colega vuelve", other: "colegas vuelven" })} a la empresa tras haberla dejado`,
    uploadResult: (assigned: number, waiting: number): string => `Se han confiado a las jefaturas directas los registros personales de ${assigned} ${pluralOf("es", assigned, { one: "persona que dejó la empresa", other: "personas que dejaron la empresa" })}${waiting > 0 ? `. ${waiting} ${pluralOf("es", waiting, { one: "persona sigue", other: "personas siguen" })} sin custodia asignada. Asigna una persona depositaria en el perfil correspondiente` : ""}.`,
    activatePerson: (login: string, day: string | null): string => `¿Activar el perfil de ${login}? El perfil de esta persona se desactivó${day ? ` el ${day}` : ""}. Se le devolverán su espacio personal y las reuniones confiadas a la persona depositaria. Si se trata de otra persona con la misma dirección de correo electrónico, no actives el perfil anterior: tendría acceso a los registros de otra persona.`,
};
