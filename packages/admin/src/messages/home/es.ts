// The portal home page in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  aiAgent: "Agente de IA",
  isConnected: (value0: string | number | null | undefined): string => `Conexión activa: ${value0}`,
  andAreConnected: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Conexiones activas: ${value0} y ${value1}`,
  andMoreAreConnected: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `Conexiones activas: ${value0} y ${value1} más`,
  text: "texto",
  images: "imágenes",
  csvTables: "tablas CSV",
  upToMb: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} · hasta ${value1} MB`,
  materialsLead: (t: { name: string; personal: boolean; defaultClass: "open" | "closed"; org?: boolean } | null, show: string): string => {
    const head = "Sube documentos y escribe notas";
    if (!t) return `${head}.`;
    if (t.personal) return t.defaultClass === "closed"
      ? `${head}. Solo tú puedes ver los registros nuevos. Para mostrar un registro a los agentes de IA, selecciona «${show}» en su página.`
      : `${head}. Los registros nuevos son visibles para ti y para tus agentes de IA.`;
    const who = t.org ? "todo el personal de la empresa" : `quienes forman parte de «${t.name}»`;
    return t.defaultClass === "closed"
      ? `${head}. Los registros solo son visibles para ${who}. Los agentes de IA no pueden verlos.`
      : `${head}. Los registros son visibles para ${who} y para sus agentes de IA.`;
  },
};

export const HOME_TEXT: Messages<typeof en.HOME_TEXT> = {
  materialsTitle: "Mis registros",
  allMaterials: "Todos los registros",
  spacesTitle: "Espacios y proyectos",
  allSpaces: "Todos los espacios y proyectos",
  emptyMine: "Aquí aparecerán tus documentos y notas.",
  emptyMineSub: "Sube un archivo o anota una idea. La memoria encontrará lo que guardes cuando lo necesites.",

  transcripts: "¿Has subido el registro de una reunión? El espacio de trabajo te propondrá guardarlo como reunión.",
  saveTo: "Se guardará en:",
};
