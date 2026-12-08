// French (fr) texts of ../admin-sign-in.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { ADMIN_SIGN_IN } from "../admin-sign-in.ts";

export default overlay<typeof ADMIN_SIGN_IN>()({
  identityUnconfirmed: "Connectez-vous d’abord au portail de la mémoire",
});
