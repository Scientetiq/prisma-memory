// The workspace record page in Spanish. Same constants and keys as en.ts.
import { EDGE_SHOW } from "../edge-status/es";
import { OLD_VERSION } from "../corrections/es";
import type { OpenCheckMark } from "../../lib/types";
import { text as closed } from "../closed-class/es";
import { text as decision } from "../decisions/es";
import { text as due } from "../due-check/es";
import { MEETING_PEOPLE_PLAIN as people, HANDOVER_PLAIN, RETURN_PERSONAL } from "../plain/es";
import { RECORD_TYPE_TITLES, EVENT_KIND_TITLES, SOURCE_KIND_TITLES, SPACE_ROLE_YOU } from "../labels/es";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const bulkActorFormText: Messages<typeof en.bulkActorFormText> = {
  replaceAnAssigneeInAllDecisions: "Reemplazar a una persona responsable en todas las decisiones",
  createChangePlan: "Crear plan de cambios",
  creating: "Creando…",
  whoToReplaceAsRecordedIn: "A quién reemplazar (tal como figura en las decisiones)",
  replaceWith: "Reemplazar por",
};

export const copyLinkText: Messages<typeof en.copyLinkText> = {
  copied: "Copiado",
  copyLink: "Copiar enlace",
  recordLinkCopied: "Enlace al registro copiado",
  couldNotCopyTheLinkCopy: "No se pudo copiar el enlace. Cópialo desde la barra de direcciones del navegador.",
};

export const correctBlockText: Messages<typeof en.correctBlockText> = {
  candidateCaption: (type: string, event: string | null, day: string | null): string => {
    const kind = ((event ? EVENT_KIND_TITLES[event] : null) ?? RECORD_TYPE_TITLES[type] ?? type).replace(/^./, c => c.toUpperCase());
    return ` · ${kind}${day ? ` · ${day}` : ""}`;
  },

  title: "Título",
  statement: "Enunciado",
  dueDate: "Plazo",
  noDueDate: "<tag0/> Sin plazo",
  phraseFromTheTranscript: "Frase de la transcripción",
  optionalAnExactPhrase81: "Opcional. Introduce una frase exacta de 8 a 1000 caracteres. La memoria comprobará si aparece en la transcripción.",
  whatIsCorrectInYourOwn: "Describe con tus propias palabras qué es lo correcto",
  fillInThisFieldOrSpecify: "Completa este campo, indica un registro más reciente o haz ambas cosas.",
  newerRecord: "Registro más reciente",
  untitled: "Sin título",
  pasteARecordLink: "Pegar enlace a un registro",
  linkToTheNewerRecordPage: "Enlace a la página del registro más reciente",
  linkToTheRecordPage: "enlace a la página del registro",
  text: "Texto",
  findANewerRecord: "Encontrar un registro más reciente",
  partOfTheTitle: "parte del título",
  search: "Buscar",
  noResultsForTryAnotherWord: "No hay resultados para «{value0}». Prueba con otra palabra o pega un enlace.",
  searchDidNotRespondPasteA: "La búsqueda no respondió. Pega un enlace al registro.",
  saveCorrection: "Guardar corrección",
  saving: "Guardando…",
  correct: "Corregir",
};

export const correctLinkText: Messages<typeof en.correctLinkText> = {
  correct: "<tag0/>Corregir",
};

export const correctionsBlockText: Messages<typeof en.correctionsBlockText> = {
  confirm: "Confirmar",
  reject: "Rechazar",
  thisIsIncorrect: "Esto es incorrecto",
  withdraw: "Retirar",
  correctionsToThisRecord: "Correcciones de este registro",
  whoCorrectedTheRecordAndHow: "Aquí puedes ver quién corrigió el registro y cómo. Las correcciones aplicadas surten efecto de inmediato. Las propuestas quedan pendientes de la decisión de quien creó el registro, de quienes participaron en la reunión o de la persona titular del espacio.",
};

