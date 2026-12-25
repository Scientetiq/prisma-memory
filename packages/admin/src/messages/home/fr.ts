// The home page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  aiAgent: "Agent IA",
  isConnected: (value0: string | number | null | undefined): string => `${value0} est connecté`,
  andAreConnected: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} et ${value1} sont connectés`,
  andMoreAreConnected: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} et ${value1} autres sont connectés`,
  text: "texte",
  images: "images",
  csvTables: "tableaux CSV",
  upToMb: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `${value0} · ${value1} Mo maximum`,
  materialsLead: (t: { name: string; personal: boolean; defaultClass: "open" | "closed"; org?: boolean } | null, show: string): string => { const head = "Importez des documents et écrivez des notes"; if (!t) return `${head}.`; if (t.personal) return t.defaultClass === "closed" ? `${head}. Les nouvelles fiches ne sont visibles que de vous ; vous pouvez montrer une fiche aux agents IA sur sa page : « ${show} ».` : `${head}. Vous et vos agents IA voyez les nouvelles fiches.`; const who = t.org ? "tout le personnel de l’entreprise" : `les membres de « ${t.name} »`; return t.defaultClass === "closed" ? `${head} : ${who} peuvent les voir, mais pas les agents IA.` : `${head} : ${who} et leurs agents IA peuvent les voir.`; },
};


export const HOME_TEXT: Messages<typeof en.HOME_TEXT> = {
  materialsTitle: "Mes fiches",
  allMaterials: "Toutes les fiches",
  spacesTitle: "Espaces et projets",
  allSpaces: "Tous les espaces et projets",
  emptyMine: "Vos documents et vos notes apparaîtront ici.",
  emptyMineSub: "Importez un fichier ou notez une idée : la mémoire le retrouvera quand vous en aurez besoin.",

  transcripts: "Vous avez déposé l’enregistrement d’une réunion ? L’espace de travail proposera de l’enregistrer comme réunion.",
  saveTo: "Sera enregistré dans :",
};
