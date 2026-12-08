// Markdown conversion words in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const text: Messages<typeof en.text> = {
  image: (value0: string | number | null | undefined): string => `Bild: ${value0}`,
  image2: "Bild",
  page: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `<div class="pg" id="page-${value0}">Seite ${value1}</div>`,
};