export const decisionsListText: Messages<typeof en.decisionsListText> = {
  actorNames: (kind: string | null, names: readonly string[]): string => `${kind === "decision" ? decision.whoDecided : kind === "action" ? decision.whoDoesIt : decision.whoSaidIt}: ${names.join(", ")}`,
  handoverLabel: (title: string | null): string => `${HANDOVER_PLAIN.link}: ${title || decisionsListText.decision}`,
  dueLine: (check: boolean): string => `Plazo: {date}${check ? ` <check>${due.checkTheDueDate}</check>` : ""}`,
  groupHeading: (kind: string, count: number): string => `${({ decision: decision.decisions, action: decision.tasks, question_risk: decision.risksAndQuestions, fact: decision.facts } as Record<string, string>)[kind] ?? decision.other} <count>${count}</count>`,

  untitled: "(sin título)",
  dueDate: "Plazo: {value0}{value1}",
  decision: "decisión",
  showAll: "Mostrar todo ({value0})",
};

export const edgeActionsText: Messages<typeof en.edgeActionsText> = {
  failure: (message: string): string => `${EDGE_SHOW.failed}: ${message}`,

  recordIdIsMissing: "Falta el ID del registro",
};

export const edgeStatusBlockText: Messages<typeof en.edgeStatusBlockText> = {
  externalCopy: "Copia externa",
  theExternalCopyContainsOpenRecords: "La copia externa contiene registros abiertos para los agentes de IA de colegas que se conectan desde fuera de la red de la empresa.",
};

export const meetingProjectText: Messages<typeof en.meetingProjectText> = {
  decisionsLegend: (limit: number | null): string => meetingProjectText.meetingDecisions.replace("{value0}", limit ? meetingProjectText.atMostAtATime(limit) : ""),

  handOverTheSelectedDecisionsTo: "¿Transferir al proyecto las decisiones seleccionadas?",
  eachSelectedDecisionWillBecomeA: "Cada decisión seleccionada se convertirá en un registro independiente del proyecto. La reunión seguirá tal como está. Quienes integran el proyecto no podrán ver la transcripción.",
  allProjectMembersIncludingThoseWho: "Quienes integran el proyecto podrán ver las decisiones, aunque no hayan participado en la reunión. Si los registros nuevos del proyecto son visibles para los agentes de IA, sus agentes también podrán verlas.",
  youCannotTakeBackWhatHas: "Puedes eliminar el registro del proyecto. Si alguien ya lo leyó, no puedes retirar la información que recibió.",
  handOver: "Transferir",
  iHaveReviewedTheDecisionsAnd: "He revisado las decisiones y acepto compartirlas con quienes integran el proyecto",
  untitledDecision: "Decisión sin título",
  meetingAndProject: "Reunión y proyecto",
  theMeetingStaysWithItsOrganiser: "La reunión sigue a cargo de quien la organizó. Puedes transferir las decisiones a un proyecto. Cada decisión se guardará como un registro. Quienes integran el proyecto no podrán ver la transcripción.",
  youMarkedThisMeetingAsBelonging: "Vinculaste esta reunión al proyecto <tag0>«{value0}»</tag0>. Aparece en «Reuniones del proyecto» para quienes participaron en la reunión y pueden leer los registros del proyecto.",
  markWhichProjectThisMeetingBelongs: "Indica a qué proyecto pertenece la reunión. Quienes participaron en la reunión y pueden leer los registros del proyecto la verán en «Reuniones del proyecto». El acceso a la reunión seguirá igual.",
  changeProjectMark: "Cambiar proyecto vinculado",
  mark: "Vincular",
  saving: "Guardando…",
  projectMeeting: "Reunión del proyecto",
  notAProjectMeeting: "— reunión sin proyecto —",
  handOverAllDecisionsToA: "<tag0/>Transferir todas las decisiones a un proyecto…",
  sendToProject: "Transferir al proyecto",
  handingOver: "Transfiriendo…",
  project: "Proyecto",
  chooseAProject: "— elegir un proyecto —",
  atMostAtATime: (value0: string | number | null | undefined): string => ` (${value0} como máximo a la vez)`,
  meetingDecisions: "Decisiones de la reunión{value0}",
  eachDecisionSTextWillBe: "El texto de cada decisión se transferirá al proyecto tal cual. Si una decisión contiene información que debe quedar dentro de la reunión, desmarca su casilla y transfiérela por separado después de editar el texto.",
};

