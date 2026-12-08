// Texts of the root layout in English: the page description (the title is the product name). Same constants and keys
// in ru.ts.
import { productName } from "../../i18n/brand";

/** The page head of every page. */
export const root = {
  get description(): string { return `${productName()}: the employee workspace and the admin panel`; },
};

export const missing = { title: "Page not found", workspaceSub: "workspace", signIn: "Sign in", workspace: "Workspace", panel: "Admin panel" };
