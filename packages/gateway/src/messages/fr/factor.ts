// French (fr) texts of ../factor.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { FACTOR_TEXT } from "../factor.ts";

export default overlay<typeof FACTOR_TEXT>()({
  adminPlaneRequired: "La réinitialisation d’un second facteur exige le plan d’administration, qui n’est pas configuré",
  notFound: "Aucun membre du personnel n’a cet identifiant",
  securityModeChanged: "Le mode de sécurité est passé à advanced pendant la réinitialisation. Le second facteur n’a pas été réinitialisé. Réessayez avec une seconde signature",
  profileMissing: "Le profil de cette personne est absent ou inactif",
});