export const orgReviewBlockText: Messages<typeof en.orgReviewBlockText> = {
  usefulCount: (count: number, departments: number): string => orgReviewBlockText.markedUsefulBy.replace("{value0}", String(count)).replace("{value1}", departments ? orgReviewBlockText.departments(departments) : ""),
  wrongGroupLines: (groups: readonly { label: string; names: string }[]): string => groups.map(g => `${g.label}: ${g.names}`).join("; ") + ".",

  companyKnowledge: "Conocimiento de la empresa",
  departments: (value0: string | number | null | undefined): string => ` (departamentos: ${value0})`,
  markedUsefulBy: "Personas que marcaron el registro como «Útil»: {value0}{value1}.",
  previewIsReadOnly: "La vista previa es de solo lectura.",
  removeUseful: "Quitar «Útil»",
  useful: "Útil",
  undoAnnotation: "Deshacer valoración",
  wrongNotForEveryone: "Incorrecto / no es para todo el mundo",
  mark: "Valorar",
  whatIsCorrectForWrong: "Qué es correcto (si eliges «Incorrecto»)",
  forExampleApprovalTakes5Working: "por ejemplo, la aprobación tarda 5 días hábiles en vez de 3",
  confirm: "Confirmar",
  returnToSource: "Devolver al espacio de origen",
  restore: "Devolver",
  returnTheRecordToWhereIt: "¿Devolver el registro a su espacio de origen? Quienes no tengan acceso allí ya no lo verán. Quien creó el registro verá el cambio en «Mi actividad».",
  delete: "Eliminar",
  deleteTheRecordItWillReturn: "¿Eliminar el registro? Volverá a su espacio de origen y pasará de inmediato a la papelera de ese espacio. Quien lo creó podrá restaurarlo desde la papelera de ese espacio y no desde «Conocimiento de la empresa».",
};

export const ownerActionsText: Messages<typeof en.ownerActionsText> = {
  derivedHint: (hidden: boolean): string => `${hidden ? closed.thisRecordIsPartOfThe : closed.thisRecordIsPartOfThe2} <link>${ownerActionsText.sourceRecord}</link>`,

  sourceRecord: "Registro de origen",
  iUnderstandTheConsequences: "<tag0/> Entiendo las consecuencias",
  processNow: "Procesar ahora",
  deleteRecord: "Eliminar registro",
};

