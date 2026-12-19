// Document versions in the portal, in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const VERSIONS_TEXT: Messages<typeof en.VERSIONS_TEXT> = {
  title: "Versiones",
  hint: "Una versión nueva sustituye a la anterior en la búsqueda y para los agentes. Las versiones anteriores se conservan: abre una para leerla o descargar su archivo.",
  version: (n: number): string => `Versión ${n}`,
  current: "actual",
  thisPage: "estás aquí",
  open: "Abrir",
  by: (who: string): string => `por ${who}`,
  unknownSize: "tamaño desconocido",
  processing: "en procesamiento",
  notAccepted: "no aceptada",
  olderNotice: "Esta es una versión anterior del documento. La búsqueda y los agentes usan la versión actual.",
  openCurrent: "Abrir la versión actual",

  /** The page of a converted new version that the worker has not finished yet. */
  pendingLead: "Versión nueva en procesamiento.",
  /** A converted new version that did not replace the current one. */
  refusedLead: "Esta versión nueva no se ha aceptado.",
  refusedFallback: "La versión nueva no se ha añadido.",
  forDocument: "Abrir el documento",

  upload: {
    button: "Subir versión nueva",
    summary: "Subir una versión nueva",
    hint: "Elige el archivo actualizado. Sustituye a este documento en la búsqueda; la versión actual queda en el historial. Para recuperar una versión anterior, descárgala y súbela aquí.",
    file: "Archivo",
    busy: "Subiendo…",
    noFile: "Elige primero un archivo",
    accepted: (n: number): string => `La versión ${n} se ha subido y ya es la versión actual.`,
    acceptedPending: (n: number): string => `La versión ${n} se ha subido.`,
    same: "Este archivo ya es la versión actual del documento.",
    samePending: (n: number): string => `Este archivo ya se ha subido como versión ${n}.`,
    failed: "No se ha subido la versión nueva.",
    notCurrent: "Existe una versión más reciente de este documento. Abre la versión actual y sube allí el archivo.",
    network: "La subida no ha llegado a la memoria. Comprueba la conexión e inténtalo de nuevo.",
  },

  /** "My records": a document with earlier versions, and a converted new version still waiting. */
  badge: (n: number): string => `${n} ${pluralOf("es", n, { one: "versión", other: "versiones" })}`,
  badgeTitle: "Este documento tiene versiones anteriores: aparecen en su página",
  badgePending: "Versión nueva · en procesamiento",
  badgeRefused: "Versión nueva · no aceptada",

  /** Delete of a document with earlier versions: the whole chain goes to the trash and comes back together. */
  deleteConfirm: (n: number): string =>
    `¿Eliminar este documento con ${n === 1 ? "su versión anterior" : `sus ${n} versiones anteriores`}? Dejan de aparecer en la búsqueda y de poder leerse de inmediato, y pasan juntas a la papelera; puedes restaurarlas juntas hasta que termine el plazo de conservación de la papelera.`,

  /** Delete on the page of a new version still being processed or not accepted. */
  deletePendingConfirm: "¿Eliminar esta versión nueva subida? Puedes restaurarla hasta que termine el plazo de conservación de la papelera.",

  /** Stage hints of the worker's finisher (codes `version_wait:*` and `version_refused`). */
  stageWait: { title: "espera a la versión actual del documento", advice: "No hay que hacer nada: los intentos no se agotan; la versión nueva se termina en cuanto el documento queda libre." },
  stageRefused: { title: "la versión nueva no se ha añadido al documento", advice: "Reintentar da el mismo resultado. Abre el registro: indica el motivo y qué hacer con el archivo." },

  badId: "Documento desconocido: abre el documento y sube la versión nueva desde su página",
};
