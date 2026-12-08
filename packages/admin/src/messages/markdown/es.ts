// Markdown rendering labels in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const text: Messages<typeof en.text> = {
  image: (value0: string | number | null | undefined): string => `imagen: ${value0}`,
  image2: "imagen",
  page: (value0: string | number | null | undefined, value1: string | number | null | undefined): string => `<div class="pg" id="page-${value0}">Página ${value1}</div>`,
};
