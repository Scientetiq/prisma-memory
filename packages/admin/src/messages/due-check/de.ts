// Due date check messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  checkTheDueDate: "Frist prüfen",
  thisDueDateIsEarlierThan: "Diese Frist liegt vor dem Datum der Besprechung. Das Modell hat sie möglicherweise falsch gelesen. Wählen Sie auf der Seite der Entscheidung „Korrigieren“, um sie zu berichtigen.",
  theDueDateIsEarlierThan: (value0: string | number | null | undefined): string => `Die Frist „${value0}“ liegt vor dem Datum der Besprechung. Das Modell hat sie möglicherweise falsch gelesen. Prüfen Sie sie und wählen Sie bei Bedarf unten „Korrigieren“.`,
};
