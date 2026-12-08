// Selections in Spanish. Same constants and keys as en.ts.
import { formatCount } from "../../i18n/format";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const SELECTION_TEXT: Messages<typeof en.SELECTION_TEXT> = {
  selectionHint: "La memoria identifica automáticamente en los registros a personas, empresas y proyectos. Puede pasar por alto alguna mención. Busca el nombre en toda la memoria.",
  meetingsHint: "Estas son las reuniones en las que participó esa persona sin que se la mencione en los registros de la reunión. Ninguna tarea ni decisión la nombra. Los registros que sí la mencionan aparecen en su perfil.",
  personRecordsLink: "Ver registros de esta persona",
  kinds: { meetings: "Reuniones en las que participó", person: "Colega", company: "Empresa", deal: "Operación comercial", contact: "Contacto", task: "Tarea", project: "Proyecto", selection: "Selección" },
  count: (name: string, count: number, more: boolean, meetings: boolean): string => `${meetings ? `Reuniones en las que participó «${name}» sin aparecer en los registros` : `Registros en los que la memoria detectó «${name}»`}: ${more ? `más de ${formatCount(count)}` : formatCount(count)}`,
  meetingTitle: "Reuniones en las que participó",
  meetingLine: (name: string, count: number): string => `Reuniones en las que participó «${name}» sin aparecer en los registros de la reunión: ${formatCount(count)}.`,
  meetingLink: "Abrir lista de reuniones",
  search: (name: string): string => `Buscar «${name}» en toda la memoria`,
};