export const pageText: Messages<typeof en.pageText> = {
  returnExplanation: (space: string | null, derived: boolean, participants: boolean, open: boolean): string => (derived ? RETURN_PERSONAL.explainDerived(space) : RETURN_PERSONAL.explain(space)) + (participants ? ` ${RETURN_PERSONAL.participants}` : "") + (open ? ` ${RETURN_PERSONAL.agents}` : ""),
  returnParent: `<link>${RETURN_PERSONAL.parentLink}</link> ${RETURN_PERSONAL.parentHint}`,
  oldVersion: (title: boolean): string => `${OLD_VERSION.visible} <link>${title ? "{title}" : pageText.untitled2}</link>.`,
  sourceDetails: (source: string, ref: string | null): string => `${SOURCE_KIND_TITLES[source] ?? source}${ref ? ` · ${ref}` : ""}`,
  roleSuffix: (role: string): string => ` · ${SPACE_ROLE_YOU[role] ?? pageText.you(role)}`,
  eventKindSuffix: (kind: string): string => ` · ${EVENT_KIND_TITLES[kind] ?? kind}`,
  requesterStatus: "{name} · {status}.",

  closedNotice: (owner: boolean, participant: boolean): string => pageText.closedRecordEveryViewIsRecorded.replace("{value0}", owner ? pageText.youAreItsOwner : participant ? pageText.youAreAParticipantInThis : pageText.youCanSeeItThroughYour).replace("{value1}", owner ? pageText.untilYouShowItToAi : ""),
  meetingSource: (title: boolean, day: boolean): string => pageText.fromTheMeeting.replace("{value0}", title ? "{title}" : pageText.untitled2).replace("{value1}", day ? " · {day}" : ""),
  transcriptPart: (from: boolean, to: boolean): string => pageText.showingPartOfTheTranscript.replace("{value0}", from ? pageText.from.replace("{value0}", "{from}") : "").replace("{value1}", to ? pageText.to.replace("{value0}", "{to}") : ""),
  originalSize: (pages: number, duration: boolean): string => pageText.kb.replace("{value0}", "{kb}").replace("{value1}", pages ? pageText.pages(pages) : "").replace("{value2}", duration ? " · {duration}" : ""),
  checkHeader: (dated: boolean): string => `<tag0>Registro cerrado por la comprobación automática${dated ? " ({at})" : ""}.</tag0>`,
  checkBody: (mark: Pick<OpenCheckMark, "findings" | "kinds" | "unchecked" | "by_word">, source: string | null, origin: string | null, personal: boolean, space: string | null, offered: boolean, allowed: boolean, noText = false, panel = false): string => `${closed.checkLead(source, origin, personal, space)}: ${closed.reasonSummary(mark, false)}. Por eso, el registro está cerrado y los agentes no pueden verlo. ${mark.by_word ? closed.wordAdvice(offered) : allowed ? offered ? panel ? "" : mark.findings?.length ? closed.consentAdvice() : closed.noFindingConsentAdvice : mark.findings?.length ? closed.disabledAdvice() : closed.disabledNoFindingsAdvice : noText ? closed.noReadableTextAdvice : closed.thisCannotBeShownEvenWith}`.trimEnd(),
  keptHeader: "Archivo guardado. Los agentes aún no pueden verlo.",

  recordNumberLine: "Número de registro: <code>{id}</code>.",
  errorCode: " Código: <code>{code}</code>.",
  deleteOrKeepMeeting: "Para eliminar la reunión, selecciona «Eliminar reunión» en «Acciones de la persona titular». La reunión pasará a la papelera. Para conservarla, responde a la persona que hizo la solicitud. La administración de la memoria tomará la decisión.",

  peopleCount: (count: number, named: boolean): string => named ? `y ${count} más` : `${count} ${pluralOf("es", count, { one: "persona", other: "personas" })}`,

  record: "Registro",
  detailsForIt: "Detalles para el equipo de TI",
  path: "Ruta",
  recordNumber: "Número de registro",
  source: "Fuente",
  sizeInTokens: "Tamaño en tokens",
  version: "Versión",
  fileFormat: "Formato de archivo",
  fileConversion: "Conversión del archivo",
  thisRecordSSpaceIsArchived: "El espacio de este registro está archivado.",
  closedByTheAutomaticCheckThe: "<tag0>Registro cerrado por la comprobación automática{value0}.</tag0> {value1}: {value2}. Por eso, los agentes no pueden ver el registro. {value3}",
  recordUnavailable: "Registro no disponible",
  theRecordLinkIsInvalidIt: "El enlace al registro no es válido. Puede que se haya copiado incompleto.",
  thisIsAClosedRecordOnly: "<tag0>Este es un registro cerrado.</tag0> En esta vista solo se muestran los registros abiertos. Quienes tengan acceso pueden leerlo en el portal con su propia cuenta. Si es tu registro, puedes mostrarlo a los agentes.",
  theRecordWasDeletedOrMoved: "El registro se ha eliminado o movido, o no tienes acceso. Si se trata de una reunión, consulta con quien la organizó. Puede que te haya quitado de la lista de participantes. Encontrarás tus registros eliminados en la <tag0>papelera</tag0>.",
  theRecordWasDeletedOrMoved2: "El registro se ha eliminado o movido, o está cerrado. Aquí solo se muestran los registros abiertos.",
  theRecordHasNotOpenedYet: "El registro aún no se puede abrir.",
  theRecordCouldNotBeOpened: "No se pudo abrir el registro.",
  details: "Detalles",
  memoryDeliberatelyGivesTheSameResponse: " La memoria da la misma respuesta si el registro se eliminó o no puedes verlo. Así, el enlace no revela la existencia de registros ajenos.",
  ownerActions: "Acciones de la persona titular",
  ifThisIsNotYourRecord: "Si el registro no es tuyo, la memoria rechazará la acción y no habrá cambios. El contenido del registro aparecerá aquí cuando termine el procesamiento.",
  closedRecord: "Registro cerrado",
  theContentsOfThisRecordAre: "No tienes acceso al contenido de este registro.",
  knownRecordDetails: "Datos disponibles del registro",
  recordDetailsOnlyWithoutTextThis: "Aquí solo se muestran los detalles del registro, sin el texto. Esta vista tiene los mismos permisos que un agente de IA con una clave personal. El contenido de los registros cerrados queda oculto. Quienes tengan acceso pueden leerlos en el portal con su propia cuenta.",
  type: "Tipo",
  space: "Espacio",
  owner: "Titular",
  when: "Fecha",
  whenItHappened: "Cuándo ocurrió",
  processing: "Procesamiento",
  location: "Ubicación",
  thisIsNotYourRecordOnly: "Este registro no es tuyo. Solo quien lo creó puede mostrarlo a los agentes. Esa persona o quien tenga la titularidad del espacio pueden eliminarlo.",
  untitled: "(sin título)",
  actions: "Acciones",
  untitled2: "Sin título",
  fromTheMeeting: "<tag0/> De la reunión «{value0}»{value1}",
  youAreItsOwner: "Este registro es tuyo",
  youAreAParticipantInThis: "Participas en esta reunión",
  youCanSeeItThroughYour: "Tu rol en el espacio te da acceso",
  untilYouShowItToAi: " hasta que se lo muestres",
  closedRecordEveryViewIsRecorded: "<tag0>Registro cerrado.</tag0> {value0}. Cada consulta se registra en el historial de auditoría, visible en <tag1>«Mi actividad»</tag1>. El registro no se envía a los agentes de IA{value1}.",
  participantsHaveAskedToDeleteThis: "Hay participantes que han solicitado eliminar esta reunión:",
  keepMeeting: (value0: string | number | null | undefined): string => `Conservar reunión · ${value0}`,
  removeFromParticipants: (value0: string | number | null | undefined): string => `Quitar a ${value0} de la lista de participantes`,
  from: " desde [{value0}]",
  to: " hasta [{value0}]",
  showingPartOfTheTranscript: "Se muestra parte de la transcripción{value0}{value1}.",
  showingPartOfTheRecord: "Se muestra parte del registro.",
  readMore: "Seguir leyendo →",
  fromTheStart: "← Desde el inicio",
  summary: "Resumen",
  theSummaryCouldNotBeOpened: "No se pudo abrir el resumen.",
  decisionsAndAgreements: "Decisiones y acuerdos",
  whatMemoryExtractedFromTheMeeting: "La memoria extrajo decisiones, tareas, riesgos y hechos de la reunión. Cada uno se guarda como un registro que puedes encontrar con la búsqueda.",
  noDecisionsOrAgreementsWereFound: "No se encontraron decisiones ni acuerdos en la reunión.",
  decisionsCouldNotBeExtracted: "no se pudieron extraer las decisiones",
  theseWillAppearWithTheSummary: "Aparecerán junto con el resumen.",
  transcript: "<tag0/>Transcripción",
  aboutThisRecord: "Acerca de este registro",
  addedToMemory: "Añadido a la memoria",
  visibleToMeetingParticipants: " · visible para quienes participaron en la reunión",
  you: (value0: string | number | null | undefined): string => `tú (${value0})`,
  origin: "Origen",
  sourceRecord: "registro de origen",
  retryingWillReceiveTheSameRefusal: " · si lo intentas de nuevo, se volverá a rechazar",
  access: "Acceso",
  limitedByTheSystemTheRecord: "limitado por el sistema de origen del registro",
  recorded: "Fecha de registro",
  people: "Personas",
  recordsInvolvingThisPerson: "Registros relacionados con esta persona",
  mentions: "Menciones",
  topics: "Temas",
  recordsInvolving: "<tag0/>Registros relacionados: {value0}",
  findWithSearch: "<tag0/>Ir a la búsqueda",
  contents: "Contenido",
  p: " página {value0}",
  extractedFromThisRecord: "Extraído de este registro",
  summariesDecisionsAndTasksThatMemory: "Resúmenes, decisiones y tareas que la memoria extrajo de este registro. Cada uno se guarda como un registro independiente.",
  original: "Original",
  format: "Formato",
  size: "Tamaño",
  pages: (value0: string | number | null | undefined): string => ` · ${value0} ${pluralOf("es", Number(value0), { one: "página", other: "páginas" })}`,
  kb: "{value0} KB{value1}{value2}",
  downloadFile: "<tag0/> Descargar archivo",
  thisLinkExpiresSoon: "este enlace caduca pronto",
  fileLinkUnavailable: "El enlace al archivo no está disponible.",
  deleteMeeting: "Eliminar reunión",
  deleteRecord: "Eliminar registro",
  findInMemory: "<tag0/>Buscar en la memoria",
  meetingsWithMe: "Reuniones en las que participo",
  overview: "<tag0/>Visión general",
};

