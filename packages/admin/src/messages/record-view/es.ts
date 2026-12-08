// Record view in Spanish. Same constants and keys as en.ts.
import { RECORD_TYPE_TITLES } from "../labels/es";
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  parentCaption: (type: string, title: string | null, day: string | null): string => {
    const kind = type === "transcript" ? text.meeting : (RECORD_TYPE_TITLES[type] ?? type).replace(/^./, c => c.toUpperCase());
    return text.parentRecord(kind, title || text.untitled, day);
  },
  meetingBack: (title: string | null): string => text.meeting2(title || text.untitledParent),
  materialsBack: "← Mis registros",

  parentRecord: (kind: string, title: string, day: string | null): string => `${kind} «${title}»${day ? ` · ${day}` : ""}`,

  fromTheColleagueDirectory: "Del directorio de colegas",
  generatedAutomaticallyFromAMeetingPlease: "Generado automáticamente a partir de una reunión: conviene revisarlo",
  generatedAutomaticallyFromADocumentPlease: "Generado automáticamente a partir de un documento: conviene revisarlo",
  meetingTranscript: "Transcripción de la reunión",
  uploadedAsAFile: "Subido como archivo",
  fromADocumentFolder: "Desde una carpeta de documentos",
  fromTheSourceSystem: "Del sistema de origen",
  correctionBasedOnAPersonS: "Corrección basada en lo que dijo una persona",
  aiAgentCorrection: "Corrección hecha por un agente de IA",
  writtenByAPerson: "Escrito por una persona",
  generatedAutomaticallyPleaseCheck: "Generado automáticamente: conviene revisarlo",
  uploadedByAnAiAgent: "Subido por un agente de IA",
  writtenByAnAiAgent: "Escrito por un agente de IA",
  untitled: "Sin título",
  meeting: "Reunión",
  meeting2: (value0: string | number | null | undefined): string => `← Reunión «${value0}»`,
  meetingsWithMe: "← Reuniones en las que participo",
  record: "Registro",
  closedRecord: "Registro cerrado",
  you: (value0: string | number | null | undefined): string => `${value0} (tú)`,
  generatedAutomaticallyFallback: "Generado automáticamente: conviene revisarlo",
  writtenByAPersonFallback: "Escrito por una persona",
  untitledParent: "Sin título",
};
