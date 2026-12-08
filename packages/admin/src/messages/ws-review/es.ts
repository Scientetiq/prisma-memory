// Workspace review messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const texts: Messages<typeof en.texts> = {
  confirm: "Confirmar",
  delete: "Eliminar",
  moreDetails: "Más detalles",
  awaitingADecision: (value0: unknown): string => `Pendientes de decisión: ${value0}`,
  hiddenFromAgentsUntilYouDecideThese: (value0: unknown): string => `Ocultos para los agentes hasta que decidas: ${value0}. Aparecen primero.`,
  nothingFurther: "No hay nada más.",
  record: "Registro",
  author: "Autoría",
  whereFromAndWhen: "Origen y fecha",
  marks: "Valoraciones",
  decision: "Decisión",
  record2: "Registro",
  untitled: "Sin título",
  author2: "Autoría",
  leftTheCompany: "dejó la empresa",
  whereFromAndWhen2: "Origen y fecha",
  marks2: "Valoraciones",
  decision2: "Decisión",
  oldestRecordArrivedOnLine: "El registro más antiguo se recibió el <tag1/>.",
  arrivedOnLine: "recibido el <tag1/> · {value1}",
};

export const actions: Messages<typeof en.actions> = {
  chooseWrongOrNotForEveryone: "Elige «Incorrecto» o «No es para todo el mundo».",
  explainWhatIsCorrectThisWillBecome: "Explica qué es correcto: se convertirá en una corrección del registro.",
  tooLongMaximum2000Characters: "Demasiado largo: máximo 2000 caracteres.",
  recordNotFoundOrNotVisibleTo: "Registro no encontrado o no visible para ti.",
  unknownAction: "Acción desconocida.",
};
