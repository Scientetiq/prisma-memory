// German texts of the local-account management refusals (table ../local-accounts-manage.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_ACCOUNTS_MANAGE } from "../local-accounts-manage.ts";

export default overlay<typeof LOCAL_ACCOUNTS_MANAGE>()({
  no_account: "Diese Person hat kein lokales Konto.",
  internal: "Die Änderung wurde wegen eines internen Fehlers nicht vorgenommen. Versuchen Sie es später erneut.",
});
