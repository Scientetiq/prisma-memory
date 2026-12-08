// Due date check messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  checkTheDueDate: "revisar el plazo",
  thisDueDateIsEarlierThan: "El plazo vence antes de la fecha de la reunión. Puede que el modelo haya interpretado mal la fecha. Selecciona «Corregir» en la página de la decisión para cambiarla.",
  theDueDateIsEarlierThan: (value0: string | number | null | undefined): string => `El plazo vence el «${value0}», antes de la fecha de la reunión. Puede que el modelo haya interpretado mal la fecha. Revísala y, si hace falta, selecciona «Corregir» abajo.`,
};
