// Closed records and access confirmations in Spanish. Same constants and keys as en.ts.
import type { OpenCheckMark } from "../../lib/types";
import { OPEN_CHECK_FIELD_TITLES, OPEN_CHECK_KIND_TITLES } from "../labels/es";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  findingLine: (f: { kind: string; reason: string; field: string; at?: number }, position: boolean): string =>
    f.kind === "never_open" ? text.neverOpenRule(f.reason) : text.looksLikeField(f.reason, OPEN_CHECK_FIELD_TITLES[f.field] ?? f.field, position && typeof f.at === "number" ? text.position(f.at) : ""),
  reasonSummary: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "unchecked">, position: boolean): string => {
    const parts = (mark.findings ?? []).slice(0, 3).map(f => text.findingLine(f, position));
    const more = (mark.findings?.length ?? 0) - parts.length;
    // Keep the remainder with the last finding, before any scan warning.
    if (more > 0) parts[parts.length - 1] += text.andMore(more);
    if (mark.unchecked === "empty_text") parts.push(text.noTextCouldBeExtractedFrom);
    else if (mark.unchecked === "partial_text") parts.push(text.somePagesAreScansAndCould);
    if (!parts.length) parts.push(!mark.unchecked && (mark.kinds ?? []).includes("unchecked") ? text.theCheckCouldNotBeCompleted : (mark.kinds ?? []).map(k => OPEN_CHECK_KIND_TITLES[k] ?? k).join(", ") || text.aCheckFinding);
    return parts.join("; ");
  },
  checkLead: (source: string | null, origin: string | null, personal: boolean, space: string | null): string => {
    const where = personal ? text.toYourPersonalSpace : space ? text.toTheSpace(space) : text.toThisSpace;
    return source === "upload" ? text.youUploadedThisFileButThe(where) : source === "agent"
      ? origin === "human" ? text.youSavedThisRecordButThe(where) : text.yourAiAgentSavedThisRecord(where)
      : text.thisRecordWasSavedButThe(where);
  },
  wordAdvice: (offered: boolean): string => offered ? text.ifAgentsNeedThisTellYour(text.makeAvailableToAgents, text.allFindingsOfTheseKindsIn) : text.ifAgentsNeedThisTellYour2(text.allFindingsOfTheseKindsIn),
  consentAdvice: (): string => text.ifAgentsNeedThisSelectMemory(text.makeAvailableToAgents),
  openConfirmation: (): string => text.showTheRecordToAgents(CLOSED_CLASS_TEXT.openClassWarning),
  hideUndo: (): string => text.youCanShowItAgainHere(ACCESS_ACTION.show),
  disabledAdvice: (): string => text.theAdministratorHasDisabledMakeAvailable(text.asANewNoteOrUpload),
  reopenAdvice: (): string => text.thisRecordWasPreviouslyShownTo(text.makeAvailableToAgents),
  neverAdvice: (reasons: string): string => text.thisRecordCannotBeShownTo(reasons, text.asANewNoteOrUpload),
  sensitiveAdvice: (): string => text.passportDetailsSnilsAndBankCard(text.asANewNoteOrUpload),
  noWriteAdvice: (space: string | null): string => text.youCanNoLongerChangeRecords(space ? text.inTheSpace(space) : text.inThisSpace),
  orgAdvice: (): string => text.recordsWithThisFindingCannotBe,
  disabledGateAdvice: (projects: boolean): string => projects ? text.theAdministratorHasDisabledMakeAvailable3 : text.theAdministratorHasDisabledMakeAvailable2,
  ownerChange: (previous: string | null, department: boolean): string => [text.theNewOwnerManagesMembershipAnd, previous ? text.thePreviousOwnerWillRemainA(previous) : "", department ? text.theOrgTableAlsoSetsThe : ""].filter(Boolean).join(" "),
  keptReasons: (reasons: readonly string[]): string => !reasons.length ? text.informationThatIsUsuallyHiddenFrom : reasons.length === 1 ? reasons[0]! : text.and(reasons.slice(0, -1).join(", "), reasons[reasons.length - 1]),
  keptWhy: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">): string => {
    const found = (mark.findings ?? []).filter(f => f.kind !== "never_open"), reasons = [...new Set(found.map(f => f.reason))];
    const inText = mark.via === "convert" && mark.unchecked !== "empty_text" && found.length > 0 && found.every(f => f.field === "text");
    const unread = mark.unchecked === "empty_text" ? text.noTextCouldBeExtractedFrom : mark.unchecked || mark.kinds?.includes("unchecked") ? text.somePagesAreScansAndCould : null;
    const parts = reasons.length || !unread ? [`la comprobación detectó ${text.keptReasons(reasons)}${inText ? " en el texto" : ""}`] : [];
    if (unread) parts.push(unread);
    return parts.join("; ");
  },
  keptUpload: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">, kind: string | null, name: string | null): string => text.fileSavedButAgentsCannotSee(text.keptWhy(mark), text.peopleIn(kind, name)),
  keptNotice: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "via" | "unchecked">, kind: string | null, name: string | null): string => {
    const why = text.keptWhy(mark);
    return text.peopleCanSeeItAsUsual(why.charAt(0).toUpperCase() + why.slice(1), text.peopleIn(kind, name));
  },

  peopleIn: (kind: string | null, name: string | null): string => `${kind === "team" ? "en el equipo" : kind === "project" ? "en el proyecto" : "en el espacio"}${name ? ` «${name}»` : ""}`,

  ifARecordIsClosedAn: "Si un registro está cerrado, los agentes de IA con clave personal no pueden acceder a él y el registro no aparece aquí. Quien tenga acceso puede leerlo en el portal con su propia cuenta. Solo quien creó el registro puede mostrarlo a los agentes.",
  showTheRecordToAgents: (value0: string | number | null | undefined): string => `¿Mostrar el registro a los agentes? ${value0}`,
  thisRecordIsPartOfThe: "Este registro forma parte del registro de origen. Solo se pueden ocultar ambos registros a los agentes a la vez.",
  thisRecordIsPartOfThe2: "Este registro forma parte del registro de origen. Solo se pueden mostrar ambos registros a los agentes a la vez.",
  neverOpenRule: (value0: string | number | null | undefined): string => `Regla «No abrir nunca»: ${value0}`,
  position: (value0: string | number | null | undefined): string => `, posición ${value0}`,
  looksLikeField: (value0: string | number | null | undefined, value1: string | number | null | undefined, value2: string | number | null | undefined): string => `posible coincidencia: ${value0} (campo «${value1}»${value2})`,
  toTheSpace: (value0: string | number | null | undefined): string => `en el espacio «${value0}»`,
  toThisSpace: "en este espacio",
  toYourPersonalSpace: "en tu espacio personal",
  youUploadedThisFileButThe: (value0: string | number | null | undefined): string => `Subiste este archivo ${value0}. Resultado de la comprobación`,
  youSavedThisRecordButThe: (value0: string | number | null | undefined): string => `Guardaste este registro ${value0}. Resultado de la comprobación`,
  yourAiAgentSavedThisRecord: (value0: string | number | null | undefined): string => `Tu agente de IA guardó este registro ${value0}. Resultado de la comprobación`,
  thisRecordWasSavedButThe: (value0: string | number | null | undefined): string => `Se guardó este registro ${value0}. Resultado de la comprobación`,
  andMore: (value0: string | number | null | undefined): string => ` y ${value0} más`,
  noTextCouldBeExtractedFrom: "no se pudo extraer texto del archivo, así que no hay nada que comprobar",
  somePagesAreScansAndCould: "no se pudo comprobar el documento por completo",
  aCheckFinding: "una detección",
  theCheckCouldNotBeCompleted: "no se pudo completar la comprobación",
  disabledNoFindingsAdvice: "La administración ha desactivado «Hacer accesible a los agentes». Si los agentes necesitan la información, guarda lo que necesiten como nota nueva.",
  noFindingConsentAdvice: "Si los agentes necesitan esta información, selecciona «Hacer accesible a los agentes».",
  noFindingOpenAdvice: "Selecciona «Hacer accesible a los agentes» para ver qué se puede hacer.",
  noFindingScope: "El consentimiento se aplica solo a este registro tal como está ahora: al texto extraído que ha comprobado la memoria. La memoria volverá a pedirte consentimiento si cambia este registro o alguno de los registros extraídos de él, si otra persona añade una anotación, si el registro se mueve o se coloca en otro espacio o si se da acceso individual a alguien. Las detecciones posteriores no se mostrarán a los agentes.",
  noFindingAck: "He creado este registro y entiendo que los agentes verán el texto extraído que ha comprobado la memoria",
  ifAgentsNeedThisTellYour: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Si los agentes necesitan esta información, dile a tu agente «show it» o selecciona «${value0}» aquí. Tu consentimiento abarcará ${value1}.`,
  ifAgentsNeedThisTellYour2: (value0: string | number | null | undefined): string => `Si los agentes necesitan esta información, dile a tu agente «show it». Tu consentimiento abarcará ${value0}.`,
  ifAgentsNeedThisSelectMemory: (value0: string | number | null | undefined): string => `Si los agentes necesitan esta información, selecciona «${value0}».`,
  thisCannotBeShownEvenWith: "Esto no se puede mostrar ni con tu consentimiento. Elimínalo y guarda un registro nuevo.",
  noReadableTextAdvice: "En su lugar puedes subir un PDF cuyo texto se pueda seleccionar y copiar; si las páginas son imágenes, para leerlas hace falta un conversor de documentos que reconozca texto.",
  asANewNoteOrUpload: "como nota nueva o vuelve a subir un archivo corregido (editar este registro no sirve, porque la memoria también comprueba sus versiones anteriores)",
  theAdministratorHasDisabledMakeAvailable: (value0: string | number | null | undefined): string => `La administración ha desactivado «Hacer accesible a los agentes». Si los agentes necesitan la información, omite lo que se detectó y guarda lo que necesiten ${value0}.`,
  allFindingsOfTheseKindsIn: "todas las detecciones de estos tipos en el registro y en los registros extraídos de él tal como están ahora",
  theUsualShowToAgentsAction: "Selecciona «Hacer accesible a los agentes».",
  showToAgentsWillCheckThe: "Con «Mostrar a los agentes» se vuelve a comprobar el registro. Si la comprobación sigue detectando algo o no puede comprobarlo por completo, el registro no se mostrará.",
  makeAvailableToAgents: "Hacer accesible a los agentes",
  thisRecordWasPreviouslyShownTo: (value0: string | number | null | undefined): string => `Este registro se mostró a los agentes y después se ocultó. Para volver a mostrarlo, selecciona «${value0}».`,
  showTheRecordToAgents2: "¿Mostrar el registro a los agentes?",
  aiAgentsOfEveryoneWhoCan2: "Los agentes de IA (como Claude Code o Codex) de todas las personas que pueden ver este registro podrán leerlo. Estos agentes usan modelos externos en la nube, por lo que el texto del registro se enviará fuera de tu empresa.",
  youCanHideTheRecordFrom: "Puedes volver a ocultar el registro a los agentes, pero conservarán lo que ya hayan leído.",
  iUnderstandTheConsequences: "Entiendo las consecuencias",
  assignANewSpaceOwner: "¿Nombrar a otra persona titular del espacio?",
  theyWillBeAbleToDelete: "Podrá eliminar y mover registros del espacio y decidir quién forma parte de él. Quien tenía la titularidad seguirá formando parte del espacio.",
  youCanChangeTheOwnerAgain: "Aquí puedes volver a cambiar la titularidad.",
  assign: "Asignar",
  makeTheOwnerOf: (value0: string | number | null | undefined): string => `¿Nombrar a {} titular del espacio «${value0}»?`,
  theNewOwnerManagesMembershipAnd: "La nueva persona titular gestiona quién forma parte del espacio y puede mover y eliminar sus registros.",
  thePreviousOwnerWillRemainA: (value0: string | number | null | undefined): string => `La persona titular anterior, ${value0}, seguirá formando parte del espacio con acceso de lectura y escritura.`,
  theOrgTableAlsoSetsThe: "La tabla organizativa también determina quién tiene la titularidad de un espacio de departamento y puede cambiarla en la siguiente importación.",
  applyMembershipChanges: "¿Aplicar los cambios de integrantes?",
  addedMembersWillImmediatelySeeSpace: "Quienes se incorporen al espacio verán sus registros de inmediato. Quienes dejen de formar parte del espacio perderán el acceso.",
  youCanChangeMembershipAgainHere: "Aquí puedes volver a cambiar quién forma parte del espacio, pero no puedes retirar lo que ya hayan leído las personas que se incorporaron.",
  apply: "Aplicar",
  agentsWillImmediatelyStopFindingAnd2: "Los agentes dejarán de encontrar y leer el registro de inmediato. Conservarán lo que ya hayan leído.",
  hideTheRecordFromAgents2: "¿Ocultar el registro a los agentes?",
  youCanShowItAgainHere: (value0: string | number | null | undefined): string => `Puedes volver a mostrarlo aquí con «${value0}».`,
  makeAvailableToAgents2: "¿Hacer accesible el registro a los agentes?",
  theCheckFoundInformationInThe: "La comprobación detectó en el registro información que suele ocultarse a los agentes de IA.",
  inTheRecordItself: "en el propio registro",
  inRecordsExtractedFromIt: "en registros extraídos de él",
  agentsWillAlsoSeeColleaguesAnnotations: (value0: string | number | null | undefined): string => `Los agentes también verán las anotaciones de colegas en este registro: ${value0}.`,
  yourAiAgentsSuchAsClaude: "Tus agentes de IA conectados con tu clave, como Claude Code o Codex.",
  agentsUseExternalCloudModelsSo: "Los agentes usan modelos externos en la nube, por lo que el texto del registro se enviará fuera de tu empresa.",
  onlyThisRecordAsItIs: "El consentimiento se aplica solo a este registro tal como está ahora y solo a los tipos de información indicados arriba, aparezcan donde aparezcan en el registro. La memoria volverá a pedirte consentimiento si cambia este registro o alguno de los registros extraídos de él, si otra persona añade una anotación, si el registro se mueve o se coloca en otro espacio o si se da acceso individual a alguien. Las detecciones posteriores no se mostrarán a los agentes.",
  theCountShowsHowManyPlaces: "La cifra indica en cuántos lugares del registro aparece la detección (título, resumen, texto, archivo y registros extraídos). El resumen cuenta aparte aunque repita el inicio del texto: los agentes lo ven en los resultados de búsqueda. La información puede aparecer varias veces en un mismo lugar y los agentes la verán en todos los casos.",
  theFileContainsScannedPagesAgents: "No se pudo comprobar el documento por completo. Los agentes solo recibirán el texto extraído que haya comprobado la memoria. El archivo seguirá siendo visible solo para personas.",
  iAmTheRecordAuthorAnd: "He creado este registro y entiendo que los agentes verán la información que detectó la comprobación",
  keepHidden: "Mantener oculto",
  ifThisPageHasBeenOpen: "Si esta página lleva abierta más de 15 minutos, actualízala para que la memoria pueda volver a comprobar el registro.",
  thisRecordCannotBeShownTo: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Este registro no se puede mostrar a los agentes ni con tu consentimiento. Contiene lo siguiente: ${value0}. Si los agentes necesitan la información, omite ese contenido y guarda lo que necesiten ${value1}.`,
  passportDetailsSnilsAndBankCard: (value0: string | number | null | undefined): string => `Los datos de pasaporte y los números de identificación nacional y de tarjeta bancaria solo se pueden mostrar a los agentes en tu espacio personal cuando solo tú puedes ver el registro. Si quieres mostrar otra información, guárdala sin esos datos ${value0}.`,
  noTextWasFoundInThe: "Este documento no se puede mostrar a los agentes: no se obtuvo texto legible de él o de una versión anterior.",
  theRecordAndItsEditHistory: "El registro y su historial de cambios son demasiado extensos para comprobarlos por completo. Guarda lo que necesiten los agentes como nota nueva.",
  theAdministratorHasDisabledShowingScans: "Este documento no se puede mostrar a los agentes: no se pudo comprobar por completo una versión anterior, o la administración ha desactivado la opción de mostrar como texto los documentos que no se pudieron comprobar por completo.",
  inTheSpace: (value0: string | number | null | undefined): string => `en el espacio «${value0}»`,
  inThisSpace: "en este espacio",
  youCanNoLongerChangeRecords: (value0: string | number | null | undefined): string => `Ya no puedes cambiar registros ${value0}, así que este registro no se puede mostrar a los agentes.`,
  recordsWithThisFindingCannotBe: "Un registro de «Conocimiento de la empresa» no se puede mostrar a los agentes de esta forma. Guarda lo que necesiten los agentes como nota nueva.",
  thisRecordIsPlacedInCompany: "El registro está en «Conocimiento de la empresa», así que no se puede mostrar a los agentes de esta forma.",
  someRecordsExtractedFromThisRecord: "Algunos registros extraídos de este registro están en otro espacio, así que no se pueden mostrar todos juntos.",
  meetingsAndRecordsDerivedFromThem: "Las reuniones y sus registros derivados no se pueden mostrar de esta forma. Tampoco se pueden mostrar los registros cuya fuente se haya eliminado o cuyo enlace a la fuente esté incompleto: la memoria no puede comprobar si proceden de una reunión.",
  theAdministratorHasDisabledMakeAvailable2: "La administración ha desactivado «Hacer accesible a los agentes». Guarda lo que necesiten los agentes como nota nueva o consulta con la administración.",
  theAdministratorHasDisabledMakeAvailable3: "La administración ha desactivado «Hacer accesible a los agentes» en equipos y proyectos. Guarda lo que necesiten los agentes como nota nueva o consulta con la administración.",
  theRecordCouldNotBeChecked: "No se pudo comprobar el registro en este momento. Inténtalo de nuevo en un minuto.",
  theFileIsStillBeingProcessed: "El archivo aún se está procesando. Vuelve a abrir esta página cuando termine el procesamiento.",
  theRecordCouldNotBeChecked2: "No se pudo comprobar el registro. Actualiza la página en un minuto.",
  onlyTheRecordAuthorCanMake: "Solo quien creó el registro puede hacerlo accesible a los agentes.",
  agentsSeeOnlyRecognisedTextThey: "Los agentes solo ven el texto extraído. No reciben el archivo.",
  saveAsANewNote: "Guardar como nota nueva",
  uploadAgain: "Volver a subir",
  informationThatIsUsuallyHiddenFrom: "información que suele ocultarse a los agentes de IA",
  and: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} y también ${value1}`,
  inTheText: " en el texto",
  theCheckFound: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `la comprobación detectó${value0} ${value1}`,
  fileSavedButAgentsCannotSee: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Se guardó el archivo, pero los agentes aún no pueden verlo: ${value0}. Las personas ${value1} pueden verlo como siempre.`,
  fileSavedAgentsCannotSeeIt: "Archivo guardado. Los agentes aún no pueden verlo",
  peopleCanSeeItAsUsual: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0}. Las personas ${value1} pueden verlo como siempre.`,
};

export const CLOSED_CLASS_TEXT: Messages<typeof en.CLOSED_CLASS_TEXT> = {
  "closedClassLine": "Este registro está cerrado: solo las personas pueden leerlo aquí en el portal y cada apertura queda registrada. Tu agente de IA no podrá leerlo hasta que lo muestres a los agentes.",
  "closedSessionLine": "Puedes leer registros cerrados aquí en el portal si tu rol en el espacio te da acceso o si participas en la reunión a la que pertenecen. Cada apertura de un registro cerrado queda registrada en el historial de auditoría, que puedes consultar en «Mi actividad». Los registros cerrados nunca se envían a los agentes de IA. Para que los agentes puedan leer tu registro, muéstraselo.",
  "closedSpaceNotice": "Aquí solo aparecen registros abiertos, que son los que puede ver un agente de IA con clave personal. Las personas pueden leer los registros cerrados en el portal si inician sesión con su propia cuenta.",
  "closedHiddenLabel": "registros cerrados ocultos",
  "closedHiddenHint": "Aquí solo aparecen registros abiertos, igual que para un agente de IA con clave personal. De los registros cerrados solo se muestra su fecha y número, sin el título ni el texto.",
  "closedHiddenActions": "Puedes mostrar tu registro oculto a los agentes o moverlo a la papelera sin leerlo: ambas acciones usan el número de registro. Solo puedes mostrarlo a los agentes aquí en el portal y no puedes retirar lo que ya hayan leído.",
  "openClassWarning": "Los agentes de IA (como Claude Code o Codex) de todas las personas que pueden ver este espacio podrán leer el registro. Estos agentes usan modelos externos en la nube, por lo que el texto del registro se enviará fuera de tu empresa. Puedes volver a ocultar el registro a los agentes, pero conservarán lo que ya hayan leído.",
  "openClassLead": "No puedes retirar lo que los agentes ya hayan leído.",
  "openSpaceWarning": "Los agentes de IA (como Claude Code o Codex) de todas las personas que integran el espacio pueden leer los registros de un espacio abierto. Estos agentes usan modelos externos en la nube, por lo que el texto de los registros se envía fuera de tu empresa. Los agentes también ven el nombre, la descripción y la dirección del espacio. La dirección aparece en los archivos del repositorio (CLAUDE.md, AGENTS.md). Por eso, el nombre, la descripción y la dirección se comprueban igual que los registros abiertos. Si el texto de los registros no debe enviarse a modelos en la nube, elige un espacio cerrado.",
  "repoClosedWarning": "Los agentes de IA de quienes integran el espacio pueden escribir aquí, pero no pueden leer ningún registro, ni siquiera los que hayan escrito. Los agentes que trabajan en el repositorio necesitan un espacio abierto para usar la memoria del proyecto.",
  "repoReaderWarning": "Aquí tienes acceso de solo lectura. Tu agente de IA puede leer los registros de este espacio, pero no puede escribir en él.",
  "closeClassWarning": "Los agentes dejarán de encontrar y leer el registro de inmediato. El registro y su archivo original pasarán al almacenamiento de registros cerrados. Los agentes que ya hayan leído el registro pueden haber guardado una copia. Ocultarlo solo afecta al acceso futuro.",
  "closeClassConfirm": "¿Ocultar el registro a los agentes? Los agentes dejarán de encontrar y leer el registro de inmediato. El registro y su archivo original pasarán al almacenamiento de registros cerrados. Los agentes que ya hayan leído el registro pueden haber guardado una copia. Ocultarlo solo afecta al acceso futuro.",
  "closedExplainTitle": "Por qué se ocultan algunos registros",
  "showAnywayOpen": "El registro ya es visible para los agentes.",
  "showAnywayInProgress": "Se está cambiando la visibilidad del registro para los agentes. Actualiza la página en un minuto.",
  "showAnywayClosing": "Se está ocultando el registro a los agentes. Espera un minuto e inténtalo de nuevo.",
  "showAnywayDone": "Listo. En unos segundos, los agentes podrán leer el registro. Puedes volver a ocultarlo aquí.",
  "showAnywayBecoming": "En unos segundos, el registro será visible para los agentes.",
  "showAnywayRefused": "El registro no se mostró a los agentes porque algo cambió durante el proceso. Abre el registro y vuelve a comprobarlo. Consulta «Mi actividad» para ver los detalles.",
  "showAnywayLook": "Ver las detecciones",
  "uploadKeptAgain": "Este archivo ya se ha subido aquí y está oculto para los agentes.",
  "uploadKeptLink": "Revisar y mostrar a los agentes"
} as const;

export const ACCESS_ACTION: Messages<typeof en.ACCESS_ACTION> = {
  "show": "Mostrar a los agentes",
  "hide": "Ocultar a los agentes",
  "title": "Acceso para agentes de IA",
  "more": "Detalles"
} as const;

export const SHOW_AGENTS_LINES: Messages<typeof en.SHOW_AGENTS_LINES> = [
  [
    "Motivo",
    "Los agentes de IA encontrarán el registro y lo usarán para responder a tus preguntas y a las de las demás personas que pueden verlo."
  ],
  [
    "Quién lo verá",
    "Los agentes de IA (como Claude Code o Codex) de todas las personas que pueden ver el registro."
  ],
  [
    "Qué se envía fuera de tu empresa",
    "Los agentes usan modelos externos en la nube. El texto del registro se enviará fuera de tu empresa y no podrás retirar lo que ya hayan leído."
  ]
] as const;

export const SHOW_ANYWAY_LINES: Messages<typeof en.SHOW_ANYWAY_LINES> = {
  "found": "Qué detectó la comprobación",
  "who": "Quién lo verá",
  "undo": "¿Se puede deshacer?",
  "scope": "Qué abarca tu consentimiento"
} as const;

export const SHOW_ANYWAY_STALE: Messages<typeof en.SHOW_ANYWAY_STALE> = {
  "changed": "El registro cambió mientras esta página estaba abierta. Vuelve a revisar las detecciones.",
  "more_found": "La comprobación detectó algo nuevo en el registro. Vuelve a revisar las detecciones.",
  "audience": "Ha cambiado quién puede ver el registro. Vuelve a revisar quién lo verá.",
  "expired": "Esta página lleva demasiado tiempo abierta. La memoria ha vuelto a comprobar el registro. Revísalo de nuevo.",
  "consent_required": "Esta página está desactualizada. Actualízala y vuelve a confirmar.",
  "consent_invalid": "Esta página está desactualizada. Actualízala y vuelve a confirmar."
};
