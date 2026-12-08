// French (fr) texts of ../local-accounts-manage.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_ACCOUNTS_MANAGE } from "../local-accounts-manage.ts";

export default overlay<typeof LOCAL_ACCOUNTS_MANAGE>()({
  no_account: "Cette personne n’a pas de compte local.",
  internal: "La modification n’a pas été effectuée à cause d’une erreur interne. Réessayez plus tard.",
});
