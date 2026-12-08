import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_ACCOUNTS_MANAGE } from "../local-accounts-manage.ts";

export default overlay<typeof LOCAL_ACCOUNTS_MANAGE>()({
  no_account: "Esta persona no tiene una cuenta local.",
  internal: "El cambio no se aplicó debido a un error interno. Inténtalo de nuevo más tarde.",
});
