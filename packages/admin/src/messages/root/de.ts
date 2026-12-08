// Texts of the root layout in German. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const root: Messages<typeof en.root> = {
  get description(): string { return `${productName()}: der Arbeitsplatz für Mitarbeitende und die Admin-Konsole`; },
};

export const missing: Messages<typeof en.missing> = { title: "Seite nicht gefunden", workspaceSub: "Arbeitsplatz", signIn: "Anmelden", workspace: "Arbeitsplatz", panel: "Admin-Konsole" };
