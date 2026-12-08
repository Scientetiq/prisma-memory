// German text of the refusal of the administrator sign-in (table ../admin-sign-in.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { ADMIN_SIGN_IN } from "../admin-sign-in.ts";

export default overlay<typeof ADMIN_SIGN_IN>()({
  identityUnconfirmed: "Melden Sie sich zuerst am Arbeitsplatz des Gedächtnisses an",
});