export const participantPickerText: Messages<typeof en.participantPickerText> = {
  retryAfter: (seconds: number | null): string => participantPickerText.tooManySearchesInARow(seconds ? participantPickerText.seconds(seconds) : participantPickerText.aMinute),
  optionCaption: (department: string, login: string, inMemory: boolean): string => [department, login].filter(Boolean).join(" · ") + (inMemory ? "" : participantPickerText.willSeeTheMeetingAfterFirst(people.labelWaiting)),
  insideCaption: (department: string): string => [department, people.inMeeting].filter(Boolean).join(" · "),

  willSeeTheMeetingAfterFirst: (value0: string | number | null | undefined): string => ` · ${value0}: podrá ver la reunión la primera vez que inicie sesión`,
  yourSessionEndedRefreshThePage: "La sesión se cerró. Actualiza la página y vuelve a iniciar sesión",
  searchDidNotRespondTryAgain: "La búsqueda no respondió. Inténtalo de nuevo",
  seconds: (value0: string | number | null | undefined): string => `${value0} ${pluralOf("es", Number(value0), { one: "segundo", other: "segundos" })}`,
  aMinute: "un minuto",
  tooManySearchesInARow: (value0: string | number | null | undefined): string => `Demasiadas búsquedas seguidas. Espera ${value0} para seguir escribiendo`,
  searchDidNotRespondCheckYour: "La búsqueda no respondió. Comprueba tu conexión e inténtalo de nuevo",
  searchingPeopleWhoHaveAccessTo: "Buscando entre las personas con acceso a la memoria…",
  noMatchesAmongPeopleWithAccess: "No hay coincidencias entre las personas con acceso a la memoria. Comprueba cómo se escribe el nombre o añade a la persona manualmente más abajo.",
  matchingColleagues: "Coincidencias",
  showingTheFirst10NarrowYour: "Se muestran los primeros 10 resultados. Acota la búsqueda por apellido.",
  adding: "Añadiendo…",
};

