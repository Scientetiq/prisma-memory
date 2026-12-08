// The root layout and missing-page messages in Spanish. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const root: Messages<typeof en.root> = {
  get description(): string { return `${productName()}: el portal para el personal y el panel de administración`; },
};

export const missing: Messages<typeof en.missing> = { title: "Página no encontrada", workspaceSub: "portal", signIn: "Iniciar sesión", workspace: "Portal", panel: "Panel de administración" };
