// Workspace texts in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { pluralOf } from "../../i18n/core";
import { dates } from "../common/es";
import { formatCount } from "../../i18n/format";
import { productName } from "../../i18n/brand";

const capitalize = (s: string): string => s ? s[0]!.toUpperCase() + s.slice(1) : s;
const dayWords = (day: string): string => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
    if (!m)
        return day;
    const month = Number(m[2]);
    return month >= 1 && month <= 12 ? dates.dayMonth(Number(m[3]), month) : `${Number(m[3])} ${m[2]}`;
};
const WEEKDAY_GEN = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"] as const;
export const SECTION_GROUPS: Messages<typeof en.SECTION_GROUPS> = { owner: "Para la persona titular", personal: "Para mí", service: "Utilidades" };
export const SECTION_HINTS: Messages<typeof en.SECTION_HINTS> = {
    plans: "Planes de cambios masivos que propones tú o tus agentes. Nada cambia sin tu aprobación",
    corrections: "Correcciones de registros que propones y propuestas de colegas para tus registros",
    connect: "Conectar un nuevo agente de IA: Claude Code, Codex o Cursor",
    connectOutside: "Conectar agentes de IA: Claude Code, Codex, Cursor o, desde fuera, Claude, ChatGPT y otros",
    keys: "Agentes conectados y sus claves: fechas de caducidad y cómo desconectarlos",
    trash: "Registros eliminados: restaurar o eliminar definitivamente",
    custody: "Registros personales de quienes dejaron la empresa y que se te han confiado",
    profile: "Tu trabajo actual y cómo trabajar contigo, para agentes y colegas",
    consents: "Servicios de la empresa autorizados a buscar y leer en la memoria en tu nombre",
    agentView: "Qué pueden encontrar tus agentes de IA en la memoria y cómo mostrarles más",
};
export const OVERVIEW_WHAT: Messages<typeof en.OVERVIEW_WHAT> = {
    get summary(): string { return `¿Qué es ${productName()} y qué es un agente de IA?`; },
    get text(): string { return `${productName()} reúne el conocimiento de la empresa en un solo lugar: documentos, notas, reuniones y decisiones. Un agente de IA es una aplicación de asistencia como Claude Code, Codex o Cursor. Conéctalo para encontrar lo que necesitas y guardar registros nuevos. Solo puede ver lo que tú puedes ver.`; },
};
export const PLAIN: Messages<typeof en.PLAIN> = {
    addHere: "Subir o escribir",
    emptySelectionText: "Aún no hay nada aquí: no tienes acceso a ningún registro relacionado.",
    newRecordsPlain: "registros nuevos",
    newRecordsHelp: "Así se guardan los registros nuevos en este espacio. Los registros existentes se mantienen como están. Puedes ocultar a los agentes un registro tuyo desde la página del registro.",
    findSubmit: "Encontrar",
    openPlain: "visible para quienes integran el espacio y sus agentes de IA",
    closedPlain: "visible solo para personas aquí en el portal. Nunca se envía a agentes de IA",
};
export const RECORD_TYPE_FOLDERS: Messages<typeof en.RECORD_TYPE_FOLDERS> = {
    document: "Documentos", transcript: "Reuniones", event: "Decisiones y tareas", summary: "Resúmenes de reuniones", profile: "Perfiles de colegas", note: "Notas",
};
export const EVENT_KIND_FOLDERS: Messages<typeof en.EVENT_KIND_FOLDERS> = { decision: "Decisiones", action: "Tareas", question_risk: "Riesgos y preguntas", fact: "Hechos" };
export const ACCESS_PLAIN: Messages<typeof en.ACCESS_PLAIN> = { open: "visible para los agentes", closed: "solo personas" };
export const NEW_RECORDS_TAG: Messages<typeof en.NEW_RECORDS_TAG> = { open: "Los registros nuevos también son visibles para los agentes de IA", closed: "Los registros nuevos están reservados a personas, sin acceso para agentes" };
export const CLASS_CHOICE: Messages<typeof en.CLASS_CHOICE> = {
    open: { title: "Integrantes y sus agentes de IA", hint: "Los agentes leen registros del proyecto y guardan decisiones." },
    closed: { title: "Solo personas, sin agentes", hint: "Los agentes pueden escribir aquí, pero no pueden leer." },
};
export const CLASS_PLAIN: Messages<typeof en.CLASS_PLAIN> = { open: "abierto = visible para los agentes de IA", closed: "cerrado = solo personas" };
export const ACCESS_PAST_PLAIN: Messages<typeof en.ACCESS_PAST_PLAIN> = { open: "visible para los agentes de IA antes de la eliminación", closed: "visible solo para personas antes de la eliminación" };
export const MOVING_PLAIN: Messages<typeof en.MOVING_PLAIN> = {
    lead: "Moviendo el registro",
    wait: "esta página se actualizará automáticamente en unos segundos.",
    slow: "está tardando más de lo habitual. Actualiza la página un poco más tarde.",
    refresh: "Actualizar",
    refreshing: "Actualizando…",
};
export const NOTEBOOK_PLAIN: Messages<typeof en.NOTEBOOK_PLAIN> = {
    hide: "Ocultar registros nuevos de agentes",
    show: "Mostrar registros nuevos de agentes",
    hideConfirm: "¿Ocultar los registros nuevos de agentes en tu espacio personal? Las notas y los documentos nuevos de tus agentes de IA serán registros cerrados. Un agente con clave personal no podrá leerlos, ni siquiera los que haya creado. Los registros existentes se mantienen como están.",
};
export const ACCESS_EXPLAIN: Messages<typeof en.ACCESS_EXPLAIN> = {
    open: "Registro abierto: visible en la búsqueda y en las respuestas para quienes tienen acceso y sus agentes de IA.",
    closed: "Registro cerrado: solo lo ven las personas aquí en el portal. Nunca se envía a agentes de IA.",
};
export const CONNECT_PLAIN: Messages<typeof en.CONNECT_PLAIN> = {
    title: "Conectar un agente",
    waiting: "Esperando la primera petición del agente…",
};
export const KEYS_PLAIN: Messages<typeof en.KEYS_PLAIN> = {
    revoke: "Revocar",
    revokeConfirm: (label: string): string => `¿Revocar la clave «${label}»? El agente de este equipo perderá el acceso a la memoria de inmediato. No se puede deshacer. Necesitarás una clave nueva.`,
    script: "Marcar como script",
    scriptConfirm: (label: string): string => `¿Marcar la clave «${label}» como clave de un script o una aplicación local? Los registros nuevos que cree en tu espacio personal serán cerrados. No se puede deshacer. Necesitarás una clave nueva.`,
    scriptHint: "Selecciona «Marcar como script» si la clave la usa un script o una aplicación local en lugar de un agente en la nube. Los registros nuevos que cree en tu espacio personal serán cerrados. No se puede deshacer.",
    more: "Más",
    noLabel: (program: string, day: string): string => `${program}, clave emitida ${day}`,
    connected: "conectado",
    waiting: "pendiente de la primera petición",
    revoked: "revocada",
    expired: "caducada",
    connectMore: "Conectar otro agente",
    itSection: "Para el equipo de TI: clave para scripts y comandos listos para usar",
    lead: "Claves de tus agentes de IA y sesiones del portal. Puedes revocar una clave en cualquier momento. Tus otros agentes seguirán funcionando.",
    sessionEnd: "Cerrar sesión",
    sessionEndConfirm: "¿Cerrar esta sesión? Tendrás que iniciar sesión de nuevo en ese dispositivo.",
    lastSeen: "última petición",
    thisSession: "esta sesión",
};
export const RETURN_PERSONAL: Messages<typeof en.RETURN_PERSONAL> = {
    button: "Devolver al espacio personal",
    confirm: "¿Devolver el registro a tu espacio personal? Tus colegas dejarán de verlo",
    explain: (where: string | null) => `Tus colegas perderán de inmediato el acceso a este registro${where ? ` en «${where}»` : ""}, tanto en la búsqueda como en las respuestas de sus agentes de IA. Los resúmenes, las decisiones y las versiones anteriores volverán con el registro. No se puede retirar lo que ya se haya leído.`,
    explainDerived: (where: string | null) => `Solo volverá este registro. Tus colegas perderán el acceso de inmediato${where ? ` en «${where}»` : ""}, tanto en la búsqueda como en las respuestas de sus agentes de IA. El registro del que procede se mantendrá donde está. No se puede retirar lo que ya se haya leído.`,
    parentLink: "Registro de origen",
    parentHint: "· Devuélvelo también a tu espacio personal si quieres que tus colegas dejen de verlo. Los resúmenes y las decisiones volverán con él.",
    participants: "Las personas participantes en la reunión conservarán el acceso.",
    agents: "Tus agentes de IA aún pueden verlo.",
    versions: "Versiones anteriores",
    versionsHint: "Es posible que alguna versión anterior se haya movido por separado a «Conocimiento de la empresa», a un equipo o a un proyecto. Este botón devuelve todas las versiones, los resúmenes y las decisiones a tu espacio personal. Si ya están aquí, nada cambia.",
    versionsConfirm: "¿Devolver las versiones anteriores, los resúmenes y las decisiones a tu espacio personal?",
    done: "Registro devuelto a tu espacio personal",
    already: "El registro ya está en tu espacio personal",
    parentLeft: "El registro de origen sigue donde estaba y tus colegas aún pueden verlo. Para retirarlo también, ábrelo y selecciona «Devolver al espacio personal»",
    card: "Los perfiles de colegas se mantienen en el directorio de la empresa. No se pueden mover",
    failed: "No se pudo devolver el registro",
};
export const DERIVED_PLAIN: Messages<typeof en.DERIVED_PLAIN> = {
    promoteWarning: (name: string | null): string => `Este registro reformula el contenido de otros registros. Si lo mueves${name ? ` a «${name}»` : ""}, también podrán verlo personas sin acceso a sus fuentes. No se puede retirar lo que ya se haya leído.`,
    confirm: "Entiendo que las personas sin acceso a las fuentes podrán ver este registro",
    tick: "Para moverlo de todos modos, marca «Entiendo que las personas sin acceso a las fuentes podrán ver este registro» y vuelve a seleccionar «Mover».",
    unreadable: "Solo quien puede ver todas las fuentes puede compartir este registro con un público más amplio.",
    basisMissing: "Se eliminaron algunas fuentes o no se guardaron sus enlaces. Mueve este registro solo si tienes la certeza de que se puede mostrar al nuevo público.",
    after: "Has decidido compartirlo con un público más amplio que el de las fuentes. La decisión figura en «Mi actividad».",
    openLine: "Reformula otros registros. Si lo muestras a los agentes, podrán leerlo los agentes de IA de quienes integran el espacio.",
    activity: "compartido con un público más amplio que el de las fuentes, con la aprobación de una persona",
    refused: "Este registro reformula el contenido de otros registros. En ese espacio podrían verlo personas sin acceso a sus fuentes. Guárdalo donde todas las personas puedan ver las fuentes o en tu espacio personal.",
};
export const BASED_ON_PLAIN: Messages<typeof en.BASED_ON_PLAIN> = {
    title: "Fuentes",
    sources: "Un agente ha reformulado el contenido de estos registros:",
    hidden: "Un agente ha reformulado este contenido. No tienes acceso a los registros de origen.",
    echo: "Parece que este contenido reformula un registro:",
    advice: "Consulta los registros de origen de los que procede este contenido.",
    untitled: "Sin título",
};
export const HANDOVER_PLAIN: Messages<typeof en.HANDOVER_PLAIN> = {
    title: "Transferir al proyecto",
    explain: "Se crea un registro independiente en el proyecto con esta decisión. La reunión se mantiene como está: quienes integran el proyecto no verán su transcripción ni las demás decisiones.",
    project: "Proyecto",
    choose: "Siguiente",
    titleField: "Título",
    textField: "Texto para el proyecto",
    textHint: "Revisa el texto. Quita todo lo que deba quedar en la reunión: números de teléfono, importes, números de contrato y nombres de personas a quienes no concierne el proyecto.",
    wider: (name: string, open: boolean): string => `Esta decisión será visible para todas las personas que integran el proyecto «${name}», incluidas las que no asistieron a la reunión. ${open ? "Sus agentes de IA también podrán verla" : "Sus agentes de IA no podrán verla"}. No se puede retirar lo que ya se haya leído.`,
    notWider: (name: string): string => `Quienes integran el proyecto «${name}» ya tienen acceso a esta reunión. El registro también aparecerá en el proyecto.`,
    already: (name: string, day: string): string => `Esta decisión ya se transfirió a «${name}» ${day}. Puedes transferirla de nuevo o abrir el registro anterior.`,
    confirm: "He leído la decisión y acepto compartirla con quienes integran el proyecto",
    confirmMissing: "Marca la casilla para confirmar que has leído la decisión y aceptas compartirla con quienes integran el proyecto",
    button: "Transferir al proyecto",
    done: (name: string): string => `Decisión transferida al proyecto «${name}»`,
    openNew: "Abrir el registro nuevo",
    meetingKept: "La reunión se mantuvo como estaba, con el mismo acceso",
    organizerSees: "Quien organiza la reunión verá esta acción en «Mi actividad»",
    repeat: "Este registro ya está en el proyecto: no se ha creado ningún duplicado",
    cannot: "Pueden transferir una decisión quienes participan en la reunión, quien la organiza o la persona titular de su espacio. Pide a una persona participante que la transfiera.",
    noProjects: "No tienes ningún proyecto al que puedas añadir registros. Crea uno en «Espacios y proyectos» → «Nuevo proyecto».",
    notCurrent: "Esta es una versión anterior de la decisión. Transfiere la versión actual.",
    openCurrent: "Abrir versión actual",
    readOnly: (name: string): string => `Tienes acceso de solo lectura al proyecto «${name}» y no puedes transferirle ninguna decisión.`,
    archived: (name: string): string => `El proyecto «${name}» está archivado y no puede recibir registros.`,
    openCheckTail: "Quita esto del texto e inténtalo de nuevo. Solo se transfiere este texto al proyecto. La reunión sigue cerrada.",
    doneTitle: "Ya se ha transferido",
    doneLine: (name: string, day: string): string => `En «${name}» ${day}`,
    open: "Abrir",
    link: "Transferir al proyecto",
    failed: "No se pudo transferir la decisión",
};
export const EXTENDED_OPEN_PLAIN: Messages<typeof en.EXTENDED_OPEN_PLAIN> = {
    badge: "añadido por un agente con acceso ampliado",
    badgeHint: "Este registro lo creó un agente de IA con acceso a los registros abiertos y cerrados de una persona. Para crear registros abiertos, ese agente necesita permiso de la administración de la memoria. Cada acción queda registrada en el historial de auditoría.",
    activity: "con acceso ampliado",
    keyDenied: "Esta clave no permite crear registros abiertos porque el agente también puede leer tus registros cerrados. Solo la administración de la memoria puede permitirlo.",
    keyMarked: "Los registros abiertos se marcan como creados con acceso ampliado, tal como ha autorizado la administración de la memoria. Cada acción queda registrada en el historial de auditoría.",
    offButton: "Impedir crear registros abiertos",
    offConfirm: "¿Impedir que esta clave permita crear registros abiertos? El agente dejará de inmediato de guardar registros donde tus colegas y sus agentes de IA puedan verlos y los guardará en tu espacio personal. Solo la administración de la memoria puede volver a permitirlo.",
    offDone: "Esta clave ya no permite crear registros abiertos",
    offDoneLine: "Los registros nuevos del agente que usa esta clave serán cerrados y se guardarán solo en tu espacio personal. Solo la administración de la memoria puede volver a permitir que cree registros abiertos.",
};
export const PERSON_ACCESS_PLAIN: Messages<typeof en.PERSON_ACCESS_PLAIN> = {
    hint: "Qué puede ver y hacer esta persona y por qué tiene cada permiso. En el portal también puede ver registros cerrados según su rol en los espacios y su participación en reuniones. Una clave personal de agente de IA solo permite leer registros abiertos. Para leer registros cerrados se necesita una clave ampliada emitida por la administración o que un servicio interno de la memoria actúe en nombre de la persona.",
    selfLabel: "En el portal puede ver",
    agentsLabel: "Sus agentes de IA pueden leer",
    viaLabel: "Cómo pueden acceder los agentes a registros cerrados",
    inactive: "nada: esta cuenta está inactiva",
    self: "registros abiertos y cerrados en sus espacios, según su rol, y reuniones que organiza o en las que participa",
    agentsOpen: "solo registros abiertos",
    agentsClosed: "registros abiertos y los registros cerrados de la persona, con una clave ampliada",
    viaNone: "sin acceso a registros cerrados mediante claves de agente",
};
export const MEETING_PROMOTE: Messages<typeof en.MEETING_PROMOTE> = {
    more: "Más",
    button: "Mover toda la reunión a un proyecto…",
    warning: (cls: "open" | "closed"): string => `Quienes integran el espacio seleccionado verán la transcripción, el resumen y todas las decisiones. ${cls === "open"
        ? "La reunión es visible para los agentes de IA, así que los agentes de IA de esas personas también la recibirán."
        : "La reunión seguirá cerrada. Los agentes de IA no la recibirán."} Para compartir una sola decisión, selecciona «Transferir al proyecto» en esa decisión.`,
};
export const PROMOTE_PLAIN: Messages<typeof en.PROMOTE_PLAIN> = {
    field: "Mover a un espacio",
    choose: "Elegir un destino…",
    button: "Mover",
    more: "Más: mover el propio registro",
    moreHint: "Se mueve el registro original. La reunión y su lista de participantes se mantienen como están.",
    moreHandover: "Para compartir una decisión como registro independiente en el proyecto, selecciona «Transferir al proyecto» arriba.",
    undo: "Puedes recuperarlo con «Devolver al espacio personal». No se puede retirar lo que tus colegas o sus agentes de IA ya hayan leído.",
    orgAck: "Entiendo que todas las personas de la empresa podrán ver este registro",
    done: (name: string | null): string => (name ? `Registro movido a «${name}»` : "Registro movido al espacio seleccionado"),
};
export const MEMBER_UNDO_PLAIN: Messages<typeof en.MEMBER_UNDO_PLAIN> = {
    reader: "Esta persona tenía acceso de solo lectura. Solo la administración de la memoria puede restaurar ese rol. Si vuelves a añadir a esta persona, pasará a formar parte del espacio y también podrá escribir.",
};
export const MEETING_PEOPLE_PLAIN: Messages<typeof en.MEETING_PEOPLE_PLAIN> = {
    organizer: "Organizada por",
    participants: "Participantes",
    noParticipants: "no hay más participantes",
    change: "Editar",
    show: "Participantes",
    hintEdit: "Quien organiza la reunión y quienes participan pueden ver la reunión, su resumen y sus decisiones. Al quitar a una persona de la lista, se revoca su acceso de inmediato. Al añadirla, se le da acceso.",
    hintView: "Quien organiza la reunión y quienes participan pueden ver la reunión, su resumen y sus decisiones. Quien organiza gestiona la lista de participantes.",
    labelOrganizer: "organización",
    labelParticipant: "participante",
    labelWaiting: "pendiente del primer inicio de sesión",
    gone: "dejó la empresa",
    waitingTitle: "Esta persona figura en el directorio de la empresa, pero aún no ha iniciado sesión en la memoria. Tendrá acceso cuando inicie sesión por primera vez",
    addLabel: "Añadir participante",
    addPlaceholder: "Nombre o correo de la persona",
    addHint: "Empieza a escribir para buscar a colegas con acceso a la memoria. Se te pedirá confirmación antes de añadir a nadie.",
    inMeeting: "ya figura como participante",
    manualSummary: "¿No aparece?",
    manualHint: "Introduce su nombre completo o correo electrónico. La memoria hará la misma búsqueda que cuando recibe una reunión.",
    manualLabel: "Correo o nombre completo",
    manualSubmit: "Añadir",
    unresolved: "Sin identificar al recibir los datos de la reunión",
    notInvitedTitle: "Intervinieron en la reunión y no tienen acceso",
    notInvitedHint: "Estas personas intervinieron en la reunión o tienen tareas asignadas en sus decisiones, pero no figuran como participantes. Añádelas si necesitan acceso.",
    why: { speaker: "intervino en la reunión", actor: "tiene tareas asignadas en las decisiones" } as Record<string, string>,
    leftTitle: "Salieron por su cuenta de la lista de participantes",
    leftHint: "Estas personas se quitaron de la lista de participantes. El servicio de transcripción no volverá a añadirlas. Solo tú puedes hacerlo.",
    returnLabel: "Restaurar",
    mistakeTitle: "¿Te añadieron por error?",
    mistakeHint: "Si no estuviste en esta reunión, quítate de la lista de participantes. Si la reunión no debería estar en la memoria, solicita su eliminación.",
    leave: "Quitarme de la lista de participantes",
    askDelete: "Solicitar la eliminación de la reunión",
};
export const MEETINGS_PLAIN: Messages<typeof en.MEETINGS_PLAIN> = {
    lead: "Reuniones que organizas o en las que participas. Solo pueden verlas las personas participantes. Nunca se envían a agentes de IA.",
    more: "Saber más",
    moreLines: [
        "Una reunión aparece aquí cuando quien la organiza la envía a la memoria mediante un servicio de transcripción o su agente. Un documento que hayas subido también puede convertirse en reunión si la memoria reconoce en él la transcripción o el acta de una reunión: entonces su página ofrece «Convertir en reunión».",
        "Los resúmenes y las decisiones suelen estar listos en unos minutos. Si hay mucha actividad, pueden tardar más. El procesamiento termina automáticamente.",
        "Cada vez que se abre una reunión, queda constancia en el historial de auditoría, visible en «Mi actividad».",
        "Quien aún no haya iniciado sesión en la memoria verá la reunión al iniciar sesión por primera vez.",
    ],
    previewNote: "Las reuniones se ocultan en la vista previa porque son registros cerrados. La vista previa solo muestra registros abiertos, igual que un agente de IA con una clave personal.",
    searchLabel: "Encontrar una reunión",
    searchPlaceholder: "Título, nombre o correo",
    searchSubmit: "Encontrar",
    searchShort: "Introduce al menos 2 caracteres para buscar.",
    filters: { all: "Todas", fresh: "Nuevas", owner: "Organizo", participant: "Participo" },
    empty: "Aún no hay reuniones en las que participes. Aparecerán cuando quien las organice las envíe a la memoria o las cree a partir de una transcripción o un acta que haya subido.",
    emptyFiltered: "No hay reuniones que coincidan. Revisa lo que escribiste o borra el filtro.",
    emptyFresh: "No hay reuniones nuevas. Ya las has abierto todas.",
    emptyPage: "No hay reuniones en esta página.",
    newUnavailable: "Por ahora no se puede indicar qué reuniones son nuevas. Muestra todas las reuniones.",
    reset: "Borrar",
    you: "tú organizas",
    organizer: (name: string) => `organizada por ${name}`,
    noOthers: "no hay más participantes",
    more_n: (n: number) => `y ${n} más`,
    fresh: "nueva",
    overviewTitle: "Reuniones nuevas",
    overviewAll: "Todas las reuniones",
    overviewAllNew: (n: number) => `Todas las nuevas: ${n}`,
    navNew: (n: number) => `Reuniones nuevas: ${n}`,
    navAsked: (n: number) => `Solicitudes de eliminación de tus reuniones: ${n}`,
    pagerNoun: "reuniones",
    hiddenMeeting: "Ya no tienes acceso a esta reunión",
    left: "Ya no figuras como participante y has perdido el acceso que te daba la participación. Si la reunión está en tu proyecto o en «Conocimiento de la empresa», aún puedes verla allí. Quien organiza la reunión puede ver que te quitaste de la lista y volver a añadirte.",
    handoverToYou: (day: string | null, from: string) => `La reunión se te confió${day ? ` ${day}` : ""}. ${from}, quien la organizaba, dejó la empresa. Ahora la organizas tú.`,
    handoverToOthers: (day: string | null, from: string, to: string) => `Cambió la persona que organiza la reunión${day ? ` ${day}` : ""}: ${from} dejó la empresa. Ahora la organiza ${to}.`,
    handoverBusy: "Se está asignando la reunión a otra persona para que la organice. Inténtalo de nuevo en un minuto.",
};
export const CUSTODY_PLAIN: Messages<typeof en.CUSTODY_PLAIN> = {
    lead: "Se te han confiado estos registros personales de personas que dejaron la empresa porque eras su jefatura directa o porque te designó la administración de la memoria. Solo tú puedes leerlos, aquí en el portal. Tus agentes no pueden verlos. Para trabajar con un registro, cópialo a tu espacio personal como registro cerrado propio. Los originales se quedan donde están.",
    personLine: (name: string, day: string) => `${name}: en la empresa hasta ${day}`,
    basis: { manager: "Figuras como su jefatura directa en la tabla organizativa", department_head: "Estás a cargo de su departamento", admin: "Por designación de la administración de la memoria", manual: "Por designación de la administración de la memoria" } as Record<string, string>,
    countLine: (n: number, k: number) => `${n} ${counts.records(n)} en total · ${k} ${pluralOf("es", k, { one: "cerrado", other: "cerrados" })}`,
    empty: "Aún no se te ha confiado ningún registro.",
    open: "Abrir",
    colTitle: "Título",
    colType: "Tipo",
    colDate: "Fecha",
    closedMark: "Cerrado",
    searchLabel: "Encontrar por título",
    searchSubmit: "Encontrar",
    showDeleted: "Mostrar registros que eliminó la persona",
    showLive: "Mostrar registros",
    deletedMark: (day: string) => `eliminado ${day}`,
    closedHidden: (k: number) => `${k} ${pluralOf("es", k, { one: "registro cerrado adicional", other: "registros cerrados adicionales" })}. La configuración de la administración de la memoria impide la lectura.`,
    closedHiddenSearch: (k: number) => `Registros cerrados: ${k}. Se excluyen de la búsqueda porque la administración de la memoria ha desactivado el acceso.`,
    emptyList: "No hay registros.",
    emptyDeleted: "La persona no eliminó ningún registro.",
    emptyFound: "No se ha encontrado nada. Revisa lo que escribiste.",
    pagerNoun: "registros",
    back: "Todos los registros que me han confiado",
    backPerson: (name: string) => `Registros: ${name}`,
    closedTitle: "Este es un registro cerrado",
    sessionEnded: "Tu sesión ha terminado. Inicia sesión de nuevo con el enlace (se abre en otra pestaña) y vuelve a elegir «Abrir»",
    closedNote: "Este era el registro personal de una persona que dejó la empresa. El texto se abrirá tras la confirmación.",
    confirmClosed: {
        question: "Este es un registro personal cerrado de una persona que dejó la empresa. ¿Abrirlo?",
        change: "La apertura de este registro quedará registrada. La administración de la memoria verá que lo has leído.",
        verb: "Abrir",
        cancel: "No abrir",
    },
    download: "Descargar archivo",
    truncated: (withFile: boolean) => withFile
        ? "Solo se muestra el inicio del documento. Descarga el archivo para ver el documento completo."
        : "Solo se muestra el inicio de este registro porque es demasiado largo para mostrarlo completo.",
    derivedTitle: "Registros creados a partir de este",
    copy: "Copiar a mi espacio",
    confirmCopy: {
        question: "¿Copiar este registro a tu espacio personal?",
        change: "En tu espacio personal aparecerá una copia cerrada como registro propio. Puedes mostrarla a los agentes, moverla a un proyecto o eliminarla. El registro original de la otra persona se queda donde está.",
        verb: "Copiar",
    },
    copied: (title: string) => `Copia en tu espacio: ${title}.`,
    notCopyable: "Se pueden copiar notas y decisiones. Para consultar un documento, descarga el archivo. Si es una reunión, puedes leerla aquí.",
    tooBig: "Este registro es demasiado grande para copiarlo. Descarga el archivo o guarda las partes que necesites.",
    emptyText: "Este registro no contiene texto que se pueda copiar.",
    activeAgain: (name: string) => `${name} ha vuelto a la empresa. Estos registros vuelven a pertenecerle.`,
    gone: "Estos registros ya no están bajo tu custodia.",
    off: "Por ahora, nadie puede leer los registros personales de quienes dejaron la empresa. Así lo ha configurado la administración de la memoria. Los registros se conservan.",
    copiedFrom: (name: string, day: string | null) => `Copia de los registros de ${name} (dejó la empresa)${day ? ` ${day}` : ""}.`,
    untitled: "Sin título",
};
export const SPACE_README: Messages<typeof en.SPACE_README> = {
    label: "Sobre este espacio",
    fieldLabel: "Texto de la descripción",
    hint: "Los agentes de quienes forman parte del espacio leen esta descripción antes de trabajar en él. No incluyas contraseñas, datos personales ni importes.",
    newHint: "Opcional. Los agentes de quienes forman parte del espacio leen primero esta descripción. Sustituye las indicaciones de cada sección por tus propias palabras. La plantilla sin cambios no se guarda. No incluyas contraseñas, datos personales ni importes.",
    nudge: "Este espacio no tiene descripción y los agentes no saben qué corresponde guardar aquí. Completa «Sobre este espacio».",
    fill: "Completar",
    save: "Guardar descripción",
    saving: "Guardando…",
    saved: "Descripción guardada",
    savedLine: "Los agentes de IA de quienes forman parte del espacio la leerán la próxima vez que lo abran.",
    cleared: "Descripción borrada",
    templateOnly: "La descripción está vacía: solo contiene la plantilla",
    templateOnlyLine: "Sustituye las indicaciones de cada sección por tus propias palabras y vuelve a guardar. La memoria no guarda la plantilla sin cambios.",
    clearHint: "Para quitar la descripción, borra el campo y guarda.",
    orgTitle: "Sobre «Conocimiento de la empresa»",
    orgEdit: "Editar descripción",
    orgHint: "Los agentes de IA de todas las personas de la empresa la leen. La curaduría de Conocimiento de la empresa se encarga de mantenerla. La administración de la memoria define el nombre y la descripción breve.",
    tooLong: (max: number) => `«Sobre este espacio» admite hasta ${max} caracteres`,
};
export const ADDABLE_PLAIN: Messages<typeof en.ADDABLE_PLAIN> = {
    title: "Reuniones que se pueden añadir",
    hint: (kind: "project" | "team", days: number) => `Reuniones de los últimos ${days} ${counts.days(days)} que organizaste o en las que participaste. Más de la mitad de sus participantes forman parte ${kind === "project" ? "de este proyecto" : "de este equipo"}. ` +
        `Selecciona las reuniones que quieras mover. Todas las personas que forman parte ${kind === "project" ? "del proyecto" : "del equipo"} podrán verlas.`,
    share: (inSpace: number, people: number, kind: "project" | "team") => `${kind === "project" ? "En el proyecto" : "En el equipo"}: ${inSpace} de ${people} ${pluralOf("es", people, { one: "participante", other: "participantes" })}`,
    move: "Mover a un espacio",
    moving: "Preparando la lista…",
    note: "Primero verás la lista exacta. Elige «Aplicar» en la página siguiente para mover las reuniones. Las reuniones cerradas seguirán cerradas y quienes participaron conservarán el acceso.",
    empty: "No hay reuniones que coincidan",
    open: "Abrir",
    pick: (title: string) => `Seleccionar la reunión «${title}»`,
    pickNone: "Selecciona al menos una reunión.",
    tooMany: (max: number) => `Selecciona como máximo ${max} reuniones a la vez.`,
    nothing: "No se ha movido ninguna reunión: las seleccionadas ya no cumplen los requisitos.",
    failed: "No se pudo cargar la lista de reuniones",
    noun: "reuniones",
};
export const PROFILE_PLAIN: Messages<typeof en.PROFILE_PLAIN> = {
    title: "Mi perfil",
    sectionsTitle: "Secciones del perfil",
    lead: "Unas líneas para tus agentes de IA sobre tu trabajo actual y cómo colaborar contigo. Los agentes leen tu perfil al empezar a trabajar. Las demás personas solo ven las secciones que marques con «Mostrar a colegas».",
    sectionHints: {
        role: "De qué te encargas y qué decisiones tomas.",
        focus: "Proyectos, temas y tareas de las próximas semanas.",
        expertise: "Qué preguntas pueden hacerte.",
        work_with_me: "Cuándo y cómo contactar contigo y qué enviarte de antemano.",
        agent: "Cómo debe responder tu agente de IA, por ejemplo «con brevedad y en forma de lista», y qué términos utilizas.",
    },
    rules: "Escribe sobre tu trabajo. La información sobre salud, familia o salario y los juicios sobre colegas no se admiten ni se guardan. No incluyas números de teléfono, direcciones de correo electrónico ni números de contrato: tus agentes de IA leen el perfil en la nube.",
    agentOnly: "Esto solo es visible para ti y tus agentes",
    showColleagues: "Mostrar a colegas",
    sourcePerson: "tú",
    sourceAgent: "tu agente, en tu nombre",
    updated: (day: string, who: string | null) => `Se actualizó ${day}${who ? ` · ${who}` : ""}`,
    stale: (day: string) => `Se actualizó ${day}. Comprueba si la información sigue vigente`,
    extended: "Un agente de IA con acceso ampliado hizo el último cambio. Tus colegas no verán esta sección hasta que vuelvas a seleccionar «Mostrar a colegas».",
    extendedPlain: "Un agente de IA con acceso ampliado hizo el último cambio.",
    publicEmpty: "Tus colegas verán esta sección cuando la completes.",
    empty: "Pendiente de completar",
    limit: (chars: number) => `Hasta ${formatCount(chars)} ${pluralOf("es", chars, { one: "carácter", other: "caracteres" })}`,
    save: "Guardar perfil",
    saving: "Guardando…",
    saved: "Perfil guardado",
    savedLine: "Tus agentes de IA verán los cambios la próxima vez que empiecen a trabajar.",
    savedHidden: "Tu perfil está oculto para los agentes. No podrán verlo hasta que elijas «Mostrar a los agentes» en la página del registro del perfil.",
    clash: "No se guardó el perfil porque cambió mientras esta página estaba abierta",
    clashLine: (items: readonly string[]) => `Mientras editabas el perfil, ${items.length === 1 ? "cambió esta sección:" : "cambiaron estas secciones:"} ${items.join(", ")}.`,
    clashWho: (src: "person" | "agent_on_behalf" | null) => (src === "agent_on_behalf" ? "tu agente de IA guardó los cambios" : src === "person" ? "hiciste cambios en otra pestaña" : "se borró la sección"),
    clashItem: (title: string, who: string) => `«${title}» (${who})`,
    clashHint: "Para ver el texto nuevo, copia lo que escribiste y actualiza la página. Para conservar tu texto, elige «Reemplazar por mi texto» y vuelve a guardar.",
    overwrite: "Reemplazar por mi texto",
    savedPublic: (titles: readonly string[]) => (titles.length ? `Tus colegas pueden ver: ${titles.map((t) => `«${t}»`).join(", ")}.` : "Tus colegas no pueden ver tu perfil."),
    unchanged: "No se hicieron cambios en tu perfil",
    notSaved: "Perfil sin guardar",
    hidden: "Tu perfil está oculto para los agentes. No pueden verlo ni cambiarlo. Puedes editarlo aquí. Para restablecer su acceso, elige «Mostrar a los agentes» en la página del registro del perfil.",
    hiddenLink: "Abrir registro del perfil",
    hiddenFlags: "Mientras tu perfil esté oculto para los agentes, tus colegas tampoco podrán verlo",
    noProfile: "Tu perfil está vacío. Completa al menos una sección y guarda el perfil para que tus agentes puedan leerlo al empezar a trabajar.",
    previewTitle: "Lo que ven tus colegas",
    previewHint: "Esto es lo que ven tus colegas en «Conocimiento de la empresa», en tu perfil en el directorio y a través de sus agentes de IA.",
    previewEmpty: "Tus colegas aún no pueden ver nada. Marca las secciones con «Mostrar a colegas» y guarda tu perfil.",
    previewPending: "Tus colegas aún no pueden ver las secciones seleccionadas. Guarda tu perfil para mostrarlas.",
    previewUnfilled: "Las secciones seleccionadas están vacías. Complétalas y guarda tu perfil para que tus colegas puedan verlas.",
    historyTitle: "Historial de cambios",
    historyHint: "Cada cambio se guarda como una versión nueva. Solo tú puedes ver el historial. Usa «Abrir» para leer una versión anterior.",
    historyEmpty: "Aún no hay cambios",
    historyVersion: (n: number) => `Versión ${n}`,
    historyChanged: (titles: readonly string[]) => (titles.length ? `cambios en ${titles.map((t) => `«${t}»`).join(", ")}` : null),
    historyPublic: "cambió la visibilidad para colegas",
    historyOpen: "Abrir",
    historyFailed: "No se pudo cargar el historial",
    historyNoun: "versiones",
    failed: "No se pudo cargar el perfil",
    homeStale: (day: string) => `La sección «Trabajo actual» de tu perfil se actualizó ${day}. Actualízala si algo ha cambiado: tus agentes de IA la usan para saber en qué trabajas.`,
    homeStaleAction: "Actualizar",
    aboutTitle: "Sobre mí",
    aboutHint: (day: string) => `Esta persona escribió este texto sobre sí misma. Se actualizó ${day}.`,
    ownRecord: "Este es tu perfil profesional. Usa «Mi perfil» para editar las secciones y elegir qué ven tus colegas.",
    copyRecord: "Esto es lo que ven tus colegas en tu perfil profesional. La copia se actualiza automáticamente al editar «Mi perfil», donde también puedes desmarcar «Mostrar a colegas».",
    copyOther: "Esta persona escribió este texto sobre sí misma. La copia se actualiza cuando cambia su perfil.",
    toProfile: "Abrir «Mi perfil»",
    peopleCopyLine: "Perfil profesional: lo que esta persona compartió sobre sí misma",
};
export const OVERVIEW_PLAIN: Messages<typeof en.OVERVIEW_PLAIN> = {
    lead: "Esta es tu visión general. Solo contiene los registros que puedes abrir y los recuentos basados en ellos. Cada línea enlaza con un registro.",
    decisions: "Últimas decisiones",
    risks: "Preguntas y riesgos pendientes",
    risksHint: "De los últimos 30 días.",
    due: "Plazos de esta semana",
    dueHint: "Tareas con plazo esta semana y tareas pendientes cuyo plazo venció la semana pasada. Los plazos se deducen del texto del registro, por ejemplo, de expresiones como «para el viernes». Abre el registro para comprobarlo.",
    counts: "Áreas de actividad y operaciones comerciales",
    countsHint: (from: string | null) => `${from ? `Según los registros desde el ${dayWords(from)}` : "A partir de los registros de los últimos meses"}. Selecciona una línea para buscar esos registros.`,
    directions: "Áreas de actividad",
    entities: "Operaciones comerciales, empresas y proyectos",
    week: "Esta semana",
    weekHint: "Lo que se ha guardado en la memoria en los últimos 7 días.",
    empty: {
        decisions: "Aún no hay decisiones",
        risks: "No hay preguntas ni riesgos este mes",
        due_this_week: "No hay plazos esta semana",
        counts: "Aún no hay áreas de actividad ni operaciones comerciales",
        week: "No hay novedades esta semana",
    },
    allEmptyTitle: (kind: "project" | "team") => (kind === "project" ? "Visión general del proyecto" : "Visión general del equipo"),
    allEmpty: (kind: "project" | "team") => `Todavía no hay decisiones, preguntas, plazos ni registros nuevos de esta semana ${kind === "project" ? "en el proyecto" : "en el equipo"}. Aparecerán a medida que se añadan reuniones, documentos y notas.`,
    failed: "No se pudo cargar la visión general",
    noun: { decisions: "decisiones", risks: "preguntas y riesgos", due_this_week: "plazos" },
    dueText: (due: string, overdue: boolean): string => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due);
        if (!m)
            return due;
        if (overdue)
            return `plazo vencido el ${dayWords(due)}`;
        return `hasta el ${WEEKDAY_GEN[new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay()]}, ${dayWords(due)}`;
    },
    dueFrom: "registro de",
    countLine: (title: string, count: number, kind: "deal" | "company" | "project" | null = null): string => {
        const what = kind ? `${ENTITY_KIND_WORD[kind]} «${title}»` : capitalize(title);
        return `${what}: ${formatCount(count)} ${counts.records(count)}`;
    },
    weekGroup: { meetings: "Reuniones", documents: "Documentos", notes: "Notas" },
    weekAll: { meetings: "Todas las reuniones", documents: "Todos los documentos", notes: "Todas las notas" },
    weekMore: (n: number) => `y ${formatCount(n)} más`,
    guideTab: "Cómo trabajamos",
    pick: (p: {
        domain: string;
        entity: string;
        what: string;
    }, kind: "deal" | "company" | "project" | null): string => {
        const parts: string[] = [];
        if (p.domain)
            parts.push(`área de actividad «${capitalize(p.domain)}»`);
        if (p.entity) {
            const word = kind ? ENTITY_KIND_WORD[kind].toLowerCase() : "operación comercial, empresa o proyecto";
            parts.push(p.what ? `${word} «${p.what}»` : `${word} de la visión general`);
        }
        return parts.join(" y ");
    },
    pickLead: "Filtro de la visión general:",
    pickDrop: "Quitar filtro",
};
export const ENTITY_KIND_WORD: Messages<typeof en.ENTITY_KIND_WORD> = { deal: "Operación comercial", company: "Empresa", project: "Proyecto" };
export const GUIDE_PLAIN: Messages<typeof en.GUIDE_PLAIN> = {
    title: "Cómo trabajamos",
    lead: "Una guía breve para los agentes de IA de quienes integran el espacio. Explica dónde están las tareas y los documentos, en qué fuentes confiar y quién se encarga de cada cosa. Los agentes la leen antes de trabajar en el espacio.",
    sections: {
        tasks: { title: "Dónde están las tareas", hint: "Por ejemplo: las tareas se anotan en un gestor de tareas, en el proyecto «Migración del CRM». Los asuntos urgentes se tratan en el chat del proyecto" },
        docs: { title: "Dónde están los documentos", hint: "Por ejemplo: contratos en la carpeta del proyecto en la unidad compartida y actas en la base de conocimientos" },
        sources: { title: "Fuentes de confianza", hint: "Por ejemplo: consultar los precios en el sistema contable y evitar las hojas de cálculo enviadas por correo" },
        glossary: { title: "Glosario", hint: "Por ejemplo: «portal» se refiere a la sección de la cuenta del cliente" },
        people: { title: "Quién hace qué", hint: "Por ejemplo: logística se encarga del almacén y el equipo jurídico, de los contratos. No incluyas números de teléfono ni direcciones de correo" },
        rhythm: { title: "Rutina", hint: "Reunión breve de equipo los martes. Las decisiones se anotan en el acta" },
    },
    limit: (max: number) => `La guía supera el límite de ${max} tokens. Deja aquí solo indicaciones breves y enlaces. Guarda el conocimiento en notas`,
    keepShort: "Deja aquí solo indicaciones breves y enlaces. Guarda el conocimiento en notas",
    sectionTooLong: (title: string) => `La sección «${title}» es demasiado larga`,
    size: (tokens: number, max: number) => `Tamaño aproximado: ${tokens} de ${max} tokens.`,
    formTitle: "Secciones de la guía",
    formHint: "Las secciones vacías se ocultan. No incluyas contraseñas, datos personales ni importes: los agentes de IA de quienes integran el espacio leen esta guía.",
    save: "Guardar guía",
    saving: "Guardando…",
    saved: (version: number) => `Guía guardada. Versión ${version}`,
    savedLine: "Los agentes de IA de quienes integran el espacio leerán la nueva versión la próxima vez que lo abran.",
    savedClosedLine: "La guía está reservada a personas porque los registros nuevos de este espacio también lo están.",
    same: "La guía sigue igual",
    applied: (version: number) => `Propuesta aplicada. Guía actualizada a la versión ${version}`,
    appliedSame: "La guía sigue igual y se ha marcado la propuesta como aplicada",
    notSaved: "No se ha guardado la guía",
    empty: "Aún no hay guía.",
    emptyOwner: "Completa las secciones de abajo. Los agentes de quienes integran el espacio leerán primero la guía e irán directamente al sistema adecuado.",
    emptyReader: "La persona titular del espacio mantiene la guía. Tu agente puede proponer un texto y la persona titular lo verá aquí.",
    readOnly: "La persona titular del espacio edita la guía. Tu agente puede proponer un cambio y la persona titular lo verá en esta página.",
    readOnlyOrg: "La curaduría de Conocimiento de la empresa mantiene esta guía. Tu agente puede proponer un cambio y la curaduría lo verá en esta página.",
    disabled: "La administración ha desactivado la guía «Cómo trabajamos».",
    personal: "Los espacios personales no tienen guía. La guía ayuda a los agentes de tus colegas a encontrar lo que necesitan en un proyecto compartido.",
    archived: "Este espacio está archivado. La guía es de solo lectura.",
    closed: "Esta guía está reservada a personas. Los agentes de IA no pueden leerla.",
    proposalsTitle: "Propuestas de agentes",
    proposalsHint: "El agente de alguien que forma parte del espacio propone el texto completo de la nueva guía. La guía solo cambia cuando abres la propuesta, la revisas y la guardas.",
    proposalsMineHint: "Estas son las propuestas de tu agente. La persona titular del espacio decide si las aplica.",
    proposalsEmpty: "No hay propuestas nuevas.",
    proposalTitle: "Un agente ha propuesto un cambio en la guía",
    fromAgent: "inferencia del agente",
    fromHuman: "en nombre de una persona",
    mine: "tu propuesta",
    by: (name: string) => `de ${name}`,
    changes: (titles: string) => `Cambios: ${titles}`,
    noChanges: "Las secciones coinciden con las actuales",
    stale: "La propuesta corresponde a una versión anterior de la guía. No incluye las ediciones posteriores.",
    showText: "Mostrar texto propuesto",
    apply: "Aplicar",
    reject: "Rechazar",
    withdraw: "Retirar",
    fromProposal: "Este es el texto propuesto. Revísalo y guárdalo para cambiar la guía",
    cancelProposal: "No aplicar",
    proposalGone: "Esta propuesta ya no está pendiente: se aplicó, se rechazó o se retiró. Se muestra la guía actual.",
    unplacedTitle: "Texto sin sección",
    unplacedText: "Esta parte de la propuesta no se ha asignado a ninguna sección. Mueve lo que necesites a una sección. Lo que quede aquí no se guardará",
    historyTitle: "Historial de versiones",
    historyHint: "Cada vez que se guarda la guía, se crea una versión. Abre una versión para leer el texto que tenía la guía en ese momento.",
    historyEmpty: "Aún no hay versiones.",
    version: (n: number) => `Versión ${n}`,
    current: "actual",
    changed: (titles: string) => `Secciones modificadas: ${titles}`,
    fromAgentProposal: "a partir de una propuesta de un agente",
    fromHumanProposal: "a partir de una propuesta en nombre de una persona",
    historyMore: "Se muestran las últimas 50 versiones.",
    open: "Abrir",
    correctionWhat: "Nuevo texto de la guía «Cómo trabajamos». Revísalo y aplícalo en la página de la guía",
    correctionKind: "Cambio en la guía «Cómo trabajamos»",
    openGuide: "Abrir guía",
    appliedLine: (day: string) => `Cambio en la guía aplicado ${day}`.trim(),
    newVersion: "nueva versión de la guía",
    back: "Volver al espacio",
    failed: "No se pudo cargar la guía",
};
export const counts: Messages<typeof en.counts> = {
    records: (n: number): string => pluralOf("es", n, { one: "registro", other: "registros" }),
    days: (n: number): string => pluralOf("es", n, { one: "día", other: "días" }),
};
export const spaceWords: Messages<typeof en.spaceWords> = {
    personal: { kind: "Espacio personal", audience: "Solo tú puedes verlo" },
    project: { kind: "Proyecto", audience: "Visible para quienes integran el proyecto" },
    org: { kind: "Conocimiento de la empresa", audience: "Visible para todas las personas de la empresa" },
    department: { kind: "Departamento", audience: "Visible para todas las personas del departamento" },
    team: { kind: "Equipo", audience: "Visible para quienes integran el equipo" },
};
export const roles: Messages<typeof en.roles> = {
    personal: { label: "solo para ti", hint: "Puedes añadir y eliminar tus propios registros. Tus colegas no pueden verlos." },
    curator: { label: "formas parte de la curaduría", hint: "Puedes añadir registros y revisar los nuevos en «Revisión de Conocimiento de la empresa»: confirmar, devolver o eliminar. Todas las personas de la empresa pueden verlos." },
    orgMember: { label: "formas parte del espacio", hint: "Puedes añadir registros. Todas las personas de la empresa pueden verlos." },
    orgReader: { label: "solo lectura · puedes mover aquí un registro propio", hint: "En la página de tu registro, elige «Mover» para compartirlo con todas las personas de la empresa. Puedes deshacer el cambio." },
    departmentOwner: { label: "tienes la titularidad", hint: "Puedes añadir y eliminar registros. La tabla organizativa determina quién forma parte del espacio. Puedes añadir a personas de otros departamentos." },
    owner: { label: "tienes la titularidad", hint: "Puedes añadir y eliminar registros y elegir quién participa." },
    member: { label: "formas parte del espacio", hint: "Puedes leer y añadir registros." },
    reader: { label: "solo lectura", hint: "Puedes leer los registros. Para añadirlos, debes tener el rol de integrante." },
};
export const emptySpace: Messages<typeof en.emptySpace> = {
    text: (kind: string, add: boolean, open: boolean, preview: boolean): string => {
        const what = kind === "personal" ? "Aquí se muestra lo que subes o escribes, junto con las notas de tus agentes de IA. Tus colegas no tienen acceso."
            : kind === "org" ? (add ? `Lo que subas aquí será visible para todas las personas de la empresa${open ? " y sus agentes de IA" : ""}.`
                : "La curaduría añade aquí políticas, materiales de referencia y otros conocimientos de la empresa. Cualquier persona de la empresa puede verlos y encontrarlos en la búsqueda.")
                : !add ? "Quienes integran el espacio añaden registros aquí."
                    : kind === "project" ? "Aquí aparecen las decisiones, los acuerdos y los documentos del proyecto. Quienes integran el proyecto los suben y los agentes de IA conectados mediante la línea de conexión del repositorio los guardan."
                        : "Quienes integran el espacio suben registros o los mueven desde sus espacios personales. Todas esas personas pueden ver los registros.";
        const how = preview ? "" : add ? ` Para añadir un registro, elige «${PLAIN.addHere}».`
            : kind === "org" ? " También puedes mover aquí un registro propio. Ábrelo y elige «Mover»." : "";
        return `Aún no hay nada aquí. ${what}${how}`;
    },
};
export const returnResult: Messages<typeof en.returnResult> = {
    visible: (listed: number, file: boolean): string => {
        const who = listed > 0 ? `para ti y para quienes figuran como participantes de la reunión (${formatCount(listed)})` : "solo para ti";
        return `Ahora es visible ${who}${file ? ". También sigue visible en los espacios donde otras personas han subido el mismo archivo" : ""}`;
    },
    noLonger: (file: boolean): string => `${file ? "Las demás personas de la empresa" : "Tus colegas"} perdieron el acceso de inmediato. No se puede retirar lo que ya se haya leído`,
    agents: "Tus agentes de IA aún pueden verlo",
    derived: (n: number): string => `También se devolvieron los resúmenes, las decisiones y las versiones anteriores: ${formatCount(n)}`,
    placements: (n: number): string => `El mismo archivo está también en ${formatCount(n)} ${pluralOf("es", n, { one: "espacio", other: "espacios" })} que puedes ver`,
};
export const handoverText: Messages<typeof en.handoverText> = {
    defaultText: (statement: string | null, due: string | null): string => [statement?.trim() ?? "", due ? `Plazo: ${due}` : ""].filter(Boolean).join("\n\n"),
};
export const promote: Messages<typeof en.promote> = {
    empty: "Visible para: Elige un espacio para saber quién tendrá acceso a este registro.",
    audience: (kind: string, name: string, department: boolean, cls: "open" | "closed"): string => {
        const who = kind === "org" ? "todas las personas de la empresa"
            : kind === "project" ? `quienes integran el proyecto «${name}»`
                : department ? `quienes integran el departamento «${name}»` : `quienes integran «${name}»`;
        return `${who}${cls === "open" ? " y sus agentes de IA" : ". Los agentes de IA no pueden verlo mientras el registro esté cerrado"}.`;
    },
    line: (audience: string): string => `Visible para: ${audience}`,
    question: (name: string): string => `¿Mover el registro a «${name}»?`,
    change: (meeting: boolean): string => `${meeting ? "Se moverán la reunión, su resumen y sus decisiones" : "Se moverán el registro y todos los registros extraídos de él"}. El acceso de los agentes de IA seguirá igual, tanto si el registro es abierto como si es cerrado.`,
    verb: (name: string): string => `Mover a «${name}»`,
};
export const participants: Messages<typeof en.participants> = {
    addQuestion: (who: string | null): string => `¿Añadir a ${who ?? "«{}»"} como participante de la reunión?`,
    addWho: (waiting: boolean, notify: boolean, manual: boolean): string => {
        const sees = "Podrá ver de inmediato la reunión, su resumen, sus decisiones y la transcripción";
        return waiting ? "Esta persona aún no ha iniciado sesión en la memoria. Podrá ver la reunión, su resumen, sus decisiones y la transcripción cuando inicie sesión por primera vez."
            : !notify ? `${sees}.` : manual ? `${sees}. Si ya ha iniciado sesión en la memoria, recibirá un correo sobre la reunión.` : `${sees} y recibirá un correo sobre la reunión.`;
    },
    addUndo: "Puedes quitar a esta persona en cualquier momento, pero no se puede retirar lo que ya se haya leído.",
    addVerb: "Añadir",
    leaveQuestion: "¿Salir de la lista de participantes de la reunión?",
    leaveChange: (versions: boolean): string => `Perderás el acceso que tenías por participar en la reunión, incluido el acceso al resumen y a las decisiones${versions ? ", así como a versiones anteriores de la reunión" : ""}. Si la reunión está en tu proyecto o en «Conocimiento de la empresa», podrás seguir viéndola allí.`,
    leaveWho: "Quien organiza la reunión verá que te quitaste de la lista. Si se vuelve a enviar la reunión, no se te añadirá de nuevo.",
    leaveUndo: "Solo quien organiza la reunión puede volver a añadirte.",
    leaveVerb: "Salir",
    removeQuestion: (name: string): string => `¿Quitar a ${name} de la lista de participantes de la reunión?`,
    pendingChange: "Esta persona aún no ha iniciado sesión en la memoria. Tampoco verá la reunión cuando inicie sesión por primera vez.",
    removeUndo: "Puedes volver a añadir a esta persona como participante.",
    removeVerb: "Quitar",
    askerChange: "Esta persona dejará de ver la reunión, su resumen y sus decisiones. La reunión se conserva en la memoria.",
  askerQuestion: (name: string): string => `¿Quitar a ${name} de la lista de participantes de la reunión?`,
  askerUndo: "Puedes volver a añadir a esta persona como participante.",
  askerVerb: "Quitar",
};
export const names: Messages<typeof en.names> = {
    line: (people: string[], others: number): string => {
        if (!people.length)
            return others > 0 ? `participantes: ${others}` : "";
        return `${people.join(", ")}${others > 0 ? ` ${MEETINGS_PLAIN.more_n(others)}` : ""}`;
    },
};