export const participantsBlockText: Messages<typeof en.participantsBlockText> = {
  leftCaption: (dated: boolean): string => participantsBlockText.leftVoluntarily.replace("{value0}", dated ? " · {at}" : ""),
  deletionKept: (dated: boolean): string => participantsBlockText.youAskedToDeleteTheMeeting.replace("{value0}", dated ? " ({at})" : ""),
  deletionDeclined: (dated: boolean): string => participantsBlockText.youAskedToDeleteTheMeeting2.replace("{value0}", dated ? " ({at})" : ""),

  personCaption: (name: string, you: boolean, gone: boolean): string => name + (you ? participantsBlockText.you : "") + (gone ? ` — ${people.gone}` : ""),
  participantNames: (names: readonly (string | { name: string; you: boolean; gone: boolean })[], more: number): string => (names.length ? names.map(p => typeof p === "string" ? p : participantsBlockText.personCaption(p.name, p.you, p.gone)).join(", ") : people.noParticipants) + (more > 0 ? participantsBlockText.andMore(more) : ""),
  organizerCaption: (name: string, you: boolean): string => `<tag0>${people.organizer}:</tag0> ${participantsBlockText.personCaption(name, you, false)}`,
  participantHeading: "Participantes:",
  unresolvedNames: (names: readonly string[]): string => `${people.unresolved}: ${names.join(", ")}.`,
  suggestedPerson: (department: string | null, why: string): string => [department, people.why[why as keyof typeof people.why] ?? null].filter(Boolean).join(" · "),

  colleagueExample: "colega@example.com",
  you: " (tú)",
  recordsInvolvingThisPerson: "Registros relacionados con esta persona",
  andMore: (value0: string | number | null | undefined): string => ` y ${value0} más`,
  participants: "Participantes",
  remove: "Quitar",
  add: "Añadir",
  leftVoluntarily: "se retiró voluntariamente de la lista de participantes{value0}",
  youAskedToDeleteTheMeeting: "Solicitaste eliminar la reunión <tag0/>. La administración de la memoria decidió conservarla{value0}. Ya no puedes solicitar que se elimine.",
  youAskedToDeleteTheMeeting2: "Solicitaste eliminar la reunión <tag0/>. Quien la organizó decidió conservarla{value0}. La administración de la memoria tomará la decisión final.",
  deletionRequestedTheOrganiserAndMemory: "Se solicitó eliminar la reunión <tag0/>. Quien la organizó y la administración de la memoria pueden ver la solicitud.",
  reasonOptional: "Motivo (opcional)",
  doNotSpecify: "no especificar",
};

