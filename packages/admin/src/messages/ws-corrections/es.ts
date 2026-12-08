// Record corrections in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  tooLongUseAtMost2: "El texto es demasiado largo. Explica brevemente qué es correcto en un máximo de 2000 caracteres.",
  thisKindOfCorrectionDoesNot: "Este tipo de corrección no se aplica a este registro.",
  theTranscriptPhraseMustBeBetween: "La frase de la transcripción debe tener entre 8 y 1000 caracteres.",
  describeWhatIsCorrect: "Describe qué es correcto.",
  selectTheNewerRecordFromThe: "Selecciona de nuevo el registro más reciente de la lista.",
  thisDoesNotLookLikeA: "La dirección no parece corresponder a un registro. Pega el enlace a la página del registro o su número.",
  chooseAnotherRecordThisIsThe: "Es el mismo registro. Elige otro.",
  describeWhatChangedOrPasteThe: "Describe qué cambió o pega la dirección de un registro más reciente.",
  enterTheNewNoteText: "Introduce el nuevo texto de la nota.",
  titleMustBeAtMost200: "El título debe tener como máximo 200 caracteres.",
  unknownCorrectionDecision: "Decisión sobre la corrección desconocida",
  specifyWhoToReplaceAndTheir: "Indica a quién hay que reemplazar y quién ocupará su lugar.",
  namesMustBeAtMost120: "Los nombres deben tener como máximo 120 caracteres.",
  specifyDifferentNames: "Indica nombres distintos.",
};

export const pageText: Messages<typeof en.pageText> = {
  theListCouldNotBeLoaded: "No se pudo cargar la lista. Actualiza la página.",
  youNoLongerHaveAccessTo: "Ya no tienes acceso a este registro",
  untitled: "Sin título",
  noMoreRecords: "No hay más registros.",
  record: "Registro",
  proposedChanges: "Cambios propuestos",
  who: "Quién",
  when: "Cuándo",
  decision: "Decisión",
  whatChanged: "Qué cambió",
  state: "Estado",
  action: "Acción",
};
