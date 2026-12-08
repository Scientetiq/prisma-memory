// Record corrections in Spanish. Same constants and keys as en.ts.
import { text as closed } from "../closed-class/es";
import type { OpenCheckMark } from "../../lib/types";
import type { CorrectionView } from "../../lib/types";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  closedCheckResult: (mark: OpenCheckMark): string => text.closedResult(closed.reasonSummary(mark, false)),

  ownTextTitle: (type: string, event: string | null): string => text.changeText((event ? OWN_TEXT_NOUN[event] : null) ?? OWN_TYPE_NOUN[type] ?? text.record),
  actorsField: (event: string | null): string => text.separatedByCommas(event === "action" ? text.whoDoesIt : event === "decision" ? text.whoDecided : text.whoSaidIt),
  decidedLine: (status: string, role: keyof typeof DECIDED_BY_TITLES, day: string): string => status === "rejected" ? text.rejectedBy(DECIDED_BY_TITLES[role], day) : text.confirmedBy(DECIDED_BY_TITLES[role], day),
  correctionLine: (v: Pick<CorrectionView, "status" | "kind" | "by_role" | "quote_checked" | "effect" | "newer" | "via" | "link_status">, day: string): string => {
    const who = CORRECTION_BY_TITLES[v.by_role] ?? CORRECTION_BY_TITLES.reader;
    if (v.status === "proposed") return text.proposedByAwaitingADecision(who, day);
    let line: string;
    switch (v.kind) {
      case "extraction_error": line = text.correctedBy(who, day, v.quote_checked ? text.confirmedByAPhrase : text.notConfirmedByAQuote); break;
      case "outdated": line = v.effect === "link" ? v.newer?.title ? text.markedAsReplacedBy(v.newer.title, day) : text.markedAsReplacedByANewer(day) : text.markedByAsNoLongerValid(who, day); break;
      case "own_note": line = text.noteReplacedBy(who, day); break;
      default: line = text.correctedBy2(who, day);
    }
    if (v.via === "mcp" && v.link_status === "active") line += text.byAnAgentUnconfirmed;
    if (v.via === "plan") line += text.byChangePlan;
    return line;
  },
  proposedAssignees: (names: readonly string[]): string => text.assignees(names.length ? names.join(", ") : text.noAssignees),
  proposedNewer: (title: string | null): string => text.newerRecord2(title || text.untitled),
  knownResult: (applied: boolean): string => text.thisCorrectionAlreadyExists(applied ? text.applied : text.awaitingADecision),
  closedResult: (why: string | null): string => text.savedButOnlyPeopleCanSee(why ? `: ${why}` : text.informationThatCannotBeShownTo),

  otherCases: "Otros casos",
  record: "registro",
  changeText: (value0: string | number | null | undefined): string => `Corregir texto: ${value0}`,
  whoDoesIt: "Quién se encarga",
  whoDecided: "Quién tomó la decisión",
  whoSaidIt: "Quién lo dijo",
  separatedByCommas: (value0: string | number | null | undefined): string => `${value0} (separar con comas)`,
  currentlyChooseADateToReplace: (value0: string | number | null | undefined): string => `Plazo actual: «${value0}». Selecciona una fecha para reemplazarlo o deja el campo vacío para conservarlo.`,
  applied: "aplicada",
  awaitingADecision: "pendiente de decisión",
  theCorrectionIsSavedInMemory: "La corrección se guarda en la memoria para que el próximo agente no repita el error. La versión anterior se conserva en el historial del registro.",
  theRecordAuthorMeetingParticipantsAnd: "Quien creó el registro, quienes participan en la reunión y la persona titular del espacio pueden corregirlo directamente. Tu corrección se les enviará para que la aprueben.",
  afterSavingYourAiAgentsWill: "Una vez que guardes la corrección, tus agentes de IA dejarán de ver este registro y la versión anterior pasará a la papelera.",
  yourAiAgentsWillContinueTo: "Tus agentes de IA seguirán viendo el registro si la comprobación automática no detecta nada en el título ni en el texto. Si detecta algo, solo las personas verán la nueva versión y podrás consultar el motivo.",
  thisIsALongNotePaste: "Esta nota es larga. Pega el texto completo que la reemplazará.",
  transcriptExcerptAroundTheEventCopy: "Fragmento de la transcripción en torno a ese momento. Copia una frase:",
  aNewMeetingVersionResetsCorrections: "Las correcciones solo se aplican a esta versión de la reunión. Si se vuelve a subir la reunión, las decisiones se extraerán de nuevo y habrá que volver a hacer las correcciones.",
  ifTheSameAssigneeWasRecorded: "Si se indicó por error a la misma persona responsable en varias decisiones, puedes reemplazarla en todas ellas con un único plan de cambios. En la página del plan podrás revisar la lista y aplicarlo.",
  proposalSentUntilItIsApproved: "Propuesta enviada. Hasta que se apruebe, solo será visible para ti y para quienes pueden aprobarla.",
  confirmThisCorrectionEveryoneWhoCan: "¿Confirmar esta corrección? Podrán verla todas las personas que tengan acceso al registro.",
  confirmThatTheCorrectionIsAccurate: "¿Confirmar que la corrección es correcta? La indicación «sin confirmar» desaparecerá.",
  removeThisCorrectionItWillNo: "¿Eliminar esta corrección? Dejará de aplicarse.",
  memoryCorrectionsAwaitingYourDecisionAnd: "Correcciones de la memoria sobre las que debes decidir y correcciones que has propuesto.",
  colleaguesProposedCorrectionsToRecordsYou: "Otras personas han propuesto correcciones en registros que puedes corregir directamente. Hasta que se tome una decisión, solo pueden ver cada propuesta quien la presentó y quienes pueden aprobarla. Una vez aprobada, podrán verla todas las personas que tengan acceso al registro.",
  correctionsYouMadeOrProposedWhile: "Correcciones que has hecho o propuesto. Mientras una propuesta esté pendiente de decisión, solo será visible para ti y para quienes pueden aprobarla. Durante ese tiempo también puedes retirarla.",
  applied2: "Aplicada",
  awaitingADecision2: "Pendiente de decisión",
  rejected2: "Rechazada",
  withdrawn2: "Retirada",
  outOfDateRecordChanged2: "Desactualizada: el registro ha cambiado",
  planCancelledNotApplied: "Plan cancelado sin aplicar",
  notSavedTryAgain: "No se ha guardado. Inténtalo de nuevo",
  notApplied2: "Sin aplicar",
  rejectedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Rechazada por ${value0} · ${value1}`,
  confirmedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Confirmada por ${value0} · ${value1}`,
  theRecordOrCorrectionIsUnavailable: "No se puede abrir el registro o la corrección. Puede que no exista o que no tengas acceso.",
  noDecisionInThisMeetingHas: "Ninguna decisión de esta reunión tiene a esa persona asignada.",
  theMeetingIsBeingMovedBetween: "Se está trasladando la reunión entre el almacenamiento de registros abiertos y el de registros cerrados. Inténtalo de nuevo en un minuto.",
  theMeetingSSpaceIsArchived: "El espacio de la reunión está archivado y sus registros no se pueden modificar.",
  meetingParticipantsTheAuthorAndThe: "Quienes participan en la reunión, quien creó el registro y la persona titular del espacio pueden corregir estas decisiones directamente o proponer una corrección. No tienes permiso para hacerlo.",
  changeAtLeastOneFieldTitle: "Cambia al menos un campo: título, enunciado, plazo o personas responsables.",
  changeTheNoteTextOrTitle: "Cambia el texto o el título de la nota.",
  confirmedByAPhrase: "confirmado con una frase",
  notConfirmedByAQuote: "sin confirmar mediante una cita",
  correctedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Corregido por ${value0} · ${value1} · ${value2}`,
  markedAsReplacedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Marcado como reemplazado por «${value0}» · ${value1}`,
  markedAsReplacedByANewer: (value0: string | number | null | undefined): string => `Marcado como reemplazado por un registro más reciente · ${value0}`,
  markedByAsNoLongerValid: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Marcado como no vigente por ${value0} · ${value1}`,
  noteReplacedBy: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Nota reemplazada por ${value0} · ${value1}`,
  correctedBy2: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Corregido por ${value0} · ${value1}`,
  byAnAgentUnconfirmed: " (por un agente, sin confirmar)",
  byChangePlan: " · mediante un plan de cambios",
  proposedByAwaitingADecision: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Propuesta por ${value0} · ${value1} · pendiente de decisión`,
  correctionRecord: "registro de corrección",
  newerRecord: "registro más reciente",
  correction: "Corrección",
  title: (value0: string | number | null | undefined): string => `Título: ${value0}`,
  statement: (value0: string | number | null | undefined): string => `Enunciado: ${value0}`,
  dueDateRemoved: "Plazo: eliminado",
  dueDate: (value0: string | number | null | undefined): string => `Plazo: ${value0}`,
  noAssignees: "sin personas responsables",
  assignees: (value0: string | number | null | undefined): string => `Personas responsables: ${value0}`,
  phrase: (value0: string | number | null | undefined): string => `Frase: «${value0}»`,
  untitled: "Sin título",
  newerRecord2: (value0: string | number | null | undefined): string => `Registro más reciente: «${value0}»`,
  newerRecordYouDoNotHave: "Registro más reciente: no tienes acceso",
  thisCorrectionAlreadyExists: (value0: string | number | null | undefined): string => `Esta corrección ya existe (${value0}).`,
  openCorrectedRecord: "Abrir registro corregido",
  savedOnlyPeopleCanSeeThe: "Corrección guardada. Solo las personas pueden ver la nueva versión. La versión anterior está en la papelera.",
  savedYourAiAgentsCanSee: "Corrección guardada. Tus agentes de IA pueden ver el registro corregido.",
  informationThatCannotBeShownTo: " porque detectó información que no se les puede mostrar",
  savedButOnlyPeopleCanSee: (value0: string | number | null | undefined): string => `Corrección guardada. Solo las personas pueden ver la nueva versión. La comprobación automática impide mostrarla a los agentes de IA${value0}. La versión anterior está en la papelera.`,
  correctedWithoutAConfirmingPhraseThe: "Se ha corregido el registro sin una frase que confirme la corrección. El registro se ha marcado como «sin confirmar mediante una cita».",
  correctedAgentsWillFindTheCorrected: "Registro corregido. Los agentes encontrarán la versión corregida.",
  correctionSavedAlongsideTheRecordSearch: "La corrección se ha guardado junto al registro. Ambos se pueden encontrar en la búsqueda.",
  markedAsReplacedByANewer2: "Registro marcado como reemplazado por otro más reciente. Usa el registro más reciente para responder a los agentes. Los resultados de búsqueda aún no muestran esta indicación.",
  titleCannotBeEmpty: "El título no puede quedar vacío.",
  titleMustBeAtMost200: "El título debe tener como máximo 200 caracteres.",
  statementCannotBeEmpty: "El enunciado no puede quedar vacío.",
  statementMustBeAtMost2: "El enunciado debe tener como máximo 2000 caracteres.",
  enterADueDateOrSelect: "Indica un plazo o selecciona «Sin plazo». Elige solo una opción.",
  chooseADueDateFromThe: "Selecciona un plazo en el calendario.",
  useNoMoreThan20Assignees: "Asigna como máximo a 20 personas.",
  anAssigneeSNameMustBe: "El nombre de cada persona responsable debe tener como máximo 120 caracteres.",
  thisExactPhraseWasNotFound: "No se encontró esa frase exacta en la transcripción. Cópiala del fragmento anterior o guarda la corrección sin frase.",
  thePhraseCouldNotBeChecked: "No se pudo comprobar a tiempo si la frase aparece en la transcripción. No hubo cambios. Inténtalo de nuevo en un minuto o guarda la corrección sin frase.",
  youCannotSeeThisMeetingS: "No tienes acceso a la transcripción de esta reunión. Guarda la corrección sin frase.",
  thisKindOfCorrectionDoesNot: "Este tipo de corrección no se aplica a este registro.",
  thisRecordHasAlreadyBeenCorrected: "Este registro ya se ha corregido. Corrige la versión actual.",
  aPersonMustPerformThisAction: "Esta acción debe realizarla una persona. Usa el portal para hacerlo.",
  tooLongUseAtMost2: "El texto es demasiado largo. Explica brevemente qué es correcto en un máximo de 2000 caracteres.",
  theSpecifiedRecordIsOlderThan: "El registro indicado es anterior al que estás corrigiendo. Elige el registro que lo reemplazó.",
  theAuthorOfTheRecordBeing: "Quien creó el registro que estás corrigiendo no puede ver este registro. Elige un registro del mismo espacio.",
  thisSpaceIsArchivedItsRecords: "Este espacio está archivado. Sus registros no se pueden corregir.",
  theNoteAuthorAndSpaceOwner: "Quien creó la nota y la persona titular del espacio pueden reemplazarla.",
  theRecordAuthorMeetingParticipantsAnd2: "Quien creó el registro, quienes participan en la reunión y la persona titular del espacio pueden corregir este registro.",
  aDecisionHasAlreadyBeenMade: "Ya se tomó una decisión o se retiró la propuesta.",
  theRecordChangedAfterThisProposal: "El registro cambió después de que se presentara la propuesta, así que ha quedado desactualizada. Si aún hace falta corregirlo, vuelve a proponer la corrección.",
  aNewVersionCannotBeRejected: "No se puede rechazar una versión nueva. Puedes corregirla de nuevo.",
  thisMeetingHasTooManyEvents: "Se han extraído demasiados registros de esta reunión para un solo plan de cambios. Consulta con la administración.",
  theSpecifiedNewerRecordHasItself: "El registro más reciente que indicaste también ha sido reemplazado. Pega la dirección de la versión actual.",
  theNoteTextIsTooLong: "El texto de la nota es demasiado largo. Acórtalo o súbelo como documento en «Mis registros».",
  theRecordIsBeingChangedTry: "Se está modificando el registro. Inténtalo de nuevo en un minuto.",
  checkTheFormFieldsSomethingIs: "Revisa los campos del formulario. Algún dato no es correcto.",
  openCurrentVersion: "Abrir versión actual",
  rejectedLine: "Rechazada",
  withdrawnLine: "Retirada",
  outOfDateRecordChangedLine: "Desactualizada: el registro ha cambiado",
  notAppliedLine: "Sin aplicar",
};
export const CORRECTION_KIND_TITLES: Messages<typeof en.CORRECTION_KIND_TITLES> = {
  "extraction_error": "Datos incorrectos de la reunión (plazo, persona responsable o enunciado)",
  "wrong": "Contenido incorrecto",
  "outdated": "Sin vigencia",
  "own_note": "Reemplazar texto de la nota"
} as const;
export const OWN_TEXT_NOUN: Messages<typeof en.OWN_TEXT_NOUN> = {
  "decision": "decisión",
  "action": "tarea",
  "question_risk": "registro de riesgo o pregunta",
  "fact": "hecho"
};
export const OWN_TYPE_NOUN: Messages<typeof en.OWN_TYPE_NOUN> = {
  "note": "nota",
  "document": "documento",
  "profile": "perfil",
  "summary": "resumen",
  "event": "registro"
};
export const CORRECTION_KIND_HINTS: Messages<typeof en.CORRECTION_KIND_HINTS> = {
  "extraction_error": "El plazo, la persona responsable, el enunciado o el título no son correctos. Edita los campos y, si es posible, pega una frase de la transcripción que confirme la corrección.",
  "wrong": "El registro recoge lo que se dijo en la reunión o lo que figura en el documento, pero el contenido es incorrecto. Tu corrección se guardará junto al registro, que se mantendrá tal como está.",
  "outdated": "La decisión se canceló o se reemplazó. Si hay un registro más reciente, pega su dirección para que los agentes puedan usarlo en su lugar.",
  "own_note": "El nuevo texto aparecerá en la búsqueda. La versión anterior se conservará en el historial."
} as const;
export const CORRECTION_STATE_TITLES: Messages<typeof en.CORRECTION_STATE_TITLES> = {
  "applied": "aplicada",
  "proposed": "pendiente de decisión",
  "rejected": "rechazada",
  "withdrawn": "retirada",
  "superseded": "desactualizada: el registro ha cambiado",
  "cancelled": "sin aplicar",
  "planned": "sin aplicar"
} as const;
export const CORRECTION_BY_TITLES: Messages<typeof en.CORRECTION_BY_TITLES> = {
  "author": "quien creó el registro",
  "space_owner": "la persona titular del espacio",
  "participant": "una persona participante en la reunión",
  "space_member": "una persona integrante del espacio",
  "reader": "una persona colega"
} as const;
export const OLD_VERSION: Messages<typeof en.OLD_VERSION> = {
  "visible": "Esta es una versión anterior del registro. La versión actual corregida es:",
  "hidden": "Esta es una versión anterior del registro. No tienes acceso a la versión actual.",
  "none": "Este registro ya no está vigente."
} as const;
export const CORRECTIONS_SECTIONS: Messages<typeof en.CORRECTIONS_SECTIONS> = {
  "toConfirm": "Pendientes de tu decisión",
  "mine": "Tus correcciones",
  "whoSees": "¿Quién puede verlo?"
} as const;
export const CORRECTIONS_EMPTY: Messages<typeof en.CORRECTIONS_EMPTY> = {
  "toConfirm": "No hay correcciones pendientes de tu decisión. Si alguien propone una corrección en un registro tuyo, aparecerá aquí.",
  "mine": "¿Encontraste un error? Abre el registro y selecciona «Corregir». La versión anterior se conservará en el historial del registro."
} as const;
export const DECIDED_BY_TITLES: Messages<typeof en.DECIDED_BY_TITLES> = {
  "author": "quien creó el registro",
  "space_owner": "la persona titular del espacio",
  "participant": "una persona participante en la reunión",
  "space_member": "una persona integrante del espacio",
  "reader": "una persona colega"
} as const;
export const DECISION_DONE: Messages<typeof en.DECISION_DONE> = {
  "confirm": "Corrección confirmada",
  "reject": "Corrección rechazada",
  "withdraw": "Corrección retirada"
} as const;