export const recheckActionsText: Messages<typeof en.recheckActionsText> = {
  failure: (message: string): string => `${recheckViewText.couldNotPrepare}: ${message}`,

  recordIdIsMissing: "Falta el ID del registro",
};

export const recheckViewText: Messages<typeof en.recheckViewText> = {
  hiddenByRecheck: "Oculto tras una nueva comprobación",
  anOpenCheckRecheckHidesRecords: "Si una nueva comprobación de registros abiertos detecta información que los agentes no deben ver, la memoria les oculta los registros que la contienen. Quienes ya tenían acceso pueden seguir consultándolos.",
  hiddenFromAgents: "Oculto para los agentes",
  keptHidden: "Sigue oculto",
  willReturnFromTrashHidden: "Seguirá oculto al restaurarlo de la papelera",
  keepHidden: "Mantener oculto",
  theRecordWillStayHiddenFrom: "El registro seguirá oculto para los agentes y desaparecerá de la lista de revisión de la administración. Más adelante, podrás mostrarlo a los agentes con el botón habitual y se hará una comprobación completa. ¿Mantenerlo oculto?",
  youChoseToKeepItHidden: "Elegiste mantener el registro oculto. Puedes mostrarlo a los agentes con el botón habitual y se hará una comprobación completa.",
  recordKeptHidden: "El registro sigue oculto",
  couldNotPrepare: "No se pudo completar",
};

export const recordTrailText: Messages<typeof en.recordTrailText> = {
  backToSearchResults: "Volver a los resultados de búsqueda",
  recordLocation: "Ubicación del registro",
};

export const showAnywayPanelText: Messages<typeof en.showAnywayPanelText> = {
  iUnderstandTheConsequences: "Entiendo las consecuencias",
};

export const transcriptJumpText: Messages<typeof en.transcriptJumpText> = {
  thisPointIsBeyondThePart: "Este punto queda fuera de la parte de la transcripción que se muestra aquí. En reuniones largas, la página solo muestra el comienzo.",
};

export const whoSeesText: Messages<typeof en.whoSeesText> = {
  peopleWhoCanAccessTheRecord: "quienes tienen acceso al registro y sus agentes de IA",
  onlyPeopleWhoCanAccessThe: "solo quienes tienen acceso al registro, aquí en el portal",
  whoCanSeeTheRecord: "Quién puede ver el registro",
  whoCanSeeIt: "Quién puede verlo:",
  why: "Por qué",
};
