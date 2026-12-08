import { overlay } from "@memory/shared/i18n-overlay";
import type { ADMIN_SIGN_IN } from "../admin-sign-in.ts";

export default overlay<typeof ADMIN_SIGN_IN>()({
  identityUnconfirmed: "Primero inicia sesión en el portal de la memoria",
});
