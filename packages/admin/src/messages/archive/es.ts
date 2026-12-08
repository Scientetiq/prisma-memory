// The archive in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const archive: Messages<typeof en.archive> = {
  completedProjectsAndTeamSpacesYouCan: "Proyectos terminados y espacios de equipo que puedes consultar. Son de solo lectura: puedes leer y eliminar registros y ocultarlos a los agentes, pero no puedes añadirlos ni moverlos. Solo aparecen en la búsqueda si seleccionas «Incluir registros archivados».",
  theProjectIsFinishedArchiveItRecords: "El proyecto ha terminado. Archívalo. Los registros se conservan y quienes forman parte del proyecto pueden leerlos. Solo aparecen en la búsqueda si seleccionas «Incluir registros archivados». No puedes añadir ni mover registros aquí ni restaurarlos desde la papelera a un proyecto archivado. Puedes restaurar el proyecto desde el archivo. La administración de la memoria también puede hacerlo.",
  records: (value0: unknown): string => ` Registros: ${value0}.`,
  archiveProjectAgentsWillNoLongerWrite: (value0: unknown, value1: unknown): string => `¿Archivar el proyecto «${value0}»?${value1} Los agentes ya no podrán escribir aquí y los registros dejarán de aparecer en la búsqueda de forma predeterminada.`,
  theProjectIsFinishedAgentsNoLonger: "El proyecto ha terminado. Los agentes ya no pueden escribir aquí",
  youOrTheMemoryAdministratorCanRestore: "Puedes restaurarlo desde el archivo. La administración de la memoria también puede hacerlo.",
  transferOwnershipOfTo: (value0: unknown): string => `¿Transferir la titularidad de «${value0}» a {}?`,
  youWillRemainAMemberTheNew: "Seguirás como integrante. La nueva persona titular gestionará quién forma parte del espacio, los grupos de colegas y el nombre.",
  theProjectWillBecomeActiveAgainMembers: "El proyecto volverá a estar activo. Los agentes de sus integrantes podrán escribir aquí y los registros aparecerán en la búsqueda.",
  projectArchived: "Proyecto archivado.",
  anyProjectRecordsRemainMembersCanRead: "Los registros del proyecto se conservan y sus integrantes pueden leerlos. Solo aparecen en la búsqueda si seleccionas «Incluir registros archivados». Los proyectos con registros aparecen en «Espacios y proyectos» → «Archivo de proyectos». Para restaurar el proyecto aquí, selecciona «Restaurar desde el archivo».",
  projectActiveAgain: "El proyecto vuelve a estar activo.",
  membersAgentsCanWriteHereAgainAnd: "Los agentes de quienes forman parte del proyecto pueden volver a escribir aquí y los registros aparecen en la búsqueda de forma predeterminada. Se comprobará la pertenencia a los grupos en el directorio de la empresa.",
  theProjectIsArchivedAgentsCannotWrite: "El proyecto está archivado. Los agentes no pueden escribir aquí. Quita la línea de conexión de CLAUDE.md o AGENTS.md en los repositorios del proyecto.",
  whileTheProjectIsArchivedYouCannot: "Mientras el proyecto esté archivado, no puedes cambiar el nombre, la descripción ni la titularidad, ni añadir integrantes o grupos. Puedes quitar integrantes o desvincular grupos. Para hacer otros cambios, restáuralo desde el archivo.",
  roleAndMembershipBasisWhileTheProject: "Rol y origen de la pertenencia. Mientras el proyecto esté archivado, solo puedes quitar integrantes. Quienes dejan un grupo de colegas dejan de formar parte del proyecto. Quienes se incorporan al grupo no se incorporan al proyecto.",
  includeArchivedRecords: "Incluir registros archivados",
  recordsFromCompletedProjects: "registros de proyectos terminados",
  theSpaceIsArchivedReadOnlySearch: "Espacio archivado de solo lectura. Los registros solo aparecen en la búsqueda si seleccionas «Incluir registros archivados».",
  unarchiveConfirm: ((value0: unknown): string => `¿Restaurar el proyecto desde el archivo? ${value0}`)("El proyecto volverá a estar activo. Los agentes de sus integrantes podrán escribir aquí y los registros aparecerán en la búsqueda."),
  archivedGroupsHint: "Mientras el proyecto esté archivado, solo puedes desvincular grupos. Quienes salen de un grupo dejan de formar parte del proyecto. Quienes se incorporan al grupo no se incorporan al proyecto. "
  + /* i18n */ "Si el directorio de la empresa no responde, se mantiene el acceso por pertenencia a grupos durante el plazo que fijó la administración de la memoria. Si en ese plazo no se completa ninguna sincronización, se retira el acceso hasta que el directorio vuelva a responder.",
};

export const ARCHIVE_TEXT: Messages<typeof en.ARCHIVE_TEXT> = {
  archivedReadonly: "Solo lectura: puedes leer y eliminar registros y ocultarlos a los agentes, pero no puedes añadirlos, moverlos ni mostrarlos a los agentes.",
  trashArchived: "El espacio está archivado y no se pueden restaurar registros aquí. Quien tenga la titularidad o la administración de la memoria debe restaurar primero el espacio desde el archivo.",
  openInArchive: "El espacio está archivado. Solo puedes mostrar un registro a los agentes si se ocultó para ellos después de archivar el espacio.",
};

export const TRANSFER_SPEC: Messages<typeof en.TRANSFER_SPEC> = {
  question: "¿Transferir la titularidad del espacio?",
  change: "La nueva persona titular gestionará quién forma parte del espacio, los grupos de colegas y el nombre. Tú seguirás como integrante.",
  undo: "Solo la nueva persona titular o la administración de la memoria pueden devolver la titularidad.",
  danger: true,
  ack: { label: "Entiendo que pasaré a ser integrante y que la nueva persona titular gestionará el espacio" },
};
