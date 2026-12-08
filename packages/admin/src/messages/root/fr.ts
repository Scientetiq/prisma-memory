// The root layout texts in French. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const root: Messages<typeof en.root> = {
  get description(): string { return `${productName()} : le portail du personnel et la console d’administration`; },
};

export const missing: Messages<typeof en.missing> = { title: "Page introuvable", workspaceSub: "portail", signIn: "Se connecter", workspace: "Portail", panel: "Console d’administration" };
