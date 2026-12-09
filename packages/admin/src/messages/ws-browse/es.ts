// Spaces and projects in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const texts: Messages<typeof en.texts> = {
  spacesAndProjects: "Espacios y proyectos",
  youDoNotHaveAnySpacesYet: "Aún no tienes ningún espacio. Consulta con la administración de la memoria.",
  spacesAndProjects2: "Espacios y proyectos",
  sharedMemoryFoldersEachHasItsOwn: "Carpetas de memoria compartidas: cada una tiene su propio público.",
  noProjectsYet: "Aún no hay proyectos.",
  hideArchive: "Ocultar archivo",
  completedProjectsAndTeamsReadOnly: "Proyectos y equipos finalizados: solo lectura.",
  whatYouCanDoWithArchivedRecords: "Qué puedes hacer con los registros archivados",
  archive: "archivo",
  nothingFurther: "No hay nada más.",
  theArchiveIsEmpty: "El archivo está vacío.",
  archivedBy: (value0: unknown): string => `, archivado por ${value0}`,
  archived: "archivado",
  back: "Volver",
  spacesAndProjects3: "Espacios y proyectos",
  spacesAndProjects4: "Espacios y proyectos",
  newProjectLine: "<tag1/>Nuevo proyecto",
  projectArchiveLine: "<tag1/>Archivo de proyectos",
  archivedSinceLine: "archivado desde {value1}{value2}",
  projectArchiveLine2: "<tag1/>Archivo de proyectos<tag2/>",
  projectPageLine: "<tag1/>Página del proyecto",
  projectPageLine2: "<tag1/>Página del proyecto",
  openColleaguesLine: "<tag1/><tag2>{value1} <tag3>Abrir «Colegas»</tag3></tag2>",
};

export const spaceRecords: Messages<typeof en.spaceRecords> = {
  folders: "Carpetas",
  decisionTypes: "Tipos de decisiones",
  allRecordsAreInTheFoldersAbove: "Todos los registros están en las carpetas de arriba.",
  path: "Ruta",
  goToSpacesAndProjects: "Ir a «Espacios y proyectos»",
  search: "Buscar",
  closedRecordTitleHiddenHere: "Registro cerrado: título oculto aquí",
  whatToDoWithIt: "Qué hacer con el registro",
  generatedAutomaticallyPleaseCheck: "Generado automáticamente: conviene revisarlo",
  generatedAutomatically: "generado automáticamente",
  placedHereFrom: (value0: unknown): string => `colocado aquí desde ${value0}`,
  placedHereFromTitle: "El mismo registro que en su espacio de origen, mostrado también aquí; al moverlo a la papelera desaparece de ambos",
  recentRecordsLine: "<tag1/>Registros recientes",
  listCouldNotBeLoadedLine: "No se pudo cargar la lista: {value1}",
  pageNotFoundTheLinkMayLine: "<tag1>Página no encontrada.</tag1> Puede que el enlace ya no sea válido o que no tengas acceso. {value1}",
  listCouldNotBeLoadedLine2: "<tag1>No se pudo cargar la lista.</tag1> {value1}",
  whatThisMeansLine: "<tag1/><tag2>{value1}: {value2}. <tag3>Qué significa</tag3></tag2>",
  noVisibleRecordsHereYourOwnLine: "No hay registros visibles aquí: {value1} ({value2}). Tus registros cerrados y tus acciones están en <tag1>«Mis registros»</tag1>.",
  moreRecordsLine: "Más registros<tag1/>",
};

export const spaceParts: Messages<typeof en.spaceParts> = {
  whatThisMeans: "Qué significa",
  whatThisMeans2: "Qué significa",
};
